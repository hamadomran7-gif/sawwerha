"""وسم IPTC DigitalSourceType في المشاهد المولّدة (Google Merchant Center، البند 168)."""
import io, sys, tempfile
from pathlib import Path
sys.path.insert(0, sys.argv[1])
import agent, pipeline, requests
from PIL import Image

agent.time.sleep = lambda s: None
tmp = Path(tempfile.mkdtemp())
AI = pipeline.AI_DIGITAL_SOURCE
assert AI == "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"

# 1) save_jpeg: بلا وسم افتراضياً، ومع الوسم XMP بعد JFIF والصورة نفسها
img = Image.effect_noise((640, 480), 50).convert("RGB")
plain = pipeline.save_jpeg(img, str(tmp / "plain.jpg"))
tagged = pipeline.save_jpeg(img, str(tmp / "tagged.jpg"), digital_source=AI)
assert pipeline.digital_source_type(plain) is None
assert pipeline.digital_source_type(tagged) == AI
p, t = Path(plain).read_bytes(), Path(tagged).read_bytes()
assert t[:2] == b"\xff\xd8" and t[2:4] == b"\xff\xe0", "JFIF يبقى أول مقطع"
app0_len = int.from_bytes(t[4:6], "big")
assert t[4 + app0_len:6 + app0_len] == b"\xff\xe1", "XMP بعد JFIF مباشرة"
assert len(t) - len(p) < 1024, len(t) - len(p)
a, b = Image.open(plain), Image.open(tagged)
a.load(); b.load()
assert a.size == b.size == (640, 480) and a.tobytes() == b.tobytes(), "البكسلات لا تتغير"
assert b"trainedAlgorithmicMedia" in b.info.get("xmp", b""), "Pillow يقرأ XMP"

# 2) with_xmp يستبدل XMP سابقاً ولا يكرّره، ويحفظ المقاطع الأخرى
again = pipeline.with_xmp(t, pipeline.xmp_packet("http://cv.iptc.org/newscodes/digitalsourcetype/compositeSynthetic"))
assert again.count(pipeline.XMP_HEADER) == 1
(tmp / "again.jpg").write_bytes(again)
assert pipeline.digital_source_type(str(tmp / "again.jpg")).endswith("/compositeSynthetic")
Image.open(tmp / "again.jpg").load()
try:
    pipeline.with_xmp(b"\x89PNG....", pipeline.xmp_packet(AI)); raise SystemExit("expected ValueError")
except ValueError:
    pass

# 3) produce: المشهد المولّد موسوم (وبعد العلامة المائية)، والأبيض والبديل المتدرّج بلا وسم
class W:
    def __init__(self): self.up = []
    def download(self, key, dest):
        Image.new("RGB", (400, 600), (240, 240, 240)).save(dest); return dest
    def upload(self, jid, name, path): self.up.append(name); return f"orders/{jid}/out/{name}"

pipeline.cutout = lambda img, dry_run=False: Image.new("RGBA", (300, 500), (200, 30, 30, 255))
work = tmp / "job_21"
for kind in ("sample", "package"):
    job = {"id": 21, "kind": kind, "category": "jewelry", "inputs": ["test/in/1.jpg"], "outputs_per_product": 3}
    pipeline.edit_scene = lambda *a, **k: Image.effect_noise((1328, 1328), 60).convert("RGB")
    w = W(); agent.produce(job, {"work_dir": str(tmp), "watermark_samples": True}, w, comfy=object())
    assert w.up == ["p1_white_1.jpg", "p1_life_1.jpg", "p1_life_2.jpg"], w.up
    assert pipeline.digital_source_type(str(work / "p1_white_1.jpg")) is None, kind
    for n in ("p1_life_1.jpg", "p1_life_2.jpg"):
        assert pipeline.digital_source_type(str(work / n)) == AI, (kind, n)
        Image.open(work / n).load()

# الجودة تفشل ثلاث مرات ← البديل المتدرّج بلا نموذج توليدي ← بلا وسم
pipeline.edit_scene = lambda *a, **k: Image.new("RGB", (100, 100), (0, 0, 0))
agent.produce(job, {"work_dir": str(tmp)}, W(), comfy=object())
assert pipeline.digital_source_type(str(work / "p1_life_1.jpg")) is None

# التراجع من config.json
pipeline.edit_scene = lambda *a, **k: Image.effect_noise((1328, 1328), 60).convert("RGB")
agent.produce(job, {"work_dir": str(tmp), "iptc_ai_tag": False}, W(), comfy=object())
assert pipeline.digital_source_type(str(work / "p1_life_1.jpg")) is None

# الوضع التجريبي (dry_run) لا يستدعي النموذج ← بلا وسم
agent.produce(job, {"work_dir": str(tmp), "dry_run": True}, W(), comfy=None)
assert pipeline.digital_source_type(str(work / "p1_life_2.jpg")) is None
print("iptc tests passed")
