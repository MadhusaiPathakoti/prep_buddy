import json,re
DEV=re.compile(r"[\u0900-\u097F]")
SRC=re.compile(r"^(RRB|SBI|IBPS)[ A-Za-z]*\|\s*\d{4}$")
def clean_lines(t):
    out=[]
    for l in t.split("\n"):
        s=l.strip()
        if not s or DEV.search(s) or SRC.match(s) or s in ('YES OFFICER Subscription','SOLUTION'): continue
        out.append(s)
    return out
