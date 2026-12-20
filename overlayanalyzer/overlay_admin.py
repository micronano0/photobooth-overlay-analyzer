import tempfile
from pathlib import Path

from fastapi import APIRouter, HTTPException

from .analyzer import analyze
from .preview import create_preview

from fastapi import Depends


def require_plugin_enabled():
    from photobooth.container import container

    settings = container.config_service.get_current(
        "overlayanalyzer.overlayanalyzer", True
    )

    if not settings.get("common", {}).get("plugin_enabled", False):
        raise HTTPException(
            status_code=403,
            detail="Overlay Analyzer ist deaktiviert."
        )


router = APIRouter(
    prefix="/overlay-analyzer",
    tags=["admin", "overlay-analyzer"],
    dependencies=[Depends(require_plugin_enabled)]
)

ROOT = Path.cwd().resolve()

import photobooth

DEMO = (
    Path(photobooth.__file__).resolve().parent
    / "demoassets/userdata/frames"
)


def templates():
    files = set()

    for folder in (ROOT / "userdata", DEMO):
        if folder.exists():
            files.update(p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg"})

    return sorted(files, key=lambda p: p.name.lower())


def get_template(index):
    files = templates()

    if not 0 <= index < len(files):
        raise HTTPException(404, "Vorlage nicht gefunden")

    return files[index]


from pydantic import BaseModel, Field
from typing import Literal
import base64


class RotationOverride(BaseModel):
    shape: Literal["rectangle", "ellipse"] = "rectangle"
    mode: str = "auto"
    angle: int = Field(default=0, ge=-180, le=180)
    pos_x: int | None = Field(default=None, ge=0, le=50000)
    pos_y: int | None = Field(default=None, ge=0, le=50000)
    pos_z: int | None = Field(default=None, ge=0, le=1000)
    width: int | None = Field(default=None, ge=1, le=50000)
    height: int | None = Field(default=None, ge=1, le=50000)


class AnalysisRequest(BaseModel):
    background: bool = False
    manual_ids: list[int] = Field(default_factory=list)

    min_area_percent: float = Field(default=0.5, ge=0, le=100)
    excluded: list[int] = Field(default_factory=list)
    order: list[int] = Field(default_factory=list)
    overlap: int = Field(default=5, ge=0, le=100)
    overrides: dict[str, RotationOverride] = Field(default_factory=dict)


def design_result(filename, request):
    from PIL import Image
    if request.background:
        with Image.open(filename) as image:
            result = dict(canvas_width=image.width, canvas_height=image.height, merge_definition=[])
    else:
        result = analyze(filename, request.overlap,
            overrides={k:v.model_dump() for k,v in request.overrides.items()},
            min_area_percent=request.min_area_percent, excluded=request.excluded)
    rows = result["merge_definition"]
    for i in dict.fromkeys(request.manual_ids):
        if i >= 0:
            raise HTTPException(400, "Ungueltige manuelle ID")
        if i in request.excluded:
            continue
        v = request.overrides.get(str(i))
        if not v or any(getattr(v,k) is None for k in ("pos_x","pos_y","pos_z","width","height")):
            raise HTTPException(400, "Manuelle Geometrie fehlt")
        rows.append(dict(description=("kreis" if v.width == v.height else "oval") if v.shape == "ellipse" else "rechteck", _shape=v.shape, _region_id=i, _mode="manual", _auto_angle=0,
            _minimum_angle=0, rotate=v.angle, predefined_image=None, image_filter="original",
            **{k:getattr(v,k) for k in ("pos_x","pos_y","pos_z","width","height")}))
    positions = {i:n for n,i in enumerate(request.order)}
    rows.sort(key=lambda r:positions.get(r["_region_id"],len(positions)))
    return result


@router.post("/calculate/{index}")
def calculate_template(index: int, request: AnalysisRequest):
    filename = get_template(index)

    overrides = {
        key: value.model_dump()
        for key, value in request.overrides.items()
    }

    result = design_result(filename, request)
    with tempfile.TemporaryDirectory() as folder:
        output = Path(folder) / "preview.png"
        if request.background:
            from PIL import Image
            Image.open(filename).convert("RGB").save(output)
        else:
            create_preview(filename, str(output), request.overlap,
                overrides=overrides, order=request.order,
                min_area_percent=request.min_area_percent,
                excluded=request.excluded, draw_frames=False)
        result["preview"] = base64.b64encode(output.read_bytes()).decode("ascii")

    result["template_sha256"] = template_hash(filename)
    result["template_path"] = str(filename.resolve())

    return result


# Collagenkonfiguration

import json

PHOTOBOOTH_CONFIG = (
    ROOT / "config/config.json"
)


@router.get("/collages")
def list_collages():
    config = json.loads(
        PHOTOBOOTH_CONFIG.read_text(encoding="utf-8")
    )

    available = templates()
    collages = []

    for index, collage in enumerate(
        config["actions"]["collage"]
    ):
        processing = collage.get("processing", {})

        overlay = processing.get("canvas_img_front_file")
        enabled = processing.get("canvas_img_front_enable", False)

        template_id = None

        if overlay and enabled:
            for i, path in enumerate(available):
                try:
                    if get_overlay_path(path) == overlay:
                        template_id = i
                        break
                except ValueError:
                    continue

        collages.append({
            "id": index,
            "name": collage.get(
                "name", collage.get("description", "?")
            ),
            "canvas_width": processing.get("canvas_width"),
            "canvas_height": processing.get("canvas_height"),
            "overlay_enabled": enabled,
            "background_enabled": processing.get("canvas_img_background_enable", False),
            "background_file": processing.get("canvas_img_background_file"),
            "overlay_file": overlay,
            "template_id": template_id,
            "photo_count": len(
                processing.get("merge_definition", [])
            ),
            "merge_definition": processing.get(
                "merge_definition", []
            )
        })

    return collages


# Vorlagenpfade

from .collage_update import prepare_update


def get_overlay_path(filename):
    filename = filename.resolve()

    # Benutzerdateien
    try:
        relative = filename.relative_to(
            (ROOT / "userdata").resolve()
        )
        return (Path("userdata") / relative).as_posix()
    except ValueError:
        pass

    # Mitgelieferte Photobooth-Vorlagen
    try:
        relative = filename.relative_to(
            DEMO.parent.resolve()
        )
        return (
            Path("userdata/demoassets") / relative
        ).as_posix()
    except ValueError:
        pass

    raise ValueError(
        "Vorlage liegt ausserhalb der Photobooth-Verzeichnisse."
    )


@router.get("/templates/details")
def list_template_details():
    return [
        {
            "id": i,
            "name": p.name,
            "path": str(p.resolve()),
            "overlay_file": get_overlay_path(p)
        }
        for i, p in enumerate(templates())
    ]


@router.get("/status")
def analyzer_status():
    return {
        "name": "Overlay Analyzer",
        "version": "1.0.1",
        "integration": "native",
        "status": "ready"
    }


# Native Collagenuebernahme

import hashlib

from threading import Lock
from photobooth.routers.auth_dependencies_bearer import oauth2_scheme

_save_lock = Lock()


def template_hash(filename):
    return hashlib.sha256(filename.read_bytes()).hexdigest()


# Automatische Collagenzuordnung

import os
from .photobooth_api import get_config, update_config


def matching_collages(config, overlay_file):

    return [
        (index, collage)
        for index, collage in enumerate(
            config["actions"]["collage"]
        )
        if collage["processing"].get("canvas_img_front_enable")
        and collage["processing"].get("canvas_img_front_file")
            == overlay_file
    ]


class AutomaticSaveRequest(AnalysisRequest):
    template_path: str
    template_sha256: str
    expected_collages: list[int]
    targets: dict[int, str]
    replacement_confirmation: str | None = None


@router.post("/collages/save-all")
def save_all_collages(
    request: AutomaticSaveRequest,
    token: str = Depends(oauth2_scheme)
):
    try:
        with _save_lock:

            available = {
                str(p.resolve()): p for p in templates()
            }

            filename = available.get(request.template_path)

            if filename is None:
                raise ValueError("Vorlage nicht gefunden.")

            if template_hash(filename) != request.template_sha256:
                raise ValueError(
                    "Vorlage veraendert. Bitte erneut analysieren."
                )

            overlay_file = get_overlay_path(filename)

            config = get_config(token)

            matches = list(enumerate(config["actions"]["collage"])) if request.background else matching_collages(config, overlay_file)

            if not matches:
                raise ValueError(
                    "Dieses PNG wird noch in keiner Collage verwendet."
                )

            if [i for i, c in matches] != request.expected_collages:
                raise ValueError(
                    "Collagenzuordnung veraendert. Bitte Seite neu laden."
                )

            matches = [
                (i, c) for i, c in matches
                if request.targets.get(i) == c["name"]
            ]

            if not matches or len(matches) != len(request.targets):
                raise ValueError(
                    "Ausgewaehlte Collagen nicht eindeutig zugeordnet."
                )

            result = design_result(filename, request)

            if request.order:
                positions = {
                    region: i
                    for i, region in enumerate(request.order)
                }

                result["merge_definition"].sort(
                    key=lambda row: positions.get(
                        row["_region_id"], len(positions)
                    )
                )

            protected = []

            for index, collage in matches:
                rows = collage["processing"].get("merge_definition", [])
                filters = any(
                    r.get("image_filter", "original") != "original"
                    for r in rows
                )
                predefined = any(r.get("predefined_image") for r in rows)

                if filters or predefined:
                    protected.append({
                        "name": collage["name"],
                        "filters": filters,
                        "predefined": predefined
                    })

            confirmation = hashlib.sha256(
                json.dumps(
                    {
                        "config": config,
                        "request": request.model_dump(
                            exclude={"replacement_confirmation"}
                        )
                    },
                    sort_keys=True,
                    ensure_ascii=False
                ).encode("utf-8")
            ).hexdigest()

            if protected and request.replacement_confirmation != confirmation:
                return {
                    "success": False,
                    "confirmation_required": True,
                    "confirmation": confirmation,
                    "protected": protected
                }

            updated = config
            names = []
            changed_names = []

            for index, collage in matches:

                name = collage["name"]

                updated, changes = prepare_update(
                    updated,
                    name,
                    overlay_file,
                    result, background=request.background,
                    allow_replace=bool(protected)
                )

                names.append(name)

                if changes:
                    changed_names.append(name)

            if not changed_names:
                return {
                    "success": True,
                    "changed": False,
                    "collages": names,
                    "message": "Keine Aenderungen erforderlich."
                }

            if template_hash(filename) != request.template_sha256:
                raise ValueError(
                    "Vorlage zwischenzeitlich veraendert."
                )

            if get_config(token) != config:
                raise ValueError(
                    "Konfiguration zwischenzeitlich veraendert."
                )

            backup_dir = (
                ROOT / "backup/overlayanalyzer"
            )

            backup_dir.mkdir(
                parents=True,
                exist_ok=True,
                mode=0o700
            )

            backup_file = backup_dir / "config_previous.json"
            temporary = backup_dir / "config_previous.tmp"

            fd = os.open(
                temporary,
                os.O_WRONLY | os.O_CREAT | os.O_TRUNC,
                0o600
            )

            with os.fdopen(fd, "wb") as file:
                file.write(PHOTOBOOTH_CONFIG.read_bytes())

            os.replace(temporary, backup_file)

            if get_config(token) != config:
                raise ValueError(
                    "Konfiguration zwischenzeitlich veraendert."
                )

            update_config(
                token,
                updated,
                reload=True
            )

            verified = get_config(token) == updated

            return {
                "success": verified,
                "changed": True,
                "verified": verified,
                "collages": names,
                "changed_collages": changed_names,
                "backup": str(backup_file),
                "message": (
                    (
                        "Collage erfolgreich gespeichert."
                        if len(changed_names) == 1 else
                        f"{len(changed_names)} Collagen erfolgreich gespeichert."
                    )
                    if verified else
                    "Gespeicherte Konfiguration weicht ab."
                )
            }

    except ValueError as error:
        raise HTTPException(400, str(error)) from error
