import fitz,re,json,sys
from a253_extract import *
HDR=re.compile(r'^\s*(?:Directions?[^()]{0,25})?\(?\s*(\d+)\s*[\.,]?\s*[–\-—]+\s*(\d+)\s*\)?')
DIRONLY=re.compile(r'^\s*Directions?\b',re.I)
QSTART=re.compile(r'^\s*\(?(\d{1,3})\s*(?:[\.\)]\s*(?=\S)|(?=[A-Z][a-z]))')
ANS=re.compile(r'^\s*(?:(\d{1,3})\s*[\.\)]?\s*)?A[nu]s\w?\s*[\.:]?\s*[\(\[\{]?\s*([A-E])\s*[\)\]\}]?',re.I)
def mk(L): return [re.compile(r'(?:^\s*[\(\[\{]?\s*%s\s*[\)\]\}])|(?:[\(\[\{]\s*%s\s*(?:[\)\]\}]|(?=[\dRr₹])))'%(L,L))][0]
AOPT=mk('A'); EOPT=mk('E')
OPTTOK=re.compile(r'(?:(?<=\s)|^)(?:[\(\[\{]\s*([A-E])\s*(?:[\)\]\}]|(?=[\dRr₹]))|([A-E])\s*[\)\]\}])')
QCH=[(1,37),(60,153),(198,235),(267,375),(419,457),(482,571)]
SCH=[(38,58),(154,197),(236,265),(376,410),(458,480),(572,618)]
_CACHE=None
def all_lines(d):
    global _CACHE
    import os,pickle
    fn=SCR+r'\lines_cache.pkl'
    if _CACHE is None:
        if os.path.exists(fn): _CACHE=pickle.load(open(fn,'rb'))
        else:
            _CACHE={pg:get_lines(d,pg) for pg in range(1,len(d))}
            pickle.dump(_CACHE,open(fn,'wb'))
    return _CACHE
def chunk_items(d,rng):
    its=[]; C=all_lines(d)
    for pg in range(rng[0],rng[1]+1):
        for r in C[pg]:
            r=dict(r); r['pg']=pg; r['hi']=is_hi(r['t']); its.append(r)
    return its
def is_hdr(r):
    if r['hi'] or r['x0']>85: return False
    return bool(HDR.match(r['t'])) or bool(DIRONLY.match(r['t']))
def ext_e(its,ej):
    if ej is None: return None
    while ej+1<len(its):
        r=its[ej+1]; p=its[ej]
        if r['pg']==p['pg'] and not r['hi'] and r['y0']-p['y0']<=12 and re.match(r'^\s*[\(\[\{]?\s*[A-D]\s*[\)\]\}]',r['t']): ej+=1
        else: break
    return ej
def find_qs(its):
    n=len(its); qs=[]
    for i,r in enumerate(its):
        if r['hi'] or r['x0']>85 or is_hdr(r): continue
        m=QSTART.match(r['t'])
        if not m: continue
        ja=None
        for j in range(i,min(n,i+16)):
            rj=its[j]
            if j>i and not rj['hi'] and rj['x0']<=85 and ((QSTART.match(rj['t']) and not AOPT.search(rj['t'])) or is_hdr(rj)): break
            if not rj['hi'] and AOPT.search(rj['t']): ja=j;break
        if ja is None: continue
        # find E
        ej=None
        for j in range(ja,min(n,ja+10)):
            if its[j]['hi']: continue
            if EOPT.search(its[j]['t']): ej=j;break
        ej=ext_e(its,ej)
        qs.append(dict(i=i,ja=ja,ej=ej,num=int(m.group(1))))
    # orphan option blocks (questions printed without a number)
    covered=set()
    for q in qs:
        for j in range(q['i'],(q['ej'] if q['ej'] is not None else q['ja'])+1): covered.add(j)
    for j,r in enumerate(its):
        if j in covered or r['hi'] or r['x0']>85: continue
        if not AOPT.search(r['t']): continue
        if not re.match(r'^\s*[\(\[\{]?\s*A\s*[\)\]\}]',r['t']): continue
        ej=None
        for k in range(j,min(n,j+10)):
            if its[k]['hi']: continue
            if EOPT.search(its[k]['t']): ej=k;break
        ej=ext_e(its,ej)
        # stem: contiguous run before j
        k=j-1; top=None; prev=r
        while k>=0:
            rk=its[k]
            if rk['pg']==prev['pg']: gap=prev['y0']-rk['y1']
            else: gap=0 if (rk['y1']>640 and prev['y0']<110) else 99
            if gap>20 or k in covered or (not rk['hi'] and is_hdr(rk)): break
            if not rk['hi'] and rk['x0']>85: break
            top=k; prev=rk; k-=1
        # trim leading hindi lines
        while top is not None and top<j and its[top]['hi']: top+=1
        if top is None or top>=j: continue
        qs.append(dict(i=top,ja=j,ej=ej,num=None,orphan=True))
        for kk in range(top,(ej if ej is not None else j)+1): covered.add(kk)
    qs.sort(key=lambda q:q['i'])
    # drop q starts that lie inside another question's option block
    out=[]
    for q in qs:
        if out and q['i']<=(out[-1]['ej'] if out[-1]['ej'] is not None else out[-1]['ja']): continue
        out.append(q)
    return out
def q_text(its,q):
    i,ja,ej=q['i'],q['ja'],q['ej']
    stem=' '.join(r['t'] for r in its[i:ja] if not r['hi'])
    aline=its[ja]['t']; m=AOPT.search(aline)
    pre=aline[:m.start()].strip()
    if pre: stem+=' '+pre
    stem=QSTART.sub('',stem,count=1).strip()
    if ej is None: return stem,None
    txt=' '.join(its[j]['t'] for j in range(ja,ej+1) if not its[j]['hi'])
    txt=txt[AOPT.search(txt).start():]
    ms=list(OPTTOK.finditer(txt)); opts={}
    for k,m in enumerate(ms):
        e=ms[k+1].start() if k+1<len(ms) else len(txt)
        L=m.group(1) or m.group(2)
        opts.setdefault(L,txt[m.end():e].strip())
    return stem,opts
def parse_chunk(its):
    qs=find_qs(its)
    hd=[i for i,r in enumerate(its) if is_hdr(r)]
    # group questions by last header before them; split big groups by 5
    sets=[]
    for q in qs:
        hh=[h for h in hd if h<q['i']]; h=hh[-1] if hh else None
        if sets and sets[-1]['gh']==h and len(sets[-1]['qs'])<5: sets[-1]['qs'].append(q)
        elif sets and sets[-1]['gh']==h: sets.append(dict(h=None,gh=h,qs=[q],split=True))
        else: sets.append(dict(h=h,gh=h,qs=[q]))
    # fix: sets after split have h=None; mark
    return sets
if __name__=='__main__':
    d=fitz.open(SRC)
    tot=0
    for ci,rng in enumerate(QCH):
        its=chunk_items(d,rng)
        sets=parse_chunk(its)
        cnt={}
        for s in sets: cnt[len(s['qs'])]=cnt.get(len(s['qs']),0)+1
        print('chunk',ci,rng,'sets',len(sets),cnt, 'split',sum(1 for s in sets if s.get('split')))
        tot+=len(sets)
        for k,s in enumerate(sets):
            nums=[q['num'] for q in s['qs']]
            if len(s['qs'])!=5 or s.get('split') or any(q['ej'] is None for q in s['qs']):
                h=its[s['h']] if s['h'] is not None else None
                print('   set',k+1,'nq',len(s['qs']),'nums',nums,'split',s.get('split'),'noE',[q['num'] for q in s['qs'] if q['ej'] is None],'hdr',(h['pg'],h['t'][:30]) if h else None)
    print(tot)
