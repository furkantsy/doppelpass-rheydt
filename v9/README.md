# DOPPELPASS – Rheydt | V9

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
- **Grenzlandstadion (V9)** – Nachbau des echten Stadions an der Seminarstraße: 400-m-Kunststoffbahn mit acht Bahnen, überdachte Haupttribüne im Westen mit Sitzplätzen, Stehwälle mit Stufen und Wellenbrechern auf Gegengerade und Kurven, Flutlichtmasten, Anzeigetafel, Werbebanden, Trainerbänke und Bäume ringsum. Das Stadion ist auch von der Stadt aus zu sehen. Starte über Mein Mégane, Handy → Verein → Route zum Stadion, am Haupttor Anpfiff.
- **Fußball 11 gegen 11** – Spielfeld 105 × 68 m, Fernsehkamera von der Haupttribüne, Übersichtskarte unten. Ballphysik mit Luftwiderstand, Drall, Aufprall, Pfosten und Netz. Viererkette, Pressing, Deckung, Laufwege in die Tiefe, Torwart mit Reaktionszeit und Hechtsprung. Einwurf, Ecke, Abstoß, Freistoß mit Mauer, Elfmeter, Abseits, Gelbe und Rote Karte, Halbzeit mit Seitenwechsel, Statistik nach dem Abpfiff. Mit Ball: Schuss (halten = Kraft, Stick = Ecke), Pass, Steil, Hoch (Flanke, Lupfer). Ohne Ball: Grätsche, Tackling, Pressing (halten), Wechsel. Mitspieler antippen passt direkt. Spieldauer und Kamera unter Handy → System. Die Online-Modi bleiben im kleinen 5-gegen-5.
- **Liga** – Acht Vereine, sieben Spieltage, echte Tabelle. Platz 1 und 2 steigen auf, 7 und 8 ab. Gegner wechseln mit der Spielklasse. Der Vereinsname wird einmal unter Verein → Name ändern festgelegt und bleibt dann überall gleich, auch auf Anzeigetafel und Tribünendach.
- **Training (V9)** – Am Trainingsplatz rechts vom Haupttor: Slalom (Dribbling), Torschuss (Schuss), Passspiel (Passen) und Sprints (Tempo, Ausdauer). Training bringt kein Geld, sondern verbessert Furkans Werte und kostet Frische. Schlaf zu Hause füllt die Frische auf. Werte unter Verein → Spielerprofil.
- **Stadionklang (V9)** – Zuschauerrauschen, Gesänge mit Trommel und Klatschen, Torjubel, Raunen, Pfiffe, Schiedsrichterpfeife, Ballkontakt, Netz und Pfosten. Erzeugt mit tools/stadion_ton.py.
- **Immobilien** – In der freien Stadt unter Handy → Zuhause eines der zehn Angebote als Ziel wählen. Die Karte zeigt die Nummern 1 bis 10. Zu Fuß am Eingang auf Kaufen tippen und innerhalb von fünf Sekunden bestätigen. Gekaufte Wohnungen sind als Wohnsitz wählbar.
- **Nachtaufträge** – Ohne Fahndung zu Fuß unter Handy → Aufträge den Spätdienst, den letzten Zug oder die Schlüsselübergabe wählen. Die Uhr springt auf 22:30 Uhr. Unterwegs können Räuber auftauchen. Manche Gegner wehren sich, andere fliehen. Nach einem K. o. können Geld, Stock oder P9 liegen bleiben. In der Nähe einsammeln. Bluteffekte lassen sich unter System abschalten.
- **Fahndung** – Auch bei fünf Sternen kannst du entkommen. Erst wenn die Polizei dich stellt, werden mitgeführtes Bargeld und Waffen eingezogen. Die Streife bringt dich im Spiel zur fiktiven Wache am Hauptbahnhof. In der gemeinsamen Stadt kann dein Mitspieler den Wagen durch mehrere kräftige Rammstöße stoppen und dich befreien. Eingezogene Gegenstände bleiben verloren. Die Ankunft in der Wache beendet die gemeinsame Fahrt und trennt den Raum.
- **Zelle** – Fünf aktive Spielminuten. Gehe zur Bank, lasse zum Senken los und halte zum Drücken. Sechs Wiederholungen bringen 15 XP. Bringe Wäsche vom Tisch zur gelben Markierung im Hof für 20 €. Rechts hinten ist der Ausgang. Wer beim Ausbruch entdeckt wird, bekommt 45 Sekunden dazu.
- **Freunde** – Draußen Handy → Team → Stadt zu zweit. Der zweite Spieler öffnet Team, gibt den siebenstelligen Code ein und tippt auf Beitreten. Am Markt im Menü Team eine Einladung senden. Beide brauchen dieselbe Spielversion und denselben Server.
- **Wohnungsraid** – Wer einlädt, greift an. Der Verteidiger sieht vor der Annahme den Einsatz. Im Zimmer zum Schrank gehen und Öffnen halten. Der Verteidiger kann in unmittelbarer Nähe 2,6 Sekunden Abwehr halten oder 45 Sekunden durchhalten. Die Panzertür kostet 220 €, der Alarm zusätzlich 460 €. Der mögliche Verlust beträgt je nach Schutz 25, 15 oder 8 Prozent des Tresors, auf volle Euro aufgerundet und auf 500 € begrenzt, dazu höchstens eine gelagerte Waffe. Keine Angriffe auf abwesende Spieler.

## Spielstände und Grenzen

Der persönliche Spielstand liegt pro Browser, Gerät und Adresse im lokalen Speicher unter dpRheydt1. Ein Wechsel vom veröffentlichten Spiel zum eigenen Server beginnt mit einem separaten Profil. Die ZIP enthält keinen persönlichen Spielstand. Die Datei rheydt.sqlite entsteht beim ersten Start und enthält Räume und die lokale Bestenliste. Sie ist kein Ersatz für den Spielstand.

Die Gastspieler teilen ein Match, aber keine dauerhaft gemeinsame Ligatabelle. Private Testversion für Freunde mit vertrauenswürdigen Clients. Kein Kontensystem und keine serverseitig verbindliche Eigentumsverwaltung. Verbindungsabbrüche können zu abweichenden Spielständen führen. Die Stadt verwendet reale Geodaten. Fassaden, Wohnungsgrundriss, Zelle, Begrünung und Fahrzeuge sind künstlerische Annäherungen. Nicht jedes Haus ist begehbar.

## Weiterentwickeln

Lies CLAUDE.md. Der Ordner godot enthält die kleinere native Technikprobe V6 für Godot 4.8. Öffne godot/project.godot. Die neuen V8- und V9-Funktionen sind im Browserprojekt. Hinweise zum Android-Export stehen in godot/LIESMICH.md. Es ist kein privater Signierschlüssel enthalten.

Karten und Quellenangaben stehen in public/licenses.txt, public/three.txt und godot/licenses.txt. Geodaten von © OpenStreetMap-Mitwirkenden und Geobasis NRW. Die Räume und sämtliche Zahlungen sind fiktive Spielmechaniken.
