import argparse
import cv2
import numpy as np
from PIL import Image
from .analyzer import analyze


def create_preview(filename, output, overlap=5, overrides=None, order=None,
                   min_area_percent=0.5, excluded=None, draw_frames=True):
    image = Image.open(filename).convert("RGBA")
    rgba = np.asarray(image)

    # Grauer Hintergrund für transparente Bereiche
    background = Image.new("RGBA", image.size, (65, 65, 65, 255))
    background.alpha_composite(image)

    preview = cv2.cvtColor(
        np.asarray(background),
        cv2.COLOR_RGBA2BGR
    )

    result = analyze(
        filename, overlap,
        overrides=overrides,
        min_area_percent=min_area_percent,
        excluded=excluded
    )

    active_ids = {
        r["_region_id"]
        for r in result["merge_definition"]
    }

    if order:
        positions = {region: i for i, region in enumerate(order)}
        result["merge_definition"].sort(
            key=lambda r: positions.get(
                r["_region_id"], len(order)
            )
        )

    # Transparente Bereiche erkennen
    mask = (rgba[:, :, 3] < 128).astype(np.uint8)

    count, labels, stats, centers = \
        cv2.connectedComponentsWithStats(mask, connectivity=4)

    # Gelbe Konturen
    for i in range(1, count):
        x, y, w, h, area = map(int, stats[i])

        if i not in active_ids:
            continue

        if x == 0 or y == 0 or \
           x + w == image.width or y + h == image.height:
            continue

        component = (labels == i).astype(np.uint8)

        contours, _ = cv2.findContours(
            component,
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE
        )

        cv2.drawContours(
            preview, contours, -1, (0, 255, 255), 3
        )

    # Grüne Fotorechtecke
    for number, item in enumerate(
        result["merge_definition"] if draw_frames else [], start=1
    ):
        x = item["pos_x"]
        y = item["pos_y"]
        w = item["width"]
        h = item["height"]
        angle = item["rotate"]

        cx = x + (w - 1) / 2
        cy = y + (h - 1) / 2

        rect = ((cx, cy), (w - 1, h - 1), -angle)
        corners = np.rint(cv2.boxPoints(rect)).astype(np.int32)

        cv2.polylines(
            preview, [corners], True, (0, 255, 0), 3
        )

        lines = [
            f"Bild {number}: {item['description']}",
            f"X:{x} Y:{y}",
            f"{w} x {h} px | {angle} Grad"
        ]

        for index, text in enumerate(lines):
            position = (int(cx) - 120, int(cy) + index * 30)

            cv2.putText(
                preview, text, position,
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7, (0, 0, 0), 5, cv2.LINE_AA
            )

            cv2.putText(
                preview, text, position,
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7, (255, 255, 255), 2, cv2.LINE_AA
            )

    if not cv2.imwrite(output, preview):
        raise RuntimeError("Vorschau konnte nicht gespeichert werden")

    print(f"Fotoflaechen: {len(result['merge_definition'])}")
    print(f"Aufloesung: {image.width} x {image.height}")
    print(f"Ueberlappung: {overlap} px")
    print(f"Vorschau gespeichert: {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("png")
    parser.add_argument("output")
    parser.add_argument("--overlap", type=int, default=5)
    args = parser.parse_args()

    create_preview(args.png, args.output, args.overlap)
