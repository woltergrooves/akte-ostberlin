# G3 · verkleint een Poly Haven-kleurtextuur in place tot size×size (JPEG). Gebruik: python3 ph-tex.py <bestand> <size>
import sys
from PIL import Image

f, s = sys.argv[1], int(sys.argv[2])
im = Image.open(f).convert("RGB")
if im.width > s:
    im = im.resize((s, s), Image.LANCZOS)
im.save(f, "JPEG", quality=82)
