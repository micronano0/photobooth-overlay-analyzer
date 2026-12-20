# Photobooth Overlay Analyzer 1.0.1

## Overview

Overlay Analyzer is a native extension for Photobooth App 9.0.0.
It detects transparent photo areas in PNG templates, allows
graphical editing of their geometry and transfers the resulting
photo frames into existing Photobooth collages.

Manual rectangular and elliptical photo frames on background
images are also supported.

## Requirements

- Photobooth App 9.0.0.
- Linux with the systemd user service photobooth-app.service.
- Compatible Photobooth frontend bundles.
- OpenCV (cv2), NumPy, Pillow and FastAPI in the Photobooth
  Python environment.

The installer does not automatically install dependencies.

## Installation

Extract the release archive and open a terminal in the
extracted directory.

Run the following commands as the Photobooth user, without sudo:

```bash
bash install.sh --check
bash install.sh
```

The first command checks compatibility without installing
the plugin.

After installation, clear the browser cache and restart
the browser. Cookies, login information and local storage
may be retained.

Open the Photobooth administration interface, select
Plugins, activate OverlayAnalyzer and open the analyzer
using the "Analyzer starten" button.

Optional installer arguments:

- --python /path/to/venv/bin/python
- --data /path/to/photobooth-data

## Using Overlay Analyzer

### 1. Prepare a collage

Create a collage in Photobooth containing at least one
placeholder frame, or select an existing collage.

### 2. Prepare a template

Upload a PNG template using the Photobooth file manager
or select the included demonstration template.

Transparent areas in the PNG template are used to detect
the positions of the photo frames.

### 3. Analyze the template

Select the template in Overlay Analyzer.

Adjust the minimum area and overlap settings as required.

### 4. Edit photo frames

Detected frames can be moved, resized, rotated, disabled
or supplemented with additional manual frames.

Check the frame order and Z-order before saving.

Select the elliptical frame type to create manual
elliptical photo areas.

### 5. Transfer the result

Select the destination collage and save the changes.

Version 1.0.1 requests confirmation before replacing
existing filters or predefined images.

Cancel the operation if these settings should be retained.

Photobooth services are reloaded when saving changes.
Do not save changes during an active photo session.

Always perform a real photo session after modifying
a collage.

## Demonstration template

The included demonstration template is installed at:

userdata/overlayanalyzer/Photobooth-Testvorlage-Formen.png

Existing files are not overwritten.

No demonstration collage is created automatically.

The demonstration template remains available after
uninstalling the plugin.

## Updating

Uninstall the previous version using its corresponding
uninstallation script before installing the new version.

When several plugins are installed, observe the tested
uninstallation order described below.

Clear the browser cache and restart the browser after
updating.

## Uninstallation

```bash
bash uninstall.sh --check
bash uninstall.sh
```

Collages, configuration and images are retained.

Without the plugin, manually defined elliptical photo
areas are processed as rectangular photo areas again.

Clear the browser cache and restart the browser.

## Technical integration

Overlay Analyzer uses the existing authenticated
Photobooth administration interface.

No additional web server is required.

The installer checks the Photobooth version, dependencies
and known integration anchors.

Affected files and plugin directories are backed up under:

photobooth-data/backup/integration-*

The installer restarts the Photobooth service and attempts
to restore the previous state if installation fails.

Elliptical photo areas are supported through a runtime
extension of the collage merge process.

Collage modifications use the native configuration API,
including a backup of the previous configuration.

## Changes in version 1.0.1

- Shortened administration menu label to OverlayAnalyzer.
- Improved naming of detected photo areas.
- Added confirmation before replacing existing filters
  or predefined images.
- Improved installation and uninstallation patch handling.
- Compatibility tested with official Photobooth App 9.0.0.

## Compatibility and testing

Version 1.0.1 was tested with official Photobooth App 9.0.0
on Debian x86-64 using Python 3.11.2.

Installation in the separate original test environment
used a dedicated test installer.

Individual test results:

- 16 successful automated tests.
- 13 successful practical tests.

The previous version was also tested on Raspberry Pi 4
with ARM64 and Python 3.13.

Version 1.0.1 has not yet been retested on ARM64.

## Compatibility with other plugins

The following versions were successfully installed
and operated together:

1. OverlayAnalyzer 1.0.1
2. Photobooth Designer 0.12.3
3. Photobooth Live Collage Preview 1.0.1
4. Photobooth Capture Recovery 0.1.2

All 12 combined practical tests passed.

After uninstalling all four plugins in reverse installation
order, all 12 affected Photobooth program files were
restored byte-for-byte.

Other installation and uninstallation orders have not
been explicitly tested.

Each plugin remains an independent extension.
Installing all four plugins is not required.

## Limitations

This release targets Photobooth App 9.0.0 and its
known frontend bundles.

Compatibility must be checked again after updating
Photobooth.

Successful installation and HTTP checks do not replace
practical photo capture tests.
