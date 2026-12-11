# Overlay Analyzer & Collage Designer 1.0.0

Native Erweiterung für Photobooth-App 9.0.0: transparente PNG-Fotoflächen erkennen, grafisch bearbeiten und in bestehende Collagen übernehmen. Unterstützt auch manuelle Rechtecke und Ellipsen auf Hintergrundbildern.

## Installation
Linux mit systemd-Benutzerdienst `photobooth-app.service`, Photobooth 9.0.0 und kompatiblen Frontend-Bundles. Python-Abhängigkeiten: OpenCV (cv2), NumPy, Pillow, FastAPI in der Photobooth-Umgebung. Als Photobooth-Benutzer, ohne sudo, im entpackten Verzeichnis:

```bash
bash install.sh --check
bash install.sh
```

Browser mit Strg+F5 aktualisieren. Unter Plugins → Overlay Analyzer aktivieren und „Analyzer starten“ wählen. Optionale Parameter: `--python /pfad/zur/venv/bin/python --data /pfad/photobooth-data`.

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
RC1: x86-64/Python 3.11 auf fbox, Installation, Fotoaufnahme, Deinstallation und Neuinstallation erfolgreich. RC2: ARM64/Python 3.13 auf Raspberry Pi 4, praktische Funktion und Installationszyklus erfolgreich; automatische Python-Erkennung und Verzeichniserstellung getestet. Version 1.0.0 wurde auf raspibox (ARM64) und chrimibox (x86-64) installiert. Die HTTP-Prüfung des Installers ersetzt keinen praktischen Fototest.

## Lizenz
MIT – Copyright (c) 2026 micronano0. Inoffizielle Erweiterung; siehe [Original-Lizenzhinweise](THIRD_PARTY_NOTICES.md).

[Deutsches Handbuch](docs/Handbuch-DE.docx)

Die Prüfsumme im Handbuch bezieht sich auf das ursprüngliche getestete Installations-ZIP, nicht auf dieses erweiterte Repository-Archiv.
