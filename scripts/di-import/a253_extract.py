import fitz,re,json,sys
SRC=r"C:\Users\madhu\Documents\PREP\PREP-20261120T000138Z-1-001\PREP\Quant\DI\253 Pre DIs for SBI & IBPS PO Prelims 26.pdf"
SCR=r"C:\Users\madhu\AppData\Local\Temp\claude\s\007000168478\scratchpad\a253"
DEV=re.compile(r'[\u0900-\u097F]')
JUNK=re.compile(r'https?\s*:|youtu|facebook|instagr|utm_|copy_link|t\.me|studifie|harorasoc|/chan|nel/|aashis|ram\.com|Orf8R|UCYa4|\.com/|EBS\s*[–-]\s*1|ppt\s*x|^\W*$|^[A-Za-z_./:?=]{1,12}$|^(com|ram|nel|ial|ocial|social|orasocial|ashisharora|studified|d)\b[\w./?=%-]*$',re.I)
def page_lines(p):
    out=[]
    for b in p.get_text('dict')['blocks']:
        if b['type']!=0: continue
        for l in b['lines']:
            t=''.join(s['text'] for s in l['spans']).replace('\xa0',' ')
            t=re.sub(r'\s+',' ',t).strip()
            if not t: continue
            x0,y0,x1,y1=l['bbox']
            out.append(dict(t=t,x0=x0,y0=y0,x1=x1,y1=y1))
    out.sort(key=lambda r:r['y0'])
    rows=[];
    for r in out:
        if rows and abs(r['y0']-rows[-1][0])<=4: rows[-1][1].append(r)
        else: rows.append([r['y0'],[r]])
    res=[]
    for _,rr in rows:
        rr.sort(key=lambda r:r['x0']); res+=rr
    return res
def is_junk(r):
    t=r['t']
    if JUNK.search(t): return True
    if r['y0']>=688:
        if r['y0']>=712: return True
        if re.search(r'[\(\[\{]\s*[A-E]\s*[\)\]\}]|^\s*[A-E]\s*\)',t): return False
        if len(t)>=35 and t.count(' ')>=5: return False
        if DEV.search(t) and len(t)>=15: return False
        if re.match(r'^\s*\(?\d{1,3}\s*[\.\)]',t): return False
        return True
    return False
def is_hi(t):
    dv=len(DEV.findall(t)); 
    if dv==0: return False
    lat=len(re.findall(r'[A-Za-z]',t))
    return dv>=lat*0.5 or dv>=3
def get_lines(d,pg):
    return [r for r in page_lines(d[pg]) if not is_junk(r)]
