#!/bin/bash
# Arma Hub.apk con: javac, aapt, dalvik-exchange, zipalign, apksigner (paquetes de Ubuntu)
# y herramientas/android-all.jar (Maven Central: org.robolectric:android-all:14-robolectric-10818077)
set -e; cd "$(dirname "$0")"; J=herramientas/android-all.jar; T=$(mktemp -d)
[ -f llave/hub.jks ] || { echo "Falta llave/hub.jks: sin la misma llave el celular no acepta la actualización"; exit 1; }
mkdir -p $T/c $T/assets ../salida; cp -r ../web $T/assets/web
javac -nowarn --release 8 -cp $J -d $T/c $(find src -name '*.java') 2>&1 | grep -v "^warning\|^Note\|warnings$" || true
(cd $T/c && jar cf ../c.jar .)
dalvik-exchange --dex --min-sdk-version=26 --output=$T/classes.dex $T/c.jar
aapt package -f -M AndroidManifest.xml -S res -A $T/assets -I $J -0 woff2 -F $T/u.apk
(cd $T && zip -q u.apk classes.dex)
zipalign -f 4 $T/u.apk $T/a.apk
apksigner sign --ks llave/hub.jks --ks-pass file:llave/clave.txt --out ../salida/Hub.apk $T/a.apk
rm -rf $T ../salida/Hub.apk.idsig; ls -la ../salida/Hub.apk
