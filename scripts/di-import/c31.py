"""c31 importer: 31 DI sets (Clerk pre revision) -> public/di-bank/sets/c31.json + img/c31/*.webp
Question text/diagrams come from the user's own PDF at runtime; answers are solved here (the PDF has no key)."""
import sys, os, re, json
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import fitz
from c31_crops import PDF, BOXES, crop
from c31_text import clean_lines
from c31_parse import parse_q
from c31_solve import SOLVERS

ROOT=os.path.abspath(os.path.join(HERE,"..",".."))
OUT_JSON=os.path.join(ROOT,"public","di-bank","sets","c31.json")
OUT_IMG=os.path.join(ROOT,"public","di-bank","img","c31")
os.makedirs(OUT_IMG,exist_ok=True); os.makedirs(os.path.dirname(OUT_JSON),exist_ok=True)

# (first stimulus page, last question page, visual page or None, stop line for the prose, tags)
SETS={
1:(1,6,1,'Monday',['pie']),2:(7,13,None,None,['caselet']),3:(14,20,None,None,['caselet']),
4:(21,26,21,'Month',['table']),5:(27,32,None,None,['caselet']),6:(33,38,33,'0',['line']),
7:(39,44,39,'Site',['table']),8:(45,51,None,None,['caselet']),9:(52,56,52,'J',['pie']),
10:(57,62,57,'0',['bar']),11:(63,68,63,'Player',['table']),12:(69,74,69,'City',['table']),
13:(75,80,None,None,['caselet']),14:(81,86,81,'0',['line','table','mixed']),15:(87,93,None,None,['caselet']),
16:(94,100,None,None,['caselet']),17:(101,106,101,'Workshop',['table']),18:(107,112,107,'Person',['table']),
19:(113,118,113,'0',['line']),20:(119,124,119,'0',['bar']),21:(125,129,125,'Month',['table']),
22:(130,136,None,None,['caselet']),23:(137,142,137,'16,000',['pie']),24:(143,148,143,'0',['line']),
25:(149,154,None,None,['caselet']),26:(155,159,155,'Society',['table']),27:(160,166,None,None,['caselet']),
28:(167,172,167,'0',['bar']),29:(173,179,None,None,['caselet']),30:(180,186,None,None,['caselet']),
31:(187,193,None,None,['caselet']),
}
LABEL="31 DI sets (Clerk Pre revision)"

def prose(lines,stop):
    out=[]
    for l in lines:
        if stop is not None and l==stop: break
        out.append(l)
    t=re.sub(r"\s+"," "," ".join(out)).strip()
    return t

def parse_opt(o):
    o=o.strip()
    if re.match(r"none of",o,re.I): return ('N',None)
    if ':' in o:
        m=re.findall(r"[\d,.]+",o)
        if len(m)>=2:
            return ('R',F(m[0].replace(',',''))/F(m[1].replace(',','')))
    m=re.search(r"-?\d[\d,]*\.?\d*",o)
    if m: return ('V',F(m.group(0).replace(',','')))
    return ('?',None)

def match(val,opts):
    hits=[]
    for i,o in enumerate(opts):
        k,v=parse_opt(o)
        if isinstance(val,tuple) and k=='R' and v==val[1]: hits.append(i)
        elif (not isinstance(val,tuple)) and k=='V' and abs(float(v)-float(val))<0.006: hits.append(i)
    return hits

def main():
    doc=fitz.open(PDF)
    pages=[p.get_text() for p in doc]
    out=[];report=[]
    for n,(p0,pq,vis,stop,tags) in SETS.items():
        sid=f"c31-{n:03d}"
        if vis is None:
            lines=clean_lines(pages[p0-1]); directions=prose(lines,None)
        else:
            directions=prose(clean_lines(pages[p0-1]),stop)
        images=[]
        if vis is not None:
            for k in range(len(BOXES[vis])):
                name=f"{n:03d}-s{k+1}.webp"
                crop(vis,k,os.path.join(OUT_IMG,name))
                images.append(f"c31/{name}")
        # question pages: those after the stimulus pages with an option list
        qpages=[pg for pg in range(p0,pq+1) if '(A)' in pages[pg-1]]
        solved=SOLVERS[n]()
        if len(solved)!=len(qpages):
            raise SystemExit(f"set {n}: {len(qpages)} questions but {len(solved)} solutions")
        qs=[]
        for pg,(val,sol) in zip(qpages,solved):
            stem,o=parse_q(pages[pg-1])
            stem=stem.replace("non- vegetarian","non-vegetarian")
            letters=[a for a,_ in o]
            if letters!=list("ABCDE"): raise SystemExit(f"set {n} page {pg}: options {letters}")
            opts=[t for _,t in o]
            hits=match(val,opts)
            trust='solved'; ans=None
            if len(hits)==1: ans=hits[0]
            elif len(hits)==0 and re.match(r"none of",opts[4],re.I):
                ans=4; sol+=" None of A-D matches, so the answer is None of these."
            else:
                trust='unverified'; ans=hits[0] if hits else 4; report.append((sid,pg,stem,val,hits))
            qs.append(dict(stem=stem,options=opts,answer=ans,solution=sol,trust=trust))
        out.append(dict(id=sid,source="c31",sourceLabel=LABEL,n=n,title=f"Set {n}",examType="Clerk",tags=tags,
                        directions=directions,images=images,questions=qs))
    # validate
    for s in out:
        assert s['questions'] and (s['images'] or s['directions'])
        for q in s['questions']:
            assert len(q['options'])==5 and all(x.strip() for x in q['options']) and 0<=q['answer']<=4
    with open(OUT_JSON,"w",encoding="utf-8") as fh: json.dump(out,fh,ensure_ascii=False,indent=1)
    from collections import Counter
    print("sets",len(out),"questions",sum(len(s['questions']) for s in out))
    print("tags",Counter(t for s in out for t in s['tags']))
    print("trust",Counter(q['trust'] for s in out for q in s['questions']))
    print("answers none-of-these",sum(1 for s in out for q in s['questions'] if q['answer']==4 and re.match('none of',q['options'][4],re.I)))
    print("problems",report)

if __name__=="__main__": main()
