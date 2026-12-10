# Importer for "50 RRB PO Pre DIs" -> public/di-bank/sets/rrb50.json + public/di-bank/img/rrb50/*.webp
import fitz, re, json, os, sys
from PIL import Image
import io

PDF = r"C:\Users\madhu\Documents\PREP\PREP-20261120T000138Z-1-001\PREP\Quant\DI\50 RRB PO Pre DIs by Aashish Arora.pdf"
ROOT = r"D:\prep_buddy\public\di-bank"
IMGDIR = os.path.join(ROOT, "img", "rrb50")
OUT = os.path.join(ROOT, "sets", "rrb50.json")
TMP = r"C:\Users\madhu\AppData\Local\Temp\claude\s\007000168478\scratchpad\rrb50"

Q_PAGES = range(5, 53)       # pages with sets
KEY_PAGE = 53
SOL_PAGES = range(54, 67)
FOOT_Y = 804.0               # footer logos start below this (pt)
TOP_Y = 36.0
DEVA = re.compile(r"[\u0900-\u097F]")

def clean(t):
    t = t.replace("\u00a0", " ").replace("\u200b", "").replace("\u2212", "\u2212")
    t = t.replace("₹", "Rs. ").replace("\ufb01", "fi").replace("\ufb02", "fl")
    return re.sub(r"[ \t]+", " ", t).strip()

def page_rows(pg, y_min=TOP_Y, y_max=FOOT_Y, xr=(0, 9999)):
    """rows of (y0, y1, x0, text, is_hindi) top-to-bottom"""
    d = pg.get_text("dict")
    lines = []
    for b in d["blocks"]:
        if b["type"] != 0: continue
        for l in b["lines"]:
            txt = "".join(s["text"] for s in l["spans"])
            if not txt.strip(): continue
            x0, y0, x1, y1 = l["bbox"]
            if y1 < y_min or y0 > y_max: continue
            if not (xr[0] <= x0 < xr[1]): continue
            lines.append((y0, y1, x0, txt))
    lines.sort(key=lambda r: ((r[0] + r[1]) / 2, r[2]))
    rows = []
    for y0, y1, x0, txt in lines:
        ym = (y0 + y1) / 2
        if rows and abs(rows[-1]["ym"] - ym) < 3.0:
            r = rows[-1]
            r["parts"].append((x0, txt)); r["y0"] = min(r["y0"], y0); r["y1"] = max(r["y1"], y1)
        else:
            rows.append({"ym": ym, "y0": y0, "y1": y1, "parts": [(x0, txt)]})
    out = []
    for r in rows:
        r["parts"].sort()
        txt = clean(" ".join(p[1] for p in r["parts"]))
        out.append({"y0": r["y0"], "y1": r["y1"], "x0": r["parts"][0][0], "text": txt,
                    "hi": bool(DEVA.search(txt)), "parts": [(x, clean(t)) for x, t in r["parts"]]})
    return out

# ---------------------------------------------------------------- questions
def parse_questions(doc):
    stream = []  # rows with page
    for p in Q_PAGES:
        for r in page_rows(doc[p]):
            r["page"] = p
            stream.append(r)
    sets = []
    cur = None
    qexp = 1
    for r in stream:
        t = r["text"]
        m = re.match(r"^Set (\d+)$", t)
        if m and not r["hi"]:
            cur = {"num": int(m.group(1)), "page": r["page"], "y": r["y1"], "dir_rows": [], "qs": [], "first_q": None}
            sets.append(cur); continue
        if cur is None: continue
        mq = re.match(r"^(\d+)\.\s+(.*)$", t)
        if mq and int(mq.group(1)) == qexp and not r["hi"]:
            q = {"num": qexp, "stem": [mq.group(2)], "optrows": [], "state": "stem", "page": r["page"], "y0": r["y0"]}
            cur["qs"].append(q)
            if cur["first_q"] is None: cur["first_q"] = (r["page"], r["y0"])
            qexp += 1; continue
        if not cur["qs"]:
            cur["dir_rows"].append(r); continue
        q = cur["qs"][-1]
        if r["hi"] and t.startswith("(") and q["state"] in ("stem", "opts"):
            t = clean(re.sub(r"\([^()]*[ऀ-ॿ][^()]*\)", "", t)); t = clean(DEVA.sub("", t))
            r = dict(r, hi=False, text=t)
        if r["hi"]:
            if q["state"] == "opts": q["state"] = "done"
            continue
        if q["state"] == "stem":
            if t.startswith("(A)"):
                q["state"] = "opts"; q["optrows"].append(t)
            else:
                q["stem"].append(t)
        elif q["state"] == "opts":
            if t.startswith("("): q["optrows"].append(t)
            else: q["optrows"].append(t)  # wrapped option text
        else:
            cur.setdefault("stray", []).append(t)
    return sets

def split_options(rows):
    txt = " ".join(rows)
    parts = re.split(r"\(([A-E])\)\s*", txt)
    # parts: ['', 'A', text, 'B', text ...]
    opts = []
    letters = []
    for i in range(1, len(parts) - 1, 2):
        letters.append(parts[i]); opts.append(parts[i + 1].strip())
    return letters, opts

# ---------------------------------------------------------------- answer key
def parse_key(doc):
    pg = doc[KEY_PAGE]
    words = pg.get_text("words")
    rows = {}
    for x0, y0, x1, y1, w, *_ in words:
        rows.setdefault(round((y0 + y1) / 2 / 4), []).append((x0, w))
    # cluster rows by proximity
    ys = sorted(rows)
    merged = []
    for y in ys:
        if merged and y - merged[-1][0] <= 1:
            merged[-1][1].extend(rows[y])
        else:
            merged.append([y, list(rows[y])])
    key = {}
    pend = None
    for y, ws in merged:
        ws.sort()
        toks = [w for _, w in ws]
        if all(re.fullmatch(r"\d+", t) for t in toks):
            pend = (toks, [x for x, _ in ws])
        elif all(re.fullmatch(r"[A-E]", t) for t in toks) and pend:
            nums, xs = pend
            # align by x
            for x, t in ws:
                j = min(range(len(xs)), key=lambda k: abs(xs[k] - x))
                key[int(nums[j])] = "ABCDE".index(t)
            pend = None
    return key

# ---------------------------------------------------------------- solutions
def parse_solutions(doc):
    rows = []
    for p in SOL_PAGES:
        left = page_rows(doc[p], xr=(0, 300))
        right = page_rows(doc[p], xr=(300, 9999))
        for r in left + right:
            r["page"] = p; rows.append(r)
    sols = {}     # qnum -> text
    common = {}   # set num -> text
    curset = None; mode = None; qexp = 1
    buf = []
    def flush():
        nonlocal buf
        if mode is None: buf = []; return
        txt = clean(" ".join(buf))
        if mode == "common": common[curset] = txt
        elif mode: sols[mode] = txt
        buf = []
    for r in rows:
        t = r["text"]
        if r["hi"] or t == "Solutions:": continue
        m = re.match(r"^Set (\d+)$", t)
        if m:
            flush(); curset = int(m.group(1)); mode = None; continue
        if t.startswith("Common explanation"):
            flush(); mode = "common"; rest = t.split(":", 1)[1].strip()
            if rest: buf.append(rest)
            continue
        mq = re.match(r"^(\d+)\.\s+(.*)$", t)
        if mq and int(mq.group(1)) == qexp:
            flush(); mode = qexp; buf.append(mq.group(2)); qexp += 1; continue
        buf.append(t)
    flush()
    return sols, common

WARN = []
def foot_y(pg):
    ys = [b["bbox"][1] for b in pg.get_image_info() if b["bbox"][1] > 780]
    return (min(ys) - 1.0) if ys else 805.0
# ---------------------------------------------------------------- cropping
def render_clip(pg, y0, y1, dpi=150):
    clip = fitz.Rect(20, y0, 575, y1)
    pm = pg.get_pixmap(dpi=dpi, clip=clip)
    return Image.open(io.BytesIO(pm.tobytes("png"))).convert("RGB")

def content_bbox(img, thr=200):
    g = img.convert("L").point(lambda v: 255 if v < thr else 0)
    return g.getbbox()

def build_image(doc, s, nxt_first_q):
    p0, y0 = s["page"], s["y"] + 1
    p1, y1 = s["first_q"][0], s["first_q"][1] - 1
    pieces = []
    if p0 == p1:
        pieces.append(render_clip(doc[p0], y0, y1))
    else:
        pieces.append(render_clip(doc[p0], y0, foot_y(doc[p0])))
        for p in range(p0 + 1, p1):
            pieces.append(render_clip(doc[p], TOP_Y, foot_y(doc[p])))
        if y1 - TOP_Y > 12: pieces.append(render_clip(doc[p1], TOP_Y, y1))
    # trim each piece
    trimmed = []
    for im in pieces:
        bb = content_bbox(im)
        if bb is None: continue
        if bb[3] >= im.height - 2 and im is pieces[0] and len(pieces) > 1:
            WARN.append(f"set {s['num']}: first piece touches bottom")
        trimmed.append((im, bb))
    if not trimmed: return None
    x0 = max(0, min(b[0] for _, b in trimmed) - 8); x1 = min(pieces[0].width, max(b[2] for _, b in trimmed) + 8)
    crops = []
    for im, b in trimmed:
        crops.append(im.crop((x0, max(0, b[1] - 4), x1, min(im.height, b[3] + 4))))
    W = max(c.width for c in crops); H = sum(c.height for c in crops)
    out = Image.new("RGB", (W, H), "white")
    yy = 0
    for c in crops:
        out.paste(c, (0, yy)); yy += c.height
    if out.width > 900:
        out = out.resize((900, round(out.height * 900 / out.width)), Image.LANCZOS)
    return out

# ---------------------------------------------------------------- answer verification
def nums_in(t):
    t = t.replace(",", "")
    return [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", t)]

def tail_match(sol, opts):
    """return list of option indexes whose numbers equal the last computed value(s) in sol"""
    last = re.split(r"=", sol)
    tail = last[-1] if last else sol
    # prefer final sentence portion
    cands = []
    tn = nums_in(tail)
    for i, o in enumerate(opts):
        on = nums_in(o)
        if not on:
            if o.lower().startswith("none"): continue
            if re.search(r"\b" + re.escape(o.strip()) + r"\b", tail): cands.append(i)
            continue
        if len(on) <= len(tn) and all(abs(a - b) <= 0.006 * max(1, abs(a)) for a, b in zip(on, tn[:len(on)])):
            cands.append(i)
        elif len(on) == 2 and len(tn) >= 2 and tn[0] and on[1]:
            pass
    return cands

def build_directions(rows):
    out = []; L = []; R = []
    def flush():
        nonlocal L, R
        out.extend(L); out.extend(R); L = []; R = []
    for r in rows:
        parts = r["parts"]
        left = [(x, t) for x, t in parts if x < 300]
        right = [(x, t) for x, t in parts if x >= 300]
        lt = " ".join(t for _, t in left); rt = " ".join(t for _, t in right)
        if left and right and left[0][0] < 50 and 295 <= right[0][0] < 330:
            if not DEVA.search(lt) and left[0][0] < 50: L.append(lt)
            if not DEVA.search(rt) and right[0][0] < 330: R.append(rt)
            continue
        flush()
        if not r["hi"] and r["x0"] < 50:
            out.append(r["text"])
    flush()
    return clean(" ".join(out)).replace("held equal tocks", "held equal stocks")

# tags decided by visual inspection of every set's stimulus
TAGS = {n: [t] for n, t in {
 1:"bar",2:"caselet",3:"table",4:"pie",5:"caselet",6:"table",7:"bar",9:"caselet",10:"table",11:"bar",12:"caselet",
 13:"pie",14:"line",15:"table",16:"pie",17:"table",18:"bar",19:"caselet",20:"pie",21:"caselet",22:"bar",23:"pie",
 24:"table",25:"bar",26:"caselet",27:"table",28:"caselet",29:"pie",30:"bar",31:"table",32:"line",33:"caselet",
 34:"pie",35:"caselet",36:"pie",37:"bar",38:"table",39:"line",40:"caselet",41:"bar",42:"caselet",43:"pie",
 44:"table",45:"caselet",46:"bar",47:"caselet",48:"bar",49:"caselet",50:"line"}.items()}
TAGS[8] = ["pie", "table", "mixed"]

# ---------------------------------------------------------------- main
def main():
    os.makedirs(IMGDIR, exist_ok=True); os.makedirs(os.path.dirname(OUT), exist_ok=True)
    doc = fitz.open(PDF)
    sets = parse_questions(doc)
    key = parse_key(doc)
    sols, common = parse_solutions(doc)
    problems = []
    out = []
    # which set number owns each question for 'common' lookup
    for idx, s in enumerate(sets):
        n = idx + 1
        if s["num"] != n: problems.append(f"set numbering: idx {n} has heading {s['num']}")
        sid = f"rrb50-{n:03d}"
        # directions: english rows at left margin
        directions = build_directions(s["dir_rows"])
        img = build_image(doc, s, None)
        imgs = []
        if img is not None:
            fn = f"{n:03d}-s1.webp"
            img.save(os.path.join(IMGDIR, fn), "WEBP", quality=75, method=6)
            imgs.append(f"rrb50/{fn}")
        else:
            problems.append(f"{sid}: no image")
        qs = []
        for q in s["qs"]:
            letters, opts = split_options(q["optrows"])
            stem = clean(" ".join(q["stem"]))
            if letters != list("ABCDE") or any(not o for o in opts):
                problems.append(f"{sid} Q{q['num']}: options parse {letters} {opts}")
                while len(opts) < 5: opts.append("")
            qn = q["num"]
            ans = key.get(qn)
            if ans is None: problems.append(f"{sid} Q{qn}: no key")
            sol = sols.get(qn, "")
            cm = common.get(n, "")
            soltext = (("Common explanation: " + cm + "\n") if cm else "") + sol
            trust = "key"
            if sol and ans is not None:
                cands = tail_match(sol, opts)
                if cands and ans not in cands:
                    problems.append(f"{sid} Q{qn}: key={'ABCDE'[ans]} but solution matches {['ABCDE'[c] for c in cands]} | {sol[-80:]}")
                elif not cands:
                    pass
            if not sol: problems.append(f"{sid} Q{qn}: no solution text")
            qs.append({"stem": stem, "options": opts[:5], "answer": ans if ans is not None else 0,
                       "solution": soltext, "trust": trust if ans is not None else "unverified"})
        out.append({"id": sid, "source": "rrb50", "sourceLabel": "50 RRB PO Pre DIs", "n": n,
                    "title": f"Set {n}", "examType": "RRB", "tags": TAGS[n], "directions": directions,
                    "images": imgs, "questions": qs})
    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(out, open(os.path.join(TMP, "raw.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("sets", len(out), "questions", sum(len(s["questions"]) for s in out), "keys", len(key))
    for w in WARN: problems.append(w)
    print("PROBLEMS", len(problems))
    for p in problems: print(" ", p)

if __name__ == "__main__":
    main()
