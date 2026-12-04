import sys
sys.path.insert(0, sys.argv[1])
from PIL import Image, ImageDraw
import pipeline
# fake cutout: transparent canvas with an opaque red ellipse "product"
cut = Image.new("RGBA", (600, 900), (0, 0, 0, 0))
ImageDraw.Draw(cut).ellipse((100, 100, 500, 850), fill=(200, 30, 30, 255))
png, layer = pipeline.placement(cut, canvas=1024)
assert png.size == (1024, 1024) and png.mode == "RGBA"
a = png.getchannel("A"); bbox = a.getbbox()
assert bbox is not None
x0, y0, x1, y1 = bbox
assert abs((x0 + x1) / 2 - 512) <= 2, bbox                    # centred
assert 1024 - y1 >= int(1024 * 0.14) - 2, bbox                # bottom margin
assert (y1 - y0) <= int(1024 * 0.58) + 2, bbox                # height cap
assert png.getpixel((5, 5))[:3] == (128, 128, 128)            # neutral grey around
# generated scene (blue) with a wrongly-recoloured product → restore must bring back the exact red pixels
gen = Image.new("RGB", (1024, 1024), (20, 40, 200))
out = pipeline.restore_product(gen, layer)
cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
assert out.getpixel((cx, cy)) == (200, 30, 30), out.getpixel((cx, cy))
assert out.getpixel((5, 5)) == (20, 40, 200)
# generated at a different size is resized first
out2 = pipeline.restore_product(gen.resize((512, 512)), layer)
assert out2.size == (1024, 1024) and out2.getpixel((cx, cy)) == (200, 30, 30)
# wide piece (ring/bracelet: width-limited) → enlarged to 88% of the canvas width with a 20% bottom margin (test order 8, docs/03)
wide = Image.new("RGBA", (900, 300), (0, 0, 0, 0))
ImageDraw.Draw(wide).ellipse((0, 0, 899, 299), fill=(30, 160, 60, 255))
wpng, _ = pipeline.placement(wide, canvas=1024)
wx0, wy0, wx1, wy1 = wpng.getchannel("A").getbbox()
assert abs((wx1 - wx0) - int(1024 * 0.88)) <= 3, (wx0, wx1)       # 88% of the width
assert abs((wx0 + wx1) / 2 - 512) <= 2, (wx0, wx1)                 # centred
assert abs((1024 - wy1) - int(1024 * 0.20)) <= 3, wy1             # 20% bottom margin
assert (wy1 - wy0) <= int(1024 * 0.58) + 2, (wy0, wy1)            # height cap still applies
# a tall piece keeps the old placement (bottom margin 14%, height-limited)
assert abs((1024 - y1) - int(1024 * 0.14)) <= 3, bbox
# fashion (garment on a mannequin or hanger): 80% of the canvas height with a 10% bottom margin (sample W10, docs/03)
fa = pipeline.PLACEMENT_BY_CATEGORY["fashion"]
fpng, flayer = pipeline.placement(cut, canvas=1024, **fa)
fx0, fy0, fx1, fy1 = fpng.getchannel("A").getbbox()
assert abs((fy1 - fy0) - int(1024 * 0.80)) <= 3, (fy0, fy1)        # 80% of the height
assert abs((1024 - fy1) - int(1024 * 0.10)) <= 3, fy1              # 10% bottom margin
assert abs((fx0 + fx1) / 2 - 512) <= 2, (fx0, fx1)                 # centred
assert fpng.getpixel((5, 5))[:3] == (128, 128, 128)
# a wide garment (sleeves spread) is width-limited at 88% and keeps the 10% bottom margin inside the canvas
fw, _ = pipeline.placement(wide, canvas=1024, **fa)
gx0, gy0, gx1, gy1 = fw.getchannel("A").getbbox()
assert abs((gx1 - gx0) - int(1024 * 0.88)) <= 3 and abs((1024 - gy1) - int(1024 * 0.10)) <= 3 and gy0 > 0, (gx0, gy0, gx1, gy1)
# other categories are unchanged
assert all(c not in pipeline.PLACEMENT_BY_CATEGORY for c in ("perfume", "beauty", "jewelry", "home", "food", "kids", "other"))
print("placement/restore tests passed")
