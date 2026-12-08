"""Merge the rack data of two versions into one, every item marked with what happened to it.

Called by build.py --base. Only merges and marks; the findings (the diff summary) are
computed in one place, report.analyse_diff. Status values are those of the workbench
`map` panel: "" unchanged, "added", "removed", "changed". The status is appended as the
last field of every item (format.md, "diff 加上的字段").
"""
import re

EMPTY = dict(files=[], syms=[], edges=[], ext=[], tp=[], layers=[], total=0, pkg='')


def hunks(diff_text, rel):
    """unified diff (-U0) -> {path relative to the source dir: (new line set, old line set)}"""
    out, cur = {}, None
    pre = rel.rstrip('/') + '/' if rel not in ('', '.') else ''
    for line in diff_text.splitlines():
        if line.startswith('diff --git '):
            cur = None
        elif line.startswith('+++ '):
            p = line[4:].strip()
            if p != '/dev/null':
                p = p[2:] if p.startswith('b/') else p
                if p.startswith(pre): cur = out.setdefault(p[len(pre):], (set(), set()))
        elif line.startswith('--- ') and cur is None:
            p = line[4:].strip()
            if p != '/dev/null':
                p = p[2:] if p.startswith('a/') else p
                if p.startswith(pre): cur = out.setdefault(p[len(pre):], (set(), set()))
        elif line.startswith('@@') and cur is not None:
            m = re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', line)
            if not m: continue
            o, oc, n, nc = int(m[1]), int(m[2] or 1), int(m[3]), int(m[4] or 1)
            cur[0].update(range(n, n + nc)); cur[1].update(range(o, o + oc))
    return out


def merge(B, H, changed_lines):
    """B, H: extractor output of base and head. changed_lines: hunks(). -> merged data."""
    bf = [f[0] for f in B['files']]; hf = [f[0] for f in H['files']]
    paths = hf + [p for p in bf if p not in set(hf)]
    fidx = {p: i for i, p in enumerate(paths)}
    bset, hset = set(bf), set(hf)
    bloc, hloc = dict(B['files']), dict(H['files'])
    def fst(p):
        if p not in bset: return 'added'
        if p not in hset: return 'removed'
        return 'changed' if p in changed_lines else ''
    files = [[p, hloc.get(p, bloc.get(p, 0)), fst(p)] for p in paths]

    def skey(R, s): return (R['files'][s[0]][0], s[1])
    bs = {skey(B, s): s for s in B['syms']}; hs = {skey(H, s): s for s in H['syms']}
    keys = [skey(H, s) for s in H['syms']] + [k for k in (skey(B, s) for s in B['syms']) if k not in hs]
    sidx = {k: i for i, k in enumerate(keys)}
    def touched(s, lines): return any(l in lines for l in range(s[3], s[7] + 1))
    syms = []
    for k in keys:
        s = hs.get(k) or bs[k]
        if k not in bs: st = 'added'
        elif k not in hs: st = 'removed'
        else:
            new, old = changed_lines.get(k[0], (set(), set()))
            st = 'changed' if touched(hs[k], new) or touched(bs[k], old) else ''
        syms.append([fidx[k[0]], *s[1:8], st])

    def ekeys(R, ks):
        return {(R['files'][e[0]][0], ks[e[1]]): e for e in R['edges']}
    be = ekeys(B, [skey(B, s) for s in B['syms']]); he = ekeys(H, [skey(H, s) for s in H['syms']])
    edges = [[fidx[c], sidx[k], *e[2:4], '' if (c, k) in be else 'added'] for (c, k), e in he.items()]
    edges += [[fidx[c], sidx[k], *e[2:4], 'removed'] for (c, k), e in be.items() if (c, k) not in he]

    bx = {skey(B, B['syms'][s]): t for s, t in B['ext']}; hx = {skey(H, H['syms'][s]): t for s, t in H['ext']}
    ext = [[sidx[k], t, '' if k in bx else 'added'] for k, t in hx.items()] + [[sidx[k], t, 'removed'] for k, t in bx.items() if k not in hx]

    bt = {(B['files'][c][0], p): l for c, p, l in B['tp']}; ht = {(H['files'][c][0], p): l for c, p, l in H['tp']}
    tp = [[fidx[c], p, l, '' if (c, p) in bt else 'added'] for (c, p), l in ht.items()] + [[fidx[c], p, l, 'removed'] for (c, p), l in bt.items() if (c, p) not in ht]

    layers = H['layers'] + [x for x in B['layers'] if x not in H['layers']]
    return dict(files=files, syms=syms, edges=edges, ext=ext, tp=sorted(tp), layers=layers,
                total=H['total'], pkg=H['pkg'] or B['pkg'])
