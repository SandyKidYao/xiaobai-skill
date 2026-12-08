"""Build the rack diagram (one self-contained HTML file) of a source directory, or of its diff.

usage:
  python3 build.py <source_dir> -o rack.html                    whole directory
  python3 build.py <source_dir> -o rack.html --base <rev>       diff: <rev> -> working tree
  python3 build.py <source_dir> --base <rev> --summary-only     diff summary as text, no page
options:
  --extractor "<command> {src} {out}"   a temporary extractor (format.md); default: built-in Python
  --entry pkg.mod:func                   extra process entry, built-in Python extractor only
  --title NAME  --web URL | --no-web  --max-kb 512  --sample 30

Steps: extract -> check.py (format + sampled source lines; a failed check stops here) ->
[diff: extract <rev> from `git archive`, diff.merge, report.analyse_diff] -> fill rack.html
-> `node --check` the inline script -> print the summary and the findings.
"""
import sys
if sys.version_info < (3, 11):
    sys.exit(f'机柜图需要 Python 3.11+,当前是 {sys.version.split()[0]}({sys.executable})。换一个 python3,或者退回手写视图并说明原因。')
import argparse, html, json, os, re, shlex, shutil, subprocess, tarfile, tempfile, io

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import check, diff, report

ap = argparse.ArgumentParser()
ap.add_argument('source_dir')
ap.add_argument('-o', '--out')
ap.add_argument('--title')
ap.add_argument('--extractor', help='"<command> {src} {out}"; default: the built-in Python extractor')
ap.add_argument('--entry', action='append', default=[], help='extra process entry, pkg.mod:func (built-in Python extractor; a temporary extractor takes its own options inside --extractor)')
ap.add_argument('--base', help='diff mode: compare <rev> with the working tree')
ap.add_argument('--summary-only', action='store_true', help='diff mode: print the summary, do not build a page')
ap.add_argument('--web', help='URL of the source directory in the code host at this commit; default: derived from git remote')
ap.add_argument('--no-web', action='store_true')
ap.add_argument('--max-kb', type=int, default=512, help='warn when the page is larger than this')
ap.add_argument('--sample', type=int, default=30, help='edges and symbols check.py compares with the source')
a = ap.parse_args()
if not a.summary_only and not a.out: ap.error('-o is required unless --summary-only')
if a.summary_only and not a.base: ap.error('--summary-only needs --base')
src = os.path.abspath(a.source_dir)


def git(*args, raw=False, at=None):
    try:
        r = subprocess.run(['git', '-c', 'core.quotePath=false', '-C', at or src, *args], capture_output=True, check=True)
        return r.stdout if raw else r.stdout.decode('utf-8', 'replace').strip()
    except Exception:
        return b'' if raw else ''
top = git('rev-parse', '--show-toplevel')
sha = git('rev-parse', 'HEAD')
branch = git('rev-parse', '--abbrev-ref', 'HEAD') or '本地目录'
dirty = bool(git('status', '--porcelain', '--', '.'))
rel = (os.path.relpath(src, top) if top else os.path.basename(src)).replace(os.sep, '/')


skipped = []
ENV = dict(os.environ, RACK_SOURCE_DIR=src, RACK_REPO_ROOT=top or src)   # {src} may be a temporary copy: find parsers and project config through these


def head_tree(tmp):
    """In git: copy the files git would show (tracked + untracked, not ignored) so a virtualenv,
    tmp/ or build output inside the source dir is not drawn. Outside git: the directory itself."""
    if not top: return src
    names = git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '.', raw=True).decode('utf-8', 'replace').split('\0')
    root = os.path.join(tmp, 'head', os.path.basename(src))   # same basename as the real directory
    for n in filter(None, names):
        p = os.path.join(src, n)
        if not os.path.isfile(p) or os.path.getsize(p) > 2_000_000: continue
        os.makedirs(os.path.dirname(os.path.join(root, n)), exist_ok=True)
        shutil.copy2(p, os.path.join(root, n))
    return root


def extract(d, tmp, name):
    out = os.path.join(tmp, name + '.json')
    if a.extractor:
        cmd = a.extractor.replace('{src}', shlex.quote(d)).replace('{out}', shlex.quote(out))
        r = subprocess.run(cmd, shell=True, capture_output=True, text=True, env=ENV)
    else:
        cmd = [sys.executable, '-I', '-B', os.path.join(HERE, 'python_extract.py'), d, out]
        for e in a.entry: cmd += ['--entry', e]
        r = subprocess.run(cmd, capture_output=True, text=True, env=ENV)
    sys.stderr.write(r.stderr)
    skipped.extend(f'{name}: {l}' for l in r.stderr.splitlines() if l.startswith('skip'))
    if r.returncode or not os.path.exists(out):
        sys.exit(f'extractor failed on {name} (exit {r.returncode})')
    D = json.load(open(out, encoding='utf-8'))
    c = check.check(D, d, a.sample)
    if not c['ok']:
        print(json.dumps(dict(check=name, **c), ensure_ascii=False, indent=1))
        sys.exit(f'check.py failed on {name}: not drawn, not evidence. Fix the extractor (format.md) and run again.')
    return D, c


def base_tree(tmp):
    """extract <rev>:<rel> into tmp; None when the directory did not exist at <rev> (all added)."""
    if not top: sys.exit('--base needs a git repository')
    if not git('rev-parse', '--verify', '--quiet', a.base + '^{commit}'): sys.exit(f'--base: unknown revision {a.base}')
    if rel != '.' and not git('ls-tree', '-d', a.base, rel, at=top): return None
    tar = git('archive', '--format=tar', a.base, *([rel] if rel != '.' else []), raw=True, at=top)
    root = os.path.join(tmp, 'base')
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        t.extractall(root, **({'filter': 'data'} if hasattr(tarfile, 'data_filter') else {}))
    return os.path.join(root, rel) if rel != '.' else root


with tempfile.TemporaryDirectory() as tmp:
    H, hc = extract(head_tree(tmp), tmp, 'head')
    checks = dict(head=hc)
    if a.base:
        bdir = base_tree(tmp)
        if bdir: B, checks['base'] = extract(bdir, tmp, 'base')
        else: B = dict(diff.EMPTY)
        lines = diff.hunks(git('diff', '-U0', '--no-color', '--no-ext-diff', a.base, '--', '.'), rel)
        D = diff.merge(B, H, lines)
        A = report.analyse_diff(B, H, D, lines)
        head = (sha[:7] + '+工作区') if dirty else sha[:7]
        D['diff'] = dict(base=git('rev-parse', '--short', a.base), head=head, summary=A)
        if a.summary_only:
            if skipped: print('跳过的文件(读不了,没算进来):' + '; '.join(skipped))
            print(report.text_diff(A))
            print('\n' + json.dumps(dict(base=D['diff']['base'], head=head, wiring_changed=A['wiring_changed'], **A['counts']), ensure_ascii=False))
            sys.exit(0)
    else:
        D = H


def web_base():
    if a.no_web or not (top and sha): return '', ''
    if a.web: return a.web.rstrip('/'), 'Web'
    url = git('remote', 'get-url', 'origin')
    m = re.match(r'(?:git@|ssh://git@)([^:/]+)[:/](.+?)(?:\.git)?$', url) or re.match(r'https?://(?:[^@/]+@)?([^/]+)/(.+?)(?:\.git)?$', url)
    if not m: return '', ''
    host, path = m.groups()
    if 'github' in host: return f'https://{host}/{path}/blob/{sha}/{rel}', 'GitHub'
    if 'gitlab' in host: return f'https://{host}/{path}/-/blob/{sha}/{rel}', 'GitLab'
    if 'bitbucket' in host: return f'https://{host}/{path}/src/{sha}/{rel}', 'Bitbucket'
    return '', ''
web, webname = web_base()

short = (sha[:7] + ('+未提交改动' if dirty else '')) if sha else '无 git'
if skipped: D['skipped'] = skipped
used = sum(1 for s in D['syms'] if s[2] not in 'rp' and (len(s) < 9 or s[8] != 'removed'))
js = json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
title = a.title or (os.path.basename(top) if top else D['pkg'])
fill = {'__DATA__': js, '__TITLE__': title, '__BRANCH__': branch, '__COMMIT__': short, '__SHORT__': short,
        '__ROOT__': src, '__WEB__': web, '__WEBNAME__': webname or 'Web', '__REL__': rel + '/',
        '__TOTAL__': f"{D['total']:,}", '__USED__': f'{used:,}'}
h = open(os.path.join(HERE, 'rack.html'), encoding='utf-8').read()
IN_SCRIPT = {'__DATA__', '__ROOT__', '__WEB__', '__REL__'}   # the rest sit in HTML text
def put(k):
    v = fill[k]
    if k == '__DATA__': return v
    if k in IN_SCRIPT: return json.dumps(v, ensure_ascii=False)[1:-1].replace("'", '\\u0027').replace('</', '<\\/')
    return html.escape(v)
h = re.sub(r'__(DATA|TITLE|BRANCH|COMMIT|SHORT|ROOT|WEB|WEBNAME|REL|TOTAL|USED)__', lambda m: put(m.group(0)), h)
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
open(a.out, 'w', encoding='utf-8').write(h)

script = 'skipped (node not found)'
if shutil.which('node'):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
        f.write(re.search(r'<script>(.*)</script>', h, re.S).group(1)); jsf = f.name
    c = subprocess.run(['node', '--check', jsf], capture_output=True, text=True); os.unlink(jsf)
    script = 'ok' if c.returncode == 0 else 'FAILED: ' + c.stderr[:400]
kb = len(h.encode()) / 1024
stats = dict(page=os.path.abspath(a.out), page_kb=round(kb), title=title, commit=f'{branch} @ {short}', files=len(H['files']),
             ports=len(H['syms']), wires=len(H['edges']), web_links=web or None, script_check=script,
             source_check={k: f"ok · {v['sampled_edges']} wires, {v['sampled_syms']} symbols sampled" for k, v in checks.items()})
misses = {k: v['edge_misses'] + v['sym_misses'] for k, v in checks.items() if v['edge_misses'] or v['sym_misses']}
if misses: stats['source_check_misses'] = misses   # tolerated, but every one has to be looked at
if skipped: stats['skipped'] = skipped
if a.base: stats['diff'] = f"{D['diff']['base']} -> {D['diff']['head']}"
if kb > a.max_kb: stats['warning'] = f'page is {kb:.0f} KB, over {a.max_kb} KB: build sub-directories separately'
print(json.dumps(stats, ensure_ascii=False, indent=1))
print('\n' + (report.text_diff(D['diff']['summary']) if a.base else report.text(report.analyse(D))))
