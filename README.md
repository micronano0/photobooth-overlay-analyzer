# Photobooth Overlay Analyzer 1.0.1

[Deutsches Handbuch](HANDBUCH_DE.md) | [English manual](MANUAL_EN.md)

Native Erweiterung für Photobooth-App 9.0.0: transparente PNG-Fotoflächen erkennen, grafisch bearbeiten und in bestehende Collagen übernehmen. Unterstützt auch manuelle Rechtecke und Ellipsen auf Hintergrundbildern.

## Installation
Linux mit systemd-Benutzerdienst `photobooth-app.service`, Photobooth 9.0.0 und kompatiblen Frontend-Bundles. Python-Abhängigkeiten: OpenCV (cv2), NumPy, Pillow, FastAPI in der Photobooth-Umgebung. Als Photobooth-Benutzer, ohne sudo, im entpackten Verzeichnis:

```bash
bash install.sh --check
bash install.sh
```

Browser-Cache leeren und Browser neu starten. Unter Plugins → OverlayAnalyzer aktivieren und „Analyzer starten“ wählen. Optionale Parameter: `--python /pfad/zur/venv/bin/python --data /pfad/photobooth-data`.

## Bedienung
1. Eine Collage in Photobooth anlegen (mindestens einen Platzhalterrahmen) oder eine vorhandene Collage verwenden.
2. PNG-Vorlage im Photobooth-Dateimanager bereitstellen oder die mitgelieferte Demovorlage wählen.
3. Vorlage im Analyzer auswählen. Transparente Innenflächen werden automatisch erkannt. Überlappung und Mindestfläche einstellen.
4. Rahmen verschieben, skalieren, drehen, deaktivieren oder neu anlegen. Reihenfolge und Z-Ebene kontrollieren. Für manuelle Ellipsen den entsprechenden Rahmentyp wählen.
5. Zielcollage auswählen und Änderungen speichern. Anschließend eine echte Fotoserie testen. Beim Speichern werden die Photobooth-Dienste neu geladen; nicht während einer Fotosession speichern.

Die Demovorlage liegt unter `userdata/overlayanalyzer/Photobooth-Testvorlage-Formen.png`. Vorhandene Dateien werden nicht überschrieben. Es wird keine Beispielcollage automatisch angelegt.

## Deinstallation
```bash
bash uninstall.sh --check
bash uninstall.sh
```
Collagen, Konfiguration und Bilder bleiben erhalten. Manuelle elliptische Fotoflächen werden ohne Plugin wieder rechteckig verarbeitet.

## Technik und Grenzen
Der Installer prüft Version, Abhängigkeiten und bekannte Patch-Anker. Er sichert betroffene Dateien und Pluginordner unter `photobooth-data/backup/integration-*`, startet den Dienst neu und versucht bei Fehlern eine Wiederherstellung. Andere Anpassungen außerhalb der Patch-Anker bleiben erhalten. Keine automatische Installation von Abhängigkeiten.

Die Integration ergänzt den bestehenden geschützten Admin-Router, die Admin-Route und die Konfigurationsseite. Sie verwendet die bestehende Anmeldung, keinen separaten Webserver. Ellipsen werden über eine Laufzeiterweiterung des Collage-Merge-Schritts verarbeitet. Änderungen an Collagen erfolgen über die native Konfigurations-API mit Sicherung der vorherigen Konfiguration. Die Integration ist an die bekannten Bundles von 9.0.0 gebunden; nach Photobooth-Updates ist eine erneute Kompatibilitätsprüfung erforderlich.

## Teststand
Version 1.0.1 wurde mit der offiziellen Photobooth-App 9.0.0 unter Debian x86-64 und Python 3.11.2 getestet. Die Installation im separaten Original-Testsystem erfolgte über einen Testinstaller. Die Vorgängerversion wurde zusätzlich auf Raspberry Pi 4 mit ARM64/Python 3.13 getestet. Ein erneuter ARM64-Test der Version 1.0.1 steht noch aus.

## Neuerungen in Version 1.0.1

- Verkürzte Menübezeichnung: OverlayAnalyzer.
- Verbesserte Benennung erkannter Bildflächen.
- Sicherheitsabfrage vor dem Überschreiben vorhandener Filter
  oder vordefinierter Bilder.
- Verbesserte Patch-Verarbeitung bei Installation und Deinstallation.
- Kompatibilität mit der offiziellen Photobooth-App 9.0.0.

## Testergebnisse

- 16 erfolgreiche automatisierte Einzeltests.
- 13 erfolgreiche praktische Einzeltests.
- Erfolgreiche gemeinsame Installation und Nutzung mit:
  - Photobooth Designer 0.12.3
  - Photobooth Live Collage Preview 1.0.1
  - Photobooth Capture Recovery 0.1.2
- 12 erfolgreiche gemeinsame Praxistests aller vier Plugins.
- Bytegenaue Wiederherstellung aller zwölf betroffenen
  Photobooth-Programmdateien nach vollständiger Deinstallation.

## Verwendung mehrerer Plugins

Getestete Installationsreihenfolge:

1. OverlayAnalyzer
2. Designer
3. Live Collage
4. Capture Recovery

Die Deinstallation wurde in umgekehrter Reihenfolge geprüft.
Andere Reihenfolgen sind nicht ausdrücklich getestet.

Alle Plugins bleiben eigenständige Erweiterungen.
Eine gemeinsame Installation ist nicht erforderlich.

## Aktualisierung

Eine vorhandene ältere Version sollte zunächst mit ihrem
zugehörigen Deinstallationsskript entfernt werden.
Anschließend kann die neue Version installiert werden.

Bei mehreren installierten Plugins ist die getestete
Deinstallationsreihenfolge zu beachten.

Nach Installation, Aktualisierung oder Deinstallation
den Browser-Cache leeren und den Browser neu starten.
Cookies und Benutzereinstellungen können erhalten bleiben.

## Lizenz

MIT – Copyright (c) 2026 micronano0.

Siehe [LICENSE](LICENSE) und [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Dies ist eine eigenstaendige, inoffizielle Erweiterung der Photobooth-App.
