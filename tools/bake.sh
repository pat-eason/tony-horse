#!/bin/sh
# tools/bake.sh [stage ...] : exports each stage and bakes public/lightmaps/<stage>.webp with Blender
cd "$(dirname "$0")/.." && T=$(mktemp -d); B=${BLENDER:-blender}
for s in ${@:-farm school city beach mall track ski factory shop}; do node tools/export-stage.mjs $s $T/$s.json $T/$s.bin && $B -b -P tools/bake.py -- $T/$s.json $T/$s.bin public/lightmaps ${SAMPLES:-512} | grep -E "BAKED|Error|error|Traceback|line" ; done; rm -rf "$T"
