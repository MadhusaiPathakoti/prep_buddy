"""Stage 3 of the a253 importer: out.pkl -> public/di-bank/sets/a253.json.  Run: PYTHONIOENCODING=utf-8 python a253_final.py"""
import os, json, pickle, re
import fitz
from a253_extract import SCR, SRC
ROOT = r'D:\prep_buddy\public\di-bank'
out = pickle.load(open(os.path.join(SCR, 'out.pkl'), 'rb'))

def sol_from_page(d, pg, num):
    # the text after 'N. Ans. (X)' on a solutions page, up to the next answer or '(a - b)' header
    t = d[pg].get_text()
    m = re.search(r'(?m)^\s*%d\s*[.)]\s*Ans\.?\s*\(\w\)\s*\n' % num, t)
    if not m: return ''
    rest = t[m.end():]
    e = re.search(r'(?m)^\s*(?:\d+\s*[.)]\s*Ans|\(\s*\d+\s*[–-]\s*\d+\s*\))', rest)
    rest = rest[:e.start()] if e else rest
    return re.sub(r'\s+', ' ', ' '.join(rest.strip().split('\n')[:2])).strip()

d = fitz.open(SRC)
# --- PDF quirk: its second solutions block opens with a duplicate copy of the Sony/LG TV answers (1-5), so set 121 got those and
# the article answers (6-10, really set 121's) sat on set 122, whose own answers are missing from the PDF altogether.
out[120]['_a']['ans'] = out[121]['_a']['ans']
out[120]['_a']['wk'] = []
for q, an in zip(out[120]['questions'], out[120]['_a']['ans']):
    q['answer'] = 'ABCDE'.index(an['letter']); q['solution'] = an['text']; q['trust'] = 'key'
out[120]['workings'] = []
# empty solution texts (answer text printed on the next line of the page)
for s in out:
    for q, an in zip(s['questions'], s['_a']['ans']):
        if an and not q['solution'] and an.get('num'):
            q['solution'] = sol_from_page(d, an['pg'], an['num'])
res = []
for s in out:
    tg = list(dict.fromkeys(s.get('_tg') or []))
    if not tg:
        tg = ['caselet']
    elif len(tg) >= 2:
        tg.append('mixed')
    d = {k: v for k, v in s.items() if not k.startswith('_')}
    d['tags'] = tg
    if not d.get('workings'):
        d.pop('workings', None)
    res.append(d)
os.makedirs(os.path.join(ROOT, 'sets'), exist_ok=True)
bad = [d['id'] for d in res if not d['images'] and len(d['directions']) < 40]

# set 122 (pie of employees + male:female table): the PDF gives no answers; solved here (checked against exactly one option each)
s122 = next(x for x in res if x['id'] == 'a253-122')
s122['directions'] = ('The pie chart shows the percentage distribution of the total number of employees (5000) in five companies A to E, '
                      'and the table shows the ratio of male to female employees in each company.')
SOL = [(0, 'Employees: A = 24% of 5000 = 1200, C = 16% of 5000 = 800. Difference = 1200 - 800 = 400'),
       (2, 'B + C = (19 + 16)% = 35%, D + E = (21 + 20)% = 41%. Ratio = 35 : 41'),
       (4, 'Males: A = 1200 x 5/12 = 500, B = 950 x 11/19 = 550, C = 800 x 9/16 = 450, D = 1050 x 4/7 = 600, E = 1000 x 2/5 = 400. Total = 2500'),
       (4, 'Females = 5000 - 2500 = 2500. Average = 2500/5 = 500'),
       (3, 'Female of C = 800 x 7/16 = 350, so female of F = 1.4 x 350 = 490. Male of D = 1050 x 4/7 = 600, so male of F = 600 x 2/3 = 400. Total = 490 + 400 = 890')]
for q, (a, t) in zip(s122['questions'], SOL):
    q['answer'] = a; q['solution'] = t; q['trust'] = 'solved'
json.dump(res, open(os.path.join(ROOT, 'sets', 'a253.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('sets', len(res), 'no stimulus at all:', bad)
