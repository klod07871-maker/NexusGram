#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${BT:?Android Build Tools directory}" "${PLATFORM:?Android 35 directory}" "${ECJ:?ECJ jar}" "${KEYSTORE:?Keystore file}" "${LUMO_PASS:?Keystore password}"
mkdir -p out/classes out/dex out/gen
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -I "$PLATFORM/android.jar" --manifest AndroidManifest.xml --java out/gen -o out/base.apk out/res.zip
java -jar "$ECJ" -source 1.8 -target 1.8 -proc:none -encoding UTF-8 -bootclasspath "$PLATFORM/android.jar" -d out/classes src/chat/lumo/orion/*.java out/gen/chat/lumo/orion/*.java
"$BT/d8" --min-api 26 --lib "$PLATFORM/android.jar" --output out/dex out/classes/chat/lumo/orion/*.class
(cd out/dex && zip -q -0 ../base.apk classes.dex)
"$BT/zipalign" -f 4 out/base.apk out/aligned.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:LUMO_PASS --ks-key-alias lumo --out out/Lumo.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/Lumo.apk
"$BT/zipalign" -c 4 out/Lumo.apk
"$BT/aapt2" dump badging out/Lumo.apk | head -18
