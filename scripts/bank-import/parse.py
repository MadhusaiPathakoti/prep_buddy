import re,glob,os,json,collections,sys
OPT=re.compile(r'^\(?([A-Ea-e])\s*[).]\s*(.*)$')
ANS=re.compile(r'^(?:Correct\s*)?Ans(?:wer)?\s*[:\-–.]+\s*(?:Option\s*)?\(?([A-Ea-e])(?:\s*[).:]|\s*$|\s+[-–—])\s*(.*)$',re.I)
QM=re.compile(r'^(\d{1,4})\s*\.?\s*Question\b[\s:]*(.*)$',re.I)
EXP=re.compile(r'^(Explanation|Solution)\s*[:\-]?\s*(.*)$',re.I)
ITEM=re.compile(r'^([•○▪●➢✓◦❖]|\d{1,2}[.)]\s|[ivIVX]{1,4}[.)]\s|Statement[\s-]*[\dIVX]+|Assertion|Reason\b|[A-Z]\)|[A-E]\.\s)')
def join(rows):
    out=[];px=None
    for x,t in rows:
        t=re.sub(r'^[•●▪➢✓❖]\s*○\s*','• ',t)
        t=re.sub(r'^[●▪➢✓❖○◦]\s*','• ',t)
        if t in('•',''): 
            if t=='•': out.append('•');px=x
            continue
        if not out: out.append(t);px=x;continue
        if out[-1]=='•': out[-1]='• '+t;continue
        if ITEM.match(t) or (ITEM.match(out[-1]) and x<px-6): out.append(t);px=x
        elif ITEM.match(out[-1]) and re.match(r'(Which|How many|Select|Choose) .*(statement|correct|code|above|following)',t): out.append(t);px=x
        else:
            p=out[-1]
            out[-1]=p+('' if re.search(r'[A-Za-z]-$',p) and t[:1].islower() else ' ')+t
            if len(out)==1 and not ITEM.match(out[-1]): px=min(px,x)
    return '\n'.join(s for s in out if s!='•')
allq=[];rep={}
for f in sorted(glob.glob('L/*.lines')):
    nm=os.path.basename(f)[:-6]
    if nm.startswith('Banking'): continue
    R=[]
    for l in open(f,encoding='utf-8').read().split('\n'):
        p=l.split('|',4)
        if p[0]=='P': continue
        k,pn,x,b,t=p
        if re.fullmatch(r'\d{1,3}',t) and int(x)>250: continue
        x=int(x)
        if t.startswith('·'): t='•'+t[1:]
        cutp=[m.end() for m in re.finditer(r'(?:only|\d)(?=\(?[b-e]\)(?: |$))',t)] if nm.endswith('PART_2') and re.search(r'only\(?[b-e]\)|\d\(?e\) ',t) else []
        parts=[t[i:j].strip() for i,j in zip([0]+cutp,cutp+[len(t)])]
        if len(parts)>1:
            for q in parts: R.append((k,int(pn),x,b,q))
            continue
        R.append((k,int(pn),x,b,t))
    # glue an option letter left alone on its line to the next line
    for i in range(len(R)-1):
        if re.fullmatch(r'[b-e]\)',R[i][4]): R[i]=(*R[i][:4],R[i][4]+' '+R[i+1][4]); R[i+1]=(*R[i+1][:4],'')
    n=len(R);bad=[]
    # locate option runs: A then B.. ending at answer
    ans=[i for i in range(n) if ANS.match(R[i][4])]
    prev_end=0;qs=[]
    for ai in ans:
        # walk back to find options
        want=None;pos={}
        j=ai-1
        lo=max(prev_end,ai-60)
        cand=[i for i in range(lo,ai) if OPT.match(R[i][4])]
        # choose last 'a' that is followed by b,c,d
        seq=None
        for s in reversed([i for i in cand if OPT.match(R[i][4]).group(1).lower()=='a']):
            cur=[s]
            for c in 'bcde':
                nx=[i for i in cand if i>cur[-1] and OPT.match(R[i][4]).group(1).lower()==c]
                if not nx: break
                cur.append(nx[0])
            if len(cur)>=4: seq=cur;break
        if not seq: bad.append((R[ai][1],'noopts',R[ai][4][:60]));prev_end_candidate=ai+1;qs.append(None);prev_end=ai+1;continue
        opts=[]
        while seq[0]-1>=lo and OPT.match(R[seq[0]-1][4]) and OPT.match(R[seq[0]-1][4]).group(1).lower()=='a': seq[0]-=1
        for q,s in enumerate(seq):
            e=seq[q+1] if q+1<len(seq) else ai
            seg=[r for r in R[s:e] if r[0]=='E']
            if not seg: seg=[R[s]]
            t=OPT.match(R[s][4]).group(2) if R[s][0]=='E' else ''
            rest=[r[4] for r in seg[1:] if not EXP.match(r[4]) and not (OPT.match(r[4]) and OPT.match(r[4]).group(1).lower()=='abcde'[q])] if R[s][0]=='E' else [r[4] for r in seg]
            opts.append(re.sub(r'\s+',' ',' '.join([t]+rest)).strip())
        m=ANS.match(R[ai][4])
        qs.append(dict(src=nm,page=R[seq[0]][1],s=seq[0],ai=ai,opts=opts,a='abcde'.index(m.group(1).lower()),atext=m.group(2)))
        prev_end=ai+1
    good=[q for q in qs if q]
    starts=[]
    for idx,q in enumerate(good):
        lo=good[idx-1]['ai']+1 if idx else 0
        st=None;num=None
        for i in range(q['s']-1,lo-1,-1):
            mm=QM.match(R[i][4])
            if mm: st=i;num=int(mm.group(1));break
        if st is None:
            last=next((g['num'] for g in reversed(good[:idx]) if g.get('num')),0)
            end=next((i for i in range(lo,q['s']) if R[i][0]=='H'),q['s'])
            for i in range(end-1,lo-1,-1):
                mm=re.match(r'^(\d{1,3})\s*\.\s*\S',R[i][4])
                if mm and R[i][2]<=80 and last<int(mm.group(1))<=last+12 and R[i][0]=='E': st=i;num=int(mm.group(1));break
            if st is not None: q['how']='plain'
        if st is None and nm.startswith('Digital'):
            i=q['s']-1
            while i>=lo and (R[i][0]=='H' or R[i][3]=='B') and not EXP.match(R[i][4]): i-=1
            st=i+1;q['how']='bold'
        elif st is None:
            q['how']='guess'
            OPEN=re.compile(r"^(What|Which|Who|Where|When|How|Consider|With (reference|respect)|Recently|In which|Under|Identify|Match|As per|According|Regarding|In (the context|September|October|November|August|July)|Assertion)\b")
            c=[i for i in range(lo,end) if i==lo or R[i-1][4].rstrip().endswith(('.','.)','.”'))]
            c=[i for i in c if R[i][2]<=80 and i>lo and not R[i][4].startswith(('•','Statement','Explanation','Solution'))]
            op=[i for i in c if OPEN.match(R[i][4])]
            # the stem is the last block; prefer the earliest opener whose text up to the options has no "Statement N:" lines
            op=[i for i in op if not any(re.match('Statement \\d',R[j][4]) for j in range(i,end))]
            st=op[0] if op else (c[-1] if c else lo)
        else: q['how']='num'
        q['st']=st;q['num']=num
    for idx,q in enumerate(good):
        e=good[idx+1]['st'] if idx+1<len(good) else n
        stem=[]
        for i in range(q['st'],q['s']):
            k,pn,x,b,t=R[i]
            if k!='E':
                if stem and k=='H' and not nm.startswith('Digital'):
                    q['cut']=[r[4] for r in R[i:q['s']] if r[0]=='E' and not OPT.match(r[4])]
                    break
                continue
            mm=QM.match(t)
            if mm: t=mm.group(2)
            if t: stem.append((x,t))
        if stem and q['how'] in('plain','bold','guess'):
            mm=re.match(r'^(\d{1,4})\s*[.)]\s*(.*)$',stem[0][1])
            if mm: q['num']=int(mm.group(1));stem[0]=(stem[0][0],mm.group(2))
        while stem and re.match(r'^\(?[aA][).]\s',stem[-1][1]): stem.pop()
        q['q']=re.sub(r'\s*\((IBPS|SBI)[^)]*(MOCK|MAINS|PRE)[^)]*\)','',join(stem)).strip()
        ex=[];seen=False
        for i in range(q['ai']+1,e):
            k,pn,x,b,t=R[i]
            if k!='E': continue
            mm=EXP.match(t)
            if ANS.match(t) or (mm and seen): break
            if mm and not seen and len(ex)>5: break
            if mm and not seen:
                seen=True; ex=[]; t=mm.group(2)
                if not t: continue
            ex.append((x,t))
        q['expl']=join(ex)
        if not q['expl']:pass
    for q in good:
        allq.append({k:q.get(k) for k in('src','page','num','how','q','opts','a','atext','expl','cut')})
    print(nm,'ans',len(ans),'parsed',len(good),'bad',bad[:12],collections.Counter(q['how'] for q in good))
    nums=[q['num'] for q in good if q['num']]
    print('  missing nums',sorted(set(range(min(nums),max(nums)+1))-set(nums))[:60] if nums else '')
json.dump(allq,open('raw.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
