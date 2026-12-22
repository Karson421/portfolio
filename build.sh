#!/bin/sh
set -eu
rm -rf dist
mkdir -p dist/assets
cp -R work *.html *.css *.js LICENSE-fluid robots.txt sitemap.xml dist/
git ls-files -z assets | tar -cf - --null -T - | tar -xf - -C dist
