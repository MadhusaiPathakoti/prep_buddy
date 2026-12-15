import json,re,hashlib,collections,random,os,sys
q=json.load(open('raw.json',encoding='utf-8'))
SRC={'Digital_Awarness_100qs_IBPS_PO_MAINS_Special':'digital','IBPS_PO_MAINS_1000MCQS_part_1_':'ibps1','IBPS_PO_MAINS_CA___1000Qs_PART_2_':'ibps2','SBI_CLERK_MAINS_2026_1000qs_PART_1_':'sbi1','SBI_CLERK_MAINS_2026_PART_2':'sbi2'}
norm=lambda s:re.sub(r'[^a-z0-9₹%]','',s.lower())
drop=collections.Counter();fix=0
def clean(t):
    t=re.sub(r'(\w)- (?=[a-z])',r'\1-',t)           # "public- private" line-break hyphens
    t=re.sub(r'[ \t]+',' ',t)
    t=re.sub(r'^(?:•\s*)+[-–○o]?\s+(?=\S)','• ',t,flags=re.M)
    t=re.sub(r'\s+([,;?!])',r'\1',t)
    t=re.sub(r'([a-z])([A-E])\.(?=[A-Z])',lambda m:m.group(1)+m.group(2).lower()+'. ',t)
    t=re.sub(r'\b(AD|ND|AII|EC)b\b',r'\1B',t)
    return t.strip()
out=[]
for x in q:
    s=SRC[x['src']];n=x['num'];t=re.sub(r'^\d{1,3}\s*\.\s*(?=\S)','',x['q']) if n else x['q']
    t=re.sub(r'\s*\((?:IBPS|SBI|RBI)[^)]*\)\s*$','',t)
    o=list(x['opts']);a=x['a'];e=x['expl']
    if s=='digital' and x['page']==27 and not t: t='A customer is comparing three payment cards based on when the funds are paid. Consider the following descriptions:\n1. Prepaid Card — Pay Now, Use Later\n2. Debit Card — Use Now, Pay Now\n3. Credit Card — Use Now, Pay Later\nWhich of the above correctly represent these card types?'
    if s=='digital' and x['page']==33 and x['atext'].startswith('Section 42'): a=4;fix+=1
    if s=='ibps2' and n==957: a=2;fix+=1
    if s=='sbi2' and n==104: a=3;fix+=1
    if s=='sbi1' and n==433: a=2;o[4]='2020';e='• Established: 1 June 2016.\n• Legal provision: Section 410 of the Companies Act, 2013.\n• Administrative ministry: Ministry of Corporate Affairs (MCA).\n• It is a quasi-judicial body that hears appeals against orders of the NCLT, IBBI, CCI and NFRA.';fix+=1
    # the PDF leaves the answer of nos. 102 and 121 blank, so the parser gave their stems to the options of 103 and 122 (102 and 121 are added below)
    if s=='sbi2' and n==102: t='The UDAN (Ude Desh ka Aam Nagrik) Scheme completed 10 years in October 2026. The first flight under the Regional Connectivity Scheme was operated between which of the following routes?'
    if s=='sbi2' and n==121: t='The Ministry of Skill Development and Entrepreneurship recently marked the completion of 12 years of Skill India. In this context, what is the full form of the SOAR initiative?'
    # statements that stand after the Hindi text
    if s=='sbi1' and n==351: t+='\nI. PM-SETU stands for Pradhan Mantri Skilling and Employability Transformation through Upgraded ITIs.\nII. The scheme has a total outlay of ₹60,000 crore over a 5-year duration.\nIII. Under this scheme, the modernisation of 1,000 Government ITIs includes 200 Spoke ITIs and 800 Hub ITIs.'
    if s=='sbi1' and n==357: t+='\nI. The prosecution threshold under GST was increased from ₹1 crore to ₹5 crore.\nII. The general penalty limit was reduced from ₹25,000 to ₹15,000.\nIII. For faster GST refunds, the refund acknowledgement period was reduced from 15 days to 10 days.'
    # explanations that ran on into the next question
    if s=='sbi1' and n==371: e=e.split('\n372.')[0]
    if s=='sbi1' and n==373: e=e.split(' countries from its Grey List')[0]
    if s=='sbi1' and n==384: t='The Financial Action Task Force (FATF) is an intergovernmental organization established in 1989 to combat money laundering, terrorist financing, and other related threats to the integrity of the global financial system. The headquarters of FATF is located in:'
    if s=='sbi1' and n==264+126: t=t.replace(' Basic Animal Husbandry Statistics','')
    if s in('sbi2',): t=re.sub(r'((?:given above (?:is/)?(?:are|is) correct|\(TIFF\) 2026)\?) .*$',r'\1',t)
    if re.match(r'Match ',t) or (re.search(r'\bMatch the following|Match .*Schemes with',t) and '\n' not in t): drop['match table lost in PDF']+=1;continue
    t=clean(re.sub(r' ((?:Which|How many) (?:of the |among the )?(?:statements?|above|following)[^\n]*\?)$',r'\n\1',t) if '\n' in t else t)
    t=re.sub(r'[ \n](Select the (?:correct )?code)$',r'\n\1:',t,flags=re.I)
    e=clean(e)
    if re.match(r'[a-z]',e) and '\n' in e: e=e.split('\n',1)[1]
    if len(norm(e))<12 or e.startswith('Correct Answer'): e=''
    o=[clean(re.sub(r'\s+\.$','',i)) for i in o]
    # identical options: keep one copy
    seen={};keep=[]
    for i,v in enumerate(o):
        k=norm(v)
        if k in seen and i!=a: continue
        if k in seen and i==a: keep.remove(seen[k])
        seen[k]=i;keep.append(i)
    keep.sort();a=keep.index(a);o=[o[i] for i in keep]
    if not t or not all(o) or len(o)<4: drop['incomplete']+=1;continue
    out.append(dict(q=t,options=o,answer=a,explain=e,src=s,page=x['page']))
# question whose answer key contradicts nothing but whose page was scrambled, restored from the page
out.append(dict(q='Where is the headquarters of the Indian Institute of Corporate Affairs (IICA) located?',options=['New Delhi, Delhi','Gurugram, Haryana','Mumbai, Maharashtra','Hyderabad, Telangana','Noida, Uttar Pradesh'],answer=1,explain='• Established: 2008.\n• Ministry: Ministry of Corporate Affairs (MCA).\n• Headquarters: Gurugram, Haryana.',src='sbi1',page=299))
out.append(dict(q="As per latest data, India has 18 Biosphere Reserves. Out of these, how many are currently recognised under UNESCO's World Network of Biosphere Reserves (WNBR)?",options=['10','11','12','13','15'],answer=3,explain="• International Day for Biosphere Reserves – 3 November, proclaimed by UNESCO.\n• India has 18 notified Biosphere Reserves; 13 are recognised by UNESCO's WNBR.",src='sbi1',page=299))
HAND=[
 ('sbi1',189,"Recently, Union Minister Rajiv Ranjan Singh launched the 'Livestock Insurance Portal — 2026'. Which of the following Ministries is responsible for this initiative?",['Ministry of Agriculture and Farmers Welfare','Ministry of Rural Development','Ministry of Fisheries, Animal Husbandry & Dairying','Ministry of Cooperation','Ministry of Finance'],2,'• Launch Date: 28 September 2026.\n• Ministry: Ministry of Fisheries, Animal Husbandry & Dairying.\n• Implementing Department: Department of Animal Husbandry and Dairying (DAHD).\n• Integrated digital platform for livestock insurance services.\n• Streamlines policy issuance, claims settlement, monitoring and reporting.\n• Languages: Hindi, English and 11 regional languages.'),
 ('sbi1',252,'In November 2026, the SEBI Chairman announced plans to delist inactive companies and deploy AI tools against penny stock manipulation. Who among the following is the current Chairman of SEBI?',['Ajay Tyagi','Madhabi Puri Buch','Tuhin Kanta Pandey','U. K. Sinha','S. C. Khuntia'],2,'• SEBI plans to delist companies with no economic activity.\n• Chairman: Tuhin Kanta Pandey.\n• Announcement Location: Kolkata.\n• Objective: Protect investors, particularly those investing in penny stocks, and prevent potential market manipulation.\n• SEBI plans to use an Artificial Intelligence (AI)-based system to monitor companies with minimal economic activity and generate alerts more quickly.'),
 ('sbi1',254,'In October 2026, the Financial Action Task Force (FATF) removed four countries from its Grey List. Which of the following is NOT one of them?',['Bulgaria','Monaco',"Côte d'Ivoire",'Myanmar','Democratic Republic of the Congo'],3,"• Removed from the Grey List: Bulgaria, Côte d'Ivoire, Democratic Republic of the Congo (DRC) and Monaco.\n• Black list (call for action): Democratic People's Republic of Korea, Iran and Myanmar.\n• Meeting: FATF Plenary, Paris, 28–30 October 2026.\n• FATF was established in 1989 and is headquartered in Paris, France."),
 ('sbi2',42,'Pradhan Mantri Viksit Bharat Rozgar Yojana (PM-VBRY) completed one year on 1 August 2026. What is the maximum incentive amount provided to eligible first-time employees under Part A of the scheme?',['₹10,000','₹12,000','₹15,000','₹18,000','₹20,000'],2,'• Objective: Promote formal employment and expand social security coverage in India.\n• Implemented by: Employees’ Provident Fund Organisation (EPFO).\n• Scheme Period for Joining: 1 August 2025 to 31 July 2027.\n• Part A (Employee Incentive): Provides up to ₹15,000 to eligible first-time employees.\n• Part B (Employer Incentive): Encourages eligible employers to create additional formal jobs through financial incentives.'),
 ('sbi2',59,'Pradhan Mantri Matru Vandana Yojana (PMMVY), launched to promote safe motherhood, better nutrition and improved health-seeking behaviour among pregnant and lactating women, provides how much financial assistance for the first living child?',['₹3,000','₹4,000','₹5,000','₹6,000'],2,'• PMMVY was launched in 2017 by the Ministry of Women and Child Development (MWCD).\n• Integrated under Mission Shakti from 1 April 2022.\n• First living child: ₹5,000 in two instalments.\n• Second child (if a girl): ₹6,000.'),
]
for s,pg,t,o,a,e in HAND: out.append(dict(q=t,options=o,answer=a,explain=e,src=s,page=pg))
# ---- duplicates across the PDFs (same options + near-same stem, or same stem)
def toks(s): return set(re.findall(r'[a-z0-9]{3,}',s.lower()))
byopt=collections.defaultdict(list);uniq=[]
for x in out:
    k='|'.join(sorted(norm(i) for i in x['options']));d=None
    for y in byopt[k]+byopt['q'+norm(x['q'])]:
        A,B=toks(x['q']),toks(y['q'])
        if len(A&B)/max(1,min(len(A),len(B)))>=.6 and norm(x['options'][x['answer']])==norm(y['options'][y['answer']]): d=y;break
    if d:
        drop['duplicate']+=1
        if len(x['explain'])>len(d['explain']): d['explain']=x['explain']
        continue
    byopt[k].append(x);byopt['q'+norm(x['q'])].append(x);uniq.append(x)
# ---- topics
T=[
('digital',r'\bUPI\b|NPCI|RuPay|\bNEFT\b|\bRTGS\b|\bIMPS\b|digital (?:payment|bank|rupee|lending)|\bCBDC\b|\bAePS\b|\bBBPS\b|bharat connect|fintech|\bPPIs?\b|prepaid payment|wallet|\bATMs?\b|credit card|debit card|tokeni[sz]|phonepe|paytm|google pay|internet banking|mobile banking|\bBHIM\b|payment aggregator|payments? (?:system|app|platform|service)|point of sale|soundbox|cyber|neo ?bank|phishing|\bMDR\b|contactless|account aggregator|video kyc|v-cip|\bNACH\b|\bFASTag\b|\bDBUs?\b|cheque truncation|apple pay|digital signature|biometric|open banking|\bAPI\b|core banking'),
('rbi',r'\bRBI\b|reserve bank|repo rate|monetary policy|\bMPC\b|\bCRR\b|\bSLR\b|ombudsman|priority sector|\bPSL\b|basel|\bNPAs?\b|non-performing|forex reserve|foreign exchange reserve|\bFEMA\b|\bLRS\b|bank rate|currency note|banknote|\bKYC\b|\bDICGC\b|\bPCA\b|prompt corrective|\bD-SIBs?\b|governor of|unclaimed deposit|\bUDGAM\b|\bG-?sec|\bECBs?\b|FCNR'),
('banks',r'\bbanks?\b|\bPSBs\b|\bPSL\b|\bNBFCs?\b|\bSBI\b|\bPNB\b|\bHDFC\b|\bICICI\b|\bNABARD\b|\bSIDBI\b|\bNHB\b|\bEXIM\b|\bNaBFID\b|\bMUDRA\b|\bloans?\b|co-?operative bank|microfinance|\bIBA\b|\bdeposits?\b|\bRRBs?\b|\bIBBI\b|insolvency|\bDFS\b'),
('markets',r'\bSEBI\b|stock exchange|\bNSE\b|\bBSE\b|mutual fund|\bIPO\b|\bbonds?\b|\bREITs?\b|\bInvITs?\b|\bdebentures?\b|derivativ|\bFPIs?\b|\bdemat\b|\bSIP\b|securities|\bNCDEX\b|\bMCX\b|\bNSDL\b|\bCDSL\b|\bGIFT City\b|\bIFSCA?\b|sensex|nifty|\bAMFI\b|commodit|share market|sovereign gold'),
('insurance',r'insur|\bIRDAI\b|\bLIC\b|pension|\bPFRDA\b|\bNPS\b|\bEPFO?\b|provident fund|\bPMJJBY\b|\bPMSBY\b|annuit|bima|surety'),
('intlfin',r'world bank|\bIMF\b|international monetary fund|asian development bank|\bADB\b|new development bank|\bNDB\b|\bAIIB\b|\bFATF\b|\bBIS\b|bank for international settlements|financial stability board|\bWTO\b|world trade organi[sz]ation|\bIFC\b|\bOECD\b|\bWEF\b|world economic forum|\bUNCTAD\b'),
('schemes',r'\bschemes?\b|yojana|abhiyan|\bmission\b|\bPM[- ][A-Z]|pradhan mantri|\bPMAY\b|\bPMJDY\b|\bPLI\b|\bKCC\b|beneficiar|stand-?up india|start-?up india|\bMSMEs?\b|\bPPF\b|small savings|sukanya'),
('economy',r'\bGDP\b|\bGST\b|inflation|\bCPI\b|\bWPI\b|\bIIP\b|fiscal|budget|economic survey|\bexports?\b|\bimports?\b|trade (?:deficit|agreement|surplus)|\bFDI\b|\bFTA\b|\bCEPA\b|income tax|\btax(?:es|ation)?\b|credit rating|crisil|moody|fitch|\bgrowth (?:rate|forecast|projection)|economy|\bMoSPI\b|NITI Aayog|per capita|crore investment|remittance|\bcustoms\b|unemployment|\bPLFS\b|disinvest|maharatna|navratna|RoDTEP'),
('sports',r'\bsports?\b|\bcup\b|olympic|asian games|para games|championship|trophy|cricket|football|hockey|badminton|chess|tennis|\bmedals?\b|athlet|grand prix|\bopen\b title|wrestl|boxing|\bFIFA\b|\bBCCI\b|\bIPL\b|marathon|javelin|shooting|kabaddi|grandmaster|tournament|stadium|mascot'),
('defence',r'\bnavy\b|\barmy\b|air force|military|missile|\bDRDO\b|\bwarship|submarine|\bexercise\b|defence|fighter|frigate|coast guard|\bINS\b|\bHAL\b|operation [A-Z]|drone|torpedo|\bBSF\b|\bCRPF\b|\bNSG\b|\bradar\b'),
('science',r'\bISRO\b|satellite|\bNASA\b|\bspace\b|rocket|gaganyaan|chandrayaan|artificial intelligence|\bAI\b|quantum|semiconductor|vaccine|disease|virus|\bDNA\b|gene\b|supercomputer|\bIIT\b|\bGPU\b|telescope|scientist|medicine|\bCSIR\b|\bWHO\b|cancer|nuclear|\bchip\b|robot|technology'),
('environment',r'national park|tiger|wildlife|ramsar|wetland|biosphere|climate|\bCOP ?\d|species|sanctuary|cyclone|forest|carbon|renewable|solar|green hydrogen|biodiversity|emission|mangrove|\briver\b|\bdam\b|pollution|elephant|earthquake|volcano|glacier|\bUNEP\b|\bIUCN\b|conservation|hydro|wind (?:power|energy)'),
('awards',r'\bawards?\b|\bprize\b|\bpuraskar\b|padma |bharat ratna|\bhonou?r(?:ed|s)?\b|booker|nobel|laureate|authored|\bbook\b|\bauthor\b|oscar|\bfilm\b|\bmiss (?:world|universe|india)|conferred'),
('appointments',r'appoint|\bMD ?(?:&|and) ?CEO\b|managing director|chairperson|chairman|took charge|sworn|assumed (?:charge|office)|elected|\bsucceed|\bchief justice\b|passed away|director general|who is the (?:current|new)|brand ambassador|resign|chief minister of|president of'),
('national',r'\bstates?\b|ministry|union minister|supreme court|parliament|lok sabha|rajya sabha|constitution|\bGI tag|district|festival|railway|airport|highway|\bcabinet\b|commission|tribunal|\bAct\b|census|literacy|unesco|\bindia\b|dance|temple'),
('world',r'summit|\bG20\b|\bBRICS\b|\bQUAD\b|\bSCO\b|\bASEAN\b|\bUN\b|united nations|\bcountry\b|countries|capital of|president|prime minister|headquarter|\bNATO\b|treaty|\bindex\b|\bday\b|\btheme\b|global'),
]
CT=[(k,re.compile(p,re.I if k in('insurance','sports','environment','awards','appointments','schemes','banks') else 0)) for k,p in T]
def count(rx,s): return len({m.group(0).lower() for m in rx.finditer(s)})
BANK={'digital','rbi','banks','markets','insurance','intlfin','schemes','economy','terms'}
W={'national':.45,'world':.45,'appointments':1.2,'awards':1.1,'sports':1.5,'defence':1.1,'science':.8,'environment':1.1,'schemes':.95,'economy':.9,'banks':.9,'rbi':1.1,'digital':1.1,'markets':1.1,'insurance':1.2,'intlfin':1.25}
for x in uniq:
    ans=x['options'][x['answer']];sc={}
    if x['src']=='digital': x['topic']='digital';
    for k,rx in CT:
        sc[k]=W[k]*(3*count(rx,x['q'])+1*count(rx,' '.join(x['options']))*.8+.25*min(3,count(rx,x['explain'])))
    for k in sc:
        rx=dict(CT)[k]
        if k in BANK:
            if not rx.search(x['q']+' '+' '.join(x['options'])): sc[k]=0
            elif k in('rbi','digital','banks','markets','insurance') and rx.search(x['q']): sc[k]*=1.35
    best=max(sc,key=sc.get)
    if x['src']!='digital': x['topic']=best if sc[best]>0 else 'world'
    elif sc[best]>1.6*sc['digital'] and best in('rbi','banks'): x['topic']=best
for x in uniq:
    if 'Clean Air Programme' in x['q']: x['topic']='environment'
    elif re.search(r'PhonePe .*broking|bulk deposit|auto-settlement facility',x['q']): x['topic']={'P':'markets','b':'banks','a':'insurance'}[re.search(r'PhonePe .*broking|bulk deposit|auto-settlement facility',x['q']).group(0)[0]]
    elif re.search(r'redressal performance of Central',x['q']): x['topic']='national'
    elif re.search(r'India.s Big Six metros',x['q']): x['topic']='economy'
# ---- glossary -> "name the term"
L=[l.split('|',4) for l in open([ 'L/'+f for f in os.listdir('L') if f.startswith('Bank')][0],encoding='utf-8').read().split('\n')]
L=[l for l in L if l[0]!='P' and not re.search(r'GA Notes Pro|SBI \||\.uh|Subscribe Now|Follow us|TITLE|IMPORTANT BANKING|subtitle|\[',l[4])]
terms=[];cur=None
for _,pn,x,b,t in L:
    m=re.match(r'^(.{2,60}?) – (.+)$',t) if b=='B' else None
    if m and not t.startswith('Example'): cur=[m.group(1),[m.group(2)],int(pn)];terms.append(cur);continue
    if b=='B' and t.startswith('Meaning:'): cur and cur[1].append(t[8:].strip());continue
    if b=='B' and re.match('Example',t): 
        if cur: cur=[cur[0],['x'],0]
        continue
    if b=='B' and len(t)<=64 and not t.endswith('.'): cur=[t,[],int(pn)];terms.append(cur);continue
    if cur: cur[1].append(t)
G={}
for name,d,pn in terms:
    name=re.sub(r'^\d+\.\s*','',name).strip(' :');d=clean(' '.join(d));d=re.split(r'\s*Example:',d)[0].strip()
    if d and len(d)>=40: G.setdefault(norm(re.sub(r'\(.*?\)','',name)),[]).append((name,d,pn))
json.dump(G,open('terms.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
json.dump(uniq,open('uniq.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('parsed',len(out),'unique',len(uniq),'dropped',dict(drop),'key fixes',fix,'terms',len(G),'noexpl',sum(not x['explain'] for x in uniq))
print(collections.Counter(x['topic'] for x in uniq).most_common())

# ---- glossary MCQs
random.seed(11)
EX='listofabbreviations decodingreservebankofindia currencynotes subsidiaries firstgovernor about₹1note dicgc monetarypolicy capitaladequacyratio monetarypolicycommittee nriaccounts quantitativeinstruments qualitativeinstruments interest slr crr omo npa variableraterepo liquidityadjustmentfacility dormantaccount kycknowyourcustomer magneticinkcharacterrecognitioncode floatingrate savingsaccount atm assets mandate ledgerfolio giltaccountholders capitalfunds foreigncurrencynonresidentaccount tenureoftheloan creditlimit directaction interest mirroraccount kyc'.split()
CONF=['prepayment|partprepayment|preclosure|foreclosure','debt|default|delinquency|latepayment|insolvent|bankruptcy|debtor|unsecureddebt|outstandingbalance|principaloutstanding|liabilities|nonperformingassets|lossasset|specialmentionaccount|sma','bouncedcheque|dishonour|returneditemfee|stoppayment|canceledcheque|overdraftfee|overdraft','liquidity|liquidasset|nearmoney|solvency|demataccount','fixedrate|floatingrateinterest|baserate|apr','reporate|marginalstandingfacility|bankrate|reservereporate|callmoney','collateral|lien|pledge|mortgage|hypothecation|guarantee','electronicfundstransfer|wiretransfer|neft|imps|rtgs|upi|outwardremittances|inwardremittances|mobilebanking|electronicclearingservice','creditscore|creditrating|credithistory','creditcard|debitcard|plasticmoney|preapprovedcredit','capitalreserves|crar|riskweightedasset|baselnorms|baselcapitalaccord','promissorynote|negotiableinstruments|letterofcredit|guarantee|drawer|drawee','bankerscheque|moneyorder|travelerscheque|multicitycheque|outstationcheque','dovishmonetarypolicystance|accommodativemonetarypolicystance','monetarypolicies|monetarypolicystance|openmarketoperations|creditrationing|moralsuasion|regulationofconsumercredit','securitisation|sarfaesi|assetreconstructioncompany','currentaccount|bsbda|nofrillsaccount|zerobalance','aqb|amb','custodian|custodialaccount|escrowaccount','processingfee|documentationfee|surcharge','nonperformingassets|substandardassets|doubtfulasset|lossasset|sma','moratorium|restructuring|refinancing|balancetransfer|consolidationloan','venturecapitalfund|mutualfund','hotmoney|forex|idlemoney','banknote|fiatmoney','nostroaccount|loroaccount|vostroaccount','amortization|depreciation|emi','fiscaldeficit|capitalexpenditure|capitalreceipts|appropriation','treasurybills|adhoctreasurybill|callmoney','ifsc|micrcode|routingnumber|swiftcode','nontaxableincome|taxableincome','creditrisk|marketrisk|operationalrisk|valueatrisk|alm','ekyc|kyc','accountstatement|passbook|billingcycle','commercialbanks|microfinance|corebankingsolutions|kioskbanking|mobilebanking','loansanction|acceptanceletter|valuation']
CONF=[set(c.split('|')) for c in CONF]
KEEPFAM=[{'pledge','mortgage','hypothecation'},{'neft','rtgs','imps'},{'reporate','reversereporate','bankrate'},{'substandardassets','doubtfulasset','lossasset'},{'ifsc','micrcode','swiftcode','routingnumber'},{'creditrisk','marketrisk','operationalrisk'},{'nostroaccount','vostroaccount'},{'fiscaldeficit','capitalreceipts','capitalexpenditure'},{'amortization','depreciation'},{'drawer','drawee'},{'nontaxableincome','taxableincome'}]
FAM=[('cheque',r'cheque|drawer|drawee|note|order|instrument|letter of credit|stop payment|dishonour'),('account',r'account|passbook|balance|custod|AQB|AMB|branch'),('rate',r'\brate|APR|ratio|OMO|open market|policy|stance|monetary|inflation|basis point|CRR|SLR|margin|rationing|suasion'),('pay',r'NEFT|RTGS|UPI|IMPS|transfer|clearing|remittance|code|routing|mobile|point of sale|card|kiosk|core|PIN|cashback|zero liab'),('asset',r'asset|risk|capital|basel|CRAR|ANBC|SARFAESI|securitis|reconstruct|SMA|VAR'),('loan',r'.')]
def fam(n): return next(k for k,p in FAM if re.search(p,n,re.I))
# definitions that name their own term, or that the PDF cuts off
REWORD={
'pledge':'In _____, the borrower gives possession of the asset to the lender as security. The ownership remains with the borrower, but the lender has the right to sell the asset if the borrower defaults.',
'mortgage':'In _____, the borrower gives the lender a legal right over an immovable asset (such as land or property) as security for a loan.',
'dishonour':'The refusal of a bank to pay a cheque or other financial instrument because of insufficient funds or other issues.',
'bankruptcy':'A legal action in which a court declares that a person is not able to repay their loans.',
'riskweightedasset':'A bank’s loans and other holdings after each is adjusted for how likely it is to make a loss; used to determine the minimum capital the bank must keep.',
'canceledcheque':'A cheque that has not been paid and has been made void by the drawer (the account holder).',
'custodialaccount':'An account created for the benefit of a minor and managed by an adult on the minor’s behalf.',
'delinquency':'When loan payments are not paid according to the terms of the agreement / promissory note. Late fees are often levied on such accounts.',
'guarantee':'A legal contract in which one person agrees to become liable for repayment of a loan taken by another person (the primary borrower), who must be legally bound to repay the debt.',
'latepayment':'Most charge and credit card bills list a due date. If you miss it, the account is considered past due and you may be charged an extra fee.',
'loansanction':'An early stage of loan processing. The “_____ letter” (arrangement letter) confirms to the customer that the facility has been approved.',
'outwardremittances':'Sending of funds from a customer’s account to another account with the same bank or another bank, in the manner the customer indicates (demand drafts, electronic funds transfer, telegraphic transfers etc.).',
'partprepayment':'Paying back some, but not all, of the principal of a loan ahead of schedule.',
'principaloutstanding':'The part of the loan amount still to be repaid to the bank: the loan amount disbursed less what has been repaid of it till date, leaving out interest.',
'preapprovedcredit':'A card or line of credit offered on the basis of available data, without further information supplied by the potential card member.',
'preclosure':'Paying off a loan in full and ending the account before the tenure fixed for it.',
'nonperformingassets':'What a bank’s asset becomes when it ceases to generate income for the bank: a loan or advance for which the principal or interest payment has remained overdue for a period of 90 days.',
'doubtfulasset':'What an asset is classified as once it has remained in the substandard category for a period of 12 months.',
'restructuring':'The bank grants the borrower concessions on an existing loan that it would not otherwise consider.',
'travelerscheque':'These are issued through banks acting as sales agents, or sold directly to the public. The purchaser pays in advance and signs them twice: once when ordering and once when cashing them.',
'wiretransfer':'An electronic payment service for sending funds over a bank network, for example Fedwire or the Clearing House Interbank Payments System (CHIPS) in the United States.',
'yieldtomaturityoryield':'The total return promised to a bondholder on the assumption that the bond is held until it is redeemed and that coupon payments are reinvested at the same rate.',
'fixeddepositaccount':'An account that lets you earn a set rate of interest for keeping a certain sum of money locked in until a given date.',
'recurringdepositaccount':'An account in which you invest a set sum of money regularly (every month or once a quarter) for a chosen tenure, to earn interest.',
'vostroaccount':'The term Bank B uses to describe Bank A’s account with Bank B: “your money on deposit at our bank.”',
'neutralmonetarypolicystance':'In this approach, policy rates are adjusted neither to stimulate nor to restrain economic growth.',
'returneditemfee':'_____ is a charge imposed by banks when a payment, such as a cheque or direct deposit, bounces due to insufficient funds in the account.',
'solvency':'_____ is a measure of a company’s or individual’s ability to meet its long-term financial obligations. It is determined by comparing total assets to total liabilities.',
'rtgs':'_____ is a system used for high-value, urgent money transfers. Unlike NEFT, which works in batches, it processes each transaction individually and immediately.',
'capitalgain':'_____ is the profit earned from the sale of an asset, such as stocks, real estate, or bonds. It is calculated by subtracting the purchase price from the selling price of the asset.',
'marginrequirements':'RBI fixes the percentage of their own funds that borrowers must provide to get credit against an asset.',
'openmarketoperations':'Buying and selling of government securities by the central bank to regulate liquidity.',
'accountstatement':'Periodic record of all the debit and credit transactions for a given cycle.',
'appropriation':'Assignment of funds included in a primary unit, to meet specified expenditure.',
'emi':'The fixed amount a borrower pays to the bank every month towards a loan.',
'loroaccount':'_____ refers to an account that one bank holds with another bank (a third party) in a foreign country. It is used to record the foreign currency holdings that another, typically foreign, bank has there.'}
used=set()
P=[]
for k,v in G.items():
    v=[y for y in v if len(y[1])>=45] or v
    n,d,pn=v[-1]
    if k in EX: continue
    n=re.sub(r'\)Code',') Code',n); n=n if n.count('(')==n.count(')') else n+')'
    d=re.split(r' Types of | SWIFT \(| The loan amount| The standard practice',d)[0]
    d=re.sub(r'\s*[•]\s*',' ',d).strip(); d=re.sub('Supervision1','Supervision',d)
    ss=re.split(r'(?<=[.])\s+(?=[A-Z])',d); out_=ss[0]
    for z in ss[1:]:
        if len(out_)+len(z)<=260 and len(out_)<150: out_+=' '+z
        else: break
    base=re.sub(r'\(.*?\)','',n).strip(); par=re.findall(r'\((.*?)\)',n)
    masked=out_
    for w in sorted({base,base.rstrip('s'),*par},key=len,reverse=True):
        if len(w)>2: masked=re.sub(r'(?<!\w)(?:(?:An?|The|the|an?) )?'+re.escape(w)+r"(?:s|es)?(?!\w)",'_____',masked,flags=re.I)
    masked=re.sub(r'_____\s*\(\s*_____\s*\)','_____',masked);masked=re.sub(r'_____ account\b','_____',masked)
    if len(re.sub('_','',masked))<35: continue
    if k in REWORD: used.add(k);masked=REWORD[k]
    if k in('emi','loroaccount'): out_=REWORD[k].replace('_____ refers to','This is')
    P.append(dict(k=k,n=n,d=out_,m=masked[0].upper()+masked[1:],p=pn,f=fam(n)))
assert used==set(REWORD),set(REWORD)-used
def ok(a,b):
    if any(a['k'] in f and b['k'] in f for f in KEEPFAM): return True
    if any(a['k'] in c and b['k'] in c for c in CONF): return False
    A,B=toks(re.sub('[()]',' ',a['n'])),toks(re.sub('[()]',' ',b['n']))
    return not ((A&B)-{'account','bank','rate','code','cheque','asset','assets','risk','ratio','the'})
tq=[]
for a in P:
    fav=[b for b in P if b is not a and any(a['k'] in f and b['k'] in f for f in KEEPFAM)]
    same=[b for b in P if b is not a and b['f']==a['f'] and ok(a,b) and b not in fav]; oth=[b for b in P if b['f']!=a['f'] and ok(a,b)]
    random.shuffle(fav);random.shuffle(same);random.shuffle(oth)
    ch=[]
    for b in fav[:2]+same+oth:
        if all(ok(b,c) or c in fav for c in ch): ch.append(b)
        if len(ch)==4: break
    o=[a]+ch;random.shuffle(o)
    tq.append(dict(q='Which banking term is being described?\n'+a['m'],options=[b['n'] for b in o],answer=o.index(a),explain=f"{a['n']}: {a['d']}",src='terms',page=a['p'],topic='terms'))
ALL=uniq+tq
ids=set()
for x in ALL:
    i='bkq-'+hashlib.sha1((norm(x['q'])+'|'+norm(x['options'][x['answer']])).encode()).hexdigest()[:10]
    assert i not in ids,x; ids.add(i); x['id']=i
dst=sys.argv[1];os.makedirs(dst,exist_ok=True)
DEV=re.compile('[\u0900-\u097f]')
for x in ALL:
    if DEV.search(json.dumps(x,ensure_ascii=False)): print('HINDI',x['src'],x['page'],x['q'][:80],x['options'])
by=collections.defaultdict(list)
for x in ALL: by[x['topic']].append({k:x[k] for k in('id','q','options','answer','explain','src','page')})
for k,v in by.items():
    open(f'{dst}/{k}.json','w',encoding='utf-8',newline='\n').write('[\n'+',\n'.join(json.dumps(z,ensure_ascii=False) for z in v)+'\n]\n')
print('total',len(ALL),{k:len(v) for k,v in by.items()},'bytes',sum(os.path.getsize(f'{dst}/{f}') for f in os.listdir(dst)))
json.dump(ALL,open('all.json','w',encoding='utf-8'),ensure_ascii=False)
