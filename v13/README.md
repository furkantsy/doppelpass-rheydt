# DOPPELPASS – Rheydt | V13

Diese Kopie enthält das komplette Browserspiel mit eigenem Raumserver und den separaten Godot-Prototyp V6. Für den lokalen Betrieb brauchst du weder ChatGPT noch einen API-Schlüssel. Bewahre die ZIP als unveränderte Sicherung auf.

## In drei Schritten starten

1. ZIP auf einem PC vollständig entpacken. Node.js 24 von https://nodejs.org installieren, falls es fehlt.
2. Unter Windows auf START-WINDOWS.cmd doppelklicken. Alternativ ein Terminal im entpackten Ordner öffnen und `node server.mjs` ausführen.
3. http://127.0.0.1:8080 öffnen. Das Terminal offen lassen. Mit Strg+C beendest du den Server.

Das Spiel ist fertig gebaut. Ein Doppelklick auf spiel.html allein funktioniert wegen der Spieldaten und des Raumservers nicht. Alle Texturen, Modelle und Töne liegen lokal vor. Für die Spielgrafik wird WebGL 2 benötigt.

## Android und iPhone im selben WLAN

Auf dem PC START-WLAN.cmd ausführen. Auf macOS oder Linux geht das mit `HOST=0.0.0.0 node server.mjs`. Beide Handys im Querformat mit der WLAN-Adresse des Rechners und Port 8080 verbinden, etwa http://192.168.1.34:8080. Die Zahl ist ein Beispiel. Die richtige IPv4-Adresse steht im Fenster des Windows-Startskripts. Nutze das in einem vertrauten Netz. Das PC-Fenster muss während der Partie offen bleiben.

Außerhalb des WLANs braucht ihr beide dieselbe öffentliche Spieladresse. Auf einem eigenen Server Node.js 24 mit dem Startbefehl `node server.mjs` verwenden. HOST auf 0.0.0.0 und PORT auf den zugewiesenen Port setzen. HTTPS für die öffentliche Adresse einrichten. DB_PATH auf eine beschreibbare Datei in einem dauerhaften Datenordner außerhalb von public setzen. Eine einzelne Instanz reicht für private Tests. Der Server liefert Spiel und POST /match unter derselben Adresse. Nur public auf einen statischen Webspace zu kopieren reicht für die Raumcodes nicht.

## Direkt ausprobieren

- **Furkan 12** startet über Zuhause in der Wohnung. Gehe zum Bett, zum Essen, zum TV, zum Schrank oder zum Tresor. Der Fernseher wechselt zwischen Sport, Stadtblick, Wetter und Aus. Verlasse die Wohnung durch die Tür. Die Gracht ist auf der Karte mit H markiert. Der Eingang ist anhand der Gebäudefläche geschätzt.
- **Stadion** – Starte über Mein Mégane. Im freien Stadtspiel zeigt Handy → Verein den nächsten Gegner. Route zum Stadion setzt das Ziel S. Fahre hin und steige aus. Am Eingang beginnt das Spiel, links kannst du simulieren und rechts findest du Transfers. In Handy → Verein → Vereinsprofil kannst du deine Mannschaft festlegen. Eine Saison hat sechs Spieltage. Ab zwölf Punkten steigst du auf, unter fünf steigst du ab, soweit die Liga es erlaubt. Aufstieg oder Meisterschaft bringen 650 € zusätzlich.
- **Training** – Wähle Handy → Verein → Training im Campuspark. Geh zu Fuß zum T am Platz. Dribble mit dem Ball durch die Tore, spiele den markierten Mitspieler an und triff die Zielkreise im Tor. Pro Übung gibt es fünf Versuche. Drei oder vier Erfolge bringen einen Punkt, fünf Erfolge zwei Punkte in der jeweiligen Fähigkeit. Die Werte steigen von 60 bis 90, es gibt kein Geld. Die Boni gelten für Furkan im Einzelspiel.
- **Schuss** – Schuss gedrückt halten, den Finger für die Ecke nach links oder rechts und für hohe Bälle nach oben ziehen. Zum Schießen loslassen. Die Haltedauer bestimmt die Kraft. Alternativ direkt ins Tor tippen. Für Pässe den gewünschten Mitspieler antippen oder die Passrichtung ziehen. Ein Foul im Strafraum führt zum Elfmeter, außerhalb zum Freistoß. Warte vor dem Schuss, bis die Aufstellung bereit ist.
- **Immobilien** erscheinen beim Vorbeifahren im Umkreis von 19 Metern mit freier Sicht. Auf dem Handy unter Zuhause stehen die entdeckten Häuser. In einer gemeinsamen Welt lassen sich pro Ingame-Tag (24 aktive Minuten) zwei verschiedene fremde Eingänge überprüfen. Besitzernamen bleiben geheim.
- **Umzug** am neuen Haus bezahlen, bisherige Wohnung betreten, im Eingangsbereich Kiste nehmen, zum eigenen Wagen gehen und einladen. Zum Ziel fahren, in der Nähe aussteigen, ausladen, in der neuen Wohnung einräumen. Das Handy unter Zuhause hilft bei der Route. Solange du die Kiste trägst, kann dein Mitspieler einmalig ein Viertel des Tresorgelds abfangen.
- **Autozentrum Schmitz** über Handy → Zuhause anfahren, am Schild zu Fuß ein Modell wählen. Farbe und Kennzeichen hinter MG eingeben. Die Auswahl ersetzt das Fahrzeug am bisherigen Stellplatz. Eigene Modelle können vor Ort gewechselt werden.
- **Fußball** Platzverweis bis zum Abpfiff bei zweitem Foul im Ligaspiel, Egoansicht bei eigenen Freistößen und Elfmetern. Am Stadiontor erscheint Gegeneinander, wenn beide Spieler nah genug zusammenstehen.
- **Nachtaufträge** – Ohne Fahndung zu Fuß unter Handy → Aufträge den Spätdienst, den letzten Zug oder die Schlüsselübergabe wählen. Die Uhr springt auf 22:30 Uhr. Unterwegs können Räuber auftauchen. Manche Gegner wehren sich, andere fliehen. Nach einem K. o. können Geld, Stock oder P9 liegen bleiben. In der Nähe einsammeln. Bluteffekte lassen sich unter System abschalten.
- **Fahndung** – Auch bei fünf Sternen kannst du entkommen. Erst wenn die Polizei dich stellt, werden mitgeführtes Bargeld und Waffen eingezogen. Die Streife bringt dich im Spiel zur fiktiven Wache am Hauptbahnhof. In der gemeinsamen Stadt kann dein Mitspieler den Wagen durch mehrere kräftige Rammstöße stoppen und dich befreien. Eingezogene Gegenstände bleiben verloren. Der Raum bleibt während der Haft bestehen.
- **Zelle** – Fünf aktive Spielminuten. Gehe zur Bank, lasse zum Senken los und halte zum Drücken. Sechs Wiederholungen bringen 15 XP. Bringe Wäsche vom Tisch zur gelben Markierung im Hof für 20 €. Rechts hinten ist der Ausgang. Wer beim Ausbruch entdeckt wird, bekommt 45 Sekunden dazu.
- **Online** – Im laufenden Spiel Pause → Freund einladen → Welt öffnen. Du kannst weiterspielen. Der Code lässt sich erneut nutzen, solange die Sitzung auf dem Server existiert. Die zweite Person gibt unter Online den siebenstelligen Code ein. Der Gast bekommt beim ersten Einstieg mit Standardwohnung ein zufälliges Apartment und den silbernen Mégane mit MG DM 12. Der Gastgeber fährt MG FT 12. Private Wohnräume bleiben getrennt. Geht über Raus auf die Straße. Auf dem Handy führt Auto zum eigenen Wagen. Die Stadtkarte bleibt benutzbar. Es gibt keinen Mitspieler-Punkt und kein Radar.
- **Sprechen** – Beide tippen auf Funk und erlauben den Mikrofonzugriff. Wählt beide Umgebung für den Nahbereich unter 22 Metern oder denselben Funkkanal 01 bis 03 für die ganze Stadt. Das Mikrofon ist anfangs aus und wird beim Ausblenden der Seite oder Verlassen des Raums abgeschaltet. Mobil ist HTTPS erforderlich, auch für den eigenen Server im WLAN. Der Raumdienst überträgt kurze verschlüsselte Sprachblöcke im Spielzustand. Beim nächsten Update wird der Zustand überschrieben. Abgelaufene Räume werden bei einer späteren Raumerstellung bereinigt.
- **Koop-Story** – Draußen Handy → Story → Zusammen spielen. Der andere nimmt an. Beide müssen am Stadion, am Güterbahnhof und am Schloss zu Fuß am Ziel sein. Bei den Fahrten zum Markt und auf der Flucht dürfen beide auch in einem Auto sitzen. Einer fährt, der andere tippt in der Nähe auf Mitfahren. Der Spielstand der gemeinsamen Kampagne liegt beim Gastgeber. Am Schloss trifft er die Entscheidung. Beim Einladen aus dem Spiel werden neue Kapitel beim Gastgeber auch für das Solospiel gespeichert.
- **Wohnungsraid** im gemeinsamen freien Stadtspiel am richtigen Eingang beginnen. Bleibe dort. Der Bewohner kann am Haus oder in der Wohnung abwehren. Je nach Schutzstufe sind es 10, 16 oder 22 Sekunden und bis zu 75, 45 oder 20 Prozent des Tresorgeldes ohne Eurogrenze. Nach 30 Sekunden kannst du es erneut versuchen. Es gibt keine Zustimmungsabfrage und keine Offline-Raids.

## Spielstände und Grenzen

Der persönliche Spielstand liegt pro Browser, Gerät und Adresse im lokalen Speicher unter dpRheydt1. Ein Wechsel vom veröffentlichten Spiel zum eigenen Server beginnt mit einem separaten Profil. Die ZIP enthält keinen persönlichen Spielstand. Die Datei rheydt.sqlite entsteht beim ersten Start und enthält Räume und die lokale Bestenliste. Sie ist kein Ersatz für den Spielstand.

Die Gastspieler teilen ein Match, aber keine dauerhaft gemeinsame Ligatabelle. Private Testversion für Freunde mit vertrauenswürdigen Clients. Kein Kontensystem und keine serverseitig verbindliche Eigentumsverwaltung. Verbindungsabbrüche können zu abweichenden Spielständen führen. Die Stadt verwendet reale Geodaten. Fassaden, Wohnungsgrundriss, Zelle, Begrünung und Fahrzeuge sind künstlerische Annäherungen. Nicht jedes Haus ist begehbar.

## Weiterentwickeln

Lies CLAUDE.md. Der Ordner godot enthält die kleinere native Technikprobe V6 für Godot 4.8. Öffne godot/project.godot. Die neuen V12-Funktionen sind im Browserprojekt. Hinweise zum Android-Export stehen in godot/LIESMICH.md. Es ist kein privater Signierschlüssel enthalten.

Karten und Quellenangaben stehen in public/licenses.txt, public/three.txt und godot/licenses.txt. Geodaten von © OpenStreetMap-Mitwirkenden und Geobasis NRW. Die Räume und sämtliche Zahlungen sind fiktive Spielmechaniken.

Die Onlineversion ist für zwei vertraute Spieler gedacht. Spielstände werden pro Browserprofil gespeichert. Zwei Tabs desselben Profils teilen den lokalen Speicher. Verkehr und Passanten werden nur teilweise synchronisiert, persönliche Aufgaben und einzelne Innenräume bleiben lokal. Der Server prüft keine manipulationssichere Identität. Der Sprachchat kann je nach Netz verzögert sein.

V12 – Am Jahnplatz am Ball oder Board starten. Basketball als Wurfwettbewerb. Autohaus über Zuhause anfahren, im Verkaufsraum am Wagen testen und anschließend dort kaufen. Die Ersatzbank ist in der Solo-Spielpause erreichbar. Neue Logik in game-src/update11.js ab bank12.


## Neu in V13

- **Stadt:** Keine Bäume mehr in Häusern, auf Sportplätzen und am Ascheplatz; quer laufende Zäune am Jahnplatz entfernt. Skaterampen und Kästen sind begehbar. Die runde Bankfiliale an der Marktstraße hat Glasfront, Vordach, Bandfenster, Dachmarke und Uhrstele. Das Theater an der Odenkirchener Straße hat Foyer, Vordach, Schriftzug, Plakate und Litfaßsäule. Neuer Spielplatz mit Bolzplatz, Sandkasten, Schaukel, Rutsche, Klettergerüst und Wippe an der Wilhelm-Schiffer-Straße. Campuspark mit Wegen, Bänken und Laternen.
- **Leben:** 16 Passanten mit festen Namen, Berufen und Charakter, die sich an dich erinnern. Gespräche mit Themen und freier Frage („Wo ist das Autohaus?“). Passanten reden miteinander, fliehen, wehren sich oder rufen als Zeugen die Polizei (Einschüchtern möglich). Mehr Verkehr, Ampeln an großen Kreuzungen, Rücksicht auf Fußgänger.
- **Tag, Nacht, Wetter:** Die Spieluhr (1 Sekunde = 1 Minute) steuert Tageszeit, Menschenmengen, Verkehr und nächtliche Überfälle. Das Wetter wechselt stündlich (Handy → Mehr → Wetter).
- **Autos:** Echte Modelle (Corsa, Clio, Golf, 320d, A6, Tiguan, Transit, MX-5, Cayenne, 911, R8) mit Klassen, Fahrleistung und Preisen. Der Wagen bleibt, wo du ihn abstellst. Gebrauchte mit Kilometerstand, Verkauf, Werkstatt (Reparatur, Inspektion, Motor, Fahrwerk, Lack, Felgen), Abschleppdienst, Fahrer rausziehen, Probefahrt mit Restzeit und Abrechnung. Ohne Führerschein kein Autokauf: Fahrschule mit Theorie und Praxis, Blitzer, Punkte, Rotlicht.
- **Polizei & Gefängnis:** Fahndung mit Kennzeichen, Wagen und Täterbeschreibung; Maske und Kleiderschrank helfen. Straßensperren ab vier Sternen, Fluchtwagen wird sichergestellt (Verwahrstelle). Strafmaß nach Schwere. Ausbruch in Stufen: Werkzeug bei Mithäftling Yusuf, Ablenkung (Tonne, Feueralarm), Schlüsselkarte, Schloss knacken oder Zaun schneiden; Wachen reagieren auf Lärm. Anwalt per Telefon.
- **Kampf:** Schlagtaste ab 3,6 m, Block, Ausweichen, Haken, Kombos, Konter, Ausdauer. Boxring im Stadtpark mit vier Gegnern und Einsätzen, Sandsack, Titel.
- **Wohnen & Wirtschaft:** Neue Preise (Studio 24.000 € bis Panorama-Penthouse 980.000 €), Miete oder Kauf, wechselnde Angebote, Kapitalanlagen mit Mieteinnahmen, Tagesabrechnung, Möbelhaus und Einrichten, fremde Wohnungen nur noch kurz auf der Karte. Umzug mit mehreren Kartons und beliebigem Fahrzeug. Bank mit Konto, Kredit und Überfall.
- **Arbeit & Geschäfte:** Paketzustellung, Taxi, Werkstatt, Wachdienst, Kellnern im Theater, Ränge mit mehr Lohn. Kiosk oder Supermarkt kaufen: bestellen oder am Großmarkt holen, Kartons ins Regal, Preise, Kasse, Personal, Sicherheit, Überfälle, Tagesbilanz, begrenzter Betrieb offline.
- **Fußball:** Nachspielzeit, stehendes Tackling (Pass-Taste beim Verteidigen), Gehalt pro Spieltag, Vertragsverhandlung, Formation und Pressing, Verletzungen. Prämien angepasst.
- **Handy:** Seite „Mehr“ mit Nachrichten, Garage, Bank, Lizenz, Statistik, Jobs, Geschäft, Boxen, Wetter und Karriere. Im Menü „Weiterspielen“ startet am letzten Ort.

Neue Logik liegt in game-src/*13.js. Die Haken in kern13.js (tick, act, hud, day, hour, enter, road, boot) verbinden sie mit dem bestehenden Code.
