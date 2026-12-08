"""Check an extractor's output before it is drawn or used as evidence.

usage: python3 check.py <wire.json> <source_dir> [--sample 30]

1. format: every field as format.md says (types, index ranges, kinds).
2. sample: random edges -- the consumer's line must contain the symbol's name (or the
   module it came through); random symbols -- the definition line must contain the name.
Prints one JSON object; exit code 0 only when ok. build.py runs this on every
extraction, built-in or temporary, so a broken extractor never reaches the page.
"""
import json, os, random, re, sys

KINDS = set('fcvrp')
MISS_LIMIT = 0.05   # misses tolerated per sample: 1 in 20; a sample under 20 tolerates none


def fmt(R):
    errs = []
    def need(cond, msg):
        if not cond and len(errs) < 20: errs.append(msg)
    for k, t in (('files', list), ('syms', list), ('edges', list), ('ext', list), ('tp', list), ('layers', list), ('total', int), ('pkg', str)):
        need(isinstance(R.get(k), t), f'{k}: missing or not {t.__name__}')
    if errs: return errs
    nf, ns = len(R['files']), len(R['syms'])
    for i, f in enumerate(R['files']):
        need(isinstance(f, list) and len(f) >= 2 and isinstance(f[0], str) and isinstance(f[1], int), f'files[{i}]: want [path, lines]')
        need(isinstance(f[0], str) and '\\' not in f[0] and not f[0].startswith('/'), f'files[{i}]: path must be relative with /')
    for i, s in enumerate(R['syms']):
        if not (isinstance(s, list) and len(s) >= 8):
            need(False, f'syms[{i}]: want 8 fields'); continue
        need(isinstance(s[0], int) and 0 <= s[0] < nf, f'syms[{i}]: file index out of range')
        need(isinstance(s[1], str) and s[1], f'syms[{i}]: empty name')
        need(s[2] in KINDS, f'syms[{i}]: kind {s[2]!r} not in f c v r p')
        need(isinstance(s[3], int) and isinstance(s[7], int) and 1 <= s[3] <= s[7], f'syms[{i}]: lines must be 1 <= start <= end')
        need(s[5] == 0 or isinstance(s[5], list), f'syms[{i}]: methods must be a list or 0')
        if s[2] == 'r': need(isinstance(s[6], str) and s[6], f'syms[{i}]: a route needs field 7, a word that appears on its start line (format.md)')
    for i, e in enumerate(R['edges']):
        if not (isinstance(e, list) and len(e) >= 4):
            need(False, f'edges[{i}]: want 4 fields'); continue
        ok = isinstance(e[0], int) and 0 <= e[0] < nf and isinstance(e[1], int) and 0 <= e[1] < ns
        need(ok, f'edges[{i}]: index out of range')
        if ok: need(R['syms'][e[1]][0] != e[0], f'edges[{i}]: a file using its own symbol is not a wire')
        need(e[2] in (0, 1) and isinstance(e[3], int) and e[3] >= 1, f'edges[{i}]: type_only 0/1 and line >= 1')
    for i, x in enumerate(R['ext']):
        need(isinstance(x, list) and len(x) >= 2 and isinstance(x[0], int) and 0 <= x[0] < ns and x[1] in ('HTTP', '进程'), f'ext[{i}]: want [sym index, "HTTP" | "进程"]')
    for i, x in enumerate(R['tp']):
        need(isinstance(x, list) and len(x) >= 3 and isinstance(x[0], int) and 0 <= x[0] < nf and isinstance(x[1], str), f'tp[{i}]: want [file index, package, line]')
    return errs


def line_of(src, path, n, cache={}):
    k = os.path.join(src, path)
    if k not in cache:
        try: cache[k] = open(k, encoding='utf-8', errors='replace').read().splitlines()
        except OSError: cache[k] = []
    L = cache[k]
    return L[n - 1] if 0 < n <= len(L) else ''


def sample(R, src, n):
    rnd = random.Random(0)
    files, syms = R['files'], R['syms']
    def has(text, name): return re.search(r'(?<![\w$])' + re.escape(name) + r'(?![\w$])', text) is not None
    edges = rnd.sample(R['edges'], min(n, len(R['edges'])))
    em = []
    for c, s, _, line in (e[:4] for e in edges):
        sym = syms[s]
        if sym[2] in 'rp': continue
        text = line_of(src, files[c][0], line)
        mod = files[sym[0]][0].rsplit('/', 1)[-1].split('.')[0]
        if not (has(text, sym[1]) or has(text, mod)):
            em.append(f'{files[c][0]}:{line} does not mention {sym[1]} ({files[sym[0]][0]})')
    defs = rnd.sample(syms, min(n, len(syms)))
    sm = []
    for s in defs:
        name = s[6] if s[2] == 'r' else s[1]
        if s[2] == 'p': continue
        if not any(has(line_of(src, files[s[0]][0], k), name) for k in range(s[3], min(s[3], s[7]) + 1)):
            sm.append(f'{files[s[0]][0]}:{s[3]} does not define {name}')
    return len(edges), em, len(defs), sm


def check(R, src, n=30):
    errs = fmt(R)
    out = dict(ok=False, format_errors=errs)
    if errs: return out
    ne, em, ns, sm = sample(R, src, n)
    out.update(sampled_edges=ne, edge_misses=em, sampled_syms=ns, sym_misses=sm)
    out['ok'] = len(em) <= int(ne * MISS_LIMIT) and len(sm) <= int(ns * MISS_LIMIT)
    if em or sm: out['note'] = 'look at every miss before trusting the picture'
    if len(R['files']) > 1 and not R['edges']:
        out['note'] = 'no wires at all: open two files that import each other and make sure the extractor is not missing them'
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    n = 30
    if '--sample' in a:
        i = a.index('--sample'); n = int(a[i + 1]); del a[i:i + 2]
    r = check(json.load(open(a[0])), a[1], n)
    print(json.dumps(r, ensure_ascii=False, indent=1))
    sys.exit(0 if r['ok'] else 1)
