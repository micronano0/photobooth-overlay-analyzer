
import { B as h } from "./runtime-core.esm-bundler-DTnvIjeT.js";
import { r as getAccessToken } from "./auth-CyfwoILm.js";

const markup = "<style>\n* { box-sizing: border-box; }\n:host {\n    font-family: Arial, sans-serif;\n    background: transparent;\n    color: var(--oa-text);\n    padding: 20px;\n}\nh1 { font-size: 24px; margin-bottom: 5px; }\n.subtitle { color: var(--oa-muted); margin-bottom: 20px; }\n.toolbar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 12px;\n    background: var(--oa-panel);\n    padding: 15px;\n    border-radius: 8px;\n}\nbutton, select, input {\n    background: var(--oa-input);\n    color: var(--oa-text);\n    border: 1px solid var(--oa-border);\n    border-radius: 5px;\n    padding: 8px;\n    font-size: 14px;\n}\nbutton { cursor: pointer; }\nbutton:hover { background: var(--oa-hover); }\nbutton:disabled { opacity: .4; cursor: default; }\n.primary { background: #176b3a; }\ninput[type=number] { width: 70px; }\n#template { max-width: 100%; }\n#status {\n    padding: 12px 0;\n    color: var(--oa-status);\n    min-height: 42px;\n}\n.layout {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);\n    gap: 18px;\n}\n.panel {\n    background: var(--oa-panel);\n    padding: 12px;\n    border-radius: 8px;\n    min-width: 0;\n    overflow: auto;\n}\n.panel h2 { font-size: 17px; margin-top: 0; }\n#preview { width: 100%; height: auto; display: block; }\ntable {\n    width: 100%;\n    border-collapse: collapse;\n    font-size: 13px;\n}\nth, td {\n    padding: 7px;\n    border-bottom: 1px solid var(--oa-border);\n    text-align: center;\n    white-space: nowrap;\n}\nth { background: var(--oa-input); }\ntd select, td input, td button { padding: 5px; }\n.legend { color: var(--oa-muted); font-size: 13px; margin-top: 10px; }\n@media(max-width: 1400px) {\n    .layout { grid-template-columns: 1fr; }\n}\n\n:host {\n    display: block;\n    --oa-text: #222;\n    --oa-panel: #f0f0f0;\n    --oa-input: #fff;\n    --oa-hover: #ddd;\n    --oa-border: #ccc;\n    --oa-muted: #666;\n    --oa-status: #26753a;\n}\n:host([dark]) {\n    --oa-text: #eee;\n    --oa-panel: #252525;\n    --oa-input: #333;\n    --oa-hover: #484848;\n    --oa-border: #555;\n    --oa-muted: #aaa;\n    --oa-status: #8ed4a5;\n}\n[hidden] {\n    display: none !important;\n}\n.primary {\n    color: white;\n}\n\n#previewStage {\n    position: relative;\n    width: 100%;\n    overflow: hidden;\n}\n\n#frameLayer {\n    position: absolute;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n    pointer-events: none;\n    user-select: none;\n}\n\n#frameLayer .photo-frame {\n    fill: transparent;\n    stroke: #00ff00;\n    stroke-width: 2;\n    vector-effect: non-scaling-stroke;\n    pointer-events: all;\n    touch-action: none;\n    cursor: move;\n}\n\n#frameLayer .photo-frame:hover {\n    fill: rgba(0,255,0,0.08);\n}\n\n#frameLayer .manual-frame {\n    stroke: #00ff00;\n    stroke-dasharray: 8 4;\n}\n\n#frameLayer text {\n    fill: white;\n    stroke: black;\n    stroke-width: 4px;\n    paint-order: stroke;\n    text-anchor: middle;\n    pointer-events: none;\n}\n\n\n#frameLayer .resize-handle {\n    fill: white;\n    stroke: #00c853;\n    stroke-width: 2;\n    vector-effect: non-scaling-stroke;\n    pointer-events: all;\n    touch-action: none;\n    cursor: crosshair;\n}\n\n#frameLayer .rotate-handle {\n    fill: #00c853;\n    stroke: white;\n    stroke-width: 2;\n    vector-effect: non-scaling-stroke;\n    pointer-events: all;\n    touch-action: none;\n    cursor: grab;\n}\n\n#frameLayer .rotate-line {\n    stroke: #00ff00;\n    stroke-width: 2;\n    vector-effect: non-scaling-stroke;\n    pointer-events: none;\n}\n\n#frameLayer .selected-frame {\n    stroke-width: 3;\n}\n\n</style>\n\n<h1>Overlay Analyzer v1.0.1</h1>\n<div class=\"subtitle\">Automatische Analyse von Collagenvorlagen</div>\n\n<h2 style=\"font-size:17px\">Vorlagenanalyse</h2>\n<div class=\"toolbar\">\n\n    \n    <label>Bildvorlage:\n        <select id=\"template\"></select>\n    </label>\n\n    <label>Überlappung:\n        <input id=\"overlap\" type=\"number\"\n               min=\"0\" max=\"100\" value=\"5\"> px\n    </label>\n\n    <label>Mindestfläche:\n        <input id=\"minArea\" type=\"number\"\n               min=\"0\" max=\"100\" step=\"0.01\" value=\"0.5\"> %\n    </label>\n\n    \n\n    <label>Bildverwendung: <select id=\"usage\"><option value=\"foreground\">Vordergrund</option><option value=\"background\">Hintergrund</option></select></label>\n    <button id=\"addFrame\" disabled>+ Rechteck</button>\n    <button id=\"addEllipse\" disabled>+ Kreis</button>\n    <button id=\"deleteFrame\" disabled>Rahmen löschen</button>\n    <button id=\"reset\">Zurücksetzen</button>\n    \n    \n    \n\n</div>\n\n<div id=\"status\">Vorlagen werden geladen ...</div>\n\n\n<div class=\"layout\">\n\n    <div class=\"panel\">\n        <h2>Vorschau</h2>\n        <div id=\"previewStage\" hidden>\n        <img id=\"preview\" alt=\"Analysevorschau\" hidden>\n        <svg id=\"frameLayer\"\n             xmlns=\"http://www.w3.org/2000/svg\"></svg>\n    </div>\n        <div class=\"legend\">\n            Gelb: transparente Fläche |\n            Grün: Fotobegrenzung – zum Verschieben ziehen\n        </div>\n    </div>\n\n    <div class=\"panel\">\n        <h2>Fotoflächen</h2>\n        <table>\n            <thead>\n                <tr>\n                    <th>Aktiv</th><th>Bild</th>\n                    <th>Form</th>\n                    <th>X</th>\n                    <th>Y</th>\n                    <th>Z</th>\n                    <th>Breite</th>\n                    <th>Höhe</th>\n                    <th>Modus</th>\n                    <th>Grad</th>\n                    <th>Reihenfolge</th>\n                </tr>\n            </thead>\n            <tbody id=\"rows\"></tbody>\n        </table>\n    </div>\n</div>\n\n\n<div class=\"panel\" style=\"margin-top:18px\">\n    <h2>Photobooth-Collagen</h2>\n\n    <div class=\"toolbar\">\n        \n\n        \n\n<div id=\"targetChoices\" hidden\n     style=\"display:flex;flex-direction:column;gap:8px\">\n</div>\n\n<button class=\"primary\" id=\"save\" disabled>\n            In Collage speichern\n        </button>\n    </div>\n\n    <div id=\"collageInfo\"\n         style=\"padding:12px 0;color:var(--oa-muted)\">\n    </div>\n</div>\n";

function initialize(root) {

    let disposed = false;
    const controller = new AbortController();

    async function apiFetch(path, options = {}) {
        const headers = new Headers(options.headers || {});
        const token = getAccessToken();

        if (!token) {
            throw new Error("Bitte erneut anmelden.");
        }

        headers.set("Authorization", "Bearer " + token);

        return fetch(
            "/api/admin/overlay-analyzer" + path,
            {
                ...options,
                headers,
                signal: controller.signal
            }
        );
    }


const $ = id => root.getElementById(id);

let result = null;
let collages = [];
let overrides = {};
let manualIds = [];
let nextManualId = -1;
const background = () => $("usage").value === "background";
let order = [];
let excluded = [];
let allRegions = [];
let timer = null;
let generation = 0;
let busy = false;

const modes = {
    auto: "Automatisch",
    straight: "Gerade",
    minimum: "Minimal",
    manual: "Manuell"
};

function setStatus(message) {
    if (disposed) return;
    $("status").textContent = message;
}

async function loadTemplates() {
    try {
        const response = await apiFetch("/templates/details");
        if (!response.ok) throw new Error("Vorlagen nicht verfügbar");

        const files = await response.json();

        for (const file of files) {
            const option = document.createElement("option");
            option.value = file.id;
            option.dataset.path = file.path;
            option.dataset.overlay = file.overlay_file;
            option.textContent = file.name;
            $("template").appendChild(option);
        }

        const preferred = files.find(
            f => f.name === "Photobooth-Testvorlage-Formen.png"
        );

        if (preferred) $("template").value = preferred.id;

        setStatus(files.length + " Vorlagen verfügbar");
    } catch (error) {
        setStatus("Fehler: " + error.message);
    }
}


async function loadCollages() {
    try {
        const response = await apiFetch("/collages");

        if (!response.ok) {
            throw new Error("Collagen nicht verfügbar.");
        }

        collages = await response.json();

        updateMatches();

    } catch (error) {
        collages = [];
        $("save").disabled = true;
        $("collageInfo").textContent =
            "Collagen konnten nicht geladen werden.";
        setStatus("Fehler: " + error.message);
    }
}

function matchingCollages() {
    const overlay =
        $("template").selectedOptions[0]?.dataset.overlay;

    if (!overlay) return [];

    if (background()) return collages;
    return collages.filter(c =>
        c.overlay_enabled && c.overlay_file === overlay
    );
}



let targetSignature = "";

function selectedCollages() {
    const matches = matchingCollages();

    if (matches.length === 1 && !background()) return matches;

    const checked = Array.from(
        $("targetChoices").querySelectorAll(
            "input[type=checkbox]:checked"
        )
    ).map(input => Number(input.value));

    return matches.filter(c => checked.includes(c.id));
}

function updateMatches() {
    const matches = matchingCollages();

    const signature = JSON.stringify([
        $("template").value, background(),
        matches.map(c => [c.id, c.name])
    ]);

    const choices = $("targetChoices");

    if (signature !== targetSignature) {
        targetSignature = signature;
        choices.replaceChildren();

        if (matches.length > 1 || background()) {
            for (const collage of matches) {
                const label = document.createElement("label");
                label.style.display = "flex";
                label.style.alignItems = "center";
                label.style.gap = "8px";
                label.style.cursor = "pointer";

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = collage.id;
                checkbox.checked = false;
                checkbox.onchange = updateMatches;

                label.append(
                    checkbox,
                    document.createTextNode(collage.name)
                );

                choices.appendChild(label);
            }
        }
    }

    choices.hidden = matches.length <= 1 && !background();

    if (matches.length === 1) {
        $("collageInfo").textContent =
            "Zugeordnete Collage: " + matches[0].name;

    } else if (matches.length > 1) {
        $("collageInfo").textContent =
            "Dieses PNG wird in " + matches.length +
            " Collagen verwendet.";

    } else {
        $("collageInfo").textContent =
            "Dieses PNG ist noch keiner Collage zugeordnet.";
    }

    if (background()) $("collageInfo").textContent = "Zielcollage auswählen – Hintergrund und Fotoflächen werden ersetzt, Vordergrund deaktiviert.";
    $("addFrame").disabled = !result || busy || saving;
    $("addEllipse").disabled = $("addFrame").disabled;
    $("deleteFrame").disabled = !result || busy || saving || !manualIds.includes(selectedFrame);
    const selected = selectedCollages();

    $("save").textContent = selected.length > 1
        ? "In " + selected.length + " Collagen speichern"
        : "In Collage speichern";

    $("save").disabled =
        !selected.length || !result || busy || saving ||
        !result.merge_definition.length;
}

function scheduleAnalysis() {
    invalidateComparison();
    if (disposed) return;
    clearTimeout(timer);
    generation++;
    busy = true;
    timer = setTimeout(calculate, 350);
}

async function calculate() {
    invalidateComparison();
    result = null;
    if (disposed) return;
    clearTimeout(timer);
    const current = ++generation;

    busy = true;
    setStatus("Analyse läuft ...");

    try {
        const overlap = Number($("overlap").value);

        if (!Number.isInteger(overlap) ||
            overlap < 0 || overlap > 100) {
            throw new Error("Überlappung muss 0–100 px betragen");
        }

        const response = await apiFetch(
            "/calculate/" + $("template").value,
            {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    overlap, background: background(), manual_ids: manualIds,
                    overrides,
                    order,
                    min_area_percent: Number($("minArea").value),
                    excluded: []
                })
            }
        );

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        if (disposed || current !== generation) return;

        const selectedPath =
            $("template").selectedOptions[0]?.dataset.path;

        if (!data.template_sha256 ||
            data.template_path !== selectedPath) {
            throw new Error(
                "Vorlagenliste verändert. Bitte Seite neu laden."
            );
        }

        allRegions = data.merge_definition;

        const ids = allRegions.map(r => r._region_id);

        order = order.filter(id => ids.includes(id));

        for (const id of ids) {
            if (!order.includes(id)) order.push(id);
        }

        if (excluded.length) {
            const filtered = await apiFetch(
                "/calculate/" + $("template").value,
                {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        overlap, background: background(), manual_ids: manualIds,
                        overrides,
                        order,
                        excluded,
                        min_area_percent: Number($("minArea").value)
                    })
                }
            );

            if (!filtered.ok) {
                throw new Error("HTTP " + filtered.status);
            }

            const filteredData = await filtered.json();

            if (disposed || current !== generation) return;

            if (filteredData.template_path !== data.template_path ||
                filteredData.template_sha256 !== data.template_sha256) {
                throw new Error("Vorlage verändert. Bitte erneut analysieren.");
            }

            result = filteredData;
        } else {
            result = data;
        }

        $("preview").src =
            "data:image/png;base64," + result.preview;

        $("preview").hidden = false;
        $("previewStage").hidden = false;
        renderFrames();

        renderTable();

        setStatus(
            result.merge_definition.length +
            " Fotoflächen | " +
            result.canvas_width + " × " +
            result.canvas_height + " px"
        );

        busy = false;
        updateMatches();

    } catch (error) {
        if (disposed || current !== generation) return;
        busy = false;
        setStatus("Fehler: " + error.message);
    }
}

function orderedRows() {
    if (!result) return [];

    return order.map(id =>
        allRegions.find(
            r => r._region_id === id
        )
    ).filter(Boolean);
}

function changeMode(id, mode, angle) {
    overrides[id] = {mode, angle};
    scheduleAnalysis();
}

function moveRow(index, direction) {
    if (busy) return;

    const target = index + direction;

    if (target < 0 || target >= order.length) return;

    [order[index], order[target]] =
        [order[target], order[index]];

    renderTable();
    scheduleAnalysis();
}

function setManualGeometry(row, changes = {}) {
    const id = row._region_id;

    overrides[id] = {
        mode: "manual",
        angle: row.rotate,
        pos_x: row.pos_x,
        pos_y: row.pos_y,
        pos_z: row.pos_z,
        width: row.width,
        height: row.height,
        ...overrides[id],
        ...changes,
        mode: "manual"
    };

    scheduleAnalysis();
}


function svgElement(tag, attributes = {}) {
    const element = document.createElementNS(
        "http://www.w3.org/2000/svg", tag
    );

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value);
    }

    return element;
}

function previewPoint(event) {
    const svg = $("frameLayer");
    const matrix = svg.getScreenCTM();

    return new DOMPoint(
        event.clientX,
        event.clientY
    ).matrixTransform(matrix.inverse());
}


let selectedFrame = null;
let frameDragging = false;

function renderFrames() {
    const svg = $("frameLayer");
    svg.replaceChildren();

    if (!result) return;

    svg.setAttribute(
        "viewBox",
        `0 0 ${result.canvas_width} ${result.canvas_height}`
    );

    const rows = orderedRows()
        .filter(row => !excluded.includes(row._region_id));

    if (!rows.some(r => r._region_id === selectedFrame)) {
        selectedFrame = null;
    }

    const fontSize = Math.max(
        16, result.canvas_width / 85
    );

    const scale = result.canvas_width /
        Math.max(1, svg.getBoundingClientRect().width);

    const handleSize = 12 * scale;
    const rotateDistance = 30 * scale;

    const groups = [];

    function refreshSelection() {
        $("deleteFrame").disabled = busy || saving || !manualIds.includes(selectedFrame);
        for (const item of groups) {
            const selected =
                item.id === selectedFrame;

            item.handles.style.display =
                selected ? "" : "none";

            item.rect.classList.toggle(
                "selected-frame", selected
            );

            if (selected) svg.appendChild(item.group);
        }
    }

    rows.forEach((row, index) => {
        const id = row._region_id;

        const group = svgElement("g");
        const geometry = svgElement("g");
        const handles = svgElement("g");

        const ellipse = row._shape === "ellipse";
        const rect = svgElement(ellipse ? "ellipse" : "rect", {
            class: "photo-frame" +
                (row._mode === "manual"
                    ? " manual-frame" : "")
        });

        const label = svgElement("text", {
            "font-size": fontSize
        });

        const coordinates = svgElement("text", {
            "font-size": fontSize * 0.8
        });

        const sizeLabel = svgElement("text", {
            "font-size": fontSize * 0.8
        });

        let current = {
            pos_x: row.pos_x,
            pos_y: row.pos_y,
            pos_z: row.pos_z,
            width: row.width,
            height: row.height,
            angle: row.rotate
        };

        const grips = [];

        function updateFrame() {
            const g = current;
            const w = Math.max(1, g.width - 1);
            const h = Math.max(1, g.height - 1);

            const cx = g.pos_x + (g.width - 1) / 2;
            const cy = g.pos_y + (g.height - 1) / 2;

            geometry.setAttribute(
                "transform",
                `translate(${cx} ${cy}) rotate(${-g.angle})`
            );

            if (ellipse) {
                rect.setAttribute("rx", w / 2);
                rect.setAttribute("ry", h / 2);
            } else {
                rect.removeAttribute("rx");
                rect.removeAttribute("ry");
            }
            rect.setAttribute("x", -w / 2);
            rect.setAttribute("y", -h / 2);
            rect.setAttribute("width", w);
            rect.setAttribute("height", h);

            for (const grip of grips) {
                grip.element.setAttribute(
                    "x", grip.sx * w / 2 - handleSize / 2
                );

                grip.element.setAttribute(
                    "y", grip.sy * h / 2 - handleSize / 2
                );
            }

            rotateLine.setAttribute("x1", 0);
            rotateLine.setAttribute("x2", 0);
            rotateLine.setAttribute("y1", -h / 2);
            rotateLine.setAttribute(
                "y2", -h / 2 - rotateDistance
            );

            rotateHandle.setAttribute("cx", 0);
            rotateHandle.setAttribute(
                "cy", -h / 2 - rotateDistance
            );

            label.setAttribute("x", cx);
            label.setAttribute("y", cy - fontSize);
            label.textContent = "Bild " + (index + 1);

            coordinates.setAttribute("x", cx);
            coordinates.setAttribute("y", cy);
            coordinates.textContent =
                `X:${g.pos_x} Y:${g.pos_y}`;

            sizeLabel.setAttribute("x", cx);
            sizeLabel.setAttribute("y", cy + fontSize);
            sizeLabel.textContent =
                `${g.width} × ${g.height} | ${g.angle}°`;
        }

        function bindDrag(element, type, sx=0, sy=0) {
            element.addEventListener("pointerdown", event => {
                if (busy || saving || !result ||
                    frameDragging) return;

                if (event.button !== 0 ||
                    !event.isPrimary) return;

                event.preventDefault();
                event.stopPropagation();

                selectedFrame = id;
                refreshSelection();

                frameDragging = true;

                const start = previewPoint(event);
                const original = {...current};

                const cx = original.pos_x +
                    (original.width - 1) / 2;

                const cy = original.pos_y +
                    (original.height - 1) / 2;

                const rad = -original.angle *
                    Math.PI / 180;

                const cos = Math.cos(rad);
                const sin = Math.sin(rad);

                const startAngle = Math.atan2(
                    start.y - cy, start.x - cx
                );

                const controls = Array.from(
                    root.querySelectorAll(
                        "button, select, input"
                    )
                );

                const previous = controls.map(
                    c => c.disabled
                );

                controls.forEach(
                    c => c.disabled = true
                );

                element.setPointerCapture(
                    event.pointerId
                );

                function move(e) {
                    if (e.pointerId !== event.pointerId)
                        return;

                    const point = previewPoint(e);
                    const dx = point.x - start.x;
                    const dy = point.y - start.y;

                    current = {...original};

                    if (type === "move") {
                        current.pos_x =
                            Math.round(original.pos_x + dx);

                        current.pos_y =
                            Math.round(original.pos_y + dy);
                    }

                    if (type === "resize") {
                        // Bewegung in lokale Rahmenachsen
                        const localX = dx * cos + dy * sin;
                        const localY = -dx * sin + dy * cos;

                        const w = Math.max(1, Math.min(
                            50000,
                            Math.round(
                                original.width + sx * localX
                            )
                        ));

                        const h = Math.max(1, Math.min(
                            50000,
                            Math.round(
                                original.height + sy * localY
                            )
                        ));

                        const shiftX =
                            sx * (w - original.width) / 2;

                        const shiftY =
                            sy * (h - original.height) / 2;

                        const newCX =
                            cx + shiftX * cos - shiftY * sin;

                        const newCY =
                            cy + shiftX * sin + shiftY * cos;

                        current.width = w;
                        current.height = h;

                        current.pos_x = Math.round(
                            newCX - (w - 1) / 2
                        );

                        current.pos_y = Math.round(
                            newCY - (h - 1) / 2
                        );
                    }

                    if (type === "rotate") {
                        const angle = Math.atan2(
                            point.y - cy,
                            point.x - cx
                        );

                        let value = Math.round(
                            original.angle -
                            (angle - startAngle) *
                            180 / Math.PI
                        );

                        value =
                            ((value + 180) % 360 + 360)
                            % 360 - 180;

                        current.angle = value;
                    }

                    for (const field of ["pos_x", "pos_y"]) {
                        current[field] = Math.max(
                            0,
                            Math.min(50000, current[field])
                        );
                    }

                    updateFrame();
                }

                function finish(e, cancelled=false) {
                    if (e.pointerId !== event.pointerId)
                        return;

                    element.removeEventListener(
                        "pointermove", move
                    );

                    element.removeEventListener(
                        "pointerup", finish
                    );

                    element.removeEventListener(
                        "pointercancel", cancel
                    );

                    element.removeEventListener(
                        "lostpointercapture", cancel
                    );

                    frameDragging = false;

                    controls.forEach((c, i) => {
                        c.disabled = previous[i];
                    });

                    if (cancelled === true) {
                        current = {...original};
                        updateFrame();
                    }

                    const changed = Object.keys(current)
                        .some(k => current[k] !== original[k]);

                    if (changed) {
                        setManualGeometry(row, current);
                    } else {
                        updateMatches();
                    }
                }

                function cancel(e) {
                    finish(e, true);
                }

                element.addEventListener(
                    "pointermove", move
                );

                element.addEventListener(
                    "pointerup", finish
                );

                element.addEventListener(
                    "pointercancel", cancel
                );

                element.addEventListener(
                    "lostpointercapture", cancel
                );
            });
        }

        geometry.appendChild(rect);

        // Acht Anfasser
        for (const sy of [-1, 0, 1]) {
            for (const sx of [-1, 0, 1]) {
                if (sx === 0 && sy === 0) continue;

                const grip = svgElement("rect", {
                    class: "resize-handle",
                    width: handleSize,
                    height: handleSize,
                    rx: handleSize / 6
                });

                grips.push({
                    element: grip, sx, sy
                });

                bindDrag(grip, "resize", sx, sy);
                handles.appendChild(grip);
            }
        }

        // Drehpunkt
        const rotateLine = svgElement("line", {
            class: "rotate-line"
        });

        const rotateHandle = svgElement("circle", {
            class: "rotate-handle",
            r: handleSize * 0.65
        });

        handles.append(rotateLine, rotateHandle);

        bindDrag(rect, "move");
        bindDrag(rotateHandle, "rotate");

        geometry.appendChild(handles);

        group.append(
            geometry,
            label,
            coordinates,
            sizeLabel
        );

        groups.push({
            id, group, rect, handles
        });

        updateFrame();
        svg.appendChild(group);
    });

    refreshSelection();
}

function renderTable() {
    $("rows").replaceChildren();

    orderedRows().forEach((r, index) => {
        const id = r._region_id;
        const tr = document.createElement("tr");
        const active = !excluded.includes(id);

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = active;

        check.onchange = () => {
            if (check.checked) {
                excluded = excluded.filter(v => v !== id);
            } else if (!excluded.includes(id)) {
                excluded.push(id);
            }
            scheduleAnalysis();
        };

        tr.insertCell().appendChild(check);

        if (!active) tr.style.opacity = "0.45";

        const number = order.slice(0, index + 1)
            .filter(v => !excluded.includes(v)).length;

        tr.insertCell().textContent = active ? number : "-";
        tr.insertCell().textContent =
            r.description.replaceAll("_", " ");

        const geometryFields = [
            ["pos_x", 0, 50000],
            ["pos_y", 0, 50000],
            ["pos_z", 0, 1000],
            ["width", 1, 50000],
            ["height", 1, 50000]
        ];

        for (const [field, min, max] of geometryFields) {
            const td = tr.insertCell();

            if (active && r._mode === "manual") {
                const input = document.createElement("input");

                input.type = "number";
                input.min = min;
                input.max = max;
                input.step = 1;
                input.value = r[field];
                input.style.width = "80px";

                input.onchange = () => {
                    if (input.value === "" ||
                        !Number.isFinite(Number(input.value))) {
                        input.value = r[field];
                        return;
                    }

                    const value = Math.max(
                        min,
                        Math.min(max, Math.round(Number(input.value)))
                    );

                    setManualGeometry(r, {[field]: value});
                };

                td.appendChild(input);
            } else {
                td.textContent = r[field];
            }
        }

        const modeCell = tr.insertCell();
        const select = document.createElement("select");

        for (const [value, label] of Object.entries(modes)) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            select.appendChild(option);
        }

        select.value = r._mode || "auto";
        select.disabled = !active || id < 0;

        select.onchange = () => {
            if (select.value === "manual") {
                setManualGeometry(r);
            } else {
                changeMode(id, select.value, r.rotate);
            }
        };

        modeCell.appendChild(select);

        const angleCell = tr.insertCell();
        const angle = document.createElement("input");

        angle.type = "number";
        angle.min = -180;
        angle.max = 180;
        angle.step = 1;
        angle.value = r.rotate;
        angle.disabled = !active || select.value !== "manual";

        angle.onchange = () => {
            let value = Math.round(Number(angle.value));
            value = Math.max(-180, Math.min(180, value));
            setManualGeometry(r, {angle: value});
        };

        angleCell.appendChild(angle);

        const buttons = tr.insertCell();

        for (const direction of [-1, 1]) {
            const button = document.createElement("button");
            button.textContent = direction === -1 ? "↑" : "↓";
            button.disabled =
                index + direction < 0 ||
                index + direction >= order.length;

            button.onclick = () => moveRow(index, direction);
            buttons.appendChild(button);
        }

        $("rows").appendChild(tr);
    });
}

function resetAnalysis() {
    selectedFrame = null;
    invalidateComparison();
    overrides = {};
    manualIds = [];
    nextManualId = -1;
    order = [];
    excluded = [];
    allRegions = [];
    result = null;
    $("rows").replaceChildren();
    $("preview").hidden = true;
    $("previewStage").hidden = true;
    $("frameLayer").replaceChildren();
    calculate();
}

let saving = false;

function invalidateComparison() {
    $("save").disabled = true;
    $("addFrame").disabled = true;
    $("addEllipse").disabled = true;
    $("deleteFrame").disabled = true;
}


function requestData() {
    const matches = matchingCollages();

    const targets = selectedCollages();
    if (!result || busy || !targets.length) {
        throw new Error("Keine passende Collage vorhanden.");
    }

    return {
        background: background(), manual_ids: [...manualIds],
        template_path: result.template_path,
        template_sha256: result.template_sha256,
        expected_collages: matches.map(c => c.id),
        targets: Object.fromEntries(
            targets.map(c => [c.id, c.name])
        ),
        overlap: Number($("overlap").value),
        min_area_percent: Number($("minArea").value),
        overrides: JSON.parse(JSON.stringify(overrides)),
        order: [...order],
        excluded: [...excluded]
    };
}

async function postJSON(path, payload) {
    const response = await apiFetch(path, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data.detail === "string"
                ? data.detail
                : "HTTP " + response.status
        );
    }

    return data;
}



async function saveCollage() {
    if (busy || saving || !result ||
        !selectedCollages().length ||
        !result.merge_definition.length) return;

    const controls = Array.from(
        root.querySelectorAll("button, select, input")
    );

    const previous = controls.map(c => c.disabled);

    saving = true;
    controls.forEach(c => c.disabled = true);

    try {
        const payload = requestData();

        setStatus("Collagen werden gespeichert ...");

        let data = await postJSON(
            "/collages/save-all", payload
        );

        if (disposed) return;

        if (data.confirmation_required) {
            const details = data.protected.map(c => {
                const items = [];
                if (c.filters) items.push("Bildfilter");
                if (c.predefined) items.push("vordefinierte Bilder");
                return c.name + ": " + items.join(", ");
            }).join("\\n");

            const confirmed = window.confirm(
                "Beim Ersetzen der Fotoflächen gehen folgende " +
                "Einstellungen verloren:\\n\\n" +
                details +
                "\\n\\nVorhandene Fotoflächen ersetzen?"
            );

            if (!confirmed) {
                setStatus("Übernahme abgebrochen. Keine Änderungen.");
                return;
            }

            payload.replacement_confirmation = data.confirmation;

            data = await postJSON(
                "/collages/save-all", payload
            );

            if (data.confirmation_required) {
                throw new Error(
                    "Konfiguration verändert. Bitte erneut speichern."
                );
            }
        }

        if (disposed) return;

        if (!data.success) {
            throw new Error(
                data.message || "Speicherung nicht verifiziert."
            );
        }

        await loadCollages();

        setStatus(data.message);

    } catch (error) {
        setStatus("Übernahme prüfen: " + error.message);

    } finally {
        saving = false;
        controls.forEach((c, i) => c.disabled = previous[i]);
        updateMatches();
    }
}

$("save").onclick = saveCollage;

function addFrame(shape) {
    if (!result || busy || saving) return;
    const id = nextManualId--;
    const width = Math.max(1, Math.round((shape === "ellipse" ? Math.min(result.canvas_width,result.canvas_height) : result.canvas_width) / 3));
    const height = shape === "ellipse" ? width : Math.max(1, Math.round(result.canvas_height / 3));
    manualIds.push(id);
    overrides[id] = {shape, mode:"manual", angle:0, width, height,
        pos_x:Math.round((result.canvas_width-width)/2),
        pos_y:Math.round((result.canvas_height-height)/2),
        pos_z:Math.min(1000, Math.max(-1,...allRegions.map(r=>r.pos_z))+1)};
    selectedFrame = id;
    scheduleAnalysis();
}
$("addFrame").onclick = () => addFrame("rectangle");
$("addEllipse").onclick = () => addFrame("ellipse");
$("deleteFrame").onclick = () => {
    if (busy || saving || !manualIds.includes(selectedFrame)) return;
    manualIds = manualIds.filter(id=>id!==selectedFrame);
    delete overrides[selectedFrame];
    excluded = excluded.filter(id=>id!==selectedFrame);
    selectedFrame = null;
    scheduleAnalysis();
};
$("usage").onchange = () => {resetAnalysis(); updateMatches();};
$("reset").onclick = resetAnalysis;
$("template").onchange = () => {
    resetAnalysis();
    updateMatches();
};
$("overlap").onchange = scheduleAnalysis;
$("minArea").onchange = scheduleAnalysis;



async function loadSettings() {
    try {
        const response = await fetch(
            "/api/admin/config/overlayanalyzer.overlayanalyzer",
            {
                headers: {
                    Authorization: "Bearer " + getAccessToken()
                },
                signal: controller.signal
            }
        );

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const settings = await response.json();

        if (disposed) return;

        $("overlap").value = settings.common.overlap;
        $("minArea").value = settings.common.min_area_percent;

        if (!settings.common.plugin_enabled) {
            root.querySelectorAll("button, select, input")
                .forEach(element => element.disabled = true);

            setStatus("Overlay Analyzer ist deaktiviert.");
            return;
        }

        await loadTemplates();

        if (!disposed) await loadCollages();

        if (!disposed && $("template").options.length) {
            await calculate();
        }

    } catch (error) {
        setStatus("Konfigurationsfehler: " + error.message);
    }
}

loadSettings();


    return () => {
        disposed = true;
        generation++;
        clearTimeout(timer);
        controller.abort();
    };
}

export default {
    name: "AdminOverlayAnalyzerPage",

    render() {
        return h("div", {
            ref: "analyzerHost"
        });
    },

    mounted() {
        const host = this.$refs.analyzerHost;
        const root = host.attachShadow({mode: "open"});

        root.innerHTML = markup;

        const updateTheme = () => {
            host.toggleAttribute(
                "dark",
                document.body.classList.contains("body--dark")
            );
        };

        updateTheme();

        const observer = new MutationObserver(updateTheme);

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ["class"]
        });

        const cleanup = initialize(root);

        this._overlayCleanup = () => {
            observer.disconnect();
            cleanup();
        };
    },

    beforeUnmount() {
        this._overlayCleanup?.();
    }
};
