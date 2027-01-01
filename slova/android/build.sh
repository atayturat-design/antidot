#!/bin/sh
# Сборка APK (Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23)
# Запуск: sh build.sh /путь/ключ.jks пароль /путь/Slovocvet.apk
set -e
KEY=$(realpath -m "$1"); PASS=$2; OUT=$(realpath -m "$3")
SRC=$(cd "$(dirname "$0")" && pwd); GAME=$SRC/..
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d)
mkdir -p "$T/assets/fonts" "$T/classes" "$T/res/values" "$T/res/mipmap-xxxhdpi"
cp "$GAME"/index.html "$GAME"/style.css "$GAME"/words.js "$GAME"/gen.js "$GAME"/music.js "$GAME"/game.js "$T/assets/"
cp "$GAME"/fonts/* "$T/assets/fonts/"
cp "$SRC"/res/values/styles.xml "$T/res/values/"
cp "$GAME"/icon-192.png "$T/res/mipmap-xxxhdpi/icon.png"
javac -nowarn -source 8 -target 8 -encoding utf-8 -bootclasspath $JAR -d "$T/classes" $(find "$SRC/src" -name '*.java')
dalvik-exchange --dex --output="$T/classes.dex" "$T/classes"
aapt package -f -M "$SRC/AndroidManifest.xml" -S "$T/res" -A "$T/assets" -I $JAR -0 arsc -F "$T/raw.apk"
(cd "$T" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/raw.apk" "$T/aligned.apk"
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storetype PKCS12 -storepass "$PASS" -keypass "$PASS" -alias slovocvet -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Slovocvet"
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --out "$OUT" "$T/aligned.apk"
rm -rf "$T"
