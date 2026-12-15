# PDF -> reading-order lines (column aware), boilerplate dropped.  Usage: lines.py <folder with the PDFs> <output dir>
import fitz,glob,os,re,sys
DEV=re.compile('[\u0900-\u097f]')
src,out=sys.argv[1:3]
for p in sorted(glob.glob(os.path.join(src,'*.pdf'))):
    d=fitz.open(p); res=[]; nm=re.sub(r'\W+','_',os.path.basename(p)[:-4])
    for pn,pg in enumerate(d,1):
        W=pg.rect.width; H=pg.rect.height; L=[]
        words=pg.get_text('words')
        # group words into lines via dict lines
        for b in pg.get_text('dict')['blocks']:
            if b['type']: continue
            for l in b['lines']:
                t=''.join(s['text'] for s in l['spans']).replace('\u200b','').replace('\xa0',' ')
                if not t.strip(): continue
                x0,y0,x1,y1=l['bbox']
                bold=any('Bold' in s['font'] for s in l['spans'] if s['text'].strip())
                mang=any(re.search('Mangal|Kokila|Nirmala|Utsaah|Aparajita|Devan',s['font']) for s in l['spans'] if s['text'].strip())
                L.append([x0,y0,x1,y1,t.rstrip(),bold,mang])
        body=[l for l in L if not re.search(r'\d{10}|QS COMPILATIONS|^\s*Page \| \d+|yesofficer',l[4],re.I)]
        wide=sum(1 for l in body if l[0]<W*.45 and l[2]>W*.56)
        two=any(l[0]>W*.47 for l in body) and wide<=max(3,len(body)*.08)
        cols=[[l for l in body if l[0]<W*.47],[l for l in body if l[0]>=W*.47]] if two else [body]
        for c in cols:
            c.sort(key=lambda l:(round((l[1]+l[3])/2),l[0]))
            rows=[]
            for l in c:
                m=(l[1]+l[3])/2
                if rows and abs(rows[-1][0]-m)<4: rows[-1][1].append(l)
                else: rows.append([m,[l]])
            for m,r in rows:
                r.sort(key=lambda l:l[0])
                t=re.sub(r'\s+',' ',' '.join(x[4] for x in r)).strip()
                b='B' if sum(len(x[4]) for x in r if x[5])>=0.6*len(t) else 'n'
                xx=int(r[0][0]); xx=xx-252 if two and xx>=W*.47 else xx
                res.append(('H' if DEV.search(t) or any(x[6] for x in r) else 'E')+f'|{pn}|{xx}|{b}|{t}')
        res.append(f'P|{pn}|{"2" if two else "1"}|')
    open(f'{out}/{nm}.lines','w',encoding='utf-8').write('\n'.join(res))
    one=sum(1 for r in res if r.startswith('P|') and r.split('|')[2]=='1')
    print(nm,len(d),'one-col pages',one,'lines',len(res),'hindi',sum(r[0]=='H' for r in res))
