#!/usr/bin/env bash
# Packs dist/index.html into apk/Nas_byt_hra_<version>.apk without Android Studio (Linux, needs java, javac, zip, unzip, curl).
# Usage: android/build_apk.sh [version-name] [version-code]      e.g. android/build_apk.sh 1.1 2
#
# The app is a single activity showing the game page from its assets in a WebView. Resources are compiled with the
# aapt2 that ships inside apktool, the activity (smali) is assembled with apktool's assembler, and the result is
# aligned and signed with the standard Android debug key by uber-apk-signer.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
A="$ROOT/android"; T="$A/tools"; O="$A/out"
VERSION="${1:-1.0}"; CODE="${2:-1}"
[ -f "$ROOT/dist/index.html" ] || { echo "dist/index.html is missing: run python3 tools/build.py first" >&2; exit 1; }
mkdir -p "$T" "$O"

# tools from their official GitHub releases (kept out of git)
[ -f "$T/apktool.jar" ] || curl -fsSL -o "$T/apktool.jar" https://github.com/iBotPeaches/Apktool/releases/download/v2.11.1/apktool_2.11.1.jar
[ -f "$T/signer.jar" ] || curl -fsSL -o "$T/signer.jar" https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar
if [ ! -x "$T/aapt2_64" ]; then
  unzip -o -q -j "$T/apktool.jar" prebuilt/linux/aapt2_64 prebuilt/android-framework.jar -d "$T"
  chmod +x "$T/aapt2_64"
fi

# resources + manifest + the game page
mkdir -p "$O/assets" "$O/cls"
cp "$ROOT/dist/index.html" "$O/assets/index.html"
"$T/aapt2_64" compile --dir "$A/app/res" -o "$O/res.zip"
"$T/aapt2_64" link -o "$O/unsigned.apk" -I "$T/android-framework.jar" --manifest "$A/app/AndroidManifest.xml" -A "$O/assets" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$CODE" --version-name "$VERSION" "$O/res.zip"

# the activity
javac -cp "$T/apktool.jar" -d "$O/cls" "$A/Asm.java"
java -cp "$T/apktool.jar:$O/cls" Asm "$O/classes.dex" "$A/app/smali/cz/stumplabs/byt/MainActivity.smali"
(cd "$O" && zip -q -j unsigned.apk classes.dex)

# align and sign with the debug key
rm -rf "$O/signed"; mkdir -p "$O/signed"
java -jar "$T/signer.jar" --apks "$O/unsigned.apk" --out "$O/signed" >/dev/null
mkdir -p "$ROOT/apk"
cp "$O/signed/unsigned-aligned-debugSigned.apk" "$ROOT/apk/Nas_byt_hra_$VERSION.apk"
echo "apk/Nas_byt_hra_$VERSION.apk"
