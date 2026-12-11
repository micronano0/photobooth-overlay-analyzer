from copy import deepcopy


GEOMETRY_FIELDS = (
    "pos_x",
    "pos_y",
    "pos_z",
    "width",
    "height",
    "rotate"
)


def prepare_update(config, collage_name, overlay_file, result, background=False):

    updated = deepcopy(config)

    matches = [
        c for c in updated["actions"]["collage"]
        if c.get("name") == collage_name
    ]

    if len(matches) != 1:
        raise ValueError("Collage nicht eindeutig gefunden.")

    processing = matches[0]["processing"]
    original = deepcopy(processing)

    old_rows = processing.get("merge_definition", [])
    new_rows = result["merge_definition"]

    if not new_rows:
        raise ValueError("Keine aktiven Fotoflaechen vorhanden.")

    for row in old_rows:
        if row.get("predefined_image"):
            raise ValueError(
                "Collage enthaelt vordefinierte Bilder."
            )

        if row.get("image_filter", "original") != "original":
            raise ValueError(
                "Collage enthaelt individuelle Bildfilter."
            )

    definitions = []

    for index, row in enumerate(new_rows, start=1):

        definition = {
            "description": f"Bild{index}" + (" [ellipse]" if row.get("_shape") == "ellipse" else ""),
            "predefined_image": None,
            "image_filter": "original"
        }

        for field in GEOMETRY_FIELDS:
            definition[field] = row[field]

        if min(definition["pos_x"], definition["pos_y"]) < 0:
            raise ValueError("X und Y muessen mindestens 0 sein.")
        definitions.append(definition)

    processing["canvas_width"] = result["canvas_width"]
    processing["canvas_height"] = result["canvas_height"]

    if background:
        processing["canvas_img_background_enable"] = True
        processing["canvas_img_background_file"] = overlay_file
        processing["canvas_img_front_enable"] = False
    else:
        processing["canvas_img_front_enable"] = True
        processing["canvas_img_front_file"] = overlay_file

    processing["merge_definition"] = definitions

    changes = {}

    for key in processing:
        if original.get(key) != processing[key]:
            changes[key] = {
                "before": original.get(key),
                "after": processing[key]
            }

    return updated, changes
