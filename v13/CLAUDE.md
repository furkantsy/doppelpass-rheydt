# DOPPELPASS – Rheydt | Übergabe V13

Arbeite am bestehenden Spiel im entpackten Ordner weiter. Furkan möchte eine zusammenhängende, auf Android und iPhone im Querformat spielbare Stadt mit Fußballkarriere, Story, Fahrzeugen und Gefechten. Die stärkere Version ist das Browserprojekt. Die native Godot-Technikprobe ist separat. Hauptfahrzeug bleibt der silberne Mégane II CC mit MG FT 12. Bewahre vorhandene Spielstände, Raumcodes, Touch-Steuerung und die regionale Geometrie bei Änderungen.

## Ablauf

- Zum Spielen im Projektstamm `node server.mjs` mit Node 24 starten. Vorgebaute Dateien sind enthalten.
- Zum Entwickeln einmal `npm ci`, dann nach Änderungen `npm run build` und `npm test`. Browser neu laden. Die Quelldateien in game-src laufen gemeinsam in einem Modul. files.json bestimmt die Reihenfolge. build.mjs erzeugt public/spiel.js und rooms.mjs. Direkt dort gemachte Änderungen würden beim nächsten Build verloren gehen. game-src/build.sh ist das ältere separate Buildskript für die Webversion.
- `npm run qa` erzeugt eine temporäre Kopie für den Funktionstest mit eigener Datenbank. Auf http://127.0.0.1:8181 in einem frischen Browserprofil V12 Prüfen antippen. Der Test in qa/qa10.js verwendet ein temporäres Spielprofil. Er durchläuft Wohnung, TV, Kauf, Umzug mit Kartons in zwei Fahrten, Stadion, Trainingsfortschritt, Vereinswahl, Freistoß, Elfmeter, Latte, Pfosten, Haft, Transport, Rettung, Nahkampf, Verkehr, Liga, Raid, Gegenwehr und einen simulierten Mitspieler. Nur lokal verwenden.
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
| game-src/sportpark.js | Wege, Straßen, Sportplätze und Stadion in der Stadt |
| game-src/platz.js | Stadion im 5-gegen-5-Maßstab, Rasen, Tore, Tribünen und Training |
| game-src/spieltag.js | Fähigkeiten, Trainingsaufgaben, Zielwahl, Spielunterbrechungen und HUD |
| game-src/welt.js, duo.js | Koop-Kapitel, Raumsynchronisation, Umzug und Zweitwagen |
| game-src/funk.js, public/voice.js | Mikrofonfreigabe und Sprachblöcke. Test mit node qa/voice-test.mjs |
| privacy.ts | Sichtweite, Funk, Türprüfung und Filter für die Position |
| game-src/quartier.js, handy.js | Stadioneingang, Campuspark, Immobilien, Telefon, TV und Kartensymbole |
| game-src/verkehr.js, nacht.js | Fahrspuren, Gehwege, Nachladen von Stadtdetails, Nahkampf, Beute und Nachtaufträge |
| game-src/update11.js | Laufende Welt, Umzug, Fahndungsfilter, Hausprüfungen, Raid, Autozentrum, Sportplätze und Fußballregeln |
| game-src/foot.js, saison.js | Match, Transfers, Form, Saison, Raid-Regeln |
| game-src/combat.js, duo.js | Gefechte, gemeinsame Stadt, Einladungen und Aktionen |
| rooms.ts, schema.sql, server.mjs | Originale Raumlogik, SQL-Schema und unabhängiger Node-Server mit SQLite |
| test.mjs | Lokaler Test mit zwei HTTP-Clients und Datenbank im Arbeitsspeicher |
| godot/stadt.gd, godot/stadt.tscn | Native Gracht-Szene und Spiellogik der V6-Technikprobe |
| game-src/kern13.js | V13-Haken (tick, act, hud, day, hour, enter, road, boot, cost), Spieluhr, Geldbuchungen, freie Orte |
| game-src/stadt13.js | Grünflächenfilter, Zäune, Skater-Bodenhöhe, Bank, Theater, Spielplatz, Campuspark |
| game-src/auto13.js, verkehr13.js | Modelle, Händler, Werkstatt, Standort, Abschleppen, Diebstahl, Probefahrt; Zusatzverkehr und Ampeln |
| game-src/npc13.js | Identitäten, Erinnerung, Gespräche, freie Fragen, Zeugen, Passanten-Gespräche |
| game-src/polizei13.js, kampf13.js | Fahndung, Sperren, Strafmaß, Gefängnisausbruch, Kleidung; Block, Ausweichen, Boxring |
| game-src/welt13.js, wirtschaft13.js | Tageszeit, Wetter, Handy-Apps, Fahrschule, Blitzer, Ereignisse; Preise, Miete, Kosten, Möbel |
| game-src/jobs13.js, geschaeft13.js, rooms13.js, fussball13.js | Umzug, Jobs, Ränge; Läden; Bank, Theater, Überfälle, Aktivitäten; Fußball-Ergänzungen |

## Vor einer Freigabe prüfen

1. Im Querformat bei 844 × 390 und auf echten Geräten testen. Beim gleichzeitigen Sprinten und Drehen auf unabhängige Finger achten. In einer frischen Sitzung die Wohnung betreten und wieder verlassen.
2. Privat mit zwei getrennten Browserprofilen testen. Einladungen in beide Richtungen prüfen, Raid ohne Abfrage starten, verteidigen, gewinnen, Verbindung trennen. Kontrollieren, dass kein Ergebnis doppelt abgerechnet wird. Liga manuell und simuliert auf beiden Seiten vergleichen.
3. Bei fünf Sternen außerhalb der Reichweite der Streifen bleiben und entkommen. Dann mit Kontakt festnehmen lassen, Inventar prüfen und im zweiten Durchlauf den Transport mit einem zweiten Fahrzeug stoppen. Im Gefängnis neu laden, Restzeit und Freilassung prüfen.
4. Vor größerem Multiplayer-Ausbau Inventar, Eigentum und Liga auf dem Server führen, Abrechnung pro Spiel eindeutig und wiederholsicher machen. Der derzeitige Server vermittelt Zustandsdaten. Der Gastgeber berechnet das Match und jeder Client speichert sein Ergebnis lokal.

Getestet wurden die Weboberfläche im Querformat, Spiellogik mit Testprofil, der lokale Server mit zwei HTTP-Clients und der Neubau des Browserpakets. Ein komplettes Duell auf zwei physischen Telefonen steht noch aus.

Die Spielfigur heißt Furkan 12. Der interne Modellpfad deniz.glb bleibt für bestehende Werkzeuge erhalten. Die Zufahrt im Norden wird in sportpark.js aufgebaut. tools/north.py erneuert die nördliche Ebene der Karte anhand eines OSM-XML-Auszugs. Koordinaten und Aufruf stehen im Skript. Die genaue Position der Haustür und der Stadionaufbau sind Annäherungen.
