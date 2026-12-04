#!/usr/bin/env python3
"""يولّد bot/src/invoice-font.js لفاتورة «فاتورتي» PDF في العامل (البند 136).

مجموعة جزئية من خط DejaVu Sans (حرّ؛ نص ترخيصه محفوظ في جدول name داخل الخط وفي رأس الملف المولَّد)
فيها اللاتينية الأساسية والعربية وأشكال العرض العربية (FB50–FDFF وFE70–FEFF) التي يحتاجها التشكيل في invoice-pdf.js،
وجداول التشكيل (الأشكال الأربعة لكل حرف، ولام ألف، ونوع الوصل) مشتقة من unicodedata لا مكتوبة باليد.

التشغيل من جذر المستودع (يحتاج fontTools):
  python3 bot/scripts/build-invoice-font.py /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf bot/src/invoice-font.js
"""
import base64, io, json, sys, unicodedata
from fontTools import subset
from fontTools.ttLib import TTFont

SRC = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
OUT = sys.argv[2] if len(sys.argv) > 2 else "bot/src/invoice-font.js"

LETTERS = list(range(0x0621, 0x063B)) + list(range(0x0640, 0x064B)) + [0x067E, 0x0686, 0x0698, 0x06A9, 0x06AF, 0x06CC]
FORM = {"<isolated>": 0, "<final>": 1, "<initial>": 2, "<medial>": 3}
forms, lam_alef = {}, {}
# FE70–FEFF أولاً (الحروف الأساسية)، ثم FB50–FDFF للحروف الفارسية وحدها
for block in (range(0xFE70, 0xFF00), range(0xFB50, 0xFE00)):
    for cp in block:
        d = unicodedata.decomposition(chr(cp)).split()
        if not d or d[0] not in FORM:
            continue
        base = [int(x, 16) for x in d[1:]]
        if len(base) == 1 and base[0] in LETTERS:
            f = forms.setdefault(base[0], [0, 0, 0, 0])
            if not f[FORM[d[0]]]:
                f[FORM[d[0]]] = cp
        elif len(base) == 2 and base[0] == 0x0644 and base[1] in (0x0622, 0x0623, 0x0625, 0x0627) and FORM[d[0]] < 2:
            lam_alef.setdefault(base[1], [0, 0])[FORM[d[0]]] = cp

join = {}
for cp, f in forms.items():
    join[cp] = "D" if (f[2] or f[3]) else ("R" if f[1] else "U")
join[0x0640] = "D"  # التطويل يصل من الجهتين
for cp in list(range(0x064B, 0x0653)) + [0x0670]:
    join[cp] = "T"  # الحركات شفافة في الوصل

wanted = set(range(0x20, 0x7F)) | {0xA0, 0xAB, 0xBB, 0xB7, 0xD7, 0x2013, 0x2014, 0x2026, 0x060C, 0x061B, 0x061F, 0x066A, 0x066B, 0x066C}
wanted |= set(LETTERS) | set(range(0x0660, 0x066A))
for f in forms.values():
    wanted |= {c for c in f if c}
for f in lam_alef.values():
    wanted |= {c for c in f if c}

src = TTFont(SRC)
have = src.getBestCmap()
missing = sorted(c for c in wanted if c not in have)
wanted = {c for c in wanted if c in have}

opts = subset.Options()
opts.layout_features = []
opts.name_IDs = ["*"]
opts.name_languages = ["*"]
opts.name_legacy = True
opts.notdef_outline = True
opts.hinting = False
opts.drop_tables += ["GSUB", "GPOS", "GDEF", "kern", "FFTM", "MATH"]
sub = subset.Subsetter(options=opts)
sub.populate(unicodes=sorted(wanted))
sub.subset(src)
buf = io.BytesIO()
src.save(buf)
data = buf.getvalue()

font = TTFont(io.BytesIO(data))
cmap = {cp: font.getGlyphID(name) for cp, name in font.getBestCmap().items()}
order = font.getGlyphOrder()
widths = [font["hmtx"][g][0] for g in order]
head, hhea, os2, name = font["head"], font["hhea"], font["OS/2"], font["name"]
meta = {
    "name": "DejaVuSans",
    "upm": head.unitsPerEm,
    "ascent": hhea.ascent,
    "descent": hhea.descent,
    "capHeight": getattr(os2, "sCapHeight", 0) or hhea.ascent,
    "bbox": [head.xMin, head.yMin, head.xMax, head.yMax],
}
copyright_ = (name.getDebugName(0) or "").strip()
license_ = (name.getDebugName(13) or "").strip()

def js(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))

with open(OUT, "w", encoding="utf-8") as fh:
    fh.write("/* مولَّد آلياً بـ bot/scripts/build-invoice-font.py (البند 136)؛ لا تعدّله يدوياً.\n")
    fh.write("   الخط: مجموعة جزئية من DejaVu Sans %s، %d غليفاً و%d بايتاً.\n" % (head.fontRevision and ("%.2f" % head.fontRevision) or "", len(order), len(data)))
    fh.write("   حقوقه وترخيصه كما في جدول name داخل الخط:\n\n")
    for line in (copyright_ + "\n\n" + license_).replace("*/", "* /").splitlines():
        fh.write("   " + line + "\n")
    fh.write("*/\n")
    fh.write("export const FONT = " + js(dict(meta, cmap={str(k): v for k, v in sorted(cmap.items())}, widths=widths)) + ";\n")
    fh.write("export const FORMS = " + js({str(k): v for k, v in sorted(forms.items())}) + ";\n")
    fh.write("export const LAM_ALEF = " + js({str(k): v for k, v in sorted(lam_alef.items())}) + ";\n")
    fh.write("export const JOIN = " + js({str(k): v for k, v in sorted(join.items())}) + ";\n")
    fh.write("export const FONT_B64 = \"" + base64.b64encode(data).decode("ascii") + "\";\n")

print("glyphs", len(order), "bytes", len(data), "cmap", len(cmap), "forms", len(forms), "lam_alef", len(lam_alef), "missing", [hex(c) for c in missing])
