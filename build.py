#!/usr/bin/env python3
"""Run before every commit: python3 build.py
Hashes every game file into version.js and sw.js, so installed phones notice the update."""
import hashlib, json, os
SKIP = {'sw.js', 'version.js', 'build.py', 'README.md', 'CLAUDE.md', '.nojekyll'}
files = sorted(os.path.relpath(os.path.join(d, f), '.') for d, dirs, names in os.walk('.')
               if not d.startswith(('./.git', './tools')) for f in names if f not in SKIP and not f.startswith('.'))
v = hashlib.sha1(b''.join(f.encode() + open(f, 'rb').read() for f in files)).hexdigest()[:8]
open('version.js', 'w').write(f"export const VERSION='{v}';\n")
open('sw.js', 'w').write(f"""// Written by build.py. Keeps the whole game on the phone so it opens offline.
// Everything is served from one version's cache, so old and new files never mix.
const V='moondial-{v}',FILES={json.dumps(['./'] + sorted(files + ['version.js']))};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('moondial-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
""")
print(v, len(files) + 1, 'files')
