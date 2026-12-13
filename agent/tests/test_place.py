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
# pieces without holes: the model image is exactly the old one (alpha = product) and the scene comes back untouched
assert pipeline.enclosed_holes(layer.getchannel("A")) is None
assert png.getchannel("A").tobytes() == layer.getchannel("A").tobytes()
gen2 = Image.new("RGB", (1024, 1024), (20, 40, 200)); ImageDraw.Draw(gen2).rectangle((0, 0, 511, 1023), fill=(200, 200, 10))
assert pipeline.fill_holes(gen2, layer).tobytes() == gen2.tobytes()
# hollow ring (sample W12, docs/03): the enclosed hole is opaque grey in the model image, i.e. outside the generation mask …
ring = Image.new("RGBA", (900, 520), (0, 0, 0, 0))
ImageDraw.Draw(ring).ellipse((0, 0, 899, 519), fill=(212, 175, 55, 255))
ImageDraw.Draw(ring).ellipse((150, 110, 749, 409), fill=(0, 0, 0, 0))
rpng, rlayer = pipeline.placement(ring, canvas=1024)
rx0, ry0, rx1, ry1 = rlayer.getchannel("A").getbbox()
hx, hy = (rx0 + rx1) // 2, (ry0 + ry1) // 2                     # centre of the hole
bx, by = hx, ry0 + 20                                            # a pixel on the gold band
assert rlayer.getpixel((hx, hy))[3] == 0                         # the product layer keeps the hole transparent
assert rpng.getpixel((hx, hy)) == (128, 128, 128, 255)           # model image: opaque grey → not regenerated
assert rpng.getpixel((5, 5))[3] == 0 and rpng.getpixel((bx, by)) == (212, 175, 55, 255)
holes = pipeline.enclosed_holes(rlayer.getchannel("A"))
assert holes is not None and holes.getpixel((hx, hy)) == 255 and holes.getpixel((5, 5)) == 0 and holes.getpixel((bx, by)) == 0
# … and after generation it shows the scene around the piece: not the grey, not a second copy drawn by the model, not the gold
scene = Image.new("RGB", (1024, 1024), (90, 120, 60))
gen = scene.copy(); d = ImageDraw.Draw(gen)
d.rectangle((rx0 + 160, ry0 + 120, rx1 - 160, ry1 - 120), fill=(128, 128, 128))    # what the model leaves in the opaque hole
d.ellipse((hx - 90, hy - 40, hx + 90, hy + 40), fill=(220, 30, 30))                 # a 'second ring' painted there
d.rectangle((rx0, ry0, rx1, ry1 - 160), outline=(255, 215, 0), width=4)            # gold glow drawn around the band
final = pipeline.restore_product(pipeline.fill_holes(gen, rlayer), rlayer)
assert all(abs(a - b) <= 3 for a, b in zip(final.getpixel((hx, hy)), (90, 120, 60))), final.getpixel((hx, hy))
assert final.getpixel((bx, by)) == (212, 175, 55)                 # the real band, pixel for pixel
assert final.getpixel((5, 5)) == (90, 120, 60) and final.getpixel((hx, ry1 + 40)) == (90, 120, 60)   # outside untouched
# layered scene (backdrop above, surface below, the edge passing behind the piece — the beige-stone scene of W12):
# the hole continues each layer from the same rows, instead of a muddy blend of both, and never keeps the grey
duo = Image.new("RGB", (1024, 1024), (200, 180, 140)); ImageDraw.Draw(duo).rectangle((0, 0, 1023, hy), fill=(30, 70, 40))
ImageDraw.Draw(duo).rectangle((rx0 + 160, ry0 + 120, rx1 - 160, ry1 - 120), fill=(128, 128, 128))
lay2 = pipeline.fill_holes(duo, rlayer)
up, down = lay2.getpixel((hx, hy - 60)), lay2.getpixel((hx, hy + 60))
assert all(abs(a - b) <= 4 for a, b in zip(up, (30, 70, 40))) and all(abs(a - b) <= 4 for a, b in zip(down, (200, 180, 140))), (up, down)
# a row with nothing known (piece across the whole canvas) still gets a value, from the 2D fill
known = Image.new("L", (64, 64), 255); ImageDraw.Draw(known).rectangle((0, 20, 63, 40), fill=0)
band = Image.new("RGB", (64, 64), (10, 200, 10)); ImageDraw.Draw(band).rectangle((0, 20, 63, 40), fill=(255, 0, 255))
assert all(abs(a - b) <= 4 for a, b in zip(pipeline._row_fill(band, known).getpixel((32, 30)), (10, 200, 10)))
# a generated image of another size is resized first, like restore_product
assert pipeline.fill_holes(gen.resize((512, 512)), rlayer).size == (1024, 1024)
# an open piece (C shape) whose inside reaches the canvas is not a hole: it stays in the generation mask as before
open_ring = ring.copy(); ImageDraw.Draw(open_ring).rectangle((430, 0, 470, 125), fill=(0, 0, 0, 0))
opng, olayer = pipeline.placement(open_ring, canvas=1024)
assert pipeline.enclosed_holes(olayer.getchannel("A")) is None and opng.getpixel((hx, hy))[3] == 0
# the fill relies on premultiplied RGBA resizing: colours of unknown (alpha 0) pixels never leak into the average
t = Image.new("RGBA", (2, 1)); t.putpixel((0, 0), (255, 0, 0, 0)); t.putpixel((1, 0), (0, 0, 255, 255))
assert t.resize((1, 1), Image.BOX).getpixel((0, 0))[:3] == (0, 0, 255)
print("placement/restore/holes tests passed")
