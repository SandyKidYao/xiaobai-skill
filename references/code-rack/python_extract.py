"""Built-in Python extractor for the rack diagram.

usage: python3 python_extract.py <source_dir> <out.json> [--entry pkg.mod:func ...]

<source_dir> is either an import package (has __init__.py; sub-packages keep their full
dotted name) or a plain source root without __init__.py, whose top-level .py files are
modules named after the file (scripts-style projects). Test files are left out.
Reads source with the stdlib `ast` module only; nothing is imported or executed.
The output format is defined in format.md, the single place it is described.
"""
import ast, json, os, sys

args = sys.argv[1:]
EXTRA = []
while '--entry' in args:
    i = args.index('--entry'); EXTRA.append(args[i + 1]); del args[i:i + 2]
pkg_dir, out_path = os.path.abspath(args[0]), args[1]
# pkg_dir may be a temporary copy (build.py: git-filtered head, git-archived base); names and
# pyproject.toml come from the real directory, RACK_SOURCE_DIR
real = os.path.abspath(os.environ.get('RACK_SOURCE_DIR') or pkg_dir)
ROOT_MODE = not os.path.exists(os.path.join(pkg_dir, '__init__.py'))   # plain source root
if ROOT_MODE:
    up, PKG, PREFIX = real, '', ''
else:   # a sub-package keeps its full dotted name (pkg.sub), so absolute imports still resolve
    up = os.path.dirname(real)
    while os.path.exists(os.path.join(up, '__init__.py')): up = os.path.dirname(up)
    PKG = os.path.relpath(real, up).replace(os.sep, '.')
    PREFIX = os.path.relpath(real, up) + os.sep
def is_test(name): return name.startswith('test_') or name.endswith('_test.py') or name == 'conftest.py'

paths = []
for dp, dn, fn in os.walk(pkg_dir):
    dn[:] = sorted(d for d in dn if not d.startswith('.') and d not in ('__pycache__', 'tests', 'test', 'node_modules')
                   and not (ROOT_MODE and not os.path.exists(os.path.join(dp, d, '__init__.py')) and d in ('venv', '.venv', 'build', 'dist')))
    paths += [PREFIX + os.path.relpath(os.path.join(dp, f), pkg_dir) for f in sorted(fn) if f.endswith('.py') and not is_test(f)]
def modname(p):
    m = p[:-3].replace(os.sep, '.')
    return m[:-9] if m.endswith('.__init__') else m
MODS = {modname(p): i for i, p in enumerate(paths)}
srcs = [open(os.path.join(pkg_dir, p[len(PREFIX):]), encoding='utf-8').read() for p in paths]
trees = []
for p, s in zip(paths, srcs):
    try: trees.append(ast.parse(s))
    except SyntaxError as e:
        print(f'skip (syntax error): {p}: {e}', file=sys.stderr); trees.append(ast.Module(body=[], type_ignores=[]))
STD = set(sys.stdlib_module_names) | {'__future__'}
HTTP = {'get', 'post', 'put', 'patch', 'delete', 'websocket', 'api_route', 'head', 'options', 'route'}

def toplevel(body):
    """top-level statements, descending into module-level if/try blocks."""
    for n in body:
        if isinstance(n, ast.If):
            yield from toplevel(n.body); yield from toplevel(n.orelse)
        elif isinstance(n, ast.Try):
            for b in (n.body, n.orelse, n.finalbody): yield from toplevel(b)
            for h in n.handlers: yield from toplevel(h.body)
        else:
            yield n

defs = [dict() for _ in paths]      # name -> sym idx
imps = [dict() for _ in paths]      # name -> ('mod', modname) | ('sym', modname, attr)
syms = []
def addsym(fi, name, kind, line, asyn=0, methods=None, end=None):
    if name in defs[fi]: return defs[fi][name]
    syms.append(dict(f=fi, n=name, k=kind, l=line, a=asyn, m=methods or [], e=end or line))
    defs[fi][name] = len(syms) - 1
    return len(syms) - 1

def resolve_rel(fi, level, module):
    p = paths[fi]
    parts = modname(p).split('.')
    if not p.endswith('__init__.py'): parts = parts[:-1]
    if level > 1: parts = parts[:len(parts) - level + 1]
    return '.'.join(parts + ([module] if module else []))

TYPEALIAS = getattr(ast, 'TypeAlias', ())
for fi, t in enumerate(trees):
    for n in toplevel(t.body):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            addsym(fi, n.name, 'f', n.lineno, int(isinstance(n, ast.AsyncFunctionDef)), end=n.end_lineno)
        elif isinstance(n, ast.ClassDef):
            ms = [m.name for m in n.body if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef)) and not m.name.startswith('_')]
            addsym(fi, n.name, 'c', n.lineno, 0, ms, end=n.end_lineno)
        elif isinstance(n, (ast.Assign, ast.AnnAssign)) or (TYPEALIAS and isinstance(n, TYPEALIAS)):
            tg = n.targets if isinstance(n, ast.Assign) else [n.target if isinstance(n, ast.AnnAssign) else n.name]
            for x in tg:
                for e in ([x] if isinstance(x, ast.Name) else getattr(x, 'elts', [])):
                    if isinstance(e, ast.Name) and e.id != '__all__':
                        addsym(fi, e.id, 'v', n.lineno, end=n.end_lineno)

def import_nodes(t):
    """(node, type_only) for every import anywhere in the tree; TYPE_CHECKING blocks are type-only."""
    out = []
    def walk(node, tc):
        for ch in ast.iter_child_nodes(node):
            if isinstance(ch, ast.If):
                tst = ch.test
                if (isinstance(tst, ast.Name) and tst.id == 'TYPE_CHECKING') or (isinstance(tst, ast.Attribute) and tst.attr == 'TYPE_CHECKING'):
                    for b in ch.body:
                        if isinstance(b, (ast.Import, ast.ImportFrom)): out.append((b, True))
                        else: walk(b, True)
                    for b in ch.orelse: walk(b, tc)
                    continue
            if isinstance(ch, (ast.Import, ast.ImportFrom)): out.append((ch, tc))
            else: walk(ch, tc)
    walk(t, False)
    return out

IMPS = [import_nodes(t) for t in trees]
for fi, t in enumerate(trees):
    for n, tc in IMPS[fi]:
        if isinstance(n, ast.ImportFrom):
            m = resolve_rel(fi, n.level, n.module) if n.level else (n.module or '')
            for a in n.names:
                if a.name == '*': continue
                full = m + '.' + a.name
                imps[fi].setdefault(a.asname or a.name, ('mod', full) if full in MODS else ('sym', m, a.name))
        else:
            for a in n.names:
                if a.asname: imps[fi].setdefault(a.asname, ('mod', a.name))

def resolve(mod, name, seen=None):
    """follow re-exports to the defining file -> sym idx | ('mod', name) | None"""
    seen = seen or set()
    if (mod, name) in seen or mod not in MODS: return None
    seen.add((mod, name))
    fi = MODS[mod]
    if mod + '.' + name in MODS: return ('mod', mod + '.' + name)
    if name in defs[fi]: return defs[fi][name]
    if name in imps[fi]:
        e = imps[fi][name]
        if e[0] == 'mod': return e
        return resolve(e[1], e[2], seen)
    return None

edges, lines, tp = {}, {}, set()
def use(fi, s, tc, line):
    if isinstance(s, int) and syms[s]['f'] != fi:
        edges[(fi, s)] = edges.get((fi, s), True) and tc
        lines[(fi, s)] = min(lines.get((fi, s), 10**9), line)
ROOTS = {m.split('.')[0] for m in MODS}
def inpkg(m): return (m.split('.')[0] in ROOTS) if ROOT_MODE else (m == PKG or m.startswith(PKG + '.'))
ROOT_PKG = None if ROOT_MODE else PKG.split('.')[0]

for fi, t in enumerate(trees):
    is_init = paths[fi].endswith('__init__.py')
    modalias = {}   # local name -> (module, type_only)
    for n, tc in IMPS[fi]:
        if isinstance(n, ast.ImportFrom):
            m = resolve_rel(fi, n.level, n.module) if n.level else (n.module or '')
            top = m.split('.')[0]
            if not inpkg(m):
                if top not in STD: tp.add((fi, top + '（包外）' if top == ROOT_PKG else top, n.lineno))
                continue
            for a in n.names:
                r = resolve(m, a.name)
                if isinstance(r, tuple): modalias[a.asname or a.name] = (r[1], tc)
                else: use(fi, r, tc, getattr(a, "lineno", n.lineno))
        else:
            for a in n.names:
                top = a.name.split('.')[0]
                if inpkg(a.name): modalias[a.asname or a.name] = (a.name, tc)
                elif top not in STD: tp.add((fi, top + '（包外）' if top == ROOT_PKG else top, n.lineno))
    # x = import_module("pkg.mod")
    for n in ast.walk(t):
        if isinstance(n, ast.Assign) and isinstance(n.value, ast.Call):
            f = n.value.func
            fname = f.id if isinstance(f, ast.Name) else getattr(f, 'attr', '')
            if fname == 'import_module' and n.value.args and isinstance(n.value.args[0], ast.Constant) and inpkg(str(n.value.args[0].value)):
                for tg in n.targets:
                    if isinstance(tg, ast.Name): modalias[tg.id] = (n.value.args[0].value, False)
    def dotted(x):
        parts = []
        while isinstance(x, ast.Attribute): parts.append(x.attr); x = x.value
        if isinstance(x, ast.Name): parts.append(x.id); return parts[::-1]
        return None
    for n in ast.walk(t):   # alias.attr / a.b.c.attr on module aliases
        if isinstance(n, ast.Attribute) and not isinstance(getattr(n, 'ctx', None), ast.Store):
            d = dotted(n)
            if not d or d[0] not in modalias: continue
            m, tc = modalias[d[0]]
            rest = d[1:]
            while rest and m + '.' + rest[0] in MODS: m += '.' + rest[0]; rest = rest[1:]
            if rest: use(fi, resolve(m, rest[0]), tc, n.lineno)
    if is_init:   # __init__ re-exports are pass-through, not consumption
        used_names = {x.id for x in ast.walk(t) if isinstance(x, ast.Name)}
        for (c, s) in list(edges):
            if c == fi and syms[s]['n'] not in used_names: del edges[(c, s)]

# --- ports open to the outside world
ext = []
for fi, t in enumerate(trees):
    for n in ast.walk(t):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for d in n.decorator_list:
                if isinstance(d, ast.Call) and isinstance(d.func, ast.Attribute) and d.func.attr in HTTP:
                    path = d.args[0].value if d.args and isinstance(d.args[0], ast.Constant) else '?'
                    meth = {'api_route': 'ANY', 'route': 'ROUTE'}.get(d.func.attr, d.func.attr.upper())
                    s = addsym(fi, f'{meth} {path}', 'r', n.lineno, int(isinstance(n, ast.AsyncFunctionDef)), end=n.end_lineno)
                    syms[s]['h'] = n.name
                    ext.append([s, 'HTTP'])
    for n in t.body:
        if isinstance(n, ast.If) and '__name__' in ast.unparse(n.test) and '__main__' in ast.unparse(n.test):
            ext.append([addsym(fi, 'python -m ' + modname(paths[fi]), 'p', n.lineno, end=n.end_lineno), '进程'])

def entry(target):
    mod, _, attr = target.partition(':')
    s = resolve(mod, attr.split('.')[0]) if mod in MODS and attr else None
    if isinstance(s, int) and [s, '进程'] not in ext: ext.append([s, '进程'])
    return isinstance(s, int)
d = up
for _ in range(4):   # [project.scripts] of the nearest pyproject.toml
    pp = os.path.join(d, 'pyproject.toml')
    if os.path.exists(pp):
        try:
            import tomllib
            for v in tomllib.load(open(pp, 'rb')).get('project', {}).get('scripts', {}).values(): entry(v)
        except Exception as e:
            print('pyproject.toml not read:', e, file=sys.stderr)
        break
    d = os.path.dirname(d)
for x in EXTRA:
    if not entry(x): print('--entry not found:', x, file=sys.stderr)

# --- pack: keep only symbols that are wired
E = [[c, s, int(tc), lines[(c, s)]] for (c, s), tc in sorted(edges.items())]
used = sorted({s for _, s, _, _ in E} | {s for s, _ in ext})
mp = {s: i for i, s in enumerate(used)}
files = [[p[len(PREFIX):].replace(os.sep, '/'), len(srcs[i].splitlines())] for i, p in enumerate(paths)]
size = {}
for p, loc in files:
    if '/' in p: size[p.split('/')[0]] = size.get(p.split('/')[0], 0) + loc
first_tp = {}
for c, p, l in tp: first_tp[(c, p)] = min(first_tp.get((c, p), l), l)
out = dict(
    files=files,
    syms=[[syms[s]['f'], syms[s]['n'], syms[s]['k'], syms[s]['l'], syms[s]['a'], syms[s]['m'] if syms[s]['k'] == 'c' else 0, syms[s].get('h', 0), syms[s]['e']] for s in used],
    edges=[[c, mp[s], t, l] for c, s, t, l in E],
    ext=[[mp[s], k] for s, k in ext],
    tp=sorted([c, p, l] for (c, p), l in first_tp.items()),
    layers=sorted(size, key=lambda k: -size[k]),
    total=sum(1 for x in syms if x['k'] not in 'rp'),
    pkg=PKG or os.path.basename(real))
json.dump(out, open(out_path, 'w'), ensure_ascii=False, separators=(',', ':'))
units = {p.split('/')[0] for p, _ in files}
print(json.dumps(dict(files=len(paths), top_level_units=len(units), top_level_symbols=out['total'], ports=len(used),
                      wires=len(E), type_only_wires=sum(e[2] for e in E),
                      entries_http=sum(1 for _, k in ext if k == 'HTTP'), entries_process=sum(1 for _, k in ext if k != 'HTTP'),
                      third_party_packages=len({p for _, p in first_tp}), data_kb=round(os.path.getsize(out_path) / 1024)), ensure_ascii=False))
