"""사용: python process_images.py raw images [--radius 0.47] [--feather 0.16] [--cx 0.5] [--cy 0.5]
raw/ 의 이미지(정렬 순서)를 image01.webp, image02.webp ... 로 변환합니다.
정사각형으로 자르고, 원형 바깥을 투명 처리하며 가장자리를 페이드아웃합니다."""
import sys, glob, os, argparse
import numpy as np
from PIL import Image
p = argparse.ArgumentParser()
p.add_argument("src"); p.add_argument("dst")
p.add_argument("--radius", type=float, default=0.47)   # 원 반지름 (0~0.5)
p.add_argument("--feather", type=float, default=0.16)  # 페이드 폭
p.add_argument("--cx", type=float, default=0.5)        # 원 중심 (비율)
p.add_argument("--cy", type=float, default=0.5)
p.add_argument("--size", type=int, default=900)
a = p.parse_args()
os.makedirs(a.dst, exist_ok=True)
files = sorted(f for f in glob.glob(os.path.join(a.src, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
for i, f in enumerate(files, 1):
    im = Image.open(f).convert("RGBA"); w, h = im.size; s = min(w, h)
    l = max(0, min(int(a.cx * w - s / 2), w - s)); t = max(0, min(int(a.cy * h - s / 2), h - s))
    im = im.crop((l, t, l + s, t + s)).resize((a.size, a.size), Image.LANCZOS)
    y, x = np.ogrid[:a.size, :a.size]
    d = np.hypot(x - a.size / 2, y - a.size / 2) / (a.size / 2)
    k = np.clip((a.radius - d) / a.feather, 0, 1); k = k * k * (3 - 2 * k)  # smoothstep
    arr = np.array(im); arr[..., 3] = (arr[..., 3] * k).astype(np.uint8)
    out = os.path.join(a.dst, f"image{i:02d}.webp")
    Image.fromarray(arr).save(out, "WEBP", quality=88); print(f, "->", out)
