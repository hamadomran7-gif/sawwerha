"""وكيل الإنتاج — يعمل على جهاز ويندوز مع RTX 4090.

يسحب الطلبات من بوت واتساب (Cloudflare Worker)، ينتج الصور، ويرفعها.
التشغيل:   python agent.py               (حلقة مستمرة)
           python agent.py --once        (طلب واحد ثم خروج)
           python agent.py --dry-run     (بلا GPU/ComfyUI، لاختبار المسار)
"""
import argparse
import json
import logging
import os
import random
import shlex
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path

import requests
from PIL import Image

import pipeline
from comfy import ComfyClient

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent  # C:\\Sawwerha
IS_WINDOWS = os.name == "nt"
AGENT_VERSION = "2026.12.16-11"
DEFAULT_REPO = "hamadomran7-gif/sawwerha"
LIGHTNING_LORA = "Qwen-Image-Edit-Lightning-8steps-V1.0-bf16.safetensors"
LIGHTNING_URL = "https://huggingface.co/lightx2v/Qwen-Image-Lightning/resolve/main/" + LIGHTNING_LORA
# خيارات ComfyUI المستقرة على 4090: «Dynamic VRAM» علّق تهيئة النموذج 5.5 دقائق في 2026-11-02،
# والذاكرة المثبّتة (26 GB) تضغط على ذاكرة النظام. الوضع التقليدي يحمّل النموذج كاملاً ثم يولّد بـ ~3 ث/خطوة.
COMFY_FLAGS = ["--disable-dynamic-vram", "--disable-pinned-memory"]
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", handlers=[logging.StreamHandler(sys.stdout), logging.FileHandler(HERE / "agent.log", encoding="utf-8")])
log = logging.getLogger("sawwerha")


class Worker:
    """عميل واجهة البوت."""

    def __init__(self, base: str, token: str):
        self.base = base.rstrip("/")
        self.h = {"Authorization": f"Bearer {token}"}

    def heartbeat(self):
        r = requests.post(f"{self.base}/api/heartbeat", headers=self.h, timeout=30)
        r.raise_for_status()
        return r.json()

    def next_job(self):
        r = requests.get(f"{self.base}/api/jobs/next", headers=self.h, timeout=30)
        r.raise_for_status()
        return r.json().get("job")

    def download(self, key: str, dest: Path) -> Path:
        r = requests.get(f"{self.base}/api/media/{key}", headers=self.h, timeout=120)
        r.raise_for_status()
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(r.content)
        return dest

    def upload(self, job_id: int, name: str, path: Path) -> str:
        with open(path, "rb") as f:
            r = requests.put(f"{self.base}/api/jobs/{job_id}/outputs/{name}", headers={**self.h, "Content-Type": "image/jpeg"}, data=f, timeout=300)
        r.raise_for_status()
        return r.json()["key"]

    def complete(self, job_id: int, keys: list):
        r = requests.post(f"{self.base}/api/jobs/{job_id}/complete", headers=self.h, json={"outputs": keys}, timeout=600)
        r.raise_for_status()
        return r.json()

    def fail(self, job_id: int, error: str):
        requests.post(f"{self.base}/api/jobs/{job_id}/fail", headers=self.h, json={"error": error[:500]}, timeout=30)


# ------------------------------------------------------------ التحديث الذاتي
def _norm(b: bytes) -> bytes:
    return b.replace(b"\r\n", b"\n")


def self_update(cfg: dict) -> bool:
    """يزامن ملفات الوكيل مع مستودع GitHub (agent/manifest.json).
    يتحقق من صلاحية كل ملف قبل استبداله، ويثبّت المتطلبات إن تغيّرت.
    يعيد True إن تغيّر شيء (فيُعاد تشغيل الوكيل ليعمل بالكود الجديد)."""
    if not cfg.get("auto_update", True):
        return False
    repo = cfg.get("repo", DEFAULT_REPO)
    branch = cfg.get("branch", "main")
    base = f"https://raw.githubusercontent.com/{repo}/{branch}/"
    try:
        r = requests.get(base + "agent/manifest.json", params={"t": int(time.time())}, timeout=30)
        r.raise_for_status()
        files = r.json()["files"]
    except Exception as e:  # noqa: BLE001
        log.warning("update check failed: %s", e)
        return False
    changed = []
    for src, dst in files.items():
        local = (ROOT / dst).resolve()
        if ROOT.resolve() not in local.parents:
            log.warning("update: refusing path outside %s: %s", ROOT, dst)
            continue
        try:
            g = requests.get(base + src, params={"t": int(time.time())}, timeout=60)
            g.raise_for_status()
            data = g.content
            if src.endswith(".py"):
                compile(data.decode("utf-8"), src, "exec")
            elif src.endswith(".json"):
                json.loads(data.decode("utf-8-sig"))
        except Exception as e:  # noqa: BLE001
            log.warning("update: skip %s (%s)", src, e)
            continue
        old = local.read_bytes() if local.exists() else None
        if old is not None and _norm(old) == _norm(data):
            continue
        local.parent.mkdir(parents=True, exist_ok=True)
        tmp = local.with_name(local.name + ".new")
        tmp.write_bytes(data)
        os.replace(tmp, local)
        changed.append(dst)
    if not changed:
        return False
    log.info("updated from %s@%s: %s", repo, branch, ", ".join(changed))
    if any(c.endswith("requirements.txt") for c in changed):
        log.info("installing requirements…")
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-r", str(HERE / "requirements.txt")], timeout=3600, check=False)
        except Exception as e:  # noqa: BLE001
            log.warning("pip install failed: %s", e)
    return True


# ------------------------------------------------------------ مراقبة ComfyUI
PS_KILL_LOOP = ("Get-CimInstance Win32_Process -Filter \"Name='cmd.exe'\" | Where-Object { $_.CommandLine -like '*run_comfy.bat*' } "
                "| ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $_.ProcessId }")
# مقيّد باسم المفسّر (python.exe أو نسخته ComfyUI.exe لتقاسم الكرت): بدونه يطابق النمطُ سطرَ أوامر PowerShell نفسه فيوقف نفسه قبل ComfyUI.
PS_KILL_COMFY = ("Get-CimInstance Win32_Process -Filter \"Name='python.exe' OR Name='ComfyUI.exe'\" | Where-Object { $_.CommandLine -like '*ComfyUI\\main.py*' } "
                 "| ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $_.ProcessId }")
PS_COUNT_LOOP = ("(Get-CimInstance Win32_Process -Filter \"Name='cmd.exe'\" | Where-Object { $_.CommandLine -like '*run_comfy.bat*' } "
                 "| Measure-Object).Count")


def _ps(cmd: str) -> str:
    r = subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, timeout=60)
    return (r.stdout or "").strip()


def comfy_bat(cfg: dict) -> Path:
    return Path(cfg.get("comfy_bat") or (ROOT / "run_comfy.bat"))


def start_comfy(bat: Path) -> None:
    """يشغّل run_comfy.bat في نافذة مصغّرة لا تسرق التركيز من المستخدم."""
    si = subprocess.STARTUPINFO()
    si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
    si.wShowWindow = 7  # SW_SHOWMINNOACTIVE
    subprocess.Popen(["cmd.exe", "/c", str(bat)], cwd=str(bat.parent), creationflags=subprocess.CREATE_NEW_CONSOLE, startupinfo=si, close_fds=True)


def patch_comfy_bat(text: str, flags: list):
    """يضيف الخيارات الناقصة إلى سطر تشغيل main.py. يعيد النص الجديد أو None إن لم يلزم تغيير."""
    lines = text.splitlines(keepends=True)
    for i, line in enumerate(lines):
        body = line.rstrip("\r\n")
        head = body.lstrip().lower()
        if "main.py" not in body or head.startswith(("rem ", "::", "echo ")):
            continue
        missing = [f for f in flags if f not in body.split()]
        if not missing:
            return None
        lines[i] = body + " " + " ".join(missing) + (line[len(body):] or "\r\n")
        return "".join(lines)
    return None


def ensure_comfy_launcher(cfg: dict, comfy, ps=None, starter=None) -> bool:
    """يضمن أن run_comfy.bat يشغّل ComfyUI بالخيارات المستقرة؛ إن عدّله أعاد تشغيل ComfyUI.
    لا يعمل إلا على ويندوز ولا يقاطع طلباً قيد التنفيذ. يعيد True إن أعاد التشغيل."""
    if comfy is None or cfg.get("dry_run") or (os.name != "nt" and ps is None):
        return False
    ps = ps or _ps
    starter = starter or start_comfy
    bat = comfy_bat(cfg)
    if not bat.exists():
        log.warning("launcher: %s not found", bat)
        return False
    text = bat.read_bytes().decode("latin-1")
    new = patch_comfy_bat(text, list(cfg.get("comfy_flags", COMFY_FLAGS)))
    if new is None:
        return False
    if comfy.busy():
        log.info("launcher: ComfyUI busy — flags applied at next agent start")
        return False
    tmp = bat.with_name(bat.name + ".new")
    tmp.write_bytes(new.encode("latin-1"))
    loops = ps(PS_KILL_LOOP)
    procs = ps(PS_KILL_COMFY)
    os.replace(tmp, bat)
    time.sleep(3)
    starter(bat)
    log.warning("launcher: ComfyUI restarted with %s (stopped loop=%s comfy=%s)", " ".join(cfg.get("comfy_flags", COMFY_FLAGS)), loops or "-", procs or "-")
    deadline = time.time() + 300
    while time.time() < deadline and not comfy.alive():
        time.sleep(5)
    return True


def restart_comfy(cfg: dict = None, ps=None, starter=None) -> bool:
    """يوقف عملية ComfyUI المتجمّدة؛ حلقة run_comfy.bat تعيد تشغيلها بعد 30 ثانية،
    وإن لم تكن الحلقة تعمل أصلاً يشغّلها من جديد."""
    if os.name != "nt" and ps is None:
        return False
    ps = ps or _ps
    starter = starter or start_comfy
    try:
        stopped = ps(PS_KILL_COMFY)
        log.warning("ComfyUI watchdog: stopped %s", stopped or "nothing")
        if ps(PS_COUNT_LOOP) in ("", "0"):
            bat = comfy_bat(cfg or {})
            if bat.exists():
                starter(bat)
                log.warning("ComfyUI watchdog: started %s", bat)
        return True
    except Exception as e:  # noqa: BLE001
        log.warning("ComfyUI watchdog failed: %s", e)
        return False


# ------------------------------------------------------------ تقاسم الكرت مع Salad
# القرار 13 في «لوحة الوكيل» (نتيجة مراجعته 25 نوفمبر 2026): Salad يعمل ما دام لا طلب لصوّرها، ويتوقف أثناء
# الإنتاج ثم يعود، ووكيل الإنتاج يبقى يعمل. ومن توثيق Salad (support.salad.com، قُرئ 25 نوفمبر 2026): لا يأخذ
# Salad وظيفة إن وجد ذاكرة الكرت مشغولة، ويوقف وظائف الكرت حين يرى برنامجاً من «قائمة العمليات الكثيفة» باسم
# ملفه (فيها ComfyUI.exe، لا python.exe)، ويستأنف حين يُغلق. فحين يعمل Salad على الجهاز: يُغلق ComfyUI بعد مهلة
# خمول، ويُشغَّل عند وصول طلب بنسخة من مفسّره باسم ComfyUI.exe فيوقف Salad وظيفته ويحرّر الذاكرة قبل التوليد.
# gpu_share في config.json: "auto" (الافتراضي: حين يعمل Salad) أو "on" أو "off" (السلوك السابق كما هو).
PS_COUNT_SALAD = ("(Get-CimInstance Win32_Process | Where-Object { $_.Name -like 'Salad*' -or $_.ExecutablePath -like '*\\Salad\\*' } "
                  "| Measure-Object).Count")
NAMED_COMFY = "ComfyUI.exe"
SHARE_OFF = ("off", "false", "0", "no")
SHARE_ON = ("on", "true", "1", "yes")


def comfy_command(text: str):
    """من نص run_comfy.bat: (مجلد التشغيل، أمر main.py قائمةً)، أو (None, None) إن لم يوجد."""
    cwd = None
    for line in text.splitlines():
        body = line.strip()
        head = body.lower()
        if not body or head.startswith(("rem ", "::", "echo ", "@echo")):
            continue
        if head.startswith("cd "):
            rest = body[3:].strip()
            if rest.lower().startswith("/d "):
                rest = rest[3:].strip()
            cwd = rest.strip('"')
        elif "main.py" in body:
            return cwd, [p.strip('"') for p in shlex.split(body, posix=False)]
    return None, None


def _native(p: str) -> str:
    return p if os.sep == "\\" else p.replace("\\", "/")


def named_comfy_exe(cwd: str, exe: str, name: str = NAMED_COMFY) -> Path:
    """نسخة من مفسّر ComfyUI (python.exe) باسم يعرفه Salad، في مجلده نفسه فيجد مكتباته وملف ._pth."""
    src = Path(_native(exe))
    if not src.is_absolute():
        src = Path(_native(cwd)) / src
    if src.name.lower() == name.lower():
        return src
    dst = src.with_name(name)
    if not dst.exists() or dst.stat().st_size != src.stat().st_size:
        shutil.copy2(src, dst)
    return dst


def spawn_minimized(args: list, cwd: str) -> None:
    si = subprocess.STARTUPINFO()
    si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
    si.wShowWindow = 7  # SW_SHOWMINNOACTIVE
    subprocess.Popen(args, cwd=cwd, creationflags=subprocess.CREATE_NEW_CONSOLE, startupinfo=si, close_fds=True)


def start_comfy_named(cfg: dict, spawner=None) -> bool:
    """يشغّل ComfyUI مرة واحدة (بلا حلقة run_comfy.bat) بالخيارات نفسها وباسم ComfyUI.exe."""
    bat = comfy_bat(cfg)
    if not bat.exists():
        return False
    cwd, cmd = comfy_command(bat.read_bytes().decode("latin-1"))
    if not cwd or not cmd:
        return False
    exe = named_comfy_exe(cwd, cmd[0], cfg.get("share_comfy_name", NAMED_COMFY))
    (spawner or spawn_minimized)([str(exe), *cmd[1:]], _native(cwd))
    return True


class GpuShare:
    """parked = ComfyUI مغلق عمداً ليأخذ Salad الكرت؛ يُعاد عند أول طلب، أو بحلقته المعتادة إن توقف Salad."""

    def __init__(self, cfg: dict, comfy, ps=None, starter=None, named=None, clock=None, sleep=None):
        self.cfg = cfg
        self.comfy = comfy
        self.mode = str(cfg.get("gpu_share", "auto")).strip().lower()
        self.idle_s = 60 * float(cfg.get("share_idle_minutes", 10))
        self.check_s = float(cfg.get("share_check_seconds", 60))
        self.start_s = float(cfg.get("share_start_wait_seconds", 300))
        self.vram_s = float(cfg.get("share_vram_wait_seconds", 180))
        self.min_free = float(cfg.get("share_min_free_gb", 16)) * (1 << 30)
        self.ps = ps or _ps
        self.starter = starter or start_comfy
        self.named = named or start_comfy_named
        self.clock = clock or time.time
        self.sleep = sleep or time.sleep
        self.parked = False
        self.salad = False
        self.checked = None
        self.last_work = self.clock()

    def active(self) -> bool:
        if self.mode in SHARE_OFF:
            return False
        if self.mode in SHARE_ON:
            return True
        now = self.clock()
        if self.checked is None or now - self.checked >= self.check_s:
            self.checked = now
            try:
                running = int((self.ps(PS_COUNT_SALAD) or "0").strip() or "0") > 0
            except Exception as e:  # noqa: BLE001
                log.warning("gpu share: Salad check failed: %s", e)
                running = self.salad
            if running != self.salad:
                log.warning("gpu share: Salad %s", "is running — ComfyUI closes when idle" if running else "is not running — ComfyUI stays loaded")
            self.salad = running
        return self.salad

    def touch(self) -> None:
        self.last_work = self.clock()

    def adopt(self) -> None:
        """عند بدء الوكيل: ComfyUI مغلق وSalad يعمل يعني أنه مركون، فلا يعيده المراقب بعد 10 دقائق."""
        if not self.parked and self.active() and not self.comfy.alive():
            self.parked = True
            log.warning("gpu share: Salad is running and ComfyUI is closed — starting parked")

    def maybe_park(self) -> bool:
        if self.parked or not self.active() or self.clock() - self.last_work < self.idle_s:
            return False
        if self.comfy.busy():
            self.touch()
            return False
        loops = self.ps(PS_KILL_LOOP)
        procs = self.ps(PS_KILL_COMFY)
        self.parked = True
        log.warning("gpu share: no job for %.0f min — ComfyUI closed so Salad can use the GPU (loop=%s comfy=%s)",
                    (self.clock() - self.last_work) / 60, loops or "-", procs or "-")
        return True

    def _wait(self, cond, seconds: float) -> bool:
        deadline = self.clock() + seconds
        while True:
            if cond():
                return True
            if self.clock() >= deadline:
                return False
            self.sleep(5)

    def unpark(self, reason: str, named: bool = True) -> bool:
        t0 = self.clock()
        ok = False
        if named:
            try:
                ok = bool(self.named(self.cfg))
            except Exception as e:  # noqa: BLE001
                log.warning("gpu share: %s start failed: %s", NAMED_COMFY, e)
            if ok and not self._wait(self.comfy.alive, self.start_s):
                self.ps(PS_KILL_COMFY)
                ok = False
        if not ok:
            bat = comfy_bat(self.cfg)
            if bat.exists():
                self.starter(bat)
                ok = self._wait(self.comfy.alive, self.start_s)
        self.parked = False
        if ok and named and not self._wait(lambda: (self.comfy.vram_free() or 0) >= self.min_free, self.vram_s):
            log.warning("gpu share: GPU memory still in use after %.0fs — producing anyway", self.vram_s)
        self.touch()
        log.warning("gpu share: ComfyUI %s for %s after %.0fs", "up" if ok else "NOT up", reason, self.clock() - t0)
        return ok

    def resume_if_inactive(self) -> None:
        if self.parked and not self.active():
            self.unpark("Salad stopped", named=False)

    def safe(self, op: str, *a):
        """خطأ في التقاسم لا يوقف الإنتاج: يُسجَّل ويعود الوكيل إلى سلوكه السابق حتى إعادة تشغيله."""
        try:
            return getattr(self, op)(*a)
        except Exception as e:  # noqa: BLE001
            log.warning("gpu share: %s failed (%s) — sharing off until the agent restarts", op, e)
            self.mode = "off"
            self.parked = False
            return False


# ------------------------------------------------------------ Lightning LoRA
_lightning = {"name": None, "downloading": False}


def lightning_name(cfg: dict, comfy):
    """اسم ملف Lightning إن كان ComfyUI يراه؛ وإلا يبدأ تنزيله في الخلفية مرة واحدة."""
    # معطّل افتراضياً: تطبيق LoRA على نموذج fp8 بحجم 20 GB جمّد ComfyUI (نفاد الذاكرة) في اختبار 2026-11-02.
    # يُفعَّل بـ "lightning": true في config.json بعد التحقق من الذاكرة.
    if comfy is None or not cfg.get("lightning", False):
        return None
    name = cfg.get("lightning_lora", LIGHTNING_LORA)
    try:
        if name in comfy.loras():
            _lightning["name"] = name
            return name
    except Exception as e:  # noqa: BLE001
        log.warning("lora list failed: %s", e)
        return None
    if not _lightning["downloading"]:
        _lightning["downloading"] = True
        threading.Thread(target=_download_lightning, args=(cfg, comfy, name), daemon=True).start()
    return None


def _download_lightning(cfg: dict, comfy, name: str):
    try:
        folder = comfy.folder("loras")
        if not folder:
            raise RuntimeError("ComfyUI loras folder unknown")
        dest = Path(folder) / name
        part = dest.with_name(dest.name + ".part")
        url = cfg.get("lightning_url", LIGHTNING_URL)
        log.info("downloading Lightning LoRA → %s", dest)
        with requests.get(url, stream=True, timeout=60) as r:
            r.raise_for_status()
            with open(part, "wb") as f:
                for chunk in r.iter_content(chunk_size=8 * 1024 * 1024):
                    f.write(chunk)
        os.replace(part, dest)
        log.info("Lightning LoRA ready (%.0f MB)", dest.stat().st_size / 1e6)
    except Exception as e:  # noqa: BLE001
        log.warning("Lightning download failed: %s", e)
    finally:
        _lightning["downloading"] = False


def produce(job: dict, cfg: dict, worker: Worker, comfy) -> list:
    """ينتج كل صور الطلب ويعيد مفاتيح R2 بعد الرفع."""
    work = Path(cfg.get("work_dir", "./work")) / f"job_{job['id']}"
    work.mkdir(parents=True, exist_ok=True)
    dry = cfg.get("dry_run", False)
    out_size = int(cfg.get("output_size", 2000))
    life_size = int(cfg.get("lifestyle_size", 1328))
    per_product = int(job.get("outputs_per_product", 3))
    is_sample = job["kind"] == "sample"
    lora = None if dry else lightning_name(cfg, comfy)
    steps = int(cfg.get("lightning_steps", 8)) if lora else int(cfg.get("steps", 20))
    log.info("scenes via %s (%s steps)", "Lightning" if lora else "standard workflow", steps)
    keys = []

    # المرحلة أ: القصّ لكل المنتجات أولاً، ثم تحرير ذاكرة كرت الشاشة لـ ComfyUI
    cuts = []
    for idx, key in enumerate(job["inputs"], start=1):
        src = worker.download(key, work / f"in_{idx}{Path(key).suffix or '.jpg'}")
        cuts.append(pipeline.cutout(Image.open(src), dry_run=dry))
    pipeline.release_cutout()

    for idx, cut in enumerate(cuts, start=1):
        # 1) الصورة البيضاء (دائماً أولى الصور)
        white = pipeline.white_background(cut, size=out_size)
        white_path = pipeline.save_jpeg(white, str(work / f"p{idx}_white_1.jpg"))
        outputs = [white_path]
        if per_product >= 6:
            # نسخة ثانية مضبوطة لنون: المنتج ~80% من الإطار (هامش 10% أعلى وأسفل كما توصي نون)،
            # بينما الأولى 85% كما تشترط أمازون. كلتاهما خلفية بيضاء نقية بلا ظل.
            noon = pipeline.white_background(cut, size=out_size, fill=0.80)
            outputs.append(pipeline.save_jpeg(noon, str(work / f"p{idx}_white_noon.jpg")))

        # 2) المشاهد
        tagged = {}
        n_scenes = per_product - len(outputs)
        seed_base = random.randint(1, 10**9)
        for v in range(n_scenes):
            seed = seed_base + v
            scene = None
            conn_errors = 0
            if not dry and cfg.get("edit_mode", "edit") == "edit" and comfy is not None:
                for attempt in range(3):
                    try:
                        cand = pipeline.edit_scene(comfy, cut, job["category"], v, life_size, seed + attempt * 101, steps=steps, revision_note=job.get("revision_note"), prefix=f"job{job['id']}_p{idx}_s{v}", lora=lora, work_dir=str(work), canvas=int(cfg.get("scene_canvas", 1024)))
                        ok, why = pipeline.quality_ok(cand)
                        if ok:
                            scene = cand
                            break
                        log.warning("quality check failed (%s), retrying", why)
                    except requests.RequestException as e:
                        conn_errors += 1
                        log.warning("ComfyUI unreachable (attempt %s): %s", attempt + 1, e)
                        time.sleep(10)
                    except Exception as e:  # noqa: BLE001
                        log.warning("edit_scene failed (attempt %s): %s", attempt + 1, e)
                if conn_errors >= 3:
                    # لا نسلّم مشاهد بديلة ضعيفة لأن ComfyUI متوقف: يعود الطلب للطابور
                    raise RuntimeError("ComfyUI unavailable — job requeued")
            # المشهد الذي ولّد النموذج خلفيته يُوسَم TrainedAlgorithmicMedia كما تطلب Google Merchant Center،
            # والبديل المتدرّج بلا نموذج توليدي بلا وسم. التراجع: "iptc_ai_tag": false في config.json.
            source = pipeline.AI_DIGITAL_SOURCE if scene is not None and cfg.get("iptc_ai_tag", True) else None
            if scene is None:
                scene = pipeline.composite_scene(cut, life_size, seed)
            path = pipeline.save_jpeg(scene, str(work / f"p{idx}_life_{v + 1}.jpg"), digital_source=source)
            outputs.append(path)
            if source:
                tagged[path] = source

        # 3) علامة مائية للعينات المجانية فقط (ويبقى الوسم في المشهد الموسوم)
        if is_sample and cfg.get("watermark_samples", True):
            for p in outputs:
                pipeline.save_jpeg(pipeline.watermark(Image.open(p), cfg.get("watermark_text", "Sawwerha")), p, digital_source=tagged.get(p))

        for p in outputs:
            keys.append(worker.upload(job["id"], Path(p).name, Path(p)))
    return keys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(HERE / "config.json"))
    ap.add_argument("--once", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    cfg = json.loads(Path(args.config).read_text(encoding="utf-8-sig"))
    if args.dry_run:
        cfg["dry_run"] = True
    while str(cfg.get("worker_url", "")).startswith("REPLACE") or str(cfg.get("agent_token", "")).startswith("REPLACE"):
        log.warning("config.json not configured yet (worker_url/agent_token) — waiting 5 min")
        if args.once:
            return
        time.sleep(300)
        cfg = json.loads(Path(args.config).read_text(encoding="utf-8-sig"))
    if not args.once and self_update(cfg):
        log.info("restarting with updated code")
        sys.exit(0)
    worker = Worker(cfg["worker_url"], cfg["agent_token"])
    comfy = None if cfg.get("dry_run") else ComfyClient(cfg.get("comfy_url", "http://127.0.0.1:8188"))
    poll = int(cfg.get("poll_seconds", 20))
    update_every = 60 * int(cfg.get("update_check_minutes", 30))
    last_update_check = time.time()
    last_rev = None
    down_since = None
    last_restart = 0.0
    log.info("agent %s started (dry_run=%s)", AGENT_VERSION, cfg.get("dry_run", False))
    if not args.once:
        try:
            ensure_comfy_launcher(cfg, comfy)
        except Exception as e:  # noqa: BLE001
            log.warning("launcher check failed: %s", e)
    if comfy is not None and cfg.get("lightning", False) and comfy.alive():
        lightning_name(cfg, comfy)  # يبدأ تنزيل Lightning مبكراً إن لم يكن موجوداً
    share = None
    if comfy is not None and not args.once and IS_WINDOWS and str(cfg.get("gpu_share", "auto")).strip().lower() not in SHARE_OFF:
        share = GpuShare(cfg, comfy)
        share.safe("adopt")

    while True:
        try:
            hb = worker.heartbeat()
            rev = hb.get("agent_rev")
            due = time.time() - last_update_check > update_every
            if not args.once and ((rev and last_rev and rev != last_rev) or due):
                last_update_check = time.time()
                if self_update(cfg):
                    log.info("restarting with updated code")
                    sys.exit(0)
            last_rev = rev or last_rev
            if hb.get("paused"):
                log.info("service paused by owner")
                if args.once:
                    return
                time.sleep(poll)
                continue
            if share is not None:
                share.safe("resume_if_inactive")
            parked = share is not None and share.parked
            if comfy is not None and not parked and not comfy.alive():
                down_since = down_since or time.time()
                down_min = (time.time() - down_since) / 60
                log.warning("ComfyUI not reachable at %s for %.0f min — waiting", cfg.get("comfy_url"), down_min)
                limit = float(cfg.get("comfy_watchdog_minutes", 10))
                if limit > 0 and down_min >= limit and time.time() - last_restart > 1800:
                    last_restart = time.time()
                    restart_comfy(cfg)
                time.sleep(poll)
                continue
            down_since = None
            job = worker.next_job()
            if not job:
                if share is not None:
                    share.safe("maybe_park")
                if args.once:
                    log.info("no jobs")
                    return
                time.sleep(poll)
                continue
            log.info("job #%s kind=%s category=%s inputs=%s", job["id"], job["kind"], job["category"], len(job["inputs"]))
            if share is not None and share.parked:
                share.safe("unpark", f"job #{job['id']}")
            started = time.time()
            try:
                keys = produce(job, cfg, worker, comfy)
                res = worker.complete(job["id"], keys)
                log.info("job #%s delivered in %.0fs → %s", job["id"], time.time() - started, res)
            except Exception as e:  # noqa: BLE001
                log.exception("job #%s failed", job["id"])
                worker.fail(job["id"], str(e))
            if share is not None:
                share.touch()
            if args.once:
                return
        except KeyboardInterrupt:
            return
        except Exception as e:  # noqa: BLE001
            log.error("loop error: %s", e)
            time.sleep(poll)


if __name__ == "__main__":
    main()
