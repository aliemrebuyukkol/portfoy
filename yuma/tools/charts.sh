#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
clang++ -std=c++17 -O2 tools/charts.cpp -I"$(brew --prefix webp)/include" -L"$(brew --prefix webp)/lib" -lwebp -o "$work/charts"
node --input-type=module -e "import {studioProjects} from './dist/studio-collection.js';studioProjects.forEach((p,i)=>console.log(i,p.face.join('')))" | "$work/charts"
