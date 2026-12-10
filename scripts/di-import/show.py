import sys,fitz
from a253_extract import *
d=fitz.open(SRC)
for a in sys.argv[1:]:
    pg=int(a.split(':')[0]); lo=hi=None
    print('=====',pg)
    for r in get_lines(d,pg):
        print(round(r['y0']),round(r['x0']),r['t'][:105], 'HI' if is_hi(r['t']) else '')
