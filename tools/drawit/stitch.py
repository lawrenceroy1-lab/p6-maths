# stitch.py OUT TL TR BL BR  : rebuild a 900x600 picture from 4 Canva page thumbnails
# image placed 2880x1920 on a 1920x1080 page at (0,0),(-960,0),(0,-840),(-960,-840)
import sys
from PIL import Image
out, tl, tr, bl, br = sys.argv[1:6]
S = 900/2880
W, H = 900, 600
canvas = Image.new("RGB", (W, H), "white")
tw, th = round(1920*S), round(1080*S)  # 600 x 338
for f, (x, y) in [(tl,(0,0)), (tr,(960,0)), (bl,(0,840)), (br,(960,840))]:
    im = Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS)
    canvas.paste(im, (round(x*S), round(y*S)))
canvas.save(out, "JPEG", quality=86, optimize=True, progressive=True)
print(out, canvas.size)
