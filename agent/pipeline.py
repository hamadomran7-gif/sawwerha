"""خط إنتاج الصور: قصّ المنتج ← خلفية بيضاء ← مشاهد لايف ستايل ← فحص جودة ← علامة مائية للعينات."""
import io
import json
import os
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageStat

HERE = Path(__file__).resolve().parent
PROMPTS = json.loads((HERE / "prompts.json").read_text(encoding="utf-8-sig"))
WORKFLOW_PATH = HERE.parent / "workflows" / "qwen_image_edit_api.json"
LIGHTNING_WORKFLOW_PATH = HERE.parent / "workflows" / "qwen_image_edit_lightning_api.json"
# وضع المنتج في لوحة المشهد بحسب الفئة (يُمرَّر إلى placement، وما لم يُذكر يبقى على الافتراضي).
# الأزياء: القطعة على مانيكان أو معلّقة تُكبَّر إلى 80% من ارتفاع اللوحة بهامش سفلي 10%. في العيّنة W10
# (عباية مفتوحة على مانيكان، 4 ديسمبر 2026) رسم النموذج عباية ثانية على علّاقة خلف القطعة المقفلة في مشهد
# الجدار الرملي والقطعة بارتفاع 58%، وبارتفاع 80% وهامش 10% لم يرسمها بالبذرة والبرومبت أنفسهما (docs/03).
PLACEMENT_BY_CATEGORY = {"fashion": {"height_frac": 0.80, "bottom": 0.10, "wide_bottom": 0.10}}


# ---------------------------------------------------------------- القصّ
_session = None


def _preload_cuda_libs() -> None:
    """يحمّل مكتبات CUDA/cuDNN المثبتة عبر pip (onnxruntime-gpu[cuda,cudnn]) ليعمل القصّ على كرت الشاشة.
    إن لم تتوفر يعمل onnxruntime على المعالج تلقائياً."""
    try:
        import onnxruntime as ort  # noqa: WPS433

        if hasattr(ort, "preload_dlls"):
            ort.preload_dlls()
    except Exception:  # noqa: BLE001
        pass


def cutout(img: Image.Image, dry_run: bool = False) -> Image.Image:
    """يعيد صورة RGBA للمنتج بلا خلفية (rembg + BiRefNet-general، ترخيص MIT)."""
    img = ImageOps.exif_transpose(img).convert("RGBA")
    if dry_run:
        return img
    global _session
    try:
        from rembg import new_session, remove  # noqa: WPS433
    except ImportError as e:  # pragma: no cover
        raise RuntimeError("rembg غير مثبت: pip install rembg[gpu]") from e
    if _session is None:
        _preload_cuda_libs()
        _session = new_session("birefnet-general")
    out = remove(img, session=_session, alpha_matting=False, post_process_mask=True)
    return out.convert("RGBA")


def release_cutout() -> None:
    """يحرّر جلسة BiRefNet (وذاكرة كرت الشاشة التي تحجزها) قبل توليد المشاهد في ComfyUI."""
    global _session
    if _session is not None:
        _session = None
        import gc  # noqa: WPS433

        gc.collect()


def _bbox_crop(rgba: Image.Image) -> Image.Image:
    bbox = rgba.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    return rgba.crop(bbox) if bbox else rgba


def white_background(rgba: Image.Image, size: int = 2000, fill: float = 0.85) -> Image.Image:
    """صورة أساسية بخلفية بيضاء نقية، المنتج يملأ ~85% من الإطار (شرط أمازون ونون)."""
    prod = _bbox_crop(rgba)
    w, h = prod.size
    scale = (size * fill) / max(w, h)
    prod = prod.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    canvas = Image.new("RGB", (size, size), (255, 255, 255))
    x = (size - prod.width) // 2
    y = (size - prod.height) // 2
    canvas.paste(prod, (x, y), prod)
    return canvas


# ---------------------------------------------------------------- المشاهد
def _gradient(size: int, seed: int) -> Image.Image:
    rnd = random.Random(seed)
    c1 = tuple(rnd.randint(170, 235) for _ in range(3))
    c2 = tuple(rnd.randint(60, 140) for _ in range(3))
    base = Image.new("RGB", (size, size), c1)
    draw = ImageDraw.Draw(base)
    for y in range(size):
        t = y / size
        col = tuple(int(c1[i] * (1 - t) + c2[i] * t) for i in range(3))
        draw.line([(0, y), (size, y)], fill=col)
    return base.filter(ImageFilter.GaussianBlur(2))


def composite_scene(rgba: Image.Image, size: int, seed: int) -> Image.Image:
    """بديل آمن: المنتج الحقيقي فوق خلفية مولّدة (أو متدرجة في الوضع التجريبي) مع ظل ناعم."""
    bg = _gradient(size, seed)
    prod = _bbox_crop(rgba)
    w, h = prod.size
    scale = (size * 0.62) / max(w, h)
    prod = prod.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    x = (size - prod.width) // 2
    y = int(size * 0.66) - prod.height
    shadow = Image.new("RGBA", bg.size, (0, 0, 0, 0))
    sh = Image.new("RGBA", prod.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 120), (0, 0), prod)
    shadow.paste(sh, (x + 10, y + 16), sh)
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    out = bg.convert("RGBA")
    out.alpha_composite(shadow)
    out.paste(prod, (x, y), prod)
    return out.convert("RGB")


def scene_prompt(category: str, variant: int, revision_note: str | None = None) -> str:
    cats = PROMPTS["categories"]
    scenes = cats.get(category) or cats["other"]
    base = scenes[variant % len(scenes)]
    extra = f" Customer request: {revision_note}." if revision_note else ""
    return f"{base}{extra} {PROMPTS['keep']}"


def enclosed_holes(alpha: Image.Image, thresh: int = 8):
    """فتحات القطعة: البكسلات الشفافة التي لا تتصل بحافة اللوحة (داخل الخاتم أو السوار أو مقبض الحقيبة).
    يعيد قناع L بقيمة 255 في الفتحات، أو None إن لم تكن فيها فتحات.
    في العيّنة W12 (خاتم مفرّغ، 11 ديسمبر 2026) كانت الفتحة شفافة فدخلت قناع التوليد (LoadImage يجعل القناع 1 − alpha)،
    فرسم النموذج فيها خاتماً ثانياً في المشاهد الأربعة (docs/03)."""
    solid = alpha.point(lambda a: 0 if a <= thresh else 255)
    box = solid.getbbox()
    if box is None:
        return None
    # يكفي إطار القطعة بحاشية شفافة بكسلاً واحداً: كل ما خارج الإطار شفاف متصل بالحافة (والملء بلغة Python أبطأ على اللوحة كلها)
    x0, y0, x1, y1 = box
    pad = Image.new("L", (x1 - x0 + 2, y1 - y0 + 2), 255)
    pad.paste(ImageChops.invert(solid.crop(box)), (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 0)  # الشفاف المتصل بالحاشية يصير 0، فلا يبقى 255 إلا في الفتحات
    inner = pad.crop((1, 1, x1 - x0 + 1, y1 - y0 + 1))
    if inner.getbbox() is None:
        return None
    holes = Image.new("L", alpha.size, 0)
    holes.paste(inner, (x0, y0))
    return holes


def placement(cut: Image.Image, canvas: int = 1024, height_frac: float = 0.58, width_frac: float = 0.62, bottom: float = 0.14, grey: int = 128,
              wide_width_frac: float = 0.88, wide_bottom: float = 0.20):
    """يضع المنتج الحقيقي أسفل منتصف لوحة رمادية محايدة.
    يعيد (png_rgba للنموذج: RGB = المنتج فوق الرمادي، alpha = المنتج وفتحاته) و(طبقة المنتج RGBA بالحجم نفسه).
    فتحات القطعة (enclosed_holes) معتمة رمادية في صورة النموذج فتخرج من قناع التوليد، وتملؤها fill_holes بعد التوليد.
    القطعة العريضة (يحدّها العرض لا الارتفاع، كالخاتم والسوار) تُكبَّر إلى wide_width_frac من عرض اللوحة بهامش سفلي wide_bottom:
    في الطلب التجريبي 8 (خاتم، 29 نوفمبر 2026) رسم النموذج خاتماً ثانياً خلف الخاتم المقفل في 3 مشاهد من 4 والخاتم بعرض 62%،
    وبعرض 88% وهامش 20% لم يرسمه في مشهدي المخمل والرخام بالبذور والبرومبت أنفسها (docs/03)."""
    prod = _bbox_crop(cut.convert("RGBA"))
    w, h = prod.size
    if canvas * width_frac / w < canvas * height_frac / h:
        width_frac, bottom = wide_width_frac, wide_bottom
    scale = min(canvas * height_frac / h, canvas * width_frac / w)
    pw, ph = max(1, int(w * scale)), max(1, int(h * scale))
    prod = prod.resize((pw, ph), Image.LANCZOS)
    x = (canvas - pw) // 2
    y = max(0, canvas - int(canvas * bottom) - ph)
    layer = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    layer.paste(prod, (x, y), prod)
    rgb = Image.new("RGB", (canvas, canvas), (grey, grey, grey))
    rgb.paste(prod, (x, y), prod)
    png = rgb.copy()
    alpha = layer.getchannel("A")
    holes = enclosed_holes(alpha)
    png.putalpha(ImageChops.lighter(alpha, holes) if holes else alpha)
    return png, layer


def _grow(mask: Image.Image, px: int) -> Image.Image:
    for _ in range(px):
        mask = mask.filter(ImageFilter.MaxFilter(3))
    return mask


def _fill_pyramid(rgb: Image.Image, known: Image.Image, horizontal: bool = False):
    """هرم دفع وسحب يملأ المجهول (known = 0) من متوسطات المعروف حوله. المستويات بقيم مضروبة في alpha ("RGBa")، والسحب بلا قسمة
    (المعروف فوق المكبَّر من المستوى الأعلى)، والقسمة مرة واحدة في أعلى الهرم بمتوسطات عشرية من الدقة الكاملة، فلا يتضخم خطأ
    التقريب حيث المعروف قليل. horizontal: من الصف نفسه وحده. يعيد (المملوء RGB، وقناع L بقيمة 255 حيث وُجد معروف يُملأ منه)."""
    base = rgb.convert("RGBA")
    base.putalpha(known)
    pre = base.convert("RGBa")
    levels = [pre]
    while levels[-1].getchannel(3).getextrema()[0] < 255 and (levels[-1].width > 1 or (not horizontal and levels[-1].height > 1)):
        w, h = levels[-1].size
        levels.append(levels[-1].resize((max(1, (w + 1) // 2), h if horizontal else max(1, (h + 1) // 2)), Image.BOX))
    size = levels[-1].size
    means = [band.convert("F").resize(size, Image.BOX).load() for band in pre.split()]
    filled = Image.new("RGB", size, (128, 128, 128))
    covered = Image.new("L", size, 0)
    dst, cov = filled.load(), covered.load()
    for y in range(size[1]):
        for x in range(size[0]):
            a = means[3][x, y]
            if a > 0.5:
                dst[x, y] = tuple(min(255, int(means[i][x, y] * 255 / a + 0.5)) for i in range(3))
                cov[x, y] = 255
    for lev in reversed(levels[:-1]):
        r, g, b, a = lev.split()
        rest = ImageChops.invert(a)
        up = filled.resize(lev.size, Image.BILINEAR)
        filled = ImageChops.add(Image.merge("RGB", (r, g, b)), ImageChops.multiply(up, Image.merge("RGB", (rest, rest, rest))))
    return filled, covered.resize(rgb.size, Image.NEAREST)


def _push_pull_fill(rgb: Image.Image, known: Image.Image) -> Image.Image:
    """ملء ناعم ثنائي الأبعاد يتصل بما حوله."""
    return _fill_pyramid(rgb, known)[0]


def _row_fill(rgb: Image.Image, known: Image.Image, smooth: int = 4) -> Image.Image:
    """ملء من المعروف في الصف نفسه وحده، ثم تليين عمودي خفيف: طبقات مشهد المنتج أفقية في الغالب (سطح وخلفه جدار أو خضرة)،
    فتمتد في الفتحة كما تمتد خلف القطعة. والصف الذي لا معروف فيه يُملأ ثنائياً."""
    filled, covered = _fill_pyramid(rgb, known, horizontal=True)
    w, h = rgb.size
    if smooth > 1:
        filled = filled.resize((w, max(1, h // smooth)), Image.BOX).resize((w, h), Image.BILINEAR)
    if covered.getextrema()[0] == 0:
        filled = Image.composite(filled, _push_pull_fill(rgb, known), covered)
    return filled


def fill_holes(generated: Image.Image, layer: Image.Image, grow: int = 3, margin: int = 8) -> Image.Image:
    """يملأ فتحات القطعة من خلفية المشهد المولَّد حولها، لا من القطعة: تُحجب القطعة وفتحاتها معاً (وحافة margin بكسلات)
    ثم تُملأ من المعروف في كل صف (_row_fill)، ويُستبدل الناتج في الفتحات وحدها (مع grow بكسلات داخل القطعة تغطيها restore_product).
    بُني على العيّنة W12 على الكرت (11 و13 ديسمبر 2026، docs/03): الفتحة المعتمة لم يرسم فيها النموذج نسخة ثانية في المشاهد
    الأربعة بالبذور التي رسمتها، والملء والخاتم ظاهر سحب لونه الذهبي إلى الفتحة؛ وفي مشهد الحجر البيج خلط الملء ثنائي الأبعاد
    خضرة الخلفية ببيج الحجر فخرج بنياً معتماً، والملء بالصف أظهر الحجر وحافته والخضرة خلفها. القطعة بلا فتحات تعود كما هي."""
    out = generated.convert("RGB")
    if out.size != layer.size:
        out = out.resize(layer.size, Image.LANCZOS)
    alpha = layer.getchannel("A")
    holes = enclosed_holes(alpha)
    if holes is None:
        return out
    piece = ImageChops.lighter(alpha.point(lambda a: 255 if a > 8 else 0), holes)
    filled = _row_fill(out, ImageChops.invert(_grow(piece, margin)))
    out.paste(filled, (0, 0), ImageChops.multiply(_grow(holes, grow), piece))
    return out


def restore_product(generated: Image.Image, layer: Image.Image) -> Image.Image:
    """يلصق بكسلات المنتج الأصلية فوق المشهد المولَّد: المنتج يبقى مطابقاً تماماً للصورة الحقيقية."""
    out = generated.convert("RGB")
    if out.size != layer.size:
        out = out.resize(layer.size, Image.LANCZOS)
    out.paste(layer.convert("RGB"), (0, 0), layer.getchannel("A"))
    return out


def edit_scene(comfy, cut: Image.Image, category: str, variant: int, size: int, seed: int, steps: int = 20, revision_note: str | None = None, prefix: str = "job", lora: str | None = None, work_dir: str | None = None, canvas: int = 1024) -> Image.Image:
    """مشهد تسويقي حول المنتج الحقيقي: Qwen-Image-Edit يولّد الخلفية فقط (inpaint)، والمنتج مقفل ثم يُعاد لصقه بدقة.
    مع lora (Lightning) يُستخدم سير العمل السريع (8 خطوات، cfg 1)."""
    use_lightning = bool(lora) and LIGHTNING_WORKFLOW_PATH.exists()
    path = LIGHTNING_WORKFLOW_PATH if use_lightning else WORKFLOW_PATH
    wf = json.loads(path.read_text(encoding="utf-8-sig"))
    wf.pop("_about", None)
    png, layer = placement(cut, canvas=canvas, **PLACEMENT_BY_CATEGORY.get(category, {}))
    place_path = str(Path(work_dir or ".") / f"{prefix}_place.png")
    png.save(place_path, "PNG")
    name = comfy.upload_image(place_path)
    raw = json.dumps(wf)
    if use_lightning:
        raw = raw.replace("{{LORA}}", lora)
    raw = raw.replace("{{IMAGE}}", name).replace("{{PROMPT}}", json.dumps(scene_prompt(category, variant, revision_note))[1:-1])
    raw = raw.replace("{{NEGATIVE}}", PROMPTS["negative"]).replace("\"{{SEED}}\"", str(seed)).replace("\"{{STEPS}}\"", str(steps)).replace("{{PREFIX}}", prefix)
    images = comfy.run(json.loads(raw))
    img = restore_product(fill_holes(Image.open(io.BytesIO(images[0])), layer), layer)
    if img.width != size:
        img = img.resize((size, int(img.height * size / img.width)), Image.LANCZOS)
    return img


# ---------------------------------------------------------------- الجودة
def quality_ok(img: Image.Image, min_side: int = 800) -> tuple[bool, str]:
    if min(img.size) < min_side:
        return False, f"small image {img.size}"
    stat = ImageStat.Stat(img.convert("L"))
    if stat.stddev[0] < 4:
        return False, "flat image"
    return True, "ok"


def watermark(img: Image.Image, text: str) -> Image.Image:
    out = img.convert("RGBA")
    layer = Image.new("RGBA", out.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    size = max(18, out.width // 36)
    try:
        font = ImageFont.truetype("arial.ttf", size)
    except OSError:
        font = ImageFont.load_default()
    pad = out.width // 50
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.rectangle([out.width - tw - pad * 2, out.height - th - pad * 2, out.width - pad // 2, out.height - pad // 2], fill=(0, 0, 0, 90))
    draw.text((out.width - tw - pad * 1.5, out.height - th - pad * 1.5), text, font=font, fill=(255, 255, 255, 230))
    out.alpha_composite(layer)
    return out.convert("RGB")


# ---------------------------------------------------------------- وسم الذكاء الاصطناعي (IPTC)
# صفحة «AI-generated content» في مركز مساعدة Google Merchant Center (قُرئت 15 ديسمبر 2026، البند 168):
# «All images created using generative AI must contain meta data indicating that the image was AI-generated
# by using the IPTC DigitalSourceType TrainedAlgorithmicMedia metadata tag.»
# فالمشهد الذي يولّد النموذج خلفيته يُحفظ بهذا الوسم في XMP، والصورة البيضاء (قصّ المنتج الحقيقي) والمشهد
# البديل المتدرّج (composite_scene، بلا نموذج توليدي) بلا وسم. القيمة رابط مفردات IPTC الرسمي.
AI_DIGITAL_SOURCE = "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"
XMP_HEADER = b"http://ns.adobe.com/xap/1.0/\x00"


def xmp_packet(digital_source: str) -> bytes:
    """حزمة XMP صغيرة فيها Iptc4xmpExt:DigitalSourceType وحدها."""
    return (
        '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>'
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" '
        f'Iptc4xmpExt:DigitalSourceType="{digital_source}"/>'
        '</rdf:RDF></x:xmpmeta><?xpacket end="w"?>'
    ).encode("utf-8")


def with_xmp(jpeg: bytes, packet: bytes) -> bytes:
    """يضع مقطع APP1 للـXMP بعد SOI ومقطع JFIF ‏(APP0)، ويحذف أي XMP سابق. الصورة نفسها لا تتغير."""
    if jpeg[:2] != b"\xff\xd8":
        raise ValueError("not a JPEG")
    payload = XMP_HEADER + packet
    if len(payload) + 2 > 0xFFFF:
        raise ValueError("XMP packet too large")
    app0, others, pos = [], [], 2
    while pos + 4 <= len(jpeg) and jpeg[pos] == 0xFF and (0xE0 <= jpeg[pos + 1] <= 0xEF or jpeg[pos + 1] == 0xFE):
        n = int.from_bytes(jpeg[pos + 2:pos + 4], "big")
        seg = jpeg[pos:pos + 2 + n]
        if jpeg[pos + 1] == 0xE0:
            app0.append(seg)
        elif not (jpeg[pos + 1] == 0xE1 and seg[4:4 + len(XMP_HEADER)] == XMP_HEADER):
            others.append(seg)
        pos += 2 + n
    xmp = b"\xff\xe1" + (len(payload) + 2).to_bytes(2, "big") + payload
    return jpeg[:2] + b"".join(app0) + xmp + b"".join(others) + jpeg[pos:]


def digital_source_type(path: str) -> str | None:
    """قيمة IPTC DigitalSourceType في XMP ملف JPEG، أو None إن لم يكن فيه XMP بها."""
    data = Path(path).read_bytes()
    pos = 2
    while pos + 4 <= len(data) and data[pos] == 0xFF and (0xE0 <= data[pos + 1] <= 0xEF or data[pos + 1] == 0xFE):
        n = int.from_bytes(data[pos + 2:pos + 4], "big")
        seg = data[pos + 4:pos + 2 + n]
        if data[pos + 1] == 0xE1 and seg.startswith(XMP_HEADER):
            text = seg[len(XMP_HEADER):].decode("utf-8", "replace")
            key = 'Iptc4xmpExt:DigitalSourceType="'
            i = text.find(key)
            return text[i + len(key):text.index('"', i + len(key))] if i >= 0 else None
        pos += 2 + n
    return None


def save_jpeg(img: Image.Image, path: str, quality: int = 92, digital_source: str | None = None) -> str:
    """يحفظ JPEG؛ ومع digital_source يضيف وسم IPTC DigitalSourceType في XMP (للمشاهد المولّدة)."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    buf = io.BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=quality, optimize=True)
    data = buf.getvalue()
    if digital_source:
        data = with_xmp(data, xmp_packet(digital_source))
    with open(path, "wb") as f:
        f.write(data)
    return path
