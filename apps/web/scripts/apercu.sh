#!/usr/bin/env bash
# Génère un aperçu statique (sans JavaScript) dans ./apercu, publiable comme page Claude.
# Liens relatifs, ressources dans assets/. Le carrousel et les formulaires n'y sont pas interactifs.
set -euo pipefail
racine=$(cd "$(dirname "$0")/.." && pwd)
# Copie de travail dans le dépôt (Turbopack doit trouver node_modules, installé à la racine du monorepo).
tmp=$(mktemp -d "$racine/../../.apercu.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
cp -r "$racine/." "$tmp/" && rm -rf "$tmp/.next" "$tmp/out" "$tmp/apercu" "$tmp/node_modules"
sed -i 's/  cacheComponents: true,//; s/  partialPrefetching: true,//; s/const nextConfig: NextConfig = {/const nextConfig: NextConfig = {\n  output: "export",\n  trailingSlash: true,\n  images: { unoptimized: true },/' "$tmp/next.config.ts"
(cd "$tmp" && npx next build >/dev/null)
rm -rf "$racine/apercu" && python3 - "$tmp/out" "$racine/apercu" <<'P'
import os, re, shutil, sys
src, dst = sys.argv[1], sys.argv[2]
shutil.copytree(src + '/_next/static/media', dst + '/assets/media')
shutil.copytree(src + '/_next/static/chunks', dst + '/assets/chunks', ignore=shutil.ignore_patterns('*.js'))
for f in os.listdir(src):
    if f.endswith('.png'): shutil.copy(os.path.join(src, f), dst)
for d, _, fs in os.walk(src):
    for f in fs:
        if f != 'index.html' or '_not-found' in d or '/404' in d: continue
        p = os.path.relpath(os.path.join(d, f), src)
        if p == 'espace/index.html': continue
        s = open(os.path.join(d, f)).read(); rel = '../' * p.count('/')
        s = re.sub(r'<script\b[^>]*>.*?</script>', '', s, flags=re.S)
        s = re.sub(r'<link[^>]*as="script"[^>]*/?>', '', s)
        s = re.sub(r'<link rel="icon"[^>]*>', '', s)
        s = s.replace('/_next/static/', rel + 'assets/')
        s = re.sub(r'(src|srcSet)="/([^"]+\.png)', lambda m: f'{m.group(1)}="{rel}{m.group(2)}', s)
        def lien(m):
            chemin, _, ancre = m.group(1).partition('#'); chemin = chemin.strip('/')
            return 'href="' + rel + (chemin + '/' if chemin else '') + 'index.html' + ('#' + ancre if ancre else '') + '"'
        s = re.sub(r'href="(/[^"]*)"', lien, s)
        os.makedirs(os.path.dirname(os.path.join(dst, p)), exist_ok=True)
        open(os.path.join(dst, p), 'w').write(s)
P
rm -rf "$tmp"
echo "Aperçu prêt : $racine/apercu"
