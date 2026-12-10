# Importer: "All important Pre DI sets for IBPS RRB PO 2026.pdf" -> public/di-bank/sets/rrb126.json (+ images)
# Text (directions/stems/options) is parsed from the PDF text layer at run time; this file only holds
# the crop boxes and my own worked answers (the PDF has no answer key).
import fitz, re, os, json
from fractions import Fraction as F
from decimal import Decimal
from PIL import Image, ImageOps
import colorsys
from collections import Counter

PDF = r"C:\Users\madhu\Documents\PREP\PREP-20261120T000138Z-1-001\PREP\Quant\DI\All important Pre DI sets for IBPS RRB PO 2026.pdf"
ROOT = r"D:\prep_buddy\public\di-bank"
SRC = "rrb126"
IMGDIR = os.path.join(ROOT, "img", SRC)
os.makedirs(IMGDIR, exist_ok=True)
os.makedirs(os.path.join(ROOT, "sets"), exist_ok=True)
doc = fitz.open(PDF)

DEV = re.compile(r"[\u0900-\u097F]")


# ---------------------------------------------------------------- text helpers
def english_lines(text):
    out = []
    for ln in text.split("\n"):
        s = ln.strip()
        if not s or DEV.search(s):
            continue
        if "Subscription" in s or s == "SOLUTION":
            continue
        out.append(s)
    return out


def join(lines):
    s = ""
    for ln in lines:
        if s.endswith("-"):
            s += ln
        else:
            s = (s + " " + ln) if s else ln
    return re.sub(r"\s+", " ", s).strip()


def directions(pg, clip):
    t = doc[pg - 1].get_text("text", clip=fitz.Rect(*clip))
    return join(english_lines(t))


def parse_q(pg):
    lines = english_lines(doc[pg - 1].get_text())
    stem, opts = [], []
    for ln in lines:
        m = re.match(r"^\(([A-E])\)\s*(.*)$", ln)
        if m:
            opts.append(m.group(2).strip())
        elif opts:
            opts[-1] = (opts[-1] + " " + ln).strip()
        else:
            stem.append(ln)
    return join(stem), opts


# ---------------------------------------------------------------- image helpers
def hls_invert(img):
    px = img.load()
    w, h = img.size
    cache = {}
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            v = cache.get(c)
            if v is None:
                hh, l, s = colorsys.rgb_to_hls(c[0] / 255, c[1] / 255, c[2] / 255)
                r2, g2, b2 = colorsys.hls_to_rgb(hh, 1 - l, s)
                v = (round(r2 * 255), round(g2 * 255), round(b2 * 255))
                cache[c] = v
            px[x, y] = v
    return img


def crop_img(pg, box, name, kind):
    p = doc[pg - 1]
    clip = fitz.Rect(*box)
    z = min(2.5, 1500 / clip.width)
    pix = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=clip, alpha=False)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    if kind == "table":
        # invert everything, then re-invert grey body cells so they stay light with dark text
        img = ImageOps.invert(img)
        for d in p.get_drawings():
            f = d.get("fill")
            if d["type"] == "f" and f and abs(f[0] - f[1]) < .01 and abs(f[1] - f[2]) < .01 and 0.5 < f[0] < 0.99:
                r = d["rect"] & clip
                if r.is_empty:
                    continue
                bx = (round((r.x0 - clip.x0) * z) + 2, round((r.y0 - clip.y0) * z) + 2,
                      round((r.x1 - clip.x0) * z) - 2, round((r.y1 - clip.y0) * z) - 2)
                reg = ImageOps.invert(img.crop(bx))
                img.paste(reg, bx[:2])
    else:
        img = hls_invert(img)
    if img.width > 900:
        img = img.resize((900, round(img.height * 900 / img.width)), Image.LANCZOS)
    img.save(os.path.join(IMGDIR, name), "WEBP", quality=78)
    return f"{SRC}/{name}"


# ---------------------------------------------------------------- answer matching
def parse_opt(s):
    if re.match(r"^\s*\d+\s*:\s*\d+\s*$", s):
        a, b = [int(x) for x in s.split(":")]
        return ("R", F(a, b))
    if s.lower().startswith("none"):
        return ("N", None)
    t = s.replace("\u20b9", "").replace(",", "").replace("%", "")
    t = re.sub(r"\b(thousand|mm|kL|kg)\b", "", t).strip()
    try:
        return ("V", F(Decimal(t)))
    except Exception:
        return ("N", None)


def match(res, opts):
    hits = []
    for i, o in enumerate(opts):
        k, v = parse_opt(o)
        if k == "N":
            continue
        if isinstance(res, tuple):
            if k == "R" and v == F(res[1], res[2]):
                hits.append(i)
        else:
            if k == "V" and abs(v - F(res)) <= F(1, 100):
                hits.append(i)
    return hits


def R(a, b):
    return ("R", int(a), int(b))


# ---------------------------------------------------------------- per-set worked answers: [(result, solution), ...]
def S1():
    A, B, C, D, E = 144, 192, 128, 176, 160
    pre = "Chart (rescue calls): A = 144, B = 192, C = 128, D = 176, E = 160. "
    q = []
    Ba = F(B) * F(17, 16); Da = E - 26
    q.append((Ba + Da, f"{pre}B alerts = 192 x 1.0625 = {Ba}; D alerts = 160 - 26 = {Da}; total = {Ba + Da}"))
    q.append((F(A + C + E, 3), f"{pre}(144 + 128 + 160) / 3 = {F(A+C+E,3)}"))
    Bal = F(3, 8) * C; Dal = F(7, 4) * Bal
    q.append((Dal, f"{pre}B alerts = 3/8 x 128 = {Bal}; D alerts = 7/4 x {Bal} = {Dal}"))
    q.append((B - E, f"{pre}192 - 160 = 32"))
    q.append((F(D - C, E) * 100, f"{pre}(176 - 128) / 160 x 100 = 30%"))
    return q


def S2():
    aH1, aV1 = 48, 60; aH2, aV2 = 60, 80; sH1, sV1 = 70, 56; sH2, sV2 = 80, 96
    pre = "Splitting totals by ratio: Aarav R1 = 48 hands-on / 60 video, R2 = 60 / 80; Sana R1 = 70 / 56, R2 = 80 / 96. "
    q = []
    q.append((R(aH1 + aH2, sV2), f"{pre}Aarav hands-on = 48 + 60 = {aH1+aH2}; Sana R2 video = 96; ratio {aH1+aH2} : 96"))
    riya = F(sV1) * F(15, 14); rH = F(2, 3) * aH1; rV = riya - rH
    q.append((aH2 - rV, f"{pre}Riya total = 56 x 15/14 = {riya}; hands-on = 2/3 x 48 = {rH}; video = {rV}; 60 - {rV} = {aH2-rV}"))
    t3 = F(140 * 8, 7); h3 = 88 - aH1; v3 = t3 - h3
    q.append((F(v3, sH2) * 100, f"{pre}R3 total = 140 x 8/7 = {t3}; R3 hands-on = 88 - 48 = {h3}; R3 video = {v3}; {v3} / 80 x 100 = {F(v3,sH2)*100}%"))
    t = F(140 + 12 - 6, 2)
    q.append((t, f"(t + 13) + (t - 7) = 140 + 12 = 152; 2t + 6 = 152; t = {t}"))
    q.append((F(aV2 - sV1, aV2) * 100, f"{pre}Sana R1 video = 56; Aarav R2 video = 80; (80 - 56) / 80 x 100 = {F(aV2-sV1,aV2)*100}% (not among A-D)"))
    return q


def S3():
    s = F(100) / F(5, 2)
    Am, As, Ami = F(5, 4) * s, s, 27
    Bm, Bs, Bmi = 2 * s, 39, s / 2
    Cm, Cs, Cmi = 65, 3 * s, F(27 * 4, 3)
    sol0 = (f"Let A's skits = s. B monologues = 2s, B mime = s/2; C skits = 3/2 x 2s = 3s = s/2 + 100, so s = {s}. "
            f"A: mono {Am}, skit {As}, mime 27. B: mono {Bm}, skit 39, mime {Bmi}. C: mono 65, skit {Cs}, mime {Cmi} (3:4 with A's 27). ")
    q = []
    q.append((Cs - Am, f"{sol0}C skits - A monologues = {Cs} - {Am} = {Cs-Am}"))
    q.append((F(Bs, Cm) * 100, f"{sol0}39 / 65 x 100 = 60%"))
    q.append((R(27, 39), f"{sol0}A mime : B skits = 27 : 39 = 9 : 13"))
    tot = (Bm + Bs + Bmi) + (Cm + Cs + Cmi)
    q.append((tot, f"{sol0}B = {Bm}+39+{Bmi} = {Bm+Bs+Bmi}; C = 65+{Cs}+{Cmi} = {Cm+Cs+Cmi}; total = {tot}"))
    ns = Cs * F(16, 15)
    q.append((ns / 2 - Cmi, f"{sol0}New skits = {Cs} x 16/15 = {ns}; half = {ns/2}; extra mime = {ns/2} - {Cmi} = {ns/2-Cmi}"))
    return q


def S4():
    tot = dict(A=504, B=648, C=768, D=640, E=800)
    sh = dict(A=14, B=18, C=24, D=16, E=28)
    post = {k: F(1200 * v, 100) for k, v in sh.items()}
    inp = {k: tot[k] - post[k] for k in tot}
    pre = "Postal = 1200 x share: A 168, B 216, C 288, D 192, E 336; in-person = total - postal: A 336, B 432, C 480, D 448, E 464. "
    q = []
    G = F(7, 8) * (inp["D"] + inp["E"])
    q.append((G - post["A"] - post["B"], f"{pre}G postal = 7/8 x (448 + 464) = {G}; A + B postal = 384; {G} - 384 = {G-384}"))
    Fi = F(145, 100) * (post["A"] + post["D"]) / 2; Ft = F(8, 7) * 504; Fp = Ft - Fi
    q.append((Fp - post["A"], f"{pre}F in-person = 1.45 x (168 + 192)/2 = {Fi}; F total = 8/7 x 504 = {Ft}; F postal = {Fp}; {Fp} - 168 = {Fp-168}"))
    vp = post["E"] / 2; rp = post["E"] / 2; vi = F(3, 7) * rp; ri = inp["E"] - vi
    q.append((R(vp + vi, rp + ri), f"{pre}E postal valid = 168, rejected = 168; valid in-person = 3/7 x 168 = {vi}; rejected in-person = 464 - {vi} = {ri}; valid : rejected = {vp+vi} : {rp+ri} = 3 : 7"))
    val = F(3, 7) * 504; pv = F(5, 8) * post["A"]; vi2 = val - pv
    q.append((inp["A"] - vi2, f"{pre}A valid = 3/7 x 504 = {val}; postal valid = 5/8 x 168 = {pv}; in-person valid = {vi2}; in-person rejected = 336 - {vi2} = {inp['A']-vi2}"))
    q.append((F(inp["B"], post["C"]) * 100, f"{pre}432 / 288 x 100 = 150%"))
    return q


def S5():
    d = dict(Rohan=(62, 32, 86), Sneha=(74, 66, 62), Aditya=(82, 76, 94), Priya=(84, 96, 78), Varun=(46, 40, 88))
    q = []
    q.append((R(62 + 74, 78), "(62 + 74) : 78 = 136 : 78 = 68 : 39"))
    q.append((F(32 + 40, 84 + 96) * 100, "(32 + 40) / (84 + 96) x 100 = 72/180 x 100 = 40%"))
    k = sum(d["Rohan"]) + sum(d["Aditya"])
    q.append((F(5, 12) * k, f"Kavita's items = (62+32+86) + (82+76+94) = 180 + 252 = {k}; photographs = 5/12 x {k} = {F(5,12)*k}"))
    fr = F(32 + 66 + 76 + 96 + 40, 5)
    q.append((fr, f"(32 + 66 + 76 + 96 + 40) / 5 = 310/5 = {fr} (not among A-D)"))
    q.append(((76 + 96) - (74 + 46), "Aditya + Priya film reels = 76 + 96 = 172; Sneha + Varun photographs = 74 + 46 = 120; 172 - 120 = 52"))
    return q


def S6():
    mk1, mk2 = 45, 72; n1, n2 = 27, 39; k1, k2 = 48, 54
    pre = ("Campaign 1 total = 3 x 40 = 120. Mohan 5x / 8x, Nidhi 3x / 3x + 12, Kavita C1 = 120 - 8x, C2 = 102 - C1 = 8x - 18; "
           "C2 total 19x - 6 = 165 gives x = 9. Mohan 45 / 72, Nidhi 27 / 39, Kavita 48 / 54. ")
    q = []
    q.append((F(k2 - mk1, mk1) * 100, f"{pre}(54 - 45)/45 x 100 = 20%"))
    q.append((R(k1 + n1, mk2 - mk1), f"{pre}(48 + 27) : (72 - 45) = 75 : 27 = 25 : 9"))
    q.append((F((mk2 + n2) - (k1 + n1), k1 + n1) * 100, f"{pre}Mohan + Nidhi C2 = 72 + 39 = 111; Kavita + Nidhi C1 = 48 + 27 = 75; (111 - 75)/75 x 100 = 48%"))
    prev = F(k1) * F(17, 16)
    q.append(((prev + n2) / 2, f"{pre}Earlier count = 48 / (1 - 1/17) = {prev}; average with 39 = ({prev} + 39)/2 = {(prev+39)/2}"))
    rad = F(165, 100) * (k1 + mk2)
    q.append(((rad - 54) - n1, f"{pre}Radhika C1 = 54; total = 1.65 x (48 + 72) = {rad}; C2 = {rad} - 54 = {rad-54}; {rad-54} - 27 = {rad-54-n1}"))
    return q


def S7():
    A = [250, 400, 500, 200]; B = [350, 300, 450, 400]
    ap = [F(32, 100), F(45, 100), F(64, 100), F(55, 100)]; bv = [140, 207, 228, 160]
    pre = "Chart (total interviews, I to IV): A = 250, 400, 500, 200; B = 350, 300, 450, 400. "
    q = []
    bph1 = B[0] - bv[0]; v5 = F(5, 6) * bph1 + 44
    q.append((A[0] - v5, f"{pre}B session I phone = 350 - 140 = {bph1}; session V phone = {bph1} x 5/6 = {F(5,6)*bph1}; B session V total = {F(5,6)*bph1} + 44 = {v5}; shortfall from A session I (250) = {A[0]-v5} (not among A-D)"))
    aph3 = ap[2] * A[2]; tph = aph3 / F(8, 5); ttot = tph + 140
    q.append((R(ttot, B[2]), f"{pre}A session III phone = 64% of 500 = {aph3}; trial phone = {aph3}/1.6 = {tph}; trial total = {tph} + 140 = {ttot}; B session III total = 450; ratio {ttot} : 450 = 34 : 45"))
    ph = [ap[0] * A[0], ap[1] * A[1]]; ph5 = 158 * 3 - sum(ph); tot5 = F(3, 2) * B[3]
    q.append((tot5 - ph5, f"{pre}A phone: I = 32% of 250 = 80, II = 45% of 400 = 180; V = 3 x 158 - 260 = {ph5}; A total in V = 3/2 x 400 = {tot5}; video = {tot5} - {ph5} = {tot5-ph5}"))
    ph4 = ap[3] * A[3]; vid4 = A[3] - ph4; need = ph4 * F(6, 5) - vid4
    q.append((need, f"{pre}A session IV phone = 55% of 200 = {ph4}, video = {vid4}; video for 5 : 6 = {ph4} x 6/5 = {ph4*F(6,5)}; add {need}"))
    bavg = F(sum(B[i] - bv[i] for i in range(3)), 3)
    aavg = F((A[2] - ap[2] * A[2]) + (A[3] - ap[3] * A[3]), 2)
    q.append((bavg - aavg, f"{pre}B phone I-III = 210, 93, 222; average = {bavg}; A video III = 180, IV = 90; average = {aavg}; difference = {bavg-aavg}"))
    return q


def S8():
    A = [540, 960, 780, 1080, 660]; B = [1200, 840, 1020, 720, 660]
    pre = "Chart (mm, June to October): A = 540, 960, 780, 1080, 660; B = 1200, 840, 1020, 720, 660. "
    q = []
    q.append((F(A[0] + A[1] + A[4], 3), f"{pre}(540 + 960 + 660)/3 = {F(A[0]+A[1]+A[4],3)}"))
    q.append((F(B[0] - B[1], B[0]) * 100, f"{pre}(1200 - 840)/1200 x 100 = 30%"))
    q.append((F(4, 9) * A[0], f"{pre}A June = 540; night = 4/9 x 540 = 240 mm"))
    q.append((F(65, 100) * B[4], f"{pre}B October = 660; November = 0.65 x 660 = 429 mm"))
    q.append((R(B[0] + B[2], A[1] + A[4]), f"{pre}B June + August = 1200 + 1020 = 2220; A July + October = 960 + 660 = 1620; 2220 : 1620 = 37 : 27"))
    return q


def S9():
    a = 18
    N, Ro, D = 4 * a, 3 * a, 5 * a
    allt = 18; NR = 48 - 18; ND = F(2, 5) * NR; RD = F(3, 10) * D
    pre = ("Only N, R, D = 4a, 3a, 5a. N and R both = 48, so N-R only = 48 - 18 = 30; N-D only = 2/5 x 30 = 12; R-D only = 30% of 5a = 1.5a. "
           "Digital total: 5a + 12 + 1.5a + 18 = 147 gives a = 18. So N only 72, R only 54, D only 90, N-R only 30, N-D only 12, R-D only 27, all three 18. ")
    q = []
    q.append((N + Ro + D, f"{pre}Exactly one = 72 + 54 + 90 = {N+Ro+D}"))
    radio = Ro + NR + RD + allt; two = NR + ND + RD + allt
    q.append((radio - two, f"{pre}Radio total = 54 + 30 + 27 + 18 = {radio}; at least two = 30 + 12 + 27 + 18 = {two}; {radio} - {two} = {radio-two} (not among A-D)"))
    ex2 = NR + ND + RD
    q.append((ex2 - ex2 / 3, f"{pre}Exactly two = 30 + 12 + 27 = {ex2}; bought = 1/3 x {ex2} = {ex2/3}; did not buy = {ex2 - ex2/3}"))
    q.append((R(ND + allt, Ro), f"{pre}Newspaper and digital (both) = 12 + 18 = 30; only radio = 54; 30 : 54 = 5 : 9"))
    q.append((F(Ro, allt) * 100, f"{pre}Only radio = 54; all three = 18; 54/18 x 100 = 300%"))
    return q


def S10():
    pct = dict(BP=F(20, 3), Gl=F(25, 3), Vi=10, He=F(25, 2), ECG=25, Lu=F(75, 2))
    tot = 200 / (pct["Gl"] / 100)
    n = {k: v * tot / 100 for k, v in pct.items()}
    pre = f"Glucose 8.33% (= 1/12) is 200, so total = {tot}. BP 160, Glucose 200, Vision 240, Hearing 300, ECG 600, Lung 900. "
    q = []
    q.append((F(n["ECG"] - n["BP"] - n["Gl"], n["ECG"]) * 100, f"{pre}BP + Glucose = 360; (600 - 360)/600 x 100 = 40%"))
    q.append((n["He"] + n["ECG"], f"{pre}Hearing + ECG = 300 + 600 = 900"))
    gl2 = 2 * 216 - 200; vi2 = 2 * 258 - n["Vi"]
    q.append(((gl2 + vi2) / 2, f"{pre}Next camp glucose = 432 - 200 = {gl2}; vision = 516 - 240 = {vi2}; average = {(gl2+vi2)/2}"))
    need = n["Lu"] / 3 - n["Vi"]
    q.append((need, f"{pre}Vision = 25% of (vision + lung) means vision = lung/3 = 300; add 300 - 240 = {need}"))
    og = F(4, 3) * n["He"]
    q.append((og + n["Lu"], f"{pre}Other camp glucose = 4/3 x 300 = {og}; plus lung 900 = {og+n['Lu']}"))
    return q


def S11():
    share = dict(A=16, B=24, C=18, D=28, E=14); cash = dict(A=420, B=690, C=540, D=780, E=270)
    total = F(480 + 780) / F(28, 100)
    tick = {k: total * v / 100 for k, v in share.items()}
    dig = {k: tick[k] - cash[k] for k in tick}
    pre = (f"D total = 780 + 480 = 1260 = 28%, so all tickets = {total}. Tickets: A 720, B 1080, C 810, D 1260, E 630; "
           "digital = total - cash: A 300, B 390, C 270, D 480, E 360. ")
    q = []
    ad = F(7, 13) * 780; ch = 780 - ad
    q.append((ch + (480 - 216), f"{pre}D cash adult = 7/13 x 780 = {ad}, child = {ch}; digital child = 480 - 216 = 264; child total = {ch+264}"))
    q.append((R(dig['A'] + dig['B'] + dig['C'], cash['B'] + cash['D'] + cash['E']), f"{pre}Digital A+B+C = 300 + 390 + 270 = 960; cash B+D+E = 690 + 780 + 270 = 1740; 960 : 1740 = 16 : 29"))
    q.append((F(sum(cash.values()), 5) / total * 100, f"{pre}Average cash = 2700/5 = 540; 540/4500 x 100 = 12%"))
    Ft = tick["E"] * F(29, 21); Fc = Ft / F(29, 10)
    q.append((dig["B"] + dig["D"] - (Ft - Fc), f"{pre}F total = 630 x 29/21 = {Ft}; cash + 1.9 cash = 2.9 cash = {Ft}, cash = {Fc}, digital = {Ft-Fc}; B+D digital = 870; 870 - {Ft-Fc} = {dig['B']+dig['D']-(Ft-Fc)}"))
    y = F(9900 + 5400, 180)
    q.append((y, f"{pre}One-third of 540 = 180 tickets at y, rest 360 at (y - 15): 360(y - 15) - 180y = 9900; 180y = 15300; y = {y} (not among A-D)"))
    return q


def S12():
    pre = "Missing values from the totals: A school = 7500 - 3000 - 3600 = 900; B total = 630 + 560 + 250 = 1440; C adult = 1380 - 340 - 230 = 810; E school = 1190 - 470 - 410 = 310. "
    q = []
    q.append((R(900, 310), f"{pre}A school : E school = 900 : 310 = 90 : 31"))
    Dt = 1380 + 1190 - 120
    q.append((Dt, f"{pre}C + E = 1380 + 1190 = 2570; D = 2570 - 120 = {Dt} (not among A-D)"))
    mv = F(810 - 470, 2)
    q.append((mv, f"{pre}C adult 810, E adult 470; sum 1280, each 640; move 810 - 640 = {mv}"))
    dj = F(155, 100) * 600
    q.append((dj, f"{pre}D junior = 1.55 x 600 = {dj}"))
    ad = F(8, 9) * 630
    q.append((ad + 560, f"{pre}Next week B adult = 8/9 x 630 = {ad}; junior = 560; combined = {ad+560}"))
    return q


def S13():
    A = [3800, 2600, 4200, 3200, 2400]; B = [3000, 4400, 2800, 2200, 2400]; C = [2600, 3200, 2000, 3400, 2000]
    pre = "Chart (kL, Mon to Fri): A = 3800, 2600, 4200, 3200, 2400; B = 3000, 4400, 2800, 2200, 2400; C = 2600, 3200, 2000, 3400, 2000. "
    q = []
    ac = A[2] + C[2]; bb = B[2] + B[3]
    q.append((F(ac - bb, bb) * 100, f"{pre}A + C on Wed = 4200 + 2000 = {ac}; B Wed + Thu = 2800 + 2200 = {bb}; ({ac} - {bb})/{bb} x 100 = {F(ac-bb,bb)*100}%"))
    q.append((F(A[0] + A[1] + A[2] + A[4], 4), f"{pre}A excluding Thu: (3800 + 2600 + 4200 + 2400)/4 = {F(A[0]+A[1]+A[2]+A[4],4)}"))
    q.append((R(B[2] - B[3], C[3] - C[2]), f"{pre}B decrease = 2800 - 2200 = 600; C increase = 3400 - 2000 = 1400; 600 : 1400 = 3 : 7"))
    rem = C[1] * F(85, 100) + C[3] * F(70, 100) + C[4] * F(88, 100)
    q.append((rem, f"{pre}C: 3200 x 0.85 + 3400 x 0.70 + 2000 x 0.88 = 2720 + 2380 + 1760 = {rem}"))
    q.append((max(B) - min(B), f"{pre}B highest = 4400 (Tue), lowest = 2200 (Thu); difference = 2200"))
    return q


def S14():
    al = dict(A=1600, B=1900, C=1400, D=1100, E=1700); sp = dict(A=600, B=800, C=800, D=600, E=300)
    ro = {k: al[k] - sp[k] for k in al}
    pre = "Chart (All / Special): A 1600/600, B 1900/800, C 1400/800, D 1100/600, E 1700/300; routine = All - Special: A 1000, B 1100, C 600, D 500, E 1400. "
    q = []
    q.append((R(ro["E"] - sp["E"], ro["A"] + ro["B"]), f"{pre}E: 1400 - 300 = 1100; A + B routine = 1000 + 1100 = 2100; 1100 : 2100 = 11 : 21"))
    Fv = F(7, 9) * (sp["D"] + sp["E"]); avg = F(ro["A"] + ro["B"] + ro["C"], 3)
    q.append((avg - Fv, f"{pre}F routine = 7/9 x (600 + 300) = {Fv}; average routine A, B, C = (1000 + 1100 + 600)/3 = {avg}; shortfall = {avg-Fv}"))
    den = F(3, 5) * 600; rd = F(135, 100) * den
    q.append((ro["A"] - rd, f"{pre}A special: surgical 240, dental 360; routine dental = 1.35 x 360 = {rd}; routine surgical = 1000 - {rd} = {ro['A']-rd}"))
    q.append((F(ro["B"] * 8 * 25, 1000), f"{pre}B routine = 1100 packs; 1100 x 8 x 25 g = 220000 g = 220 kg"))
    diffs = [abs(ro[k] - sp[k]) for k in al]
    q.append((sum(diffs), f"{pre}Differences: A 400, B 300, C 200, D 100, E 1100; sum = {sum(diffs)}"))
    return q


def S15():
    A = [1280, 1040, 880, 960]; B = [720, 400, 1120, 640]
    pre = "Chart (kg, Weeks 1 to 4): A = 1280, 1040, 880, 960; B = 720, 400, 1120, 640. "
    q = []
    q.append((R(B[2], A[3]), f"{pre}B Week 3 : A Week 4 = 1120 : 960 = 7 : 6"))
    q.append((F(sum(B), 4), f"{pre}B average = (720 + 400 + 1120 + 640)/4 = {F(sum(B),4)}"))
    w5 = F(7, 8) * A[3]
    q.append((w5 - B[1], f"{pre}A Week 5 = 7/8 x 960 = {w5}; B Week 2 = 400; difference = {w5-B[1]}"))
    q.append((A[1] + A[2] + B[1] + B[2], f"{pre}Weeks 2 and 3: A 1040 + 880 = 1920; B 400 + 1120 = 1520; total = 3440"))
    q.append((F(B[2] - A[2], B[1]) * 100, f"{pre}Week 3 difference = 1120 - 880 = 240; 240/400 x 100 = 60%"))
    return q


def S16():
    c1 = F(243) / F(135, 100); k1 = 348 - c1; k2 = F(4, 3) * k1
    bc2 = 199 - 74; bk1 = F(8, 5) * bc2; bk2 = 2 * 199 - bk1
    pre = (f"A: civil T1 = 243/1.35 = {c1}, criminal T1 = 348 - {c1} = {k1}, criminal T2 = 4/3 x {k1} = {k2}. "
           f"B: civil T2 = 199 - 74 = {bc2}, criminal T1 = 8/5 x {bc2} = {bk1}, criminal T2 = 2 x 199 - {bk1} = {bk2}. ")
    q = []
    bc1 = bc2 + 25
    q.append((R(c1, bc1), f"{pre}B civil T1 = {bc2} + 25 = {bc1}; ratio {c1} : {bc1} = 6 : 5"))
    q.append(((k1 + k2) / 2 - bc2, f"{pre}A average criminal = ({k1} + {k2})/2 = {(k1+k2)/2}; minus {bc2} = {(k1+k2)/2-bc2}"))
    q.append((bk2 * F(13, 11), f"{pre}B criminal T3 = {bk2} x 13/11 = {bk2*F(13,11)}"))
    q.append((F(c1 - bc2, bc2) * 100, f"{pre}({c1} - {bc2})/{bc2} x 100 = {F(c1-bc2,bc2)*100}%"))
    ch = [243 - c1, k2 - k1, abs(bk2 - bk1)]
    q.append((max(ch), f"{pre}Changes T1 to T2: A civil {ch[0]}, A criminal {ch[1]}, B criminal {ch[2]}; largest = {max(ch)}"))
    return q


def S17():
    og = dict(A=308, B=468, C=440, D=392)
    rp = dict(A=F(308 * 5, 11), B=F(468 * 7, 9), C=F(440 * 7, 8), D=F(392 * 4, 7))
    pre = f"Replicas = originals x second/first: A {rp['A']}, B {rp['B']}, C {rp['C']}, D {rp['D']}. "
    q = []
    q.append((F(rp["C"] - rp["A"], rp["A"]) * 100, f"{pre}({rp['C']} - {rp['A']})/{rp['A']} x 100 = {F(rp['C']-rp['A'],rp['A'])*100}%"))
    Er = F(3, 5) * rp["A"]; Eo = F(5, 4) * og["C"]
    q.append(((og["D"] - rp["D"]) + (Eo - Er), f"{pre}E replicas = 3/5 x 140 = {Er}; E originals = 5/4 x 440 = {Eo}; excess at D = 392 - 224 = 168; at E = {Eo} - {Er} = {Eo-Er}; total = {168+Eo-Er} (not among A-D)"))
    q.append((R(og["C"] - rp["C"], rp["D"]), f"{pre}C excess = 440 - 385 = 55; D replicas = 224; ratio 55 : 224"))
    stored_o = F(og["B"], 3); stored_r = stored_o / 3; disp_r = rp["B"] - stored_r
    q.append(((disp_r + og["A"]) / 2, f"{pre}B stored originals = 468/3 = {stored_o}; stored replicas = {stored_o}/3 = {stored_r}; displayed replicas = 364 - {stored_r} = {disp_r}; average with 308 = {(disp_r+og['A'])/2}"))
    pur = F(2, 5) * og["C"]; own = F(4, 7) * rp["C"]
    q.append((pur / own * 100, f"{pre}Purchased originals = 2/5 x 440 = {pur}; owned replicas = 4/7 x 385 = {own}; {pur}/{own} x 100 = {pur/own*100}%"))
    return q


def S18():
    E = 168; A = E + 120; C = 2 * 210 - E; D = F(9, 7) * C; B = D / F(9, 5)
    pre = f"E = 168; A = 288; C = 2 x 210 - 168 = {C}; D = 9/7 x {C} = {D}; B = D / 1.8 = {B}. "
    q = []
    q.append((D + E, f"{pre}D + E = {D} + 168 = {D+E}"))
    q.append((C - C * F(1, 7), f"{pre}14.29% = 1/7 of 252 = 36 cleared; remaining = {C - C*F(1,7)}"))
    q.append((F(4, 3) * B, f"{pre}F = 4/3 x 180 = {F(4,3)*B}"))
    q.append((F(3, 4) * A + F(65, 100) * B, f"{pre}3/4 x 288 = {F(3,4)*A}; 65% of 180 = {F(65,100)*B}; total = {F(3,4)*A + F(65,100)*B}"))
    q.append(((B + D - D / 9) / 2, f"{pre}D after clearing 1/9 = 324 - 36 = {D - D/9}; average with B = ({B} + {D-D/9})/2 = {(B+D-D/9)/2}"))
    return q


def S19():
    half = dict(A=1000, B=1800, C=2600, D=1400, E=1600); lab = dict(A=60, B=55, C=35, D=80, E=60)
    mat = {k: 2 * v for k, v in half.items()}
    tot = {k: F(mat[k] * 100, 100 - lab[k]) for k in mat}
    lc = {k: tot[k] - mat[k] for k in mat}
    pre = ("Chart: half material (Rs thousand) A 1000, B 1800, C 2600, D 1400, E 1600, so material = 2000, 3600, 5200, 2800, 3200; "
           "labour share A 60%, B 55%, C 35%, D 80%, E 60%. Total = material / (1 - share); labour = total - material: "
           f"A total {tot['A']} / labour {lc['A']}; B {tot['B']} / {lc['B']}; C {tot['C']} / {lc['C']}; D {tot['D']} / {lc['D']}; E {tot['E']} / {lc['E']}. ")
    q = []
    fg = F(115, 100) * (mat["D"] + mat["E"])
    q.append((fg * F(8, 15), f"{pre}F + G material = 1.15 x (2800 + 3200) = {fg}; G = 8/15 x {fg} = {fg*F(8,15)}"))
    ex = lc["E"] * F(13, 12)
    q.append((ex - lc["B"], f"{pre}Extra project labour = {lc['E']} x 13/12 = {ex}; minus B's {lc['B']} = {ex-lc['B']}"))
    q.append((R(lc["B"] + lc["E"], tot["C"] - mat["A"]), f"{pre}B + E labour = {lc['B']} + {lc['E']} = {lc['B']+lc['E']}; C total - A material = {tot['C']} - 2000 = {tot['C']-2000}; ratio = 23 : 15"))
    q.append((lc["D"] - (mat["B"] + mat["E"]), f"{pre}D labour = {lc['D']}; B + E material = 3600 + 3200 = 6800; difference = {lc['D']-6800} (not among A-D)"))
    H = F(7, 4) * mat["A"]; J = F(9, 7) * lc["C"]
    q.append((R(H, J), f"{pre}H material = 7/4 x 2000 = {H}; J labour = 9/7 x {lc['C']} = {J}; ratio {H} : {J} = 35 : 36"))
    return q


def S20():
    tot = dict(A=14400, B=5940, C=8800, D=9180, E=8320)
    rat = dict(A=(4, 5, 3), B=(5, 2, 4), C=(3, 4, 4), D=(3, 5, 1), E=(8, 3, 2))
    st = {k: [F(tot[k], sum(rat[k])) * r for r in rat[k]] for k in tot}
    pre = "Packets (rice / wheat / millet): A 4800/6000/3600; B 2700/1080/2160; C 2400/3200/3200; D 3060/5100/1020; E 5120/1920/1280. "
    q = []
    q.append((st["A"][0] + st["C"][0] - st["B"][2] - st["E"][2], f"{pre}Rice A + C = 4800 + 2400 = 7200; millet B + E = 2160 + 1280 = 3440; difference = {7200-3440}"))
    cost = F(280) / F(14, 11)
    q.append((cost * st["A"][1], f"{pre}Cost price = 280 / (14/11) = {cost}; wheat 6000 packets; total = {cost*6000}"))
    n = (st["B"][0] - st["C"][0]) / 60
    q.append((n * 280 * F(145, 100) - n * 280 * F(135, 100), f"{pre}Rice B 2700, C 2400; difference 300; 1/60 = {n} packets each; receipts B = {n} x 280 x 1.45, C = {n} x 280 x 1.35; difference = {n*280*F(10,100)}"))
    left = st["E"][0] * F(3, 8)
    q.append((st["C"][1] - left, f"{pre}E rice left = 3/8 x 5120 = {left}; C wheat = 3200; difference = {st['C'][1]-left}"))
    sold = st["D"][1] / 100
    tr = sold * 235 * F(16, 10) + sold * 480 * F(13, 10)
    q.append((tr, f"{pre}Packets sold = 1% of 5100 = {sold} each; rice 235 x 1.6 = 376, wheat 480 x 1.3 = 624; total = {sold} x (376 + 624) = {tr} (not among A-D)"))
    return q


# ---------------------------------------------------------------- config per set
# imgs: (page, crop box in pt, kind); dclip: clip rect (pt) of the English direction text on the first stimulus slide
CFG = {
    1: dict(tags=["bar"], dclip=(480, 0, 960, 485), imgs=[(1, (14, 20, 473, 489), "chart")]),
    2: dict(tags=["table"], dclip=(0, 0, 960, 225), imgs=[(7, (128, 231, 839, 378), "table")]),
    3: dict(tags=["caselet"], dclip=(0, 0, 960, 485), imgs=[]),
    4: dict(tags=["table"], dclip=(0, 0, 960, 225), imgs=[(20, (213, 231, 747, 407), "table")]),
    5: dict(tags=["table"], dclip=(0, 0, 960, 170), imgs=[(26, (158, 179, 765, 364), "table")]),
    6: dict(tags=["caselet"], dclip=(0, 0, 960, 485), imgs=[]),
    7: dict(tags=["bar", "table", "mixed"], dclip=(0, 0, 960, 95), imgs=[(39, (46, 163, 448, 513), "chart"), (39, (474, 241, 932, 446), "table")]),
    8: dict(tags=["bar"], dclip=(575, 0, 960, 485), imgs=[(45, (9, 21, 572, 519), "chart")]),
    9: dict(tags=["caselet"], dclip=(0, 0, 960, 485), imgs=[]),
    10: dict(tags=["pie"], dclip=(550, 0, 960, 485), imgs=[(58, (9, 9, 544, 492), "chart")]),
    11: dict(tags=["table"], dclip=(0, 0, 960, 225), imgs=[(64, (177, 228, 783, 417), "table")]),
    12: dict(tags=["table"], dclip=(0, 0, 960, 262), imgs=[(70, (104, 268, 855, 440), "table")]),
    13: dict(tags=["line"], dclip=(550, 0, 960, 485), imgs=[(76, (10, 3, 547, 512), "chart")]),
    14: dict(tags=["bar"], dclip=(450, 0, 960, 485), imgs=[(82, (22, 34, 447, 506), "chart")]),
    15: dict(tags=["bar"], dclip=(0, 0, 960, 200), imgs=[(88, (34, 207, 927, 510), "chart")]),
    16: dict(tags=["caselet"], dclip=(0, 0, 960, 485), imgs=[]),
    17: dict(tags=["table"], dclip=(0, 0, 960, 205), imgs=[(101, (183, 208, 736, 380), "table")]),
    18: dict(tags=["caselet"], dclip=(0, 0, 960, 485), imgs=[]),
    19: dict(tags=["line"], dclip=(610, 0, 960, 485), imgs=[(114, (36, 22, 601, 520), "chart")]),
    20: dict(tags=["table"], dclip=(0, 0, 960, 175), imgs=[(120, (190, 179, 735, 364), "table")]),
}
SOLVERS = {i: globals()[f"S{i}"] for i in range(1, 21)}


def segment():
    sets, cur = [], None
    for i, p in enumerate(doc):
        t = p.get_text()
        if "THANK YOU" in t:
            break
        if "(A)" in t:
            cur["q"].append(i + 1)
        else:
            if cur is None or cur["q"]:
                cur = dict(stim=[], q=[])
                sets.append(cur)
            cur["stim"].append(i + 1)
    return sets


def main():
    sets = segment()
    assert len(sets) == 20, len(sets)
    out, problems, trust_ct = [], [], Counter()
    for n, st in enumerate(sets, 1):
        cfg = CFG[n]
        images = [crop_img(pg, box, f"{n:03d}-s{j}.webp", kind) for j, (pg, box, kind) in enumerate(cfg["imgs"], 1)]
        dirs = directions(st["stim"][0], cfg["dclip"])
        res = SOLVERS[n]()
        assert len(res) == len(st["q"]), (n, len(res), len(st["q"]))
        qs = []
        for (r, sol), pg in zip(res, st["q"]):
            stem, opts = parse_q(pg)
            assert len(opts) == 5, (pg, opts)
            hits = match(r, opts)
            none_idx = [i for i, o in enumerate(opts) if o.lower().startswith("none")]
            if len(hits) == 1:
                ans, trust = hits[0], "solved"
            elif len(hits) == 0 and len(none_idx) == 1:
                ans, trust = none_idx[0], "solved"
            else:
                ans, trust = (hits[0] if hits else 4), "unverified"
                problems.append(f"set {n} page {pg}: result {r} hits {hits}")
            trust_ct[trust] += 1
            qs.append(dict(stem=stem, options=opts, answer=ans, solution=sol, trust=trust))
        out.append(dict(id=f"{SRC}-{n:03d}", source=SRC, sourceLabel="IBPS RRB PO Pre DI sets 2026", n=n, title=f"Set {n}",
                        examType="RRB", tags=cfg["tags"], directions=dirs, images=images, questions=qs))
    with open(os.path.join(ROOT, "sets", f"{SRC}.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    tags, nq = Counter(), 0
    for s in out:
        assert s["questions"] and (s["images"] or s["directions"])
        tags.update(s["tags"])
        for q in s["questions"]:
            nq += 1
            assert len(q["options"]) == 5 and all(o.strip() for o in q["options"]) and 0 <= q["answer"] <= 4 and q["stem"]
            assert not DEV.search(q["stem"] + "".join(q["options"]))
    print("sets", len(out), "questions", nq)
    print("tags", dict(tags))
    print("trust", dict(trust_ct))
    print("problems", problems)


if __name__ == "__main__":
    main()
