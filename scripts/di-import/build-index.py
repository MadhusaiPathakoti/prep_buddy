"""Merges public/di-bank/sets/*.json into public/di-bank/index.json (what the app lists and filters).
Run after any importer:  python scripts/di-import/build-index.py
- cleans stray replacement characters left by PDF text extraction,
- validates every set (5 options, answer 0-4, something to show),
- assigns an estimated difficulty per set: the sets of one source are split into thirds by how much working they need
  (solution length plus question length), so each source has easy / medium / hard sets."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'di-bank')
SETS = os.path.join(ROOT, 'sets')
TAGS = {'table', 'bar', 'line', 'pie', 'caselet', 'venn', 'missing', 'radar', 'mixed'}
# extra tags worked out from the text (a set keeps its basic tag too): overlapping-group paragraphs, tables with missing values, radar charts
OVERLAP_WORDS = re.compile(r'\bonly\b|\bboth\b|\bat least one\b|\bneither\b|\ball (the )?(three|four|two)\b|\bnone of the\b|\bvenn\b|\bbut not\b|\bat most\b', re.I)
MISSING = re.compile(r'\bmissing\b|dash represents|dash marks|incomplete|\bblank\b', re.I)
RADAR = re.compile(r'radar|web chart|spider', re.I)

def extra_tags(s):
    text = s.get('directions', '') + ' ' + ' '.join(q['stem'] for q in s['questions'])
    tags = list(s['tags'])
    if ('caselet' in tags and (len(OVERLAP_WORDS.findall(text)) >= 4)) or re.search(r'\bvenn\b', text, re.I): tags.append('venn')
    if MISSING.search(s.get('directions', '')): tags.append('missing')
    if RADAR.search(s.get('directions', '')): tags.append('radar')
    return list(dict.fromkeys(tags))

def clean(s):
    if not isinstance(s, str): return s
    s = re.sub(r"(?<=[A-Za-z])�(?=[a-z ])", "'", s)
    s = s.replace('�', '')
    return re.sub(r'[ \t]{2,}', ' ', s).strip()

index, problems = [], []
for fn in sorted(os.listdir(SETS)):
    if not fn.endswith('.json'): continue
    path = os.path.join(SETS, fn)
    sets = json.load(open(path, encoding='utf-8'))
    for s in sets:
        s['directions'] = clean(s.get('directions', ''))
        for q in s['questions']:
            q['stem'] = clean(q['stem']); q['options'] = [clean(o) for o in q['options']]; q['solution'] = clean(q.get('solution', ''))
        s['tags'] = [t for t in s.get('tags', []) if t in TAGS] or ['caselet']
        s['tags'] = extra_tags(s)
        if not s['questions']: problems.append(f"{s['id']}: no questions")
        if not (s.get('images') or s.get('directions')): problems.append(f"{s['id']}: nothing to show")
        for i, q in enumerate(s['questions']):
            if len(q['options']) != 5 or any(not o for o in q['options']) or not (0 <= q['answer'] <= 4):
                problems.append(f"{s['id']} q{i+1}: bad options/answer")
    json.dump(sets, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    weights = [sum(len(q['solution']) + len(q['stem']) for q in s['questions']) for s in sets]
    order = sorted(range(len(sets)), key=lambda i: weights[i])
    rank = {i: r for r, i in enumerate(order)}
    for i, s in enumerate(sets):
        third = rank[i] * 3 // max(len(sets), 1)
        index.append({
            'id': s['id'], 'source': s['source'], 'sourceLabel': s['sourceLabel'], 'n': s['n'], 'title': s['title'],
            'tags': s['tags'], 'difficulty': ['easy', 'medium', 'hard'][min(third, 2)], 'examType': s.get('examType', ''),
            'nq': len(s['questions']), 'trusted': all(q.get('trust') == 'key' for q in s['questions']),
        })
json.dump(index, open(os.path.join(ROOT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(index), 'sets,', sum(e['nq'] for e in index), 'questions')
for t in sorted(TAGS): print(' ', t, sum(t in e['tags'] for e in index))
if problems:
    print('PROBLEMS:'); [print(' ', p) for p in problems[:40]]; sys.exit(1)
