# Solvers for the 31 sets of c31. Each returns a list of (value, solution) in question order.
# value: number, or Fraction-ratio tuple ('R', a, b), or None (=> expected "None of these")
from fractions import Fraction as F
def R(a,b): return ('R',F(a)/F(b))
def pct(a,b): return F(a)*100/F(b)
def f(x): 
    x=F(x)
    return str(int(x)) if x.denominator==1 else (f"{float(x):.2f}".rstrip('0').rstrip('.'))
def rr(a,b):
    x=F(a)/F(b); return f"{x.numerator} : {x.denominator}"

def s1():
    tot=5400; deg={'Mon':48,'Tue':84,'Wed':66,'Thu':108,'Fri':54}
    v={k:F(tot*d,360) for k,d in deg.items()}  # 15 per degree
    out=[]
    out.append(((v['Wed']+250)/2,f"Wednesday = 66 x 15 = {f(v['Wed'])}; machine-made = ({f(v['Wed'])} + 250) / 2 = {f((v['Wed']+250)/2)}"))
    out.append(((v['Mon']+v['Wed'])/2,f"Monday = 48 x 15 = {f(v['Mon'])}; Wednesday = {f(v['Wed'])}; average = ({f(v['Mon'])} + {f(v['Wed'])}) / 2 = {f((v['Mon']+v['Wed'])/2)}"))
    out.append((v['Tue']*11/18,f"Tuesday = 84 x 15 = {f(v['Tue'])}; handwoven = {f(v['Tue'])} x 11/18 = {f(v['Tue']*11/18)}"))
    sat=v['Thu']-648
    out.append((pct(sat-v['Mon'],v['Mon']),f"Thursday = 108 x 15 = {f(v['Thu'])}; Saturday = {f(v['Thu'])} - 648 = {f(sat)}; Monday = {f(v['Mon'])}; ({f(sat)} - {f(v['Mon'])}) / {f(v['Mon'])} x 100 = {f(pct(sat-v['Mon'],v['Mon']))}%"))
    # Thursday->Friday: Fri total 810, Thu total 1620 => total fall 810 = 0.25H + 675
    H=(v['Thu']-v['Fri']-675)/F(1,4)
    out.append((H*F(3,4),f"Total fall = {f(v['Thu'])} - {f(v['Fri'])} = {f(v['Thu']-v['Fri'])}; 0.25 x handwoven(Thu) + 675 = {f(v['Thu']-v['Fri'])}, so handwoven(Thu) = {f(H)}; Friday = 0.75 x {f(H)} = {f(H*F(3,4))}"))
    return out

def s2():
    gA,gB,gC=35,42,49   # 14k+14=84 -> k=5
    a=77-gA; c=133-gC; b=63
    totB=b+gB
    out=[]
    gD=F(12,7)*c; totD=3*77; bD=totD-gD
    out.append((bD,f"Girls A, B, C = 7k, 7k+7, 7k+14; A + C students = 210, so boys A + C = 126 and girls A + C = 84 = 14k + 14, k = 5: girls = 35, 42, 49. Boys A = 77 - 35 = 42, C = 133 - 49 = 84 (42, 63, 84). D girls = 12/7 x 84 = {f(gD)}; D total = 3 x 77 = {totD}; boys D = {totD} - {f(gD)} = {f(bD)}"))
    out.append((a,f"Girls = 35, 42, 49 (7k, 7k+7, 7k+14, with girls A + C = 210 - 126 = 84 so k = 5). Boys in A = 77 - 35 = {a}"))
    out.append((R(gB,gC),f"Girls B : girls C = {gB} : {gC} = {rr(gB,gC)}"))
    out.append((77+totB+133,f"Students: A = 77, B = 63 + 42 = {totB}, C = 133; total = {77+totB+133}"))
    out.append((pct(gB,totB),f"Girls in B = 42 of {totB} students; 42 / {totB} x 100 = {f(pct(gB,totB))}%"))
    return out

def s3():
    iA=180; oA=120   # iA + (iA-60) = 300
    iB=315-iA; oB=iB-45
    oC=iA+45; iC=531-oC
    out=[]
    out.append((R(iA+iC,oC),f"A: indoor + (indoor - 60) = 300 -> indoor 180, outdoor 120. B indoor = 315 - 180 = 135, outdoor 90. C outdoor = 180 + 45 = 225, indoor = 531 - 225 = 306. Ratio = (180 + 306) : 225 = 486 : 225 = {rr(iA+iC,oC)}"))
    out.append((pct((iB+iC)-(oB+oC),oB+oC),f"B + C indoor = 135 + 306 = {iB+iC}; B + C outdoor = 90 + 225 = {oB+oC}; ({iB+iC} - {oB+oC}) / {oB+oC} x 100 = {f(pct((iB+iC)-(oB+oC),oB+oC))}%"))
    out.append((pct(iA,oA),f"A indoor 180, outdoor 120; 180 / 120 x 100 = {f(pct(iA,oA))}%"))
    nA=iA+F(96*5,12); nB=iB+F(96*7,12)
    out.append((abs(nB-nA),f"96 split 5 : 7 = 40 and 56; A = 180 + 40 = {f(nA)}; B = 135 + 56 = {f(nB)}; difference = {f(nB-nA)}"))
    I=iA+iB+iC; O=oA+oB+oC
    out.append((I-O,f"Indoor = 180 + 135 + 306 = {I}; outdoor = 120 + 90 + 225 = {O}; difference = {I-O}"))
    return out

def s4():
    avg={'Mar':140,'Apr':160,'May':96}; sh={'Mar':F(30,100),'Apr':F(35,100),'May':F(375,1000)}; C={'Mar':98,'Apr':120,'May':72}
    tot={k:3*v for k,v in avg.items()}
    A={k:tot[k]*sh[k] for k in tot}; B={k:tot[k]-A[k]-C[k] for k in tot}
    out=[]
    tv=B['Mar']*5/7
    out.append((abs(tv-B['May']),f"Totals = 3 x average: Mar 420, Apr 480, May 288. B = total - A - C: Mar {f(B['Mar'])}, Apr {f(B['Apr'])}, May {f(B['May'])}. B's TVs in March = 196 x 5/7 = {f(tv)}; difference with May total ({f(B['May'])}) = {f(abs(tv-B['May']))}"))
    out.append((R(A['Mar'],A['May']),f"A: Mar = 30% of 420 = {f(A['Mar'])}; May = 37.5% of 288 = {f(A['May'])}; ratio = {rr(A['Mar'],A['May'])}"))
    out.append((B['May']*F(2,3)+A['Apr'],f"B May = 288 - 108 - 72 = {f(B['May'])}; males = 2/3 of it = {f(B['May']*F(2,3))}; A April = 35% of 480 = {f(A['Apr'])}; sum = {f(B['May']*F(2,3)+A['Apr'])}"))
    stock=B['Mar']/F(7,10)
    out.append((stock-B['Mar'],f"B March sales = 196 = 70% of stock, so stock = 280; unsold = 280 - 196 = {f(stock-B['Mar'])}"))
    out.append((sum(B.values()),f"B = 196 + 192 + 108 = {f(sum(B.values()))}"))
    return out

def s5():
    B=F(1160)/F(145,100); A=1160-B
    sA=A*F(3,4); lA=A/4; sB=B*F(4,5); lB=B/5
    out=[]
    out.append((pct(lA,A),f"A + B = 1,160 and A = 0.45B, so B = 800, A = 360. A: short = 3 x long, so long = 360/4 = {f(lA)}; {f(lA)} / 360 x 100 = {f(pct(lA,A))}%"))
    out.append((pct(sB+80,B+160),f"B: long = 800/5 = 160, short = 640. After adding 160 (80 short, 80 long): short = 720 of 960 = {f(pct(sB+80,B+160))}%"))
    x=F(160-4*90*1,1) # placeholder replaced below
    # (90-x)*4 = 160+x
    x=F(4*90-160,5)
    out.append((B+x,f"Long A = 90, long B = 160. 4(90 - x) = 160 + x -> x = 40. New B total = 800 + 40 = {f(B+x)}"))
    S=sA+sB; L=lA+lB
    out.append((pct(S-L,L),f"Short = 270 + 640 = {f(S)}; long = 90 + 160 = {f(L)} (ratio 91 : 25, difference 660). ({f(S)} - {f(L)}) / {f(L)} x 100 = {f(pct(S-L,L))}%"))
    return out

DAYS6={'Mon':135,'Tue':255,'Wed':150,'Thu':285,'Fri':375,'Sat':225}
def s6():
    d=DAYS6; out=[]
    out.append((R(d['Sat'],d['Mon']+d['Tue']),f"Saturday = 225; Monday + Tuesday = 135 + 255 = 390; ratio = 225 : 390 = {rr(d['Sat'],d['Mon']+d['Tue'])}"))
    m=F(d['Wed']*8,15)
    out.append((m*F(65,100),f"Wednesday = 150; males = 150 x 8/15 = {f(m)}; not buying popcorn = 65% of {f(m)} = {f(m*F(65,100))}"))
    sun=d['Sat']*F(112,100)
    out.append((sun*F(7,12),f"Sunday = 225 x 1.12 = {f(sun)}; females = 7/12 x {f(sun)} = {f(sun*F(7,12))}"))
    out.append((pct(d['Wed'],d['Fri']),f"Wednesday = 150, Friday = 375; 150 / 375 x 100 = {f(pct(d['Wed'],d['Fri']))}%"))
    out.append((d['Tue']+d['Thu']+d['Sat'],f"Tuesday + Thursday + Saturday = 255 + 285 + 225 = {d['Tue']+d['Thu']+d['Sat']}"))
    return out

def s7():
    P=dict(c=125,s=174,g=66); Q=dict(c=144,s=95,g=42); out=[]
    out.append((P['c']+P['s']+Q['c']+Q['s'],f"125 + 174 + 144 + 95 = {P['c']+P['s']+Q['c']+Q['s']}"))
    out.append((pct(Q['s'],P['c']),f"Sand Q / cement P = 95 / 125 x 100 = {f(pct(Q['s'],P['c']))}%"))
    out.append((P['s']-Q['s']-Q['g'],f"Sand P - (sand Q + gravel Q) = 174 - (95 + 42) = {P['s']-Q['s']-Q['g']}"))
    stock=F(125)/F(625,1000)
    out.append((stock-125,f"Used cement 125 = 62.5% of stock, so stock = {f(stock)}; unused = {f(stock)} - 125 = {f(stock-125)}"))
    gR=F(875,1000)*144
    out.append(((66+42+gR)/3,f"R gravel = 0.875 x 144 = {f(gR)}; average = (66 + 42 + {f(gR)}) / 3 = {f((66+42+gR)/3)}"))
    return out

def s8():
    mA=105; wA=45; x=F(5*150-11*10,16); out=[]
    out.append((x,f"A: milk 105, water 45. (150 - x) : (10 + x) = 11 : 5 -> 750 - 5x = 110 + 11x -> x = {f(x)}"))
    mB=5+x*F(7,10); wB=5+x*F(3,10)
    out.append((pct(mB,mB+wB),f"x = 40: B gets 28 L milk and 12 L water. B: milk = 33, water = 17, total 50; milk % = {f(pct(mB,mB+wB))}%"))
    mAl=mA-x*F(7,10)
    out.append((R(mAl,wB),f"Milk left in A = 105 - 28 = {f(mAl)}; water in B = {f(wB)}; ratio = {rr(mAl,wB)}"))
    out.append((R(mB+18,wB),f"B milk = 33 + 18 = {f(mB+18)}; water = {f(wB)}; ratio = {rr(mB+18,wB)}"))
    wAl=wA-x*F(3,10); w=mAl*F(4,7)-wAl
    out.append((w,f"A after transfer: milk {f(mAl)}, water {f(wAl)}. 77 / (33 + w) = 7/4 -> 33 + w = 44 -> w = {f(w)} litres"))
    return out

def s9():
    pc=dict(J=6,K=5,L=27,M=38,N=24); T=F(440*100,27-5)
    q={k:T*v/100 for k,v in pc.items()}; out=[]
    out.append((pct(q['K']+q['L'],q['M']-q['J']),f"x + 5 + 27 + 38 + 4x = 100 -> x = 6, so J = 6%, N = 24%. Total: 22% = 440 kg -> 2,000 kg. K + L = 32% = 640; M - J = 32% = 640; ratio = 100%"))
    out.append((R(q['K']+68,q['N']),f"K = 100, so June K = 168; N (May) = 24% of 2,000 = 480; ratio = 168 : 480 = {rr(q['K']+68,q['N'])}"))
    P=q['M']*13/19
    out.append((R(q['K'],P),f"M = 38% = 760; P = 760 x 13/19 = {f(P)}; K = 100; ratio = 100 : {f(P)} = {rr(q['K'],P)}"))
    out.append((q['M']-q['L'],f"M - L = 38% - 27% = 11% of 2,000 = {f(q['M']-q['L'])}"))
    return out

def s10():
    T=dict(A=152,B=176,C=144,D=160); Ph=dict(A=96,B=104,C=80,D=80); H={k:T[k]-Ph[k] for k in T}; out=[]
    out.append((pct(H['C']+H['D'],sum(Ph.values())),f"Physics: 96, 104, 80, 80 (total 360). History = total - physics: A 56, B 72, C 64, D 80. History C + D = 144; 144 / 360 x 100 = {f(pct(H['C']+H['D'],sum(Ph.values())))}%"))
    hA=H['A']*F(5,2); pA=Ph['A']*F(4,3); m=3*117-hA-pA
    out.append((m,f"A history = 56 x 2.5 = {f(hA)}; physics = 96 x 4/3 = {f(pA)}; maths = 3 x 117 - {f(hA)} - {f(pA)} = {f(m)}"))
    sh=74*5-sum(H.values()); sp=88*5-sum(Ph.values())
    out.append((sh+sp,f"History total = 74 x 5 = 370 less A-D {sum(H.values())} -> E = {sh}; physics total = 88 x 5 = 440 less {sum(Ph.values())} -> E = {sp}; E total = {sh+sp}"))
    eng=(H['A']-12)+H['B']*F(5,6)
    out.append((eng,f"English A = 56 - 12 = 44; English B = 5/6 x 72 = {f(H['B']*F(5,6))}; total = {f(eng)}"))
    out.append((R(H['B'],H['D']),f"History B : D = 72 : 80 = {rr(H['B'],H['D'])}"))
    return out

def s11():
    pl={'Aarav':(78,18,246),'Bhavna':(83,16,243),'Chirag':(76,22,244),'Divya':(40,24,208),'Esha':(89,8,253)}
    SM={k:(t-p) for k,(p,d,t) in pl.items()}
    S={k:F(SM[k]+pl[k][1],2) for k in pl}; M={k:S[k]-pl[k][1] for k in pl}; out=[]
    out.append((S['Esha']-M['Aarav'],f"Speed + Memory = total - Puzzle; Speed = (sum + diff)/2: Aarav S 93, M 75; Esha S = (164 + 8)/2 = 86. Esha Speed - Aarav Memory = 86 - 75 = {f(S['Esha']-M['Aarav'])}"))
    faiz=149-S['Chirag']
    out.append((R(faiz,M['Esha']),f"Chirag Speed = (168 + 22)/2 = 95; Faiz Speed = 149 - 95 = {f(faiz)}; Esha Memory = 78; ratio = {rr(faiz,M['Esha'])}"))
    bs=SM['Bhavna']
    out.append((pct(bs-40,40),f"Bhavna Speed + Memory = 243 - 83 = {bs}; Divya Puzzle = 40; ({bs} - 40) / 40 x 100 = {f(pct(bs-40,40))}%"))
    out.append((pct(246,300),f"Maximum = 3 x 100 = 300; Aarav 246 / 300 x 100 = {f(pct(246,300))}%"))
    pg=S['Bhavna']+40-pl['Bhavna'][0]
    out.append((pg,f"(Speed B + Speed G)/2 = (Puzzle B + Puzzle G)/2; Speed B = (160 + 16)/2 = 88; 88 + 40 = 83 + Puzzle G -> Puzzle G = {f(pg)}"))
    return out

def s12():
    lit=dict(A=620,B=560,C=680,D=780,E=640); ill=dict(A=740,B=410,C=510,D=630,E=750); out=[]
    mB=F(11,14)*560; mE=F(7,16)*640; imm=920-mB-mE
    out.append((imm,f"Literate males: B = 11/14 x 560 = {f(mB)}; E = 7/16 x 640 = {f(mE)}; sum {f(mB+mE)}. Illiterate males = 920 - {f(mB+mE)} = {f(imm)}"))
    u=F(10,100)*680+F(9,17)*510+F(45,100)*780+F(4,9)*630
    out.append((u,f"C: 10% x 680 = 68, 9/17 x 510 = 270; D: 45% x 780 = 351, 4/9 x 630 = 280; total = {f(u)}"))
    out.append((R(lit['A']+lit['B'],ill['A']+ill['C']),f"Literate A + B = 1,180; illiterate A + C = 1,250; ratio = {rr(1180,1250)}"))
    s=F(20,100)*620+F(40,100)*560+F(15,100)*680
    out.append((pct(s,ill['E']),f"20% x 620 + 40% x 560 + 15% x 680 = 124 + 224 + 102 = {f(s)}; E illiterate = 750; {f(s)} / 750 x 100 = {f(pct(s,750))}%"))
    out.append((F(sum(lit.values())-sum(ill.values()),5),f"Average literate = 3,280 / 5 = 656; average illiterate = 3,040 / 5 = 608; difference = {f(F(sum(lit.values())-sum(ill.values()),5))}"))
    return out

def s13():
    k=F(924-86-57,11); bo=7*k; to=4*k; out=[]
    out.append((924-57-bo/7,f"Only bus + only train = 924 - 86 - 57 = 781 = 11k, k = 71: only bus = 497, only train = 284. One-seventh of 497 = 71 stop using passes. At least one type = (924 - 57) - 71 = {f(924-57-bo/7)}"))
    out.append((bo+86,f"Bus passes = only bus + both = 497 + 86 = {f(bo+86)}"))
    out.append((R(86+74,to-74),f"Both = 86 + 74 = 160; only train = 284 - 74 = 210; ratio = 160 : 210 = {rr(160,210)}"))
    out.append((bo+57,f"Not using train = only bus + neither = 497 + 57 = {f(bo+57)}"))
    return out

SOC=dict(A=216,B=360,C=288,D=432); MF=dict(A=F(5,12),B=F(3,5),C=F(7,12),D=F(5,8))
def s14():
    M={k:SOC[k]*MF[k] for k in SOC}; Fm={k:SOC[k]-M[k] for k in SOC}; out=[]
    eM=(Fm['C']+Fm['D'])/2; eF=eM*F(5,3)
    out.append((eF,f"Totals A 216, B 360, C 288, D 432. Females: A 126, B 144, C 120, D 162. E males = (120 + 162)/2 = {f(eM)}; females = {f(eM)} x 5/3 = {f(eF)}"))
    emp=Fm['D']*F(8,9)
    out.append(((emp+M['A'])/2,f"D females = 162; employed = 8/9 x 162 = {f(emp)}; A males = 5/12 x 216 = {f(M['A'])}; average = {f((emp+M['A'])/2)}"))
    gM=M['D']*F(11,15)
    out.append((gM+Fm['B'],f"D males = 5/8 x 432 = {f(M['D'])}; G males = {f(M['D'])} x 11/15 = {f(gM)}; B females = 2/5 x 360 = {f(Fm['B'])}; total = {f(gM+Fm['B'])}"))
    out.append((sum(Fm.values()),f"Females = 126 + 144 + 120 + 162 = {f(sum(Fm.values()))}"))
    out.append((pct(M['B']-Fm['C'],Fm['C']),f"B males = 3/5 x 360 = {f(M['B'])}; C females = 5/12 x 288 = {f(Fm['C'])}; ({f(M['B'])} - {f(Fm['C'])}) / {f(Fm['C'])} x 100 = {f(pct(M['B']-Fm['C'],Fm['C']))}%"))
    return out

def s15():
    P=270; pB=F(P*5,9); pW=P-pB; Q=P+170; qW=Q*F(45,100); qB=Q-qW; Rt=Q*F(3,2); rB=Rt*F(6,11); rW=Rt-rB; out=[]
    out.append((R(pW+rW,qB+rB),f"P: brown 150, white 120. Q = 440: white 198, brown 242. R = 660: brown 360, white 300. White P + R = 420; brown Q + R = 602; ratio = {rr(pW+rW,qB+rB)}"))
    out.append((F(225,1000)*rB+F(1,2)*qW,f"22.5% x 360 = {f(F(225,1000)*rB)}; 50% x 198 = {f(qW/2)}; total sold = {f(F(225,1000)*rB+qW/2)}"))
    out.append((pB+qB,f"Brown P + Q = 150 + 242 = {f(pB+qB)}"))
    wt=pW+qW+rW
    out.append((wt/6,f"White eggs = 120 + 198 + 300 = {f(wt)}; trays = {f(wt)} / 6 = {f(wt/6)}"))
    out.append((qB*F(10,11)-qW,f"Q brown = 242; for 11 : 10 white = 220; add 220 - 198 = {f(qB*F(10,11)-qW)}"))
    return out

def s16():
    S=F(1800*100,2); food=S*F(45,100); rent=S*F(18,100); ut=S*F(9,100); ppf=S*F(8,100); out=[]
    out.append((food,f"Food : rent : utilities = 5 : 2 : 1 of 72% = 45%, 18%, 9%. Remaining 28%; PPF = 2/7 of it = 8%; petty cash = 20%. Petty cash - rent = 2% of salary = 1,800, so salary = 90,000. Food = 45% = {f(food)}"))
    out.append((ppf+ut,f"PPF = 8% = {f(ppf)}; utilities = 9% = {f(ut)}; total = {f(ppf+ut)}"))
    out.append((R(rent,ppf),f"Rent = 18% = {f(rent)}; PPF = 8% = {f(ppf)}; ratio = {rr(rent,ppf)}"))
    out.append((S,f"2% of salary = 1,800, so salary = 1,800 x 50 = {f(S)}"))
    out.append((food+rent+ut,f"72% of 90,000 = {f(food+rent+ut)}"))
    return out

def s17():
    con=dict(A=780,B=990,C=750,D=960,E=810,F=900); rt=dict(A=(12,13),B=(7,11),C=(4,5),D=(7,8),E=(2,3),F=(7,10))
    per={k:F(con[k]*rt[k][0],rt[k][1]) for k in con}; out=[]
    tot={k:con[k]+per[k] for k in con}
    out.append((R(tot['B'],tot['C']),f"Permanent = contract x ratio: A 720, B 630, C 600, D 840, E 540, F 630. Total B = 990 + 630 = {f(tot['B'])}; total C = 750 + 600 = {f(tot['C'])}; ratio = {rr(tot['B'],tot['C'])}"))
    out.append((pct(per['E']+per['F'],tot['D']),f"Permanent E + F = 540 + 630 = {f(per['E']+per['F'])}; D total = 960 + 840 = {f(tot['D'])}; {f(pct(per['E']+per['F'],tot['D']))}%"))
    gc=2*805-con['A']; gp=2*735-per['A']
    out.append((gc+gp,f"G contract = 2 x 805 - 780 = {f(gc)}; G permanent = 2 x 735 - 720 = {f(gp)}; total = {f(gc+gp)}"))
    out.append((1290-per['D']*F(7,12),f"D permanent = 840; male permanent = 7/12 x 840 = {f(per['D']*F(7,12))}; male contract = 1,290 - 490 = {f(1290-per['D']*F(7,12))}"))
    out.append((R(per['B'],con['E']),f"Permanent B = 630; contract E = 810; ratio = {rr(per['B'],con['E'])}"))
    return out

def s18():
    Rj={1:(91,6,7),2:(132,5,6)}; Tr={1:(95,9,10),2:(144,4,5)}
    rc={q:F(t*c,c+m) for q,(t,c,m) in Rj.items()}; rm={q:Rj[q][0]-rc[q] for q in Rj}
    tc={q:F(t*c,c+m) for q,(t,c,m) in Tr.items()}; tm={q:Tr[q][0]-tc[q] for q in Tr}; out=[]
    sag=F(9,5)*tm[1]; sagc=rc[1]*F(5,6); sagm=sag-sagc
    out.append((rc[2]-sagm,f"Rajat Q1: 42 cultural, 49 modern; Q2: 60 cultural, 72 modern. Tarun Q1: 45 cultural, 50 modern; Q2: 64 cultural, 80 modern. Sagar Q1 total = 9/5 x 50 = {f(sag)}; cultural = 5/6 x 42 = {f(sagc)}; modern = {f(sagm)}. Rajat Q2 cultural - Sagar modern = 60 - {f(sagm)} = {f(rc[2]-sagm)}"))
    q3=F(7*132,11); c3=2*27-rc[1]; m3=q3-c3
    out.append((pct(m3,144),f"Rajat Q3 total = 132 x 7/11 = {f(q3)}; Q3 cultural = 2 x 27 - 42 = {f(c3)}; Q3 modern = {f(m3)}; Tarun Q2 total = 144; {f(m3)} / 144 x 100 = {f(pct(m3,144))}%"))
    x=F(132+16+6,2)
    out.append((x,f"(x + 11) + (x - 17) = 132 + 16 -> 2x - 6 = 148 -> x = {f(x)}"))
    out.append((F(tm[1]+tm[2],2)-rc[1],f"Tarun average modern = (50 + 80)/2 = {f(F(tm[1]+tm[2],2))}; Rajat Q1 cultural = 42; difference = {f(F(tm[1]+tm[2],2)-rc[1])}"))
    out.append((R(rc[2],tm[1]),f"Rajat Q2 cultural = 60; Tarun Q1 modern = 50; ratio = 60 : 50 = {rr(rc[2],tm[1])}"))
    return out

PAR=dict(A=[44,32,60,76,48],B=[68,56,36,40,64],C=[52,40,72,28,84])
def s19():
    A,B,C=PAR['A'],PAR['B'],PAR['C']; out=[]
    out.append((R(B[2]+B[4],C[1]+C[3]),f"Team B Wed + Fri = 36 + 64 = {B[2]+B[4]}; team C Tue + Thu = 40 + 28 = {C[1]+C[3]}; ratio = {rr(B[2]+B[4],C[1]+C[3])}"))
    out.append((pct(C[1]-A[1],A[1]),f"Tuesday: C = 40, A = 32; (40 - 32) / 32 x 100 = {f(pct(C[1]-A[1],A[1]))}%"))
    out.append((F(sum(A[:4]),4),f"A Mon-Thu = 44 + 32 + 60 + 76 = {sum(A[:4])}; / 4 = {f(F(sum(A[:4]),4))}"))
    out.append((sum(B)*F(12,11),f"B this week = 68 + 56 + 36 + 40 + 64 = {sum(B)}; next week = {sum(B)} x 12/11 = {f(sum(B)*F(12,11))}"))
    out.append((abs((A[3]+A[4])-(B[3]+B[4])),f"Thu + Fri: A = 76 + 48 = {A[3]+A[4]}; B = 40 + 64 = {B[3]+B[4]}; difference = {abs((A[3]+A[4])-(B[3]+B[4]))}"))
    return out

MALE=dict(A=117,B=162,C=108,D=189,E=153)
def s20():
    m=MALE; out=[]
    fB=F(7,6)*m['B']; fC=m['D']+27
    out.append((fB+fC,f"Males: A 117, B 162, C 108, D 189, E 153. B females = 7/6 x 162 = {f(fB)}; C females = 189 + 27 = {f(fC)}; total = {f(fB+fC)}"))
    out.append((F(m['E']+m['B']+m['C'],3),f"(153 + 162 + 108) / 3 = {f(F(m['E']+m['B']+m['C'],3))}"))
    fb=F(m['C']*2,9); fa=fb*F(5,3)
    out.append((fa,f"Female B = 2/9 x male C = 2/9 x 108 = {f(fb)}; female A = 5/3 x {f(fb)} = {f(fa)}"))
    out.append((abs(m['A']-m['E']),f"Males A = 117, E = 153; difference = {abs(m['A']-m['E'])}"))
    out.append((R(m['C'],m['D']),f"Males C : D = 108 : 189 = {rr(m['C'],m['D'])}"))
    return out

def s21():
    P=(1600,2300,3100); Q=(2500,1700,2200); Rr=(1900,2600,2800); out=[]
    out.append((abs(P[1]*16-Rr[1]*11),f"May: P = 2,300 x 16 = {P[1]*16:,}; R = 2,600 x 11 = {Rr[1]*11:,}; difference = {abs(P[1]*16-Rr[1]*11):,}"))
    out.append((sum(Rr)-2700,f"R total = 1,900 + 2,600 + 2,800 = {sum(Rr):,}; active = {sum(Rr):,} - 2,700 = {sum(Rr)-2700:,}"))
    a=P[0]+Q[0]+Rr[0]
    out.append((pct(Q[0],a),f"April total = 1,600 + 2,500 + 1,900 = {a:,}; Q share = 2,500 / {a:,} x 100 = {float(pct(Q[0],a)):.2f}%"))
    jul=Q[2]*2
    out.append((sum(Q)+jul,f"Q July = 2 x 2,200 = {jul:,}; total = 2,500 + 1,700 + 2,200 + {jul:,} = {sum(Q)+jul:,}"))
    return out

def s22():
    k=16; B1,B2,B3=4*k,4*k+9,7*k; A1=5*k; A3=A1+64; A2=A3*F(7,8); out=[]
    out.append((R(A1,B3*F(4,7)),f"Let B1 = 4k, B3 = 7k, A1 = 5k, A3 = 5k + 64, B2 = 4k + 9. B total = 15k + 9 = (A3 + B3) - 7 = 12k + 57, so k = 16. B1 = 64, B2 = 73, B3 = 112; A1 = 80, A2 = 126, A3 = 144. B3 type X = 4/7 x 112 = {f(B3*F(4,7))}; ratio 80 : 64 = {rr(A1,B3*F(4,7))}"))
    out.append((A2*F(5,7),f"A Year 2 = 7/8 x 144 = {f(A2)}; outside local market = 5/7 x {f(A2)} = {f(A2*F(5,7))}"))
    C3=A1*F(11750,10000)
    out.append((C3+B2,f"C Year 3 = 1.175 x 80 = {f(C3)}; B Year 2 = 73; sum = {f(C3+B2)}"))
    sA=A3/F(72,100); sB=B3/F(56,100)
    out.append((abs((sA-A3)-(sB-B3)),f"A stock = 144 / 0.72 = {f(sA)}, unsold = {f(sA-A3)}; B stock = 112 / 0.56 = {f(sB)}, unsold = {f(sB-B3)}; difference = {f(abs((sA-A3)-(sB-B3)))}"))
    out.append(((A1+A2+A3)-(B1+B2+B3),f"A total = 80 + 126 + 144 = {f(A1+A2+A3)}; B total = 64 + 73 + 112 = {B1+B2+B3}; difference = {f((A1+A2+A3)-(B1+B2+B3))}"))
    return out

def s23():
    sh=dict(A=F(125,10),B=20,C=F(375,10),D=25,E=5); q={k:F(16000)*v/100 for k,v in sh.items()}; out=[]
    w=q['A']*F(3,4)
    out.append((w*F(62,100),f"Mobiles (16,000 x share): A 2,000, B 3,200, C 6,000, D 4,000, E 800. A watches = 3/4 x 2,000 = {f(w)}; unsold = 62% of {f(w)} = {f(w*F(62,100))}"))
    out.append((q['C']-q['E'],f"C - E = 6,000 - 800 = {f(q['C']-q['E'])}"))
    out.append((R((q['D']+q['B']+q['C'])/3,(q['A']+q['E'])/2),f"Average D, B, C = (4,000 + 3,200 + 6,000)/3 = {f((q['D']+q['B']+q['C'])/3)}; average A, E = (2,000 + 800)/2 = {f((q['A']+q['E'])/2)}; ratio = {rr((q['D']+q['B']+q['C'])/3,(q['A']+q['E'])/2)}"))
    out.append((q['E']*F(185,100),f"E laptops = 1.85 x 800 = {f(q['E']*F(185,100))}"))
    u=F(16000*84,100)/28
    out.append((u*(9+7+3),f"Year 2 total mobiles = 16,000 x 0.84 = 13,440; ratio sum = 28, one part = {f(u)}; B + D + E = (9 + 7 + 3) x {f(u)} = {f(u*19)}"))
    return out

def s24():
    A=dict(Sat=84,Sun=126,Mon=112); B=dict(Sat=147,Sun=98,Mon=154); out=[]
    out.append((F(sum(B.values()),3),f"Centre B: 147, 98, 154; average = {sum(B.values())} / 3 = {f(F(sum(B.values()),3))}"))
    out.append((F(sum(A.values())*3,7),f"Centre A: 84, 126, 112; total = {sum(A.values())}; girls = 3/7 x {sum(A.values())} = {f(F(sum(A.values())*3,7))}"))
    ab=A['Mon']*F(4,7); bg=B['Mon']-91
    out.append((ab-bg,f"A Monday = 112; boys = 4/7 x 112 = {f(ab)}. B Monday = 154; girls = 154 - 91 = {bg}. Difference = {f(ab-bg)}"))
    out.append((R(A['Sun'],B['Sun']),f"Sunday: A = 126, B = 98; ratio = {rr(126,98)}"))
    out.append((A['Sun']-A['Sat'],f"A: 126 - 84 = {A['Sun']-A['Sat']}"))
    return out

def s25():
    tot=840; allthree=24; two=252-24; onlyCAT=165; onlyCRE=252; cre=F(55,100)*840
    y=(cre-onlyCRE-allthree)/2; z=two-2*y; onlyG=tot-allthree-two-onlyCAT-onlyCRE; out=[]
    out.append((onlyG,f"Exactly two exams = 252 - 24 = {two}. Only GMAT = 840 - 24 - {two} - 165 - 252 = {f(onlyG)}"))
    out.append((two,f"More than one exam = 252 includes the 24 in all three, so exactly two = 252 - 24 = {two}"))
    out.append((z,f"CRE total = 55% of 840 = {f(cre)} = 252 + 24 + 2y, so y = {f(y)} (GMAT-CRE only = CAT-CRE only). GMAT-CAT only = {two} - 2 x {f(y)} = {f(z)}"))
    one=onlyG+onlyCAT+onlyCRE
    out.append((pct(one,tot),f"Exactly one exam = {f(onlyG)} + 165 + 252 = {f(one)}; {f(one)} / 840 x 100 = {f(pct(one,tot))}%"))
    return out

def s26():
    T=dict(A=870,B=960,C=1180,D=1090,E=900); V=dict(A=320,B=420,C=470,D=390,E=260); O={k:T[k]-V[k] for k in T}; out=[]
    out.append((F(sum(O.values()),5),f"Occupied = total - vacant: A 550, B 540, C 710, D 700, E 640; sum = {sum(O.values())}; average = {f(F(sum(O.values()),5))}"))
    fam=100-F(448*100,O['E'])
    out.append((fam+9,f"E occupied = 640; bachelors = 448 = 70%, so families = 30% = a - 9, a = {f(fam+9)}"))
    out.append((pct(V['A']+V['B']+V['E'],sum(T.values())),f"Vacant A + B + E = 320 + 420 + 260 = {V['A']+V['B']+V['E']}; all apartments = {sum(T.values())}; {f(pct(V['A']+V['B']+V['E'],sum(T.values())))}%"))
    out.append((O['E']-O['A'],f"640 - 550 = {O['E']-O['A']}"))
    return out

def s27():
    hr=F(5,14)*294; op=F(13,15)*hr; rest=294-hr-op; mg=rest*3/7; sl=rest*4/7; out=[]
    out.append((hr-mg,f"HR = 5/14 x 294 = {f(hr)}; Operations = 13/15 x 105 = {f(op)}; remaining = {f(rest)} -> Management 3/7 = {f(mg)}, Sales 4/7 = {f(sl)}. HR - Management = {f(hr-mg)}"))
    out.append((pct(sl-mg,sl),f"Management = 42, Sales = 56; (56 - 42) / 56 x 100 = {f(pct(sl-mg,sl))}%"))
    om=op*F(9,13)
    out.append((pct(om,hr),f"Operations males = 9/13 x 91 = {f(om)}; {f(om)} / 105 x 100 = {f(pct(om,hr))}%"))
    out.append((R(mg,hr),f"Management : HR = 42 : 105 = {rr(mg,hr)}"))
    m=(sl-F(75,100)*op)/(F(4,10)-F(75,100))
    out.append((m,f"Let operations males = m, females = 91 - m. 0.4m + 0.75(91 - m) = 56 -> 68.25 - 0.35m = 56 -> m = {f(m)}"))
    return out

def s28():
    V=dict(A=375,B=550,C=425,D=475,E=325,F=525); N=dict(A=300,B=450,C=575,D=625,E=250,F=400); out=[]
    out.append((pct(V['B']+V['E'],N['E']),f"Veg B + E = 550 + 325 = {V['B']+V['E']}; non-veg E = 250; {f(pct(V['B']+V['E'],N['E']))}%"))
    ca=2*V['A']+3*N['A']; cf=2*V['F']+3*N['F']
    out.append((R(ca,cf),f"Cost units (veg 2, non-veg 3): A = 2 x 375 + 3 x 300 = {ca}; F = 2 x 525 + 3 x 400 = {cf}; ratio = {rr(ca,cf)}"))
    a=N['B']+N['D']+N['E']; b=V['C']+V['E']
    out.append((R(a,b),f"Non-veg B + D + E = 450 + 625 + 250 = {a}; veg C + E = 425 + 325 = {b}; ratio = {rr(a,b)}"))
    out.append((pct(N['A'],N['A']+V['A']),f"A: non-veg = 300 of 675 dishes; {f(pct(N['A'],N['A']+V['A']))}%"))
    out.append((F(V['C']+V['F'],2),f"(425 + 525) / 2 = {f(F(V['C']+V['F'],2))}"))
    return out

def s29():
    k=F(48,F(6,10)); cp=dict(A=5*k,B=6*k,C=4*k); mA=cp['A']*F(3,2); sp=dict(A=mA*F(8,10),B=mA*F(88,100),C=cp['C']*F(125,100)*F(72,100)); out=[]
    pa=sp['A']-cp['A']; pb=sp['B']-cp['B']; pc=sp['C']-cp['C']
    out.append((2*pa+3*pb,f"CP = 5k, 6k, 4k; marked A = 7.5k, SP A = 0.8 x 7.5k = 6k, SP B = 0.88 x 7.5k = 6.6k; 0.6k = 48, k = 80. CP: A 400, B 480, C 320; SP: A 480, B 528, C 288. Profit A = 80, B = 48. 2 x 80 + 3 x 48 = {f(2*pa+3*pb)}"))
    out.append((pct(pa+pb+pc,sum(cp.values())),f"Total CP = 400 + 480 + 320 = 1,200; total SP = 480 + 528 + 288 = 1,296; profit % = 96 / 1,200 x 100 = {f(pct(pa+pb+pc,sum(cp.values())))}%"))
    out.append((R(pa,-pc),f"Profit per A = 480 - 400 = 80; loss per C = 320 - 288 = 32; ratio = 80 : 32 = {rr(pa,-pc)}"))
    mC=cp['C']*F(125,100); d=(mC-cp['C']*F(12,10))/mC*100
    out.append((d,f"Marked C = 1.25 x 320 = 400; SP for 20% profit = 384; discount = (400 - 384)/400 x 100 = {f(d)}%"))
    mB=mA; spb=mB*F(8,10)*F(9,10); loss=pct(cp['B']-spb,cp['B'])
    out.append((loss,f"Marked B = 600; new SP = 600 x 0.8 x 0.9 = {f(spb)}; loss = 480 - {f(spb)} = {f(cp['B']-spb)}; loss % = {f(loss)}%"))
    return out

def s30():
    FA=F(2160+360,F(28,10)); MA=FA/F(3,2); FB=FA-200; MB=MA-200; FC=FB*F(8,10); MC=FC*4/7; out=[]
    out.append((F(2,9)*FA+F(4,7)*FB-MC,f"Females: A + (A - 200) + 0.8(A - 200) = 2,160 -> 2.8A = 2,520, A = 900 (males 600). B: 700 F, 400 M. C: 560 F, males = 4/7 x 560 = {f(MC)}. 2/9 x 900 + 4/7 x 700 = 200 + 400 = 600; 600 - {f(MC)} = {f(F(2,9)*FA+F(4,7)*FB-MC)}"))
    mar=F(7,8)*MC+F(55,100)*FC
    out.append((mar,f"Married males = 7/8 x 320 = {f(F(7,8)*MC)}; married females = 55% x 560 = {f(F(55,100)*FC)}; total = {f(mar)}"))
    nur=(MA-F(32,100)*MA)+(MB-F(42,100)*MB)+(MC-F(7,16)*MC)
    out.append((nur,f"Nursing officers: A = 68% x 600 = {f(F(68,100)*MA)}; B = 58% x 400 = {f(F(58,100)*MB)}; C = 9/16 x 320 = {f(F(9,16)*MC)}; total = {f(nur)}"))
    out.append((R(FA,FB),f"Female A : B = 900 : 700 = {rr(FA,FB)}"))
    out.append((2160+MA+MB+MC,f"Males = 600 + 400 + 320 = {f(MA+MB+MC)}; staff = 2,160 + {f(MA+MB+MC)} = {f(2160+MA+MB+MC)}"))
    return out

def s31():
    a=F(3,F(32,10)-3); P=5*a; Q=4*a; Rv=6*a; mP=F(6,10)*P; wP=P-mP; mQ=F(8,10)*Q; wQ=Q-mQ; mR=Rv*F(2,3); wR=Rv-mR; out=[]
    x=F(25,P)*mP+F(20,Q)*mQ; y=F(25,P)*wP+F(20,Q)*wQ
    out.append((R(x,y),f"Milk in Q - milk in P = 0.2a = 3, a = 15: P = 75 L (milk 45, water 30), Q = 60 L (milk 48, water 12), R = 90 L (milk 60, water 30). From P 25 L: milk 15, water 10; from Q 20 L: milk 16, water 4. Total milk 31 : water 14 = {rr(x,y)}"))
    add=mR*F(4,5)-wR
    out.append((add,f"R: milk 60, water 30. For 5 : 4, water = 60 x 4/5 = 48; add 48 - 30 = {f(add)} litres"))
    mq=mQ*(1-F(15,Q))
    out.append((pct(mq,Q),f"Q: milk after replacing 15 L = 48 x (1 - 15/60) = {f(mq)} in 60 L; milk % = {f(pct(mq,Q))}%"))
    xx=(F(68,100)*30-mQ*F(30,Q))/(F(6,10)-F(68,100))
    out.append((xx,f"30 L of Q has 24 L milk. 0.6x + 24 = 0.68(x + 30) -> 0.08x = 3.6 -> x = {f(xx)} litres"))
    tm=mP+mQ+mR; tt=P+Q+Rv
    out.append((tm*(tt-75)/tt,f"All mixed: {f(tt)} L, milk = 45 + 48 + 60 = {f(tm)} L. After removing 75 L, milk left = {f(tm)} x {f(tt-75)}/{f(tt)} = {f(tm*(tt-75)/tt)} L"))
    return out

SOLVERS={i:globals()[f"s{i}"] for i in range(1,32) if f"s{i}" in globals()}
SOLVERS.update({2:s2,3:s3}); 
