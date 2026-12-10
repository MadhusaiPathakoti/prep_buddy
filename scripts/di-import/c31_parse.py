import json,re
DEV=re.compile(r"[\u0900-\u097F]")
def parse_q(t):
    lines=[l.strip() for l in t.split("\n")]
    lines=[l for l in lines if l and l not in("YES OFFICER Subscription","SOLUTION")]
    stem=[];i=0
    while i<len(lines) and not DEV.search(lines[i]) and not lines[i].startswith("(A)"):
        stem.append(lines[i]); i+=1
    # find options
    opts=[]
    for l in lines[i:]:
        m=re.match(r"^\(([A-E])\)\s*(.*)$",l)
        if m: opts.append((m.group(1),m.group(2).strip()))
    stem=re.sub(r"\s+"," "," ".join(stem)).strip()
    return stem,opts
