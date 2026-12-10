"""Importer for '253 Pre DIs for SBI & IBPS PO Prelims' -> public/di-bank/sets/a253.json + img/a253/*.webp
Run: PYTHONIOENCODING=utf-8 python a253.py [nopics]
Needs PyMuPDF, Pillow, numpy. The PDF is user's own study material (not stored in repo)."""
import fitz,re,json,sys,os,pickle
import numpy as np
from PIL import Image
from a253_parse import *
ROOT=r'D:\prep_buddy\public\di-bank'
S=900/540.0
SRCID='a253'; LABEL='253 Pre DIs (SBI & IBPS PO Prelims)'
MARGINL=48; MARGINR=492; CT=88; CB=714

def norm(t): return re.sub(r'[^a-z0-9]','',t.lower())
def clean_txt(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=t.replace('\u2018',"'").replace('\u2019',"'").replace('\u201c','"').replace('\u201d','"')
    return t
HDRSTRIP=re.compile(r'^\s*(?:Directions?\b[^()]{0,25})?\(?\s*\d+\s*[\.,]?\s*[–\-—]+\s*\d+\s*\)?\s*(?:\s*[\.:–\-]+)*\s*',re.I)

# ---------- page rendering / cropping ----------
_pg={}
def page_arr(d,pg):
    if pg not in _pg:
        if len(_pg)>6: _pg.clear()
        pm=d[pg].get_pixmap(matrix=fitz.Matrix(S,S),alpha=False)
        _pg[pg]=np.frombuffer(pm.samples,dtype=np.uint8).reshape(pm.h,pm.w,pm.n)[:,:,:3]
    return _pg[pg]
def crop_piece(d,pg,y0,y1,nobanner=False):
    a=page_arr(d,pg)
    ya=max(int(CT*S),int(y0*S)); yb=min(int(CB*S),int(y1*S))
    if yb-ya<10: return None
    reg=a[ya:yb,int(MARGINL*S):int(MARGINR*S)]
    if nobanner:
        # the black 'SOLUTIONS' banner printed at the top of some pages: cut it out (keep what is below it, else above)
        dk=(reg.min(axis=2)<110).sum(axis=1)>=0.55*reg.shape[1]
        idx=np.where(dk)[0]
        if len(idx)>=12:
            b0,b1=idx[0],idx[-1]
            b0=max(0,b0-4); b1=min(reg.shape[0],b1+5)
            below=reg[b1:]; above=reg[:b0]
            reg=below if (below.shape[0]>=40 and (below.min(axis=2)<215).sum()>=150) else above
            if reg.shape[0]<10: return None
    ink=reg.min(axis=2)<215
    H,W=ink.shape
    # ignore long thin rules (page frame / empty chart-box borders) when deciding where the content is
    core=ink.copy()
    def thin_runs(mask,maxlen=3):
        out=np.zeros_like(mask); i=0; n=len(mask)
        while i<n:
            if mask[i]:
                j=i
                while j<n and mask[j]: j+=1
                if j-i<=maxlen: out[i:j]=True
                i=j
            else: i+=1
        return out
    core[:,thin_runs(ink.sum(axis=0)>=0.85*H)]=False
    core[thin_runs(ink.sum(axis=1)>=0.9*W),:]=False
    if core.sum()<150: return None
    rows=np.where(core.sum(axis=1)>=3)[0]
    if len(rows)==0: return None
    # split ink rows into runs; drop thin slivers (descenders of the preceding text) at the edges
    runs=[]; st=rows[0]; pv=rows[0]
    for r in rows[1:]:
        if r-pv>6: runs.append((st,pv)); st=r
        pv=r
    runs.append((st,pv))
    while len(runs)>1 and runs[0][1]-runs[0][0]<=12 and runs[1][0]-runs[0][1]>=8: runs=runs[1:]
    while len(runs)>1 and runs[-1][1]-runs[-1][0]<=8 and runs[-1][0]-runs[-2][1]>=8: runs=runs[:-1]
    r0,r1=runs[0][0],runs[-1][1]
    if (r1-r0)<int(22*S/1.0):
        # too thin (a stray text line or rule) -> ignore
        return None
    cols=np.where(core[r0:r1+1].sum(axis=0)>=2)[0]
    c0,c1=cols[0],cols[-1]
    pad=6
    r0=max(0,r0-pad); r1=min(reg.shape[0]-1,r1+pad); c0=max(0,c0-pad); c1=min(reg.shape[1]-1,c1+pad)
    return reg[r0:r1+1,c0:c1+1]
def stitch(pieces):
    W=max(p.shape[1] for p in pieces); H=sum(p.shape[0] for p in pieces)+8*(len(pieces)-1)
    out=np.full((H,W,3),255,np.uint8); y=0
    for p in pieces:
        out[y:y+p.shape[0],:p.shape[1]]=p; y+=p.shape[0]+8
    return out
def save_img(arr,path):
    im=Image.fromarray(arr)
    if im.width>900: im=im.resize((900,int(im.height*900/im.width)),Image.LANCZOS)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    im.save(path,'WEBP',quality=75,method=4)

# ---------- stimulus analysis ----------
def paragraph_like(r,hx0):
    return r['hi'] or r['x0']<=hx0+30
def find_cluster(its,rs,re_):
    """returns (hidx, cluster_indices) for region its[rs:re_]"""
    h=None
    for i in range(rs,re_):
        if is_hdr(its[i]): h=i;break
    if h is None:
        for i in range(rs,re_):
            r=its[i]
            if not r['hi'] and r['x0']<=85 and len(r['t'])>=25 and r['t'].count(' ')>=3: h=i;break
    if h is None: return None,[]
    cl=[h]; prev=its[h]
    for j in range(h+1,re_):
        r=its[j]
        if r['pg']==prev['pg']: gap=r['y0']-prev['y1']
        else: gap=0 if (prev['y1']>590 and r['y0']<115) else 99
        if gap>18: break
        same_row=(r['pg']==prev['pg'] and abs(r['y0']-prev['y0'])<=5)
        if not (same_row or paragraph_like(r,its[h]['x0'])): break
        cl.append(j); prev=r
    return h,cl
def set_stimulus(its,s,prev_end):
    q0=s['qs'][0]['i']
    rs=prev_end+1
    h,cl=find_cluster(its,rs,q0)
    eng=[its[j] for j in cl if not its[j]['hi']]
    txt=' '.join(r['t'] for r in eng)
    txt=HDRSTRIP.sub('',txt,count=1).strip() if cl and is_hdr(its[cl[0]]) else txt
    txt=clean_txt(txt)
    # start point of visual region
    if cl:
        lc=its[cl[-1]]; sp=(lc['pg'],(lc['y0']+17) if lc['hi'] else lc['y1']+2)
    else:
        if prev_end>=0 and rs<len(its): 
            pe=its[prev_end]; sp=(pe['pg'],pe['y1']+2)
        else: sp=(its[0]['pg'],CT)
    qp=(its[q0]['pg'],its[q0]['y0']-2)
    # if question before start (odd) => no region
    pieces=[]
    if qp[0]>=sp[0]:
        for p in range(sp[0],qp[0]+1):
            y0=sp[1] if p==sp[0] else CT
            y1=qp[1] if p==qp[0] else CB
            pieces.append((p,y0,y1))
    return txt,pieces
def set_end(its,s):
    q=s['qs'][-1]
    return q['ej'] if q['ej'] is not None else q['ja']

# ---------- solutions ----------
def parse_sol_chunk(its):
    """list of dict(i,num,letter,pg) in order + headings idx"""
    ans=[]
    for i,r in enumerate(its):
        if r['hi'] or r['x0']>85: continue
        m=ANS.match(r['t'])
        if m: ans.append(dict(i=i,num=int(m.group(1)) if m.group(1) else None,letter=m.group(2).upper()))
    hd=[i for i,r in enumerate(its) if not r['hi'] and r['x0']<=85 and HDR.match(r['t']) and len(r['t'])<30]
    return ans,hd
def sol_text(its,i0,i1,margin):
    """margin-aligned non hindi lines in its(i0,i1) -> text"""
    out=[]
    for j in range(i0+1,i1):
        r=its[j]
        if r['hi'] or r['x0']>margin+4: continue
        out.append(r['t'])
    return clean_txt(' '.join(out)) if out else ''

# ---------- B4b (answers given as worked solutions without letters) ----------
def numval(s):
    s=s.replace(',','').replace('₹','').replace('Rs.','').replace('Rs','').strip()
    word=('less' if re.search(r'\bless\b',s,re.I) else 'more' if re.search(r'\bmore\b',s,re.I) else '')
    s=re.sub(r'%|degree|°','',s).strip()
    s=re.sub(r'^[^\dA-Za-z\-–−]+','',s)
    m=re.match(r'^[-–−]?\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)',s)
    if m: return ('r',float(m.group(1))/float(m.group(2)) if float(m.group(2)) else None,word)
    m=re.match(r'^([-–−]?)\s*(\d+)\s*\(\s*(\d+)\s*/\s*(\d+)\s*\)',s)
    if m:
        v=int(m.group(2))+int(m.group(3))/int(m.group(4)); return ('n',-v if m.group(1) else v,word)
    m=re.match(r'^([-–−]?)\s*(\d+(?:\.\d+)?)',s)
    if m:
        v=float(m.group(2)); return ('n',-v if m.group(1) else v,word)
    return None
def close(a,b,t='n'):
    if a is None or b is None: return False
    return abs(a-b)<=(max(1e-9,abs(b)*1e-7) if t=='r' else max(1e-6,abs(b)*0.004))
def match_option(soltxt,opts):
    segs=[x.strip() for x in soltxt.split('=')]
    cands=[]
    for sg in reversed(segs[-3:]):
        # ratio like a : b may contain '=' reduced forms; take the number/ratio at start
        v=numval(sg)
        if v: cands.append(v)
    ov=[numval(o) for o in opts]
    for c in cands:
        hits=[k for k,o in enumerate(ov) if o and o[0]==c[0] and close(o[1],c[1],c[0]) and (not c[2] or o[2]==c[2])]
        if len(hits)==1: return hits[0],'key'
        if len(hits)>1: 
            # prefer sign/word agreement
            return hits[0],'unverified'
    return None,None

def main(pics=True):
    d=fitz.open(SRC)
    ALL=[]
    for ci,rng in enumerate(QCH):
        its=chunk_items(d,rng); sets=parse_chunk(its)
        for k,s in enumerate(sets):
            qd=[]
            for q in s['qs']:
                stem,opts=q_text(its,q)
                qd.append(dict(stem=clean_txt(stem),opts=opts,num=q['num'],pg=its[q['i']]['pg']))
            ALL.append(dict(ci=ci,k=k,its=its,s=s,qd=qd,stray=False))
    # --- stimulus region per set
    for ci in range(len(QCH)):
        L=[a for a in ALL if a['ci']==ci]
        prev_end=-1
        for a in L:
            a['dir'],a['pieces']=set_stimulus(a['its'],a['s'],prev_end)
            prev_end=set_end(a['its'],a['s'])
    # --- dedupe
    sig={}
    for a in ALL:
        a['sig']=norm(a['qd'][0]['stem'])[:70]+'|'+norm(a['qd'][1]['stem'])[:70]
    groups={}
    for a in ALL: groups.setdefault(a['sig'],[]).append(a)
    dups=[g for g in groups.values() if len(g)>1]
    for g in dups:
        # keep the most complete: header present, then longest directions, then first
        best=max(g,key=lambda a:(a['s']['h'] is not None,len(a['dir']),bool(a['pieces']),-ALL.index(a)))
        for a in g:
            if a is not best: a['stray']=True
    return d,ALL,dups

def attach_solutions(d,ALL):
    KEEP=[a for a in ALL if not a['stray']]
    C=all_lines(d)
    for ci,rng in enumerate(SCH):
        sets=[a for a in KEEP if a['ci']==ci]
        its=chunk_items(d,rng)
        ans,hd=parse_sol_chunk(its)
        margin=sorted(its[a['i']]['x0'] for a in ans)[len(ans)//2] if ans else 54
        extra=None
        if ci==3:
            # last 12 sets are answered by pages 411-418 (worked solutions w/o letters)
            nA=len(ans)//5
            extra=sets[nA:]; sets=sets[:nA]
        if len(ans)!=5*len(sets): print('WARN chunk',ci,'answers',len(ans),'sets',len(sets))
        # per set solution text + workings pieces
        for k,a in enumerate(sets):
            a['ans']=[]; a['wk']=[]
            for j in range(5):
                if 5*k+j>=len(ans): a['ans'].append(None); continue
                x=ans[5*k+j]; nxt=ans[5*k+j+1]['i'] if 5*k+j+1<len(ans) else len(its)
                # stop at next heading too
                stop=nxt
                for h in hd:
                    if x['i']<h<stop: stop=h;break
                a['ans'].append(dict(letter=x['letter'],num=x['num'],text=sol_text(its,x['i'],stop,margin),pg=its[x['i']]['pg']))
            # workings region
            if 5*k<len(ans):
                af=ans[5*k]['i']
                if k>0 and 5*k-1<len(ans):
                    pl=ans[5*k-1]['i']
                else: pl=-1
                hh=[h for h in hd if pl<h<af]
                if hh: sp=(its[hh[-1]]['pg'],its[hh[-1]]['y1']+2)
                else:
                    # end of previous solution text lines (margin aligned)
                    last=pl
                    for j in range(pl+1,af):
                        r=its[j]
                        if not r['hi'] and r['x0']<=margin+4: last=j
                    sp=(its[last]['pg'],its[last]['y1']+2) if last>=0 else (its[0]['pg'],CT)
                ep=(its[af]['pg'],its[af]['y0']-2)
                if ep[0]>=sp[0]:
                    for p in range(sp[0],ep[0]+1):
                        a['wk'].append((p,sp[1] if p==sp[0] else CT,ep[1] if p==ep[0] else CB))
        if extra:
            attach_b4b(d,extra)
    return KEEP

def attach_b4b(d,sets):
    its=chunk_items(d,(411,418))
    # question solutions start with "N. text" at margin
    starts=[]
    for i,r in enumerate(its):
        if r['hi'] or r['x0']>70: continue
        m=re.match(r'^\s*(\d{3})\s*[\.\)]\s*\S',r['t'])
        if m: starts.append((i,int(m.group(1))))
    hd=[i for i,r in enumerate(its) if not r['hi'] and r['x0']<=85 and HDR.match(r['t']) and len(r['t'])<30]
    margin=54
    for k,a in enumerate(sets):
        a['ans']=[]; a['wk']=[]
        for j in range(5):
            idx=5*k+j
            if idx>=len(starts): a['ans'].append(None); continue
            i0,num=starts[idx]; i1=starts[idx+1][0] if idx+1<len(starts) else len(its)
            for h in hd:
                if i0<h<i1: i1=h;break
            txt=sol_text(its,i0-1,i1,margin)   # includes the start line
            txt=re.sub(r'^\s*\d{3}\s*[\.\)]\s*','',txt)
            opts=a['qd'][j]['opts'] or {}
            ol=[opts.get(L,'') for L in 'ABCDE']
            ai,tr=match_option(txt,ol[:4]) if all(ol[:4]) else (None,None)
            if ai is None and all(ol[:4]) and ol[4].lower().startswith('none'):
                segs=[x.strip() for x in txt.split('=')]
                if numval(segs[-1]): ai,tr=4,'key'
            a['ans'].append(dict(letter='ABCDE'[ai] if ai is not None else None,num=num,text=txt,pg=its[i0]['pg'],trust=tr))
        # workings
        af=starts[5*k][0] if 5*k<len(starts) else None
        if af is None: continue
        pl=starts[5*k-1][0] if k>0 else -1
        hh=[h for h in hd if pl<h<af]
        if hh: sp=(its[hh[-1]]['pg'],its[hh[-1]]['y1']+2)
        else:
            last=pl
            for j in range(pl+1,af):
                r=its[j]
                if not r['hi'] and r['x0']<=margin+4: last=j
            sp=(its[last]['pg'],its[last]['y1']+2) if last>=0 else (its[0]['pg'],CT)
        ep=(its[af]['pg'],its[af]['y0']-2)
        if ep[0]>=sp[0]:
            for p in range(sp[0],ep[0]+1):
                a['wk'].append((p,sp[1] if p==sp[0] else CT,ep[1] if p==ep[0] else CB))

