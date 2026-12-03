# Bandarrangements für die Hörwerkstatt

Die Nummern 22 und 23 sind eigene Kompositionen für Taktklar. Die Stimmen singen auf Vokalen. Die Abschnitte lassen sich an Melodie, Klangfarbe, Begleitung und Besetzungswechseln erkennen. Die Abfolge von „Stromauf“ gilt ausschließlich für diese Übungsaufnahme. Sie liefert keinen Lösungsschlüssel für das Deep-Purple-Video.

## Erste Einsätze

| Zeit | 22 · Stromauf | 23 · Bandprobe |
| --- | --- | --- |
| 0:00 | E-Gitarre | Schlagzeug |
| 0:02 | | E-Gitarre |
| 0:04 | E-Bass | E-Orgel |
| 0:06 | Schlagzeug | E-Bass |
| 0:08 | E-Orgel | Stimme |
| 0:12 | Stimme | |

## Formplan zu Nr. 22

| Beginn | Abschnitt | Hörbeleg |
| --- | --- | --- |
| 0:00 | Gitarren-Intro | Gitarre allein |
| 0:04 | Riff | Kurze Figur, Band tritt schrittweise hinzu |
| 0:12 | Verse 1 | Eine Stimme übernimmt die Melodie |
| 0:20 | Chorus | Höhere Melodie in zwei Stimmlagen |
| 0:24 | Riff | Gitarrenfigur ohne Gesang |
| 0:28 | Verse 2 | Abgewandelte Strophenmelodie |
| 0:36 | Chorus | Mehrstimmige Melodie kehrt zurück |
| 0:40 | Gitarren-Solo | Neue, hohe Gitarrenlinie |
| 0:48 | Riff | Wiederkehr der kurzen Figur |
| 0:52 | Breakdown | Nur Bass und Schlagzeug bleiben |
| 0:56 | Verse 3 | Eine Stimme über den Begleitakkorden |
| 1:04 | Chorus | Mehrstimmige Melodie zum dritten Mal |
| 1:08 | Riff | Figur leitet zum Orgel-Solo über |
| 1:12 | Orgel-Solo | Orgel übernimmt die Melodie |
| 1:20 | Ending | Gemeinsame Akzente und Schlussklang |

## Produktion

Das Skript im Entwicklungsprojekt arrangiert die Stimmen, legt Anschläge und Tonhöhen fest und mischt sie als Stereo-WAV. Verwendet wurden lokal installierte Apple-Klänge aus der Logic-Pro- und GarageBand-Mediathek. Die Gitarre stammt aus Vintage Strat, das Drumset aus SoCal und der Bass aus Fingerstyle Electric Bass. Die Orgel verwendet 60s Transistor Organ, die Stimmen Amanda Aa und Solo Tom Oh. Im Lernpaket liegen nur die fertigen Musikstücke. [Apple zur Verwendung der mitgelieferten Audioinhalte](https://support.apple.com/en-us/101908)

Zur erneuten Produktion im Projektordner auf dem Produktions-Mac mit Python 3, NumPy, FFmpeg und den lokal lizenzierten Bibliotheken ausführen.

```sh
python3 -B tools/song/render.py
```

Die verwendeten Ausschnitte innerhalb der lokalen Instrumentenbibliotheken hängen von der installierten Fassung ab. Zum Lernen ist keine Musiksoftware erforderlich.
