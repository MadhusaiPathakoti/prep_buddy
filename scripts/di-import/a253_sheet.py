"""contact sheet helper: python a253_sheet.py out_name kind n1 n2 ...   (kind = s or w)"""
import sys, os
from PIL import Image, ImageDraw
import pickle
from a253_extract import SCR
OUT=pickle.load(open(os.path.join(SCR,'out.pkl'),'rb'))

ROOT = r'D:\prep_buddy\public\di-bank\img\a253'
name, kind = sys.argv[1], sys.argv[2]
ns = [int(x) for x in sys.argv[3:]]
TW, TH = 220, 190
cols = 8
rows = (len(ns) + cols - 1) // cols
sheet = Image.new('RGB', (cols * TW, rows * TH), 'white')
dr = ImageDraw.Draw(sheet)
for i, n in enumerate(ns):
    fn = os.path.join(ROOT, '%03d-%s1.webp' % (n, kind))
    x, y = (i % cols) * TW, (i // cols) * TH
    if os.path.exists(fn):
        im = Image.open(fn).convert('RGB')
        im.thumbnail((TW - 6, TH - 22))
        sheet.paste(im, (x + 3, y + 18))
    dr.rectangle([x, y, x + TW - 1, y + TH - 1], outline='red')
    dr.text((x + 4, y + 3), 'SET %d %s' % (n, ','.join(OUT[n-1]['_tg'])), fill='red')
sheet.save(os.path.join(SCR, 't', name + '.png'))
