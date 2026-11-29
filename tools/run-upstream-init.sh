#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p output
test "$(git -C vendor/img2obj rev-parse HEAD)" = 659718b9d27e5aabfa870b4111a87b56d7faa36a
python - <<'PY'
from PIL import Image
for name in ['erdem','ciko']:
    Image.open('references/'+name+'.jpg').convert('RGB').save('output/'+name+'.png')
PY
for name in erdem ciko; do
  python vendor/img2obj/scripts/sculpt.py probe "output/$name.png" > "output/$name.probe.txt"
  python vendor/img2obj/scripts/sculpt.py init "$name" --image "output/$name.png" --reference-separation clear --complexity complex --quality-profile reference-fidelity --approval-mode phase-by-phase --intended-use playable --out "output/$name.json"
  python vendor/img2obj/scripts/sculpt.py context "output/$name.json" > "output/$name.context.txt"
done
for skill in scroll-fisheye-dolly-zoom endless-riding-parallax ride-particles-and-clouds; do
  node "upstream/mengto/$skill/examples/check.mjs" | tee "output/$skill.check.txt"
done
