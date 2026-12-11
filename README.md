# Overlay Analyzer & Collage Designer 1.0.0

An independent, unofficial extension for [Photobooth-App](https://github.com/photobooth-app/photobooth-app) **9.0.0**. Detect transparent photo openings in PNG overlays, edit photo frames visually and transfer them into existing collages.

[Deutsch](README.de.md) · [German manual](docs/Handbuch-DE.docx) · [Changelog](CHANGELOG.md)

![Overlay Analyzer preview (German UI, RC2)](docs/screenshots/analyzer.webp)

## Features

- Automatic detection of enclosed transparent areas, including rotated rectangles, circles, ovals and irregular shapes.
- Adjustable overlap and minimum area; visual positioning, resizing, rotation, ordering and layer control.
- Manual rectangular and elliptical frames; foreground overlays and background images.
- Integration with the existing authenticated admin interface, without a separate web server.
- Included five-shape PNG demo, installation checks, backups and uninstall support.

## Requirements

Linux, Photobooth-App **9.0.0**, compatible frontend bundles, and the systemd user service `photobooth-app.service`. OpenCV (cv2), NumPy, Pillow and FastAPI must already be available in the Photobooth Python environment. Other versions and Windows are not supported by this release.

## Installation

Download and extract the repository ZIP. Open a terminal in the extracted directory as the Photobooth user (no sudo):

```bash
bash install.sh --check
bash install.sh
```

Refresh the browser (Ctrl+F5). Enable Overlay Analyzer in the plugin configuration and click **Analyzer starten**.

![Start button (German UI)](docs/screenshots/start.webp)

Optional installer arguments: `--python /path/to/venv/bin/python --data /path/to/photobooth-data`.

## Usage

1. Create a collage with at least one placeholder frame or select an existing collage.
2. Upload a template through the Photobooth file manager or use the supplied demo.
3. Select the template in the analyzer and adjust overlap and minimum area.
4. Move, resize, rotate, reorder, disable or add frames. Check layer order.
5. Select the target collage and save. For foreground mode, the PNG must already be assigned as the collage foreground. Test a real photo sequence before an event.

Saving reloads Photobooth services; do not save during an active session. The demo is copied to `userdata/overlayanalyzer/Photobooth-Testvorlage-Formen.png` without overwriting an existing file. No demo collage is created automatically.

## Uninstall

```bash
bash uninstall.sh --check
bash uninstall.sh
```

Existing images, collages and configuration are retained. Manual elliptical frames revert to rectangular processing without the extension.

## Integration and limitations

The installer checks the version, dependencies and patch anchors, backs up affected files under `photobooth-data/backup/integration-*`, restarts the service and attempts rollback on failure. Collage changes use the native configuration API with a backup of the previous configuration. The integration modifies installed frontend and router files and is tied to known 9.0.0 bundles. Recheck compatibility after upstream updates. Dependencies are not installed automatically.

## Testing

RC1 was tested on x86-64/Python 3.11 (fbox); RC2 was tested on Raspberry Pi 4 ARM64/Python 3.13 (raspibox), including practical use and uninstall/reinstall. Final 1.0.0 installation was confirmed on raspibox and chrimibox. Installer HTTP checks do not replace a real photo test.

The German manual documents the original tested installation ZIP; its checksum does not refer to this expanded repository archive.

## License

MIT – Copyright (c) 2026 micronano0. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for upstream attribution. This project is not an official Photobooth-App release.
