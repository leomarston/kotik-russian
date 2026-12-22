"""python3 tools/tile.py OUT.png COLS HEIGHT a.png b.png …"""
import sys; from PIL import Image
o, n, h, f = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; im = [Image.open(x).convert('RGB') for x in f]; im = [i.resize((round(i.width * h / i.height), h)) for i in im]; w = max(i.width for i in im) + 8
s = Image.new('RGB', (w * min(n, len(im)), (h + 8) * ((len(im) + n - 1) // n)), 'white')
for k, i in enumerate(im): s.paste(i, (k % n * w, k // n * (h + 8)))
s.save(o)
