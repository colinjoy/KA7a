# Hörbeispiele

Die Offline-Fassung verwendet Stereo-WAV mit 44,1 kHz und 16 Bit. Die Webfassung liefert dieselben 24 Aufnahmen als MP3 aus. Der Projektbefehl `npm run encode` verwendet FFmpeg mit LAME VBR 2 und Xing-Metadaten für die Positionssuche. Die Musikvideos werden direkt von YouTube geladen und sind in keinem Archiv enthalten.

| Nr. | Hörbeispiel |
| --- | --- |
| 01 | E-Gitarre mit verzerrtem Klang |
| 02 | E-Bass, mit den Fingern gezupft |
| 03 | Klavier |
| 04 | Rock-Groove des Drumsets |
| 05 | Bassdrum |
| 06 | Snaredrum |
| 07 | Geschlossene Hi-Hat |
| 08 | Hohes Hängetom |
| 09 | Tiefes Standtom |
| 10 | Crashbecken |
| 11 | Ridebecken · Schlag auf die Kuppe |
| 12 | E-Gitarrenriff, dreimal gleich gespielt |
| 13 | E-Gitarrensolo mit wechselnder Melodie |
| 14 | E-Gitarre, E-Bass und Drumset |
| 15 | Klavier und E-Bass |
| 16 | Klatschen |
| 17 | Stampfen |
| 18 | Patschen auf den Oberschenkel |
| 19 | Schnipsen |
| 20 | Streichquartett |
| 21 | Dieselbe Melodie in der Rockband |
| 22 | Stromauf · fünf Einsätze und 15 Formteile |
| 23 | Bandprobe · fünf Einsätze in anderer Reihenfolge |

[Zeitmarken, Hörbelege und Produktionshinweise für 22 und 23](STROMAUF.md)

## Quellen und Lizenzen

- **22 und 23** sind eigene Kompositionen mit lokal installierten Logic-Pro- und GarageBand-Instrumenten. [Quellen und Hinweise zur Nutzung der fertigen Mischungen](STROMAUF.md)

- **01, 12–14, 21 und form.wav** verwenden das FreePats-Instrument FSBS Electric Guitar Distorted #2 (2022-09-11). Die Töne stammen von einer Fender-E-Gitarre, aufgenommen am Stegtonabnehmer und durch einen Verstärker und Effekte bearbeitet. [FreePats · CC0](https://freepats.zenvoid.org/ElectricGuitar/distorted-electric-guitar.html)
- **02, 14, 15, 21 und form.wav** verwenden den Finger Bass YR (2019-09-30). Andrea Biasior nahm die Töne auf einem Yamaha-RBX-E-Bass auf. [FreePats · CC0](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html)
- **03, 15 und form.wav** verwenden Upright Piano KW (2022-02-21), ein von Gonzalo und Roberto in Stereo aufgenommenes akustisches Kawai-Klavier. [FreePats · CC0](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html)
- **04, 14, 21 und form.wav** verwenden Big Rusty Drums von Karoryfer Samples, ein akustisches Schlagzeug aus den 1980er-Jahren. Die WAV-Ausgabe von Audizer kombiniert die Nahmikrofone mit den Overheads. Der Groove nutzt drei Anschlagstärken, das kurze Tom-Fill am Ende wechselt vom Hängetom zum Standtom. [Karoryfer Samples](https://shop.karoryfer.com/pages/free-big-rusty-drums) · [Audizer · CC0](https://audizer.com/free-drum-kits/big-rusty/)
- **05–11** · Drum samples provided by DrumGizmo.org. [DRSKit](https://drumgizmo.org/wiki/doku.php?id=kits:drskit) von Lars Muldjord und Bent Bisballe Nyeng, Instrumente von Jes Eiler (DRSDrums), SFZ-Fassung von kinwie, [Stereo-Mix von Audizer](https://audizer.com/free-drum-kits/drs-kit/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Einzelne Schläge ausgewählt, Anfang und Ausklang geschnitten, Frequenzgang und Pegel angepasst und für die Website als MP3 kodiert. Die geschlossene Hi-Hat wird mit der Stockspitze gespielt. Beim Ride ist die Kuppe zu hören.
- **16, 17 und 19** · [Body Percussion, sfzinstruments · CC0](https://github.com/sfzinstruments/body_percussion/tree/4ac9d8966679c648b62fa10a188179e186b97f24). Stereoaufnahmen mit 24 Bit und 44,1 kHz. Beim Klatschen erklingen zwei verschiedene Aufnahmen um 9 ms versetzt. Die zweite, hellere Aufnahme ist leiser. Stampfen und Fingerschnipsen sind vollständige Einzelaufnahmen mit abgesenktem Tieftonrumpeln.
- **18** · Ein Schlag auf ein Jeansbein aus „pat_down_jeans_legs.wav“ von daboy291. [Freesound · CC0](https://freesound.org/people/daboy291/sounds/138079/). Ausschnitt aus der MP3-Vorschau mit dem Rascheln des Stoffes. Der kurze, trockene Schlag wurde im Bass bereinigt und mit einem Stereo-Nachhall ergänzt. Die Faltung verwendet dafür nur den Ausklang einer Klatschaufnahme aus der oben genannten Bibliothek, ohne deren Anschlag.
- **20** verwendet GeneralUser GS 2.0.3 von S. Christian Collins. Die SoundFont-Lizenz gestattet Musikproduktion und Verwendung in Softwareprojekten. Der Autor erläutert in seiner Lizenz die Herkunft der enthaltenen Samples. [Projektseite von GeneralUser GS](https://www.schristiancollins.com/generaluser) · [Lizenztext v2.0](GENERALUSER-LICENSE.txt)
- Das Rendering verwendet TinySoundFont von Bernhard Schelling. [TinySoundFont · MIT](https://github.com/schellingb/TinySoundFont/blob/a3621a19c6504885cd9583e6e26c35bc954fc8ec/LICENSE)

## Audiodateien neu erzeugen

Zur Wiedergabe im Web genügen die mitgelieferten MP3-Dateien. Die folgenden Schritte betreffen nur die lokale Produktion der WAV-Originale. Die folgenden Befehle benötigen Python 3, FFmpeg, einen C-Compiler und Internetzugang für die Quelldateien. Führe sie im Projektordner aus.

```sh
audio_work=$(mktemp -d)
curl -fLS https://raw.githubusercontent.com/schellingb/TinySoundFont/a3621a19c6504885cd9583e6e26c35bc954fc8ec/tsf.h -o "$audio_work/tsf.h"
cc -std=c99 -O2 -I "$audio_work" audio/render.c -o "$audio_work/render" -lm
```

### Hörbeispiele 01–04 und 12–15

Der Generator verwendet NumPy und die entpackten SF2- und WAV-Quellen. Er kombiniert die einzelnen Instrumentalspuren, schneidet die Anschläge am Anfang und gleicht die Pegel ab.

```sh
curl -fLS https://github.com/freepats/electric-guitar-FSBS-dist2/releases/download/2022-09-11/EGuitarFSBS-dist2-SF2-20220911.7z -o "$audio_work/guitar.7z"
curl -fLS https://github.com/freepats/electric-bass-YR/releases/download/2019-09-30/FingerBassYR-SF2-20190930.7z -o "$audio_work/bass.7z"
curl -fLS https://freepats.zenvoid.org/Piano/UprightPianoKW/UprightPianoKW-SF2-20220221.7z -o "$audio_work/piano.7z"
curl -fLS https://audizer.com/sample-packs/big-rusty-wav.zip -o "$audio_work/drums.zip"

for source in guitar bass piano; do
  bsdtar -xf "$audio_work/$source.7z" -C "$audio_work"
done
bsdtar -xf "$audio_work/drums.zip" -C "$audio_work"
python3 -B audio/generate_recorded.py "$audio_work/render" \
  "$audio_work/EGuitarFSBS-dist2 SF2-20220911/EGuitarFSBS-dist2 bridge 20220911.sf2" \
  "$audio_work/FingerBassYR SF2-20190930/FingerBassYR 20190930.sf2" \
  "$audio_work/UprightPianoKW-SF2-20220221/UprightPianoKW-20220221.sf2" \
  "$audio_work/Big Rusty - Audizer Free Drum Kit"
```

### Einzelklänge 05–11 und 16–19

Für alle elf Einzelklänge genügen NumPy, FFmpeg und die folgenden Aufnahmen. Bei den Körperklängen bleibt der natürliche Ausklang erhalten, auch wenn der nächste Schlag bereits beginnt. Die Tonhöhe bleibt unverändert. Die Körperklänge werden ohne Dynamikkompressor wiedergegeben.

```sh
curl -fLS https://audizer.com/sample-packs/drs-kit-wav.zip -o "$audio_work/drs.zip"
bsdtar -xf "$audio_work/drs.zip" -C "$audio_work"
curl -fLS https://codeload.github.com/sfzinstruments/body_percussion/zip/4ac9d8966679c648b62fa10a188179e186b97f24 -o "$audio_work/body.zip"
bsdtar -xf "$audio_work/body.zip" -C "$audio_work"
curl -fLS https://cdn.freesound.org/previews/138/138079_1839281-hq.mp3 -o "$audio_work/138079_1839281.mp3"
python3 -B audio/generate_hits.py "$audio_work"
npm run encode
```

### Hörbeispiel 20

```sh
curl -fLS https://raw.githubusercontent.com/mrbumpy409/GeneralUser-GS/684543d5e5efaef08d02be50dcda8d552478fa60/GeneralUser-GS.sf2 -o "$audio_work/GeneralUser-GS.sf2"
```

Für die Neuberechnung des Streichquartetts übergib diese Datei wie unten beschrieben.

## Rock-Songform

[form.wav](form.wav) ist ein eigens komponiertes Instrumentalstück mit E-Gitarre, E-Bass, Klavier und Drumset. Das Stück verwendet die oben genannten Aufnahmen von FreePats und Karoryfer Samples. Das Tempo beträgt 120 Schläge pro Minute im 4/4-Takt. Die beiden Strophen verwenden dasselbe tiefe, kurz gespielte Gitarrenmotiv. In den Refrains kehrt eine höher gespielte Gitarrenmelodie wieder. Der Schlussrefrain spielt diese Melodie zweimal.

| Beginn | Abschnitt | Hörmerkmal |
| --- | --- | --- |
| 0 s | Intro | Die E-Gitarre beginnt allein. |
| 4 s | Strophe | Kurze tiefe Gitarrentöne über Bass und Hi-Hat. |
| 12 s | Refrain | Hohe Gitarrenmelodie mit Klavierakkorden und Ridebecken. |
| 16 s | Strophe | Das tiefe Gitarrenmotiv kehrt zurück. |
| 24 s | Refrain | Die hohe Melodie kehrt zurück. |
| 28 s | Bridge | Das Klavier spielt gebrochene Akkorde. Einzelne Trommelschläge setzen Akzente. |
| 32 s | Refrain | Die hohe Melodie erklingt zweimal. |
| 40 s | Outro | Das Gitarrenmotiv aus dem Intro führt zum Schlussakkord. |

Um `form.wav` neu zu erzeugen, verwende dieselben vier Quellen wie für die Beispiele 01–15.

```sh
python3 -B audio/generate_form.py "$audio_work/render" \
  "$audio_work/EGuitarFSBS-dist2 SF2-20220911/EGuitarFSBS-dist2 bridge 20220911.sf2" \
  "$audio_work/FingerBassYR SF2-20190930/FingerBassYR 20190930.sf2" \
  "$audio_work/UprightPianoKW-SF2-20220221/UprightPianoKW-20220221.sf2" \
  "$audio_work/Big Rusty - Audizer Free Drum Kit"
```

## Dieselbe Melodie in zwei Besetzungen

| Nr. | Besetzung | Worauf du beim Hören achten kannst |
| --- | --- | --- |
| 20 | Streichquartett mit zwei Violinen, Viola und Violoncello | Die erste Violine führt die Melodie. Ihre Töne gehen weich ineinander über, werden auf den Höhepunkten kräftiger und an den Phrasenenden sanfter. Die anderen drei Instrumente spielen überwiegend lange, gestrichene Begleitstimmen. |
| 21 | Rockband mit E-Gitarre, E-Bass und Drumset | Die verzerrte E-Gitarre setzt die Töne schärfer an und lässt zwischen ihnen öfter Platz. E-Bass und Bassdrum geben der Begleitung einen festen Puls. Die Snare betont in den meisten Takten die Zählzeiten 2 und 4. |

Die Melodie verwendet in beiden Fassungen dieselben 31 Tonhöhen in derselben Reihenfolge mit denselben Einsatzzeiten bei 120 Schlägen pro Minute. Klangfarben, Artikulation und Begleitstimmen ändern sich. Das Quartett verwendet GeneralUser GS. Die Rockband nutzt die oben genannten Aufnahmen von FreePats und Karoryfer Samples.

Der folgende Befehl erzeugt `21.wav`. Ergänze `--quartet-soundfont "$audio_work/GeneralUser-GS.sf2"`, um auch das Streichquartett zu erzeugen.

```sh
python3 -B audio/generate_comparison.py "$audio_work/render" \
  "$audio_work/EGuitarFSBS-dist2 SF2-20220911/EGuitarFSBS-dist2 bridge 20220911.sf2" \
  "$audio_work/FingerBassYR SF2-20190930/FingerBassYR 20190930.sf2" \
  "$audio_work/Big Rusty - Audizer Free Drum Kit"
```
