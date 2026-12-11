import argparse
import json
import math
import cv2
import numpy as np
from PIL import Image


def analyze(filename, overlap=5, overrides=None,
            min_area_percent=0.5, excluded=None):

    excluded = set(excluded or [])

    if not 0 <= min_area_percent <= 100:
        raise ValueError("Ungueltige Mindestflaeche")
    overrides = overrides or {}
    image = Image.open(filename).convert("RGBA")
    alpha = np.asarray(image)[:, :, 3]

    mask = (alpha < 128).astype(np.uint8)

    count, labels, stats, centers = \
        cv2.connectedComponentsWithStats(mask, connectivity=4)

    results = []

    for i in range(1, count):
        x, y, w, h, area = map(int, stats[i])

        if area < max(1, image.width * image.height * min_area_percent / 100) or i in excluded:
            continue

        # Transparenter Außenbereich ist keine Fotofläche
        if x == 0 or y == 0 or \
           x + w == image.width or y + h == image.height:
            continue

        component = (labels == i).astype(np.uint8)

        contours, _ = cv2.findContours(
            component,
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE
        )

        contour = max(contours, key=cv2.contourArea)
        contour_area = cv2.contourArea(contour)
        perimeter = cv2.arcLength(contour, True)

        rect = cv2.minAreaRect(contour)
        rw, rh = rect[1]

        rectangularity = contour_area / max(rw * rh, 1)
        circularity = (
            4 * math.pi * contour_area /
            max(perimeter ** 2, 1)
        )

        aspect = max(rw, rh) / max(min(rw, rh), 1)
        shape = "freiform"
        angle = 0

        if rectangularity >= 0.90:
            shape = "quadrat" if aspect < 1.08 else "rechteck"

            if rectangularity < 0.985:
                shape = "abgerundetes_" + shape

        elif circularity >= 0.88 and aspect < 1.08:
            shape = "kreis"

        elif len(contour) >= 5:
            ellipse = cv2.fitEllipse(contour)
            ew, eh = ellipse[1]
            ellipse_area = math.pi * ew * eh / 4

            if abs(contour_area / max(ellipse_area, 1) - 1) < 0.06:
                shape = "oval"

        if shape in (
            "rechteck", "quadrat",
            "abgerundetes_rechteck",
            "abgerundetes_quadrat"
        ):
            a = rect[2]

            while a >= 45:
                a -= 90

            while a < -45:
                a += 90

            angle = int(round(-a))

        auto_angle = angle

        min_angle = rect[2]

        while min_angle >= 45:
            min_angle -= 90

        while min_angle < -45:
            min_angle += 90

        min_angle = int(round(-min_angle))

        override = overrides.get(str(i), {})
        mode = override.get("mode", "auto")

        if mode == "straight":
            angle = 0
        elif mode == "minimum":
            angle = min_angle
        elif mode == "manual":
            angle = int(override.get("angle", auto_angle))

        # Begrenzung nach ganzzahliger Drehung neu berechnen
        yy, xx = np.where(labels == i)

        points = np.column_stack((xx, yy)).astype(float)

        rad = math.radians(angle)

        rotation = np.array([
            [math.cos(rad), -math.sin(rad)],
            [math.sin(rad),  math.cos(rad)]
        ])

        rotated = points @ rotation.T

        low = rotated.min(axis=0)
        high = rotated.max(axis=0)

        center = ((low + high) / 2) @ rotation

        width = math.ceil(high[0] - low[0] + 1) + 2 * overlap
        height = math.ceil(high[1] - low[1] + 1) + 2 * overlap

        row = {
            "description": shape,
            "_region_id": i,
            "_auto_angle": auto_angle,
            "_minimum_angle": min_angle,
            "_mode": mode,
            "pos_x": int(round(center[0] - (width - 1) / 2)),
            "pos_y": int(round(center[1] - (height - 1) / 2)),
            "pos_z": 0,
            "width": width,
            "height": height,
            "rotate": angle,
            "predefined_image": None,
            "image_filter": "original"
        }

        if mode == "manual":
            for field in (
                "pos_x", "pos_y", "pos_z",
                "width", "height"
            ):
                value = override.get(field)
                if value is not None:
                    row[field] = int(value)

        results.append(row)

    results.sort(key=lambda r: (
        float(centers[r["_region_id"]][0]),
        float(centers[r["_region_id"]][1])
    ))

    return {
        "canvas_width": image.width,
        "canvas_height": image.height,
        "merge_definition": results
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("png")
    parser.add_argument("--overlap", type=int, default=5)
    args = parser.parse_args()

    print(json.dumps(
        analyze(args.png, args.overlap),
        indent=4,
        ensure_ascii=False
    ))
