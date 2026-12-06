#!/usr/bin/env python3
"""Build reviewable transparent cut-outs and contact sheets from SPOR concept boards.

The source JPEGs are never modified. Background removal is conservative and only
removes low-saturation checkerboard pixels connected to the image border.
"""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "assets" / "processed"
SOURCES = {
    "grok_1796558803290.jpg": ("outdoor_tiles", "dark"),
    "grok_1796558814256.jpg": ("player", "light"),
    "grok_1796558862038.jpg": ("interior_props", "light"),
    "grok_1796558865865.jpg": ("investigation_props", "light"),
    "grok_1796558869140.jpg": ("journal_ui", "light"),
    "grok_1796558872569.jpg": ("historical_characters", "light"),
}
REFERENCE_ONLY = ["grok_1796558297779.jpg"]
MIN_AREA = 130
PAD = 5

def remove_edge_checkerboard(rgb, mode):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    sat, val = hsv[:, :, 1], hsv[:, :, 2]
    if mode == "light":
        candidate = ((sat < 30) & (val > 145)).astype(np.uint8)
    else:
        # The outdoor board uses a dark checkerboard whose JPEG compression
        # shifts the neutral tones. Learn the two dominant neutral colours
        # from the outer margin, then flood only matching border-connected pixels.
        from collections import Counter
        h, w = rgb.shape[:2]
        border_pixels = np.concatenate([rgb[:12].reshape(-1, 3), rgb[-12:].reshape(-1, 3),
                                        rgb[:, :12].reshape(-1, 3), rgb[:, -12:].reshape(-1, 3)])
        quant = (border_pixels // 8).astype(np.uint8)
        counts = Counter(map(tuple, quant.tolist()))
        palette = []
        for q, _ in counts.most_common(16):
            c = np.array(q, dtype=np.int16) * 8 + 4
            if int(c.max() - c.min()) < 35 and int(c.mean()) < 115:
                palette.append(c)
            if len(palette) >= 4:
                break
        if not palette:
            palette = [np.array([38, 38, 38]), np.array([52, 52, 52])]
        distances = np.stack([np.sqrt(((rgb.astype(np.int16) - c) ** 2).sum(axis=2)) for c in palette])
        candidate = (distances.min(axis=0) < 34).astype(np.uint8)
    n, labels = cv2.connectedComponents(candidate, connectivity=8)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    bg_labels = set(int(x) for x in border if x != 0)
    bg = np.isin(labels, list(bg_labels)) if bg_labels else np.zeros(candidate.shape, bool)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    near_bg = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(bool)
    alpha[(candidate == 1) & near_bg] = 0
    return alpha

def components(alpha):
    count, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 0).astype(np.uint8), connectivity=8)
    found = []
    for i in range(1, count):
        x, y, w, h, area = map(int, stats[i])
        if area >= MIN_AREA and w >= 8 and h >= 8:
            found.append((y, x, w, h, area, i))
    found.sort()
    return found, labels

def make_contact_sheet(items, path, title):
    cell_w, cell_h, cols = 180, 150, 5
    rows = max(1, (len(items) + cols - 1) // cols)
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h + 42), "#343434")
    d = ImageDraw.Draw(sheet)
    d.text((12, 12), f"{title} — {len(items)} extracted regions", fill="white")
    for idx, (img, label) in enumerate(items):
        x0, y0 = (idx % cols) * cell_w, 42 + (idx // cols) * cell_h
        thumb = img.copy()
        thumb.thumbnail((cell_w - 12, cell_h - 34), Image.Resampling.LANCZOS)
        for yy in range(y0, y0 + cell_h - 24, 12):
            for xx in range(x0, x0 + cell_w - 12, 12):
                c = "#bdbdbd" if ((xx//12 + yy//12) % 2) else "#eeeeee"
                d.rectangle((xx, yy, xx+11, yy+11), fill=c)
        sheet.paste(thumb, (x0 + (cell_w-thumb.width)//2, y0 + (cell_h-24-thumb.height)//2), thumb)
        d.text((x0+5, y0+cell_h-20), label[:26], fill="white")
    sheet.save(path, quality=92)

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {
        "title": "SPOR processed concept-board cut-outs",
        "status": "automatically extracted; requires visual QA before game integration",
        "method": "Conservative border-connected neutral checkerboard removal; connected-component crops",
        "source_images_unchanged": True, "assets": [], "reference_only": REFERENCE_ONLY,
    }
    for filename, (group, mode) in SOURCES.items():
        src = ROOT / filename
        if not src.exists():
            print(f"SKIP missing {filename}")
            continue
        rgb = np.asarray(Image.open(src).convert("RGB"))
        alpha = remove_edge_checkerboard(rgb, mode)
        rgba = np.dstack([rgb, alpha])
        dest = OUT / group
        dest.mkdir(parents=True, exist_ok=True)
        regions, labels = components(alpha)
        sheet_items = []
        if group == "outdoor_tiles":
            # Tiles intentionally remain a single atlas: their shadows and
            # adjoining terrain edges make connected-component slicing unsafe.
            atlas = Image.fromarray(rgba)
            atlas_path = dest / "outdoor_tiles_atlas.png"
            atlas.save(atlas_path, optimize=True)
            sheet_items.append((atlas, "outdoor_tiles_atlas"))
            manifest["assets"].append({
                "id": "outdoor_tiles_atlas", "file": atlas_path.relative_to(ROOT).as_posix(),
                "source": filename, "source_bbox_xywh": [0, 0, rgb.shape[1], rgb.shape[0]],
                "output_size": [rgb.shape[1], rgb.shape[0]],
                "review_status": "transparent_atlas_needs_manual_tile_slicing",
            })
            regions = []
        for idx, (y, x, w, h, area, label) in enumerate(regions, 1):
            crop = rgba[y:y+h, x:x+w].copy()
            local_labels = labels[y:y+h, x:x+w]
            crop[:, :, 3] = np.where(local_labels == label, crop[:, :, 3], 0)
            canvas = Image.new("RGBA", (w + 2*PAD, h + 2*PAD), (0,0,0,0))
            canvas.alpha_composite(Image.fromarray(crop), (PAD, PAD))
            asset_id = f"{group}_{idx:03d}"
            out_path = dest / f"{asset_id}.png"
            canvas.save(out_path, optimize=True)
            sheet_items.append((canvas, asset_id))
            manifest["assets"].append({
                "id": asset_id, "file": out_path.relative_to(ROOT).as_posix(),
                "source": filename, "source_bbox_xywh": [x, y, w, h],
                "source_component_area": area, "output_size": list(canvas.size),
                "review_status": "auto_extracted_needs_visual_QA",
            })
        make_contact_sheet(sheet_items, dest / "contact-sheet.jpg", group)
        Image.fromarray(rgba).save(OUT / f"{group}-full-transparent-preview.png", optimize=True)
        print(f"{filename}: {len(regions)} regions")
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "README.md").write_text(
        "# Processed SPOR art\n\nGenerated from original root-level concept boards by tools/process_art.py.\n"
        "Original JPEGs are untouched. Individual PNGs are conservative automatic cut-outs, "
        "not final approved sprites. Review contact sheets and each crop for checkerboard "
        "halos, accidental merges/splits, inconsistent scale and historical accuracy before "
        "runtime use. The JPEG checkerboards are not alpha; the script removes only neutral "
        "background pixels connected to the image edge. White/light details enclosed by "
        "outlines are intentionally retained. See manifest.json for source bounding boxes.\n",
        encoding="utf-8",
    )

if __name__ == "__main__":
    main()
