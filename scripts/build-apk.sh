#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
SDK="${ANDROID_BUILD_TOOLS:-/usr/lib/android-sdk/build-tools/debian}"
JAR="${ANDROID_JAR:-/root/android-tools/android-10/android.jar}"
R8="${R8_JAR:-/root/android-tools/r8.jar}"
AAPT="$SDK/aapt2"
ZIPALIGN="$SDK/zipalign"
APKSIGNER="$SDK/apksigner"
KEYSTORE_DIR="$HOME/.idiary-signing"
KEYSTORE="$KEYSTORE_DIR/idiary-release.jks"
PASSFILE="$KEYSTORE_DIR/pass.txt"
ALIAS="idiary"
VERSION="1.2.3"
OUT="$ROOT/dist"
BUILD="$ROOT/android/build"
ZIP="$(command -v zip || true)"

for f in "$AAPT" "$ZIPALIGN" "$APKSIGNER" "$JAR" "$R8"; do
  if [ ! -f "$f" ]; then echo "缺少构建依赖: $f" >&2; exit 1; fi
done
if [ -z "$ZIP" ]; then echo "缺少 zip 命令" >&2; exit 1; fi

echo "==> 准备 Web 资源"
rm -rf "$BUILD"
mkdir -p "$BUILD/classes" "$BUILD/dex" "$BUILD/assets-standalone/www" "$OUT"
for item in index.html styles.css app.js manifest.webmanifest assets icons; do
  cp -a "$item" "$BUILD/assets-standalone/www/"
done
rm -f "$BUILD/assets-standalone/www/icons/icon-1024.png"

echo "==> 编译 Java"
find android/java -name '*.java' > "$BUILD/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -classpath "$JAR" -d "$BUILD/classes" @"$BUILD/sources.txt" 2>&1 | grep -v 'bootstrap class path' || true
find "$BUILD/classes" -name '*.class' > "$BUILD/classes.txt"

echo "==> D8"
java -cp "$R8" com.android.tools.r8.D8 --min-api 29 --lib "$JAR" --output "$BUILD/dex" @"$BUILD/classes.txt"

echo "==> 编译资源"
"$AAPT" compile --dir android/res -o "$BUILD/res.zip"

echo "==> 打包 APK"
UNSIGNED="$BUILD/idiary-unsigned.apk"
ALIGNED="$BUILD/idiary-aligned.apk"
FINAL="$OUT/idiary-${VERSION}.apk"
rm -f "$UNSIGNED" "$ALIGNED" "$FINAL"
"$AAPT" link -o "$UNSIGNED" -I "$JAR" --manifest android/AndroidManifest.xml -A "$BUILD/assets-standalone" "$BUILD/res.zip"
(cd "$BUILD/dex" && "$ZIP" -q "$UNSIGNED" classes.dex)
"$ZIPALIGN" -f 4 "$UNSIGNED" "$ALIGNED"

mkdir -p "$KEYSTORE_DIR"
chmod 700 "$KEYSTORE_DIR"
if [ ! -f "$PASSFILE" ]; then
  head -c 24 /dev/urandom | base64 | tr -d '\n' > "$PASSFILE"
  chmod 600 "$PASSFILE"
fi
KSPASS="$(cat "$PASSFILE")"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v -keystore "$KEYSTORE" -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KSPASS" -keypass "$KSPASS" \
    -dname "CN=idiary, OU=Personal, O=idiary, L=Local, ST=Local, C=CN" >/dev/null
fi

"$APKSIGNER" sign --ks "$KEYSTORE" --ks-key-alias "$ALIAS" \
  --ks-pass "pass:$KSPASS" --key-pass "pass:$KSPASS" \
  --min-sdk-version 29 --out "$FINAL" "$ALIGNED"
"$APKSIGNER" verify --verbose "$FINAL" >/dev/null

echo
echo "APK: $FINAL"
ls -lh "$FINAL"
echo "sha256: $(sha256sum "$FINAL" | cut -d' ' -f1)"
