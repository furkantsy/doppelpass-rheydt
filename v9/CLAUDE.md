# DOPPELPASS – Rheydt | Übergabe V9

Arbeite am bestehenden Spiel im entpackten Ordner weiter. Furkan möchte eine zusammenhängende, auf Android und iPhone im Querformat spielbare Stadt mit Fußballkarriere, Story, Fahrzeugen und Gefechten. Die stärkere Version ist das Browserprojekt. Die native Godot-Technikprobe ist separat. Hauptfahrzeug bleibt der silberne Mégane II CC mit MG FT 12. Bewahre vorhandene Spielstände, Raumcodes, Touch-Steuerung und die regionale Geometrie bei Änderungen.

## Ablauf

- Zum Spielen im Projektstamm `node server.mjs` mit Node 24 starten. Vorgebaute Dateien sind enthalten.
- Zum Entwickeln einmal `npm ci`, dann nach Änderungen `npm run build` und `npm test`. Browser neu laden. Die Quelldateien in game-src laufen gemeinsam in einem Modul. files.json bestimmt die Reihenfolge. build.mjs erzeugt public/spiel.js und rooms.mjs. Direkt dort gemachte Änderungen würden beim nächsten Build verloren gehen. game-src/build.sh ist das ältere separate Buildskript für die Webversion.
- `npm run qa` erzeugt eine temporäre Kopie für den Funktionstest mit eigener Datenbank. Auf http://127.0.0.1:8181 in einem frischen Browserprofil V8 Prüfen antippen. Der Test in qa/qa8.js verwendet ein temporäres Spielprofil. Er durchläuft Wohnung, TV, Kauf, Stadion, Haft, Transport, Rettung, Nahkampf, Verkehr, Liga, Raid, Gegenwehr und einen simulierten Mitspieler. Nur lokal verwenden.
- `npm run models` generiert die GLB-Dateien von Figur und Hauptwagen neu. Sichere eigene Änderungen an den Modellen vorher. `npm run gracht` erzeugt den V6-Geländeausschnitt separat in tools/gracht-v6/out. Dieser Exporter verwendet die zu V6 passenden Kopien der Kartenskripte. Die fertigen Godot-Assets sind schon unter godot enthalten.
- Der normale Build braucht weder Rohdaten noch Python. Für neue Sprachaufnahmen gibt es game-src/dialog.py mit PiperVoice, NumPy und SciPy. Im Ordner game-src ausführen, passendes Thorsten-Medium-Modell und Konfiguration als thorsten.onnx und thorsten.onnx.json danebenlegen. Bezugsquelle in public/licenses.txt. Das optionale Modell ist nicht im Paket. klang.py schreibt in einen zuvor anzulegenden Unterordner native. Die Geodatenwerkzeuge benötigen die jeweiligen Rohdaten, etwa mg.osm, LoD2 und Orthofotos. Das fertige Kartenmaterial liegt in public.

## Wo Änderungen hingehören

| Datei im Projekt | Zuständigkeit |
| --- | --- |
| public/spiel.html | Oberfläche, Styles, Touchflächen und Ladebildschirm |
| game-src/engine.js, ui.js | Three.js, Geometrie, Materialien, HUD, Hauptschleife und Laden |
| game-src/gamecore.js, extra.js, control.js | Story, lokaler Spielstand, Handy, Eingabe, Raumverbindung |
| game-src/city.js, rheydt.js, stadt.js, markt.js, viertel.js, strassenbild.js | Stadtaufbau, Wege, Gebäude, Umgebung und Nahdetails |
| game-src/drive.js, patrol.js, cabrio.js | Fahrphysik, Verkehr, Streifen und Hauptwagen |
| game-src/leben.js, nachbarn.js, atmo.js, worte.js | Fußgängeraktionen, Dialoge, Geräusche und Wetter |
| game-src/innen.js, wache.js | Türen und Räume, Schrank, Tresor, Festnahme, Fahrt, Zelle |
| game-src/quartier.js, handy.js | Stadionvorplatz, Immobilien, Telefon, TV und Kartensymbole |
| game-src/arena.js | V9 · Grenzlandstadion: Bahn, Tribüne, Wälle, Tore mit Netz, Flutlicht, Anzeigetafel, Zuschauer |
| game-src/profi.js | V9 · 11 gegen 11: Ballphysik, KI, Standards, Abseits, Karten, Kamera, HUD |
| game-src/training.js | V9 · Trainingseinheiten und Fortschritt von Furkan |
| tools/stadion_ton.py | V9 · Erzeugt Zuschauer-, Tor- und Pfiffgeräusche in public/ton |
| game-src/verkehr.js, nacht.js | Fahrspuren, Gehwege, Nachladen von Stadtdetails, Nahkampf, Beute und Nachtaufträge |
| game-src/foot.js, saison.js | 5-gegen-5 der Online-Modi, Story-Abpfiff, Liga mit Tabelle, Vereinsname, Spielerprofil, Transfers, Raid-Regeln |
| game-src/combat.js, duo.js | Gefechte, gemeinsame Stadt, Einladungen und Aktionen |
| rooms.ts, schema.sql, server.mjs | Originale Raumlogik, SQL-Schema und unabhängiger Node-Server mit SQLite |
| test.mjs | Lokaler Test mit zwei HTTP-Clients und Datenbank im Arbeitsspeicher |
| godot/stadt.gd, godot/stadt.tscn | Native Gracht-Szene und Spiellogik der V6-Technikprobe |

## V9 · Hinweise

- Liga, Story-Heimspiel, Derby und Training laufen in profi.js im Grenzlandstadion. Online-Liga, Team, Duell und Straßenkick bleiben im kleinen 5-gegen-5 aus foot.js, damit die Raumpakete gleich bleiben.
- Der Vereinsname steht in save.clubName, das Kürzel in save.clubShort. myClub() liefert beides. Gegner und Tabelle kommen aus saison.js (opp, standings, rank).
- Spielerwerte in save.pro, Frische in save.fit. Training ruft improve() auf und vergibt kein Geld.
- Neue Geräusche mit `python3 tools/stadion_ton.py` im Projektstamm neu erzeugen (numpy, scipy).

## Vor einer Freigabe prüfen

1. Im Querformat bei 844 × 390 und auf echten Geräten testen. Beim gleichzeitigen Sprinten und Drehen auf unabhängige Finger achten. In einer frischen Sitzung die Wohnung betreten und wieder verlassen.
2. Privat mit zwei getrennten Browserprofilen testen. Einladungen in beide Richtungen prüfen, Raid ablehnen, verteidigen, gewinnen, Verbindung trennen. Kontrollieren, dass kein Ergebnis doppelt abgerechnet wird. Liga manuell und simuliert auf beiden Seiten vergleichen.
3. Bei fünf Sternen außerhalb der Reichweite der Streifen bleiben und entkommen. Dann mit Kontakt festnehmen lassen, Inventar prüfen und im zweiten Durchlauf den Transport mit einem zweiten Fahrzeug stoppen. Im Gefängnis neu laden, Restzeit und Freilassung prüfen.
4. Vor größerem Multiplayer-Ausbau Inventar, Eigentum und Liga auf dem Server führen, Abrechnung pro Spiel eindeutig und wiederholsicher machen. Der derzeitige Server vermittelt Zustandsdaten. Der Gastgeber berechnet das Match und jeder Client speichert sein Ergebnis lokal.

Getestet wurden die Weboberfläche im Querformat, Spiellogik mit Testprofil, der lokale Server mit zwei HTTP-Clients und der Neubau des Browserpakets. Ein komplettes Duell auf zwei physischen Telefonen steht noch aus.

Die Spielfigur heißt Furkan 12. Der interne Modellpfad deniz.glb bleibt für bestehende Werkzeuge erhalten. Änderungen an der Nordzufahrt stehen in quartier.js. Die genaue Position der Haustür und der Stadionaufbau sind Annäherungen.
