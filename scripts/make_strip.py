import sys
from PIL import Image, ImageSequence
src, dst = sys.argv[1], sys.argv[2]
cx = int(sys.argv[3]) if len(sys.argv) > 3 else None
size = int(sys.argv[4]) if len(sys.argv) > 4 else 128
im = Image.open(src)
frames = [f.convert("RGB") for f in ImageSequence.Iterator(im)]
W, H = frames[0].size
side = H
left = cx if cx is not None else max(0, min(W - side, 260 - side // 2))
strip = Image.new("RGB", (size * len(frames), size))
for i, f in enumerate(frames):
    strip.paste(f.crop((left, 0, left + side, side)).resize((size, size), Image.LANCZOS), (i * size, 0))
strip.save(dst)
print("frames:", len(frames), "strip:", strip.size)

