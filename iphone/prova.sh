#!/bin/bash
# Prova l'app su un iPhone simulato: apertura, seconda apertura, schede, condivisione, apertura senza rete non simulabile qui
mkdir -p /tmp/out; O=/tmp/out; cd "$(dirname "$0")"
xcodebuild -project Baggese.xcodeproj -scheme Baggese -configuration Debug -sdk iphonesimulator -derivedDataPath /tmp/ds CODE_SIGNING_ALLOWED=NO -quiet build || exit 1
xcrun simctl list devices available | grep iPhone | tee $O/telefoni.txt
D=$(xcrun simctl list devices available | grep -E "iPhone 1[67] Pro \(|iPhone 16 \(|iPhone 17 \(" | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity dict" -c "Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true" /tmp/ds/Build/Products/Debug-iphonesimulator/Baggese.app/Info.plist
xcrun simctl install $D /tmp/ds/Build/Products/Debug-iphonesimulator/Baggese.app
B=it.baggese.app.tifoso26; foto(){ xcrun simctl io $D screenshot --type=jpeg $O/$1.jpg >/dev/null 2>&1; }
xcrun simctl launch $D $B; sleep 25; foto 1-primo-avvio; xcrun simctl terminate $D $B
export SIMCTL_CHILD_SQUADRA=t_baggese,O
xcrun simctl launch $D $B; sleep 15; foto 2-home; xcrun simctl terminate $D $B; sleep 2
film(){ for k in 1 2 3; do xcrun simctl io $D recordVideo --codec=h264 -f $O/$1-$k.mp4 & V=$!; sleep 4; xcrun simctl launch $D $B; sleep 9; kill -INT $V; wait $V; xcrun simctl terminate $D $B; sleep 2; done; }
film online
export SIMCTL_CHILD_INDIRIZZO=http://localhost:8765/
(cd .. && node test/server.js 8765 >/dev/null 2>&1 &) ; sleep 2
xcrun simctl launch $D $B; sleep 12; foto 3-locale; xcrun simctl terminate $D $B
film nuova
unset SIMCTL_CHILD_INDIRIZZO
prova(){ SIMCTL_CHILD_PROVA_JS="$2" xcrun simctl launch $D $B; sleep 13; foto $1; xcrun simctl terminate $D $B; }
prova 4-classifica 'document.querySelector("nav.tabs [data-tab=classifica]").click();navigator.serviceWorker.controller?"copia si":"copia no"'
prova 5-scaricamento 'var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["BEGIN:VCALENDAR\nEND:VCALENDAR"],{type:"text/calendar"}));a.download="prova.ics";document.body.appendChild(a);a.click();[typeof navigator.share,typeof navigator.canShare].join()'
prova 6-esterno 'var a=document.createElement("a");a.href="https://www.google.com/maps/dir/?api=1&destination=Milano";a.target="_blank";document.body.appendChild(a);a.click();getComputedStyle(document.body).paddingTop'
xcrun simctl ui $D appearance dark; xcrun simctl launch $D $B; sleep 9; foto 7-scura
xcrun simctl spawn $D log show --last 6m --predicate 'process == "Baggese" AND eventMessage CONTAINS "PROVA"' --style compact > $O/prove.txt 2>&1; cat $O/prove.txt; ls -la $O
exit 0
