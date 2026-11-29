#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
refs="${1:?Referans klasörü gerekli: erdem.png ve ciko.png}"
refs="$(cd "$refs" && pwd)"
cd "$root"
test -f vendor/img2obj/scripts/sculpt.py || git submodule update --init --recursive
mkdir -p specs
for name in erdem ciko; do
  test -s "$refs/$name.png"
  python3 "$root/vendor/img2obj/scripts/sculpt.py" init "$name" --image "$refs/$name.png" --reference-separation clear --complexity complex --quality-profile reference-fidelity --approval-mode phase-by-phase --intended-use playable --out "$root/specs/$name.json"
  python3 "$root/vendor/img2obj/scripts/sculpt.py" context "$root/specs/$name.json"
done
for skill in scroll-fisheye-dolly-zoom endless-riding-parallax ride-particles-and-clouds; do
  node "$root/upstream/mengto/$skill/examples/check.mjs"
done
echo "Başlangıç spec'leri hazır. Planning sheet ve kalite kapıları olmadan generate/approve yapılmadı."
