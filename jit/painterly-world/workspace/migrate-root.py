from pathlib import Path
import json,re,os
p=Path('jit/painterly-world')
mapping=json.loads((p/'workspace/migration-map.json').read_text())['paths']
# Resolve existing relative imports against old location before relocating.
pat=re.compile(r"""((?:from\s*|import\s*(?:\(\s*)?)['"])(\.{1,2}/[^'"]+)(['"])""")
for f in p.rglob('*.mjs'):
    if f.parent==p and f.name in mapping: continue
    def fix(m):
        path,sep,query=m[2].partition('?')
        target=(f.parent/path).resolve()
        try: rel=target.relative_to(p.resolve()).as_posix()
        except ValueError: return m[0]
        if rel not in mapping: return m[0]
        dest=os.path.relpath(p/mapping[rel],f.parent).replace(os.sep,'/')
        if not dest.startswith('.'): dest='./'+dest
        return m[1]+dest+sep+query+m[3]
    f.write_text(pat.sub(fix,f.read_text()))
for old,new in mapping.items():
    f=p/old
    if old.endswith('.html'):
        (p/new).write_text(f.read_text())
    f.unlink()
# Current source index loads historical implementation directly.
f=p/'index.html'
f.write_text(re.sub(r"import\('\./(e\d\d\.mjs)",r"import('./experiments/\1",f.read_text()))
# Rewrite exact root references in workspace metadata, avoiding already migrated paths.
for f in [p/'STATE.json',p/'README.md',p/'PROGRAM.md',p/'CONTINUATION.md',p/'CHRONICLE.md',p/'STRUCTURE.md']:
    s=f.read_text()
    for old,new in mapping.items():
        s=re.sub(r'(?<![\w/.-])'+re.escape(old)+r'(?![\w.-])',new,s)
    f.write_text(s)
# Deploy legacy HTML URLs from archive; bundle archive modules.
w=Path('.github/workflows/stable-world.yml')
s=w.read_text().replace("p.glob('e[0-9][0-9].mjs')","(p/'experiments').glob('e[0-9][0-9].mjs')")
s=s.replace("for page in [p/'index.html',*sorted(p.glob('e[0-9][0-9].html'))]:","for archived in sorted((p/'experiments').glob('e[0-9][0-9].html')):\n              (p/archived.name).write_text(archived.read_text())\n          for page in [p/'index.html',*sorted(p.glob('e[0-9][0-9].html'))]:")
s=s.replace("(e[0-9][0-9])\\.mjs","(?:experiments/)?(e[0-9][0-9])\\.mjs")
w.write_text(s)
w=Path('.github/workflows/painterly-audit.yml')
w.write_text(w.read_text().replace('/painterly-world/e34.html','/painterly-world/experiments/e34.html'))
print('Root:', sorted(x.name for x in p.iterdir()))
