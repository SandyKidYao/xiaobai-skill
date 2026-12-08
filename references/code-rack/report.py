"""Findings worth telling the user, computed from the rack data.

usage: python3 report.py <rack.html | wire.json> [--json]
  (build.py runs it automatically on the page it just built)

Prints:
  - cycles between files, each with the cabinet (directory) where it shows up as red
    lines, split into runtime cycles and cycles closed only by TYPE_CHECKING imports
  - cycles between top-level units (what the root view's red lines are)
  - the dependency matrix between top-level units (to judge layering against the
    project's own rules -- this script does not know which direction is legal)
  - the biggest devices by number of ports used from outside
  - third-party packages by number of files importing them
"""
import json, re, sys
from collections import defaultdict

def load(path):
    if path.endswith('.json'): return json.load(open(path))
    h = open(path, encoding='utf-8').read()
    i = h.index('const R=') + len('const R=')
    return json.JSONDecoder().raw_decode(h, i)[0]

def scc(nodes, adj):
    """Tarjan, iterative. -> list of components with more than one node."""
    index, low, on, st, out, n = {}, {}, set(), [], [], [0]
    for root in nodes:
        if root in index: continue
        work = [(root, iter(adj.get(root, ())))]
        index[root] = low[root] = n[0]; n[0] += 1; st.append(root); on.add(root)
        while work:
            v, it = work[-1]
            w = next(it, None)
            if w is None:
                work.pop()
                if work: low[work[-1][0]] = min(low[work[-1][0]], low[v])
                if low[v] == index[v]:
                    comp = []
                    while True:
                        x = st.pop(); on.discard(x); comp.append(x)
                        if x == v: break
                    if len(comp) > 1: out.append(sorted(comp))
            elif w not in index:
                index[w] = low[w] = n[0]; n[0] += 1; st.append(w); on.add(w)
                work.append((w, iter(adj.get(w, ()))))
            elif w in on:
                low[v] = min(low[v], index[w])
    return out

def analyse(R):
    files = [f[0] for f in R['files']]
    syms = R['syms']
    unit = lambda p: p.split('/')[0] + ('/' if '/' in p else '')
    # file -> file, runtime if any use is not type-only
    fe = {}
    for c, s, tc, line in R['edges']:
        a, b = files[c], files[syms[s][0]]
        k = (a, b); r = fe.setdefault(k, dict(rt=False, n=0, line=line))
        r['rt'] |= not tc; r['n'] += 1
    def cycles(edges_of):
        allg, rtg = defaultdict(set), defaultdict(set)
        for (a, b), r in edges_of.items():
            allg[a].add(b)
            if r['rt']: rtg[a].add(b)
        nodes = sorted({x for k in edges_of for x in k})
        rt = [set(c) for c in scc(nodes, rtg)]
        res = []
        for comp in scc(nodes, allg):
            core = [sorted(c) for c in rt if c <= set(comp)]
            res.append(dict(members=comp, runtime=bool(core), runtime_members=core,
                            type_only_edges=sorted(f'{a} -> {b}' for (a, b), r in edges_of.items() if a in comp and b in comp and not r['rt'])))
        return res
    def cabinet(ms):
        parts = [m.split('/')[:-1] for m in ms]
        common = []
        for xs in zip(*parts):
            if len(set(xs)) == 1: common.append(xs[0])
            else: break
        return '/'.join(common) or '(根)'
    file_cycles = [dict(c, cabinet=cabinet(c['members'])) for c in cycles(fe)]
    ue = {}
    for (a, b), r in fe.items():
        ua, ub = unit(a), unit(b)
        if ua == ub: continue
        x = ue.setdefault((ua, ub), dict(rt=False, n=0))
        x['rt'] |= r['rt']; x['n'] += r['n']
    unit_cycles = cycles(ue)
    # ports used from outside each file / each top-level unit
    fport, uport = defaultdict(set), defaultdict(set)
    for c, s, tc, line in R['edges']:
        a, b = files[c], files[syms[s][0]]
        fport[b].add(s)
        if unit(a) != unit(b): uport[unit(b)].add(s)
    for s, _ in R['ext']:
        fport[files[syms[s][0]]].add(s); uport[unit(files[syms[s][0]])].add(s)
    tp = defaultdict(set)
    for c, p, line in R['tp']: tp[p].add(c)
    return dict(
        file_cycles=file_cycles, unit_cycles=unit_cycles,
        matrix=sorted(([a, b, x['n'], x['rt']] for (a, b), x in ue.items()), key=lambda r: (r[0], -r[2])),
        top_units=sorted(([u, len(v)] for u, v in uport.items()), key=lambda r: -r[1])[:8],
        top_files=sorted(([f, len(v)] for f, v in fport.items()), key=lambda r: -r[1])[:10],
        third_party=sorted(([p, len(v)] for p, v in tp.items()), key=lambda r: -r[1]),
        entries=dict(HTTP=sum(1 for _, k in R['ext'] if k == 'HTTP'), 进程=sum(1 for _, k in R['ext'] if k != 'HTTP')))

def text(A):
    L = []
    rt = [c for c in A['unit_cycles'] if c['runtime']]
    L.append(f"根视图的循环：{len(A['unit_cycles'])} 组互相可达的顶层单元（运行时 {len(rt)} 组，其余只由类型引用闭合，如 Python 的 TYPE_CHECKING、TS 的 import type）")
    for c in A['unit_cycles']:
        L.append(f"  - {'、'.join(c['members'])}  {'运行时循环' if c['runtime'] else '仅类型注解'}")
    pairs = {(a, b): r for a, b, n, r in A['matrix']}
    two = sorted((a, b, pairs[(a, b)], pairs[(b, a)]) for (a, b) in pairs if a < b and (b, a) in pairs)
    if two:
        L.append('  其中两两互相引用的单元对（红线最直接的来源；“类型”表示该方向只有类型引用）：')
        for a, b, r1, r2 in two: L.append(f"    {a} ⇄ {b}  ({'' if r1 else '类型 '}{a}->{b}；{'' if r2 else '类型 '}{b}->{a})")
    fr = [c for c in A['file_cycles'] if c['runtime']]
    L.append(f"文件级循环：{len(A['file_cycles'])} 组（运行时 {len(fr)}，仅类型注解 {len(A['file_cycles']) - len(fr)}）。在“所在机柜”那一层显示为红线：")
    for c in sorted(A['file_cycles'], key=lambda c: (not c['runtime'], c['cabinet'])):
        ms = c['members']
        L.append(f"  - [{c['cabinet']}] {'运行时' if c['runtime'] else '仅类型'} · {len(ms)} 个文件：{', '.join(ms[:6])}{' …' if len(ms) > 6 else ''}")
        if c['runtime'] and c['type_only_edges']: L.append(f"      其中仅类型的边：{'; '.join(c['type_only_edges'][:4])}")
    L.append('顶层单元之间的依赖（使用方 -> 被用方：引用的接口数；* 表示只有类型引用）。是否“跳层”要按项目自己的分层约定判断：')
    for a, b, n, r in A['matrix']: L.append(f"  {a} -> {b}: {n}{'' if r else ' *'}")
    L.append('被外部用得最多的顶层单元（对外端口数）：' + '，'.join(f'{u} {n}' for u, n in A['top_units']))
    L.append('被别的文件用得最多的文件（对外端口数）：' + '，'.join(f'{f} {n}' for f, n in A['top_files']))
    L.append(f"对外入口：HTTP {A['entries']['HTTP']}，进程 {A['entries']['进程']}")
    L.append(f"第三方包 {len(A['third_party'])} 个，引用文件最多的：" + '，'.join(f'{p} {n}' for p, n in A['third_party'][:10]))
    return '\n'.join(L)

def analyse_diff(B, H, M, changed_lines):
    """The one place the diff summary is computed. B, H: extractor output of base and head;
    M: diff.merge(B, H, changed_lines). Used for the page's summary bar, --summary-only and
    the workbench map panel."""
    paths = [f[0] for f in M['files']]
    fst = {f[0]: f[2] for f in M['files']}
    syms = M['syms']
    def where(p): return p.rsplit('/', 1)[0] if '/' in p else '(根)'
    def sym_name(i): return f"{paths[syms[i][0]]}:{syms[i][1]}"
    new_files = [p for p in paths if fst[p] == 'added']
    changed_files = [p for p in paths if fst[p] == 'changed']
    removed_files = [p for p in paths if fst[p] == 'removed']
    ports = lambda st: [[paths[s[0]], s[1], s[2]] for s in syms if s[8] == st]
    def new_def(s):
        p = paths[s[0]]
        return fst[p] == 'added' or s[3] in changed_lines.get(p, (set(), set()))[0]
    new_classes = [[paths[s[0]], s[1]] for s in syms if s[2] == 'c' and s[8] == 'added' and new_def(s)]
    changed = []
    for i, s in enumerate(syms):
        if s[8] != 'changed': continue
        users = sorted({paths[e[0]] for e in M['edges'] if e[1] == i and e[4] != 'removed'})
        changed.append(dict(port=sym_name(i), users=users, untouched_users=[u for u in users if fst[u] == '']))
    related = sorted({u for c in changed for u in c['untouched_users']})
    base_pairs = {(where(B['files'][c][0]), where(B['files'][B['syms'][s][0]][0])) for c, s, _, _ in B['edges']}
    cross = {}
    for e in M['edges']:
        if e[4] != 'added': continue
        a, b = where(paths[e[0]]), where(paths[syms[e[1]][0]])
        if a == b: continue
        x = cross.setdefault((a, b), dict(n=0, examples=[]))
        x['n'] += 1
        if len(x['examples']) < 3: x['examples'].append(f"{paths[e[0]]}:{e[3]} -> {sym_name(e[1])}")
    base_dirs = {where(f[0]) for f in B['files']}
    def kind(a, b):   # new_pair: two directories that already existed, and had no wire this way before
        if (a, b) in base_pairs: return ''
        return 'new_pair' if a in base_dirs and b in base_dirs else 'new_dir'
    order = {'new_pair': 0, 'new_dir': 1, '': 2}
    cross_dir = sorted((dict(src=a, dst=b, n=x['n'], kind=kind(a, b), examples=x['examples']) for (a, b), x in cross.items()),
                       key=lambda x: (order[x['kind']], -x['n']))
    btp = {p for _, p, _ in B['tp']}
    new_tp = {}
    for c, p, l in H['tp']:
        if p not in btp and not p.endswith('（包外）'): new_tp.setdefault(p, []).append(f"{H['files'][c][0]}:{l}")
    rt = lambda R: [sorted(c['members']) for c in analyse(R)['file_cycles'] if c['runtime']] if R['edges'] else []
    bc, hc = rt(B), rt(H)
    count = lambda xs, st: sum(1 for x in xs if x[-1] == st)
    counts = dict(files_added=len(new_files), files_removed=len(removed_files),
                  ports_added=count(syms, 'added'), ports_removed=count(syms, 'removed'), ports_changed=len(changed),
                  wires_added=count(M['edges'], 'added'), wires_removed=count(M['edges'], 'removed'),
                  third_party_added=count(M['tp'], 'added'), third_party_removed=count(M['tp'], 'removed'),
                  entries_added=count(M['ext'], 'added'), entries_removed=count(M['ext'], 'removed'))
    wiring = any(v for k, v in counts.items() if k != 'ports_changed')
    return dict(wiring_changed=wiring, counts=counts, new_files=new_files, removed_files=removed_files, changed_files=changed_files,
                new_classes=new_classes, new_third_party=[[p, fs] for p, fs in sorted(new_tp.items())],
                ports_added=ports('added'), ports_removed=ports('removed'), ports_changed=changed, related=related,
                cross_dir_wires=cross_dir, new_cycles=[c for c in hc if c not in bc], gone_cycles=[c for c in bc if c not in hc])


def text_diff(A):
    c = A['counts']
    L = []
    if not A['wiring_changed']:
        L.append('接线没变:没有新增或删除任何设备、端口、跳线、入口和第三方包。')
    else:
        L.append(f"接线有变化:设备 +{c['files_added']} -{c['files_removed']},端口 +{c['ports_added']} -{c['ports_removed']},"
                 f"跳线 +{c['wires_added']} -{c['wires_removed']},入口 +{c['entries_added']} -{c['entries_removed']},"
                 f"第三方引用 +{c['third_party_added']} -{c['third_party_removed']}")
    if A['new_cycles']:
        L.append('新出现的运行时循环(必看):')
        for m in A['new_cycles']: L.append('  - ' + ', '.join(m))
    if A['gone_cycles']:
        L.append('消失的运行时循环:' + ';'.join(', '.join(m) for m in A['gone_cycles']))
    if A['cross_dir_wires']:
        L.append('新增的跨目录跳线(使用方目录 -> 被用方目录)。「新方向」:两个原有目录之间第一次出现这个方向的线,要对照分层约定判断;「新目录」:涉及本次新建的目录:')
        for x in A['cross_dir_wires']:
            tag = {'new_pair': '  新方向', 'new_dir': '  新目录', '': ''}[x['kind']]
            L.append(f"  - {x['src']} -> {x['dst']}: {x['n']} 条{tag}  例:{'; '.join(x['examples'])}")
    if A['new_files']: L.append('新文件:' + ', '.join(A['new_files']))
    if A['removed_files']: L.append('删除的文件:' + ', '.join(A['removed_files']))
    if A['changed_files']: L.append('内容改了的文件:' + ', '.join(A['changed_files']))
    if A['new_classes']: L.append('新的类型定义(被别的文件用到的):' + ', '.join(f'{p}:{n}' for p, n in A['new_classes']))
    if A['new_third_party']: L.append('新的第三方包:' + ', '.join(f"{p}({', '.join(fs[:3])})" for p, fs in A['new_third_party']))
    if A['ports_changed']:
        L.append(f"定义改动的端口 {len(A['ports_changed'])} 个;没改但用到它们的文件(没动但相关):" + (', '.join(A['related']) or '无'))
    return '\n'.join(L)


if __name__ == '__main__':
    A = analyse(load(sys.argv[1]))
    print(json.dumps(A, ensure_ascii=False, indent=1) if '--json' in sys.argv else text(A))
