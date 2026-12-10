"""Stage 2 of the a253 importer: builds the JSON + images.  Run: PYTHONIOENCODING=utf-8 python a253_build.py [nopics]"""
import sys, re, os, json, pickle, shutil
import fitz
from a253 import *

OCRFIX = [
    (r'(\d)\u00b9%', '\\1\u2153%'),
    (r'^None of thes?e?\\?$', 'None of these'),
    (r'^None of th\w+$', 'None of these'),
]


def fixtxt(t):
    for a, b in OCRFIX:
        t = re.sub(a, b, t)
    return t


def tags_for(dirtxt):
    t = dirtxt.lower()
    tg = []
    if re.search(r'pie', t): tg.append('pie')
    if re.search(r'\bbar\b|histogram|stacked|\bbars\b', t): tg.append('bar')
    if re.search(r'line (graph|chart|diagram)|\bline\b|radar', t): tg.append('line')
    if re.search(r'\btables?\b|tabular', t): tg.append('table')
    return tg


def build(KEEP):
    out = []
    for n, a in enumerate(KEEP, 1):
        sid = '%s-%03d' % (SRCID, n)
        dtxt = re.sub(r'^\s*(?:Directions?\b)?[\s:\-\u2013]*', '', a['dir'], count=1, flags=re.I)
        dtxt = fixtxt(dtxt).strip()
        qs = []
        for j, q in enumerate(a['qd']):
            an = a['ans'][j]
            o = [fixtxt(q['opts'][L]) for L in 'ABCDE']
            letter = an and an.get('letter')
            if letter:
                ai = 'ABCDE'.index(letter)
                tr = an.get('trust') or 'key'
            else:
                ai = 0
                tr = 'unverified'
            qs.append(dict(stem=fixtxt(q['stem']), options=o, answer=ai,
                           solution=fixtxt(an['text']) if an else '', trust=tr))
        out.append(dict(id=sid, source=SRCID, sourceLabel=LABEL, n=n, title='Set %d' % n,
                        examType='PO', tags=[], directions=dtxt, images=[], questions=qs, _a=a))
    return out


def make_images(d, out):
    base = os.path.join(ROOT, 'img', SRCID)
    shutil.rmtree(base, ignore_errors=True)
    for s in out:
        a = s['_a']
        n = s['n']
        for kind, pcs, key in (('s', a['pieces'], 'images'), ('w', a['wk'], 'workings')):
            arrs = []
            for (pg, y0, y1) in pcs:
                c = crop_piece(d, pg, y0, y1, nobanner=(kind == 'w'))
                if c is not None:
                    arrs.append(c)
            arrs = [x for x in arrs if x.shape[0] >= 50]
            if not arrs:
                continue
            if sum(x.shape[0] for x in arrs) <= 1500:
                groups = [arrs]
            else:
                groups = [[x] for x in arrs]
            names = []
            for gi, g in enumerate(groups, 1):
                im = stitch(g) if len(g) > 1 else g[0]
                rel = '%s/%03d-%s%d.webp' % (SRCID, n, kind, gi)
                save_img(im, os.path.join(ROOT, 'img', rel.replace('/', os.sep)))
                names.append(rel)
            s[key] = names


if __name__ == '__main__':
    pics = ('nopics' not in sys.argv)
    d, ALL, dups = main()
    KEEP = attach_solutions(d, ALL)
    out = build(KEEP)
    if pics:
        make_images(d, out)
    for s in out:
        s['_tg'] = tags_for(s['directions'])
    pickle.dump(out, open(os.path.join(SCR, 'out.pkl'), 'wb'))
    print('sets', len(out), 'with images', sum(1 for s in out if s['images']),
          'with workings', sum(1 for s in out if s.get('workings')))
