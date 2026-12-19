# Doppelpass Rheydt

Handyspiel (Android) in Rheydt, gebaut mit der kostenlosen Spiele-Engine Godot 4.
Die Stadt kommt aus OpenStreetMap-Daten (© OpenStreetMap-Mitwirkende, ODbL).

## App installieren
1. Oben auf **Releases** → neueste Version.
2. Bei *Assets* auf `doppelpass-rheydt.apk` tippen und herunterladen.
3. Datei öffnen und Installation erlauben.

Jede Änderung am Code baut automatisch eine neue Version (Reiter **Actions**).

## Doppelpass V9 (Browserspiel als App)
Im Ordner `v9` liegt die weiter entwickelte Browserversion: ganze Stadt mit Story, Polizei und Wohnungen,
Grenzlandstadion mit Fußball 11 gegen 11, Liga mit Tabelle und Training. Der Ablauf
`.github/workflows/v9-apk.yml` packt sie in eine Android-App (`v9/android`) und stellt
`doppelpass-v9.apk` unter **Releases** bereit. Auf dem Handy heißt sie „Doppelpass V9“
und läuft neben der Godot-Version. Spielstand bleibt bei Updates erhalten. Online-Räume brauchen den
Node-Server (`node server.mjs` im Ordner `v9`).

## Steuerung
- Linke Bildschirmhälfte: Joystick (laufen / lenken)
- Rechte Bildschirmhälfte: wischen = umsehen
- SPRINT: Dauersprint an/aus · AUTO: einsteigen / aussteigen · GAS, BREMSE, DRIFT im Auto
