#!/usr/bin/env python3
"""Parse design/source/遊戲企劃表.xlsx into structured JSON files and extract embedded images.

Uses only the Python standard library (zipfile + xml.etree.ElementTree + json)
so collaborators can re-run it anytime without installing third-party packages.

Usage:
    python3 tools/export_design_docs.py
"""

from __future__ import annotations

import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Dict, List, Any

NS = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}

REPO_ROOT = Path(__file__).resolve().parent.parent
XLSX_PATH = REPO_ROOT / "design" / "source" / "遊戲企劃表.xlsx"
DATA_DIR = REPO_ROOT / "design" / "data"
ASSETS_DIR = REPO_ROOT / "docs" / "assets"
GAME_JS_DATA_PATH = REPO_ROOT / "game" / "js" / "data" / "design_data.js"


def load_workbook_sheets(xlsx_path: Path) -> Dict[str, Dict[int, Dict[str, str]]]:
    """Return {sheet_name: {row_num: {col_letter: value}}} for all sheets."""
    sheets_data: Dict[str, Dict[int, Dict[str, str]]] = {}
    with zipfile.ZipFile(xlsx_path) as zf:
        sst: List[str] = []
        if "xl/sharedStrings.xml" in zf.namelist():
            sst_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in sst_root.findall("main:si", NS):
                sst.append("".join(t.text or "" for t in si.findall(".//main:t", NS)))

        wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
        rels_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
        rel_map = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels_root}

        for sheet in wb_root.findall(".//main:sheet", NS):
            name = sheet.attrib["name"]
            rid = sheet.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            raw_target = rel_map[rid].lstrip("/")
            target = raw_target if raw_target.startswith("xl/") else "xl/" + raw_target
            ws_root = ET.fromstring(zf.read(target))
            rows: Dict[int, Dict[str, str]] = {}
            for row in ws_root.findall(".//main:sheetData/main:row", NS):
                r_num = int(row.attrib.get("r", "0"))
                cells: Dict[str, str] = {}
                for c in row.findall("main:c", NS):
                    ref = c.attrib.get("r", "")
                    m = re.match(r"([A-Z]+)(\d+)", ref)
                    col = m.group(1) if m else "?"
                    cell_type = c.attrib.get("t", "")
                    v_el = c.find("main:v", NS)
                    is_el = c.find("main:is", NS)
                    val = None
                    if cell_type == "s" and v_el is not None and v_el.text is not None:
                        val = sst[int(v_el.text)]
                    elif cell_type == "inlineStr" and is_el is not None:
                        val = "".join(x.text or "" for x in is_el.findall(".//main:t", NS))
                    elif v_el is not None and v_el.text is not None:
                        val = v_el.text
                    if val is not None and str(val).strip() != "":
                        cells[col] = str(val).strip()
                if cells:
                    rows[r_num] = cells
            sheets_data[name] = rows
    return sheets_data


def extract_embedded_images(xlsx_path: Path, out_dir: Path) -> List[str]:
    """Extract embedded PNG reference diagrams from the workbook."""
    out_dir.mkdir(parents=True, exist_ok=True)
    mapping = {
        "xl/media/image1.png": "plan_sheet1_reference.png",
        "xl/media/image2.png": "plan_sheet10_layer_order.png",
    }
    extracted: List[str] = []
    with zipfile.ZipFile(xlsx_path) as zf:
        for src, dst_name in mapping.items():
            if src in zf.namelist():
                dst = out_dir / dst_name
                dst.write_bytes(zf.read(src))
                extracted.append(str(dst.relative_to(REPO_ROOT)))
    return extracted


def parse_int_or_str(val: str | None) -> Any:
    if val is None:
        return None
    try:
        if "." in val:
            f = float(val)
            return int(f) if f.is_integer() else f
        return int(val)
    except ValueError:
        return val


def build_rooms(sheet: Dict[int, Dict[str, str]]) -> Dict[str, Any]:
    rooms = []
    for r in sorted(sheet.keys()):
        if r < 5:
            continue
        row = sheet.get(r)
        if not row or "A" not in row:
            continue
        items_raw = row.get("F", "")
        pickups = [] if not items_raw or items_raw == "無" else [s.strip() for s in re.split(r"[、,，/]", items_raw) if s.strip()]
        rooms.append({
            "id": row["A"],
            "name": row.get("B", ""),
            "floor": row.get("C", ""),
            "bg_file": row.get("D", ""),
            "minigame": row.get("E", None),
            "move_ap_cost": 0,
            "pickups": pickups,
            "inspect_hint": row.get("G", None),
            "notes": row.get("H", ""),
            "consume_text": row.get("I", None),
        })
    return {"source_sheet": "區域&道具", "total_rooms": len(rooms), "rooms": rooms}


def build_characters_and_locks(sheet: Dict[int, Dict[str, str]]) -> Dict[str, Any]:
    characters = []
    char_blocks = [
        (6, 7, 8, "男主 1", "male01"),
        (9, 10, 11, "男主 2", "male02"),
        (12, 13, 14, "男主 3", "male03"),
    ]
    for r1, r2, r3, label, code_alias in char_blocks:
        row1 = sheet.get(r1, {})
        row2 = sheet.get(r2, {})
        row3 = sheet.get(r3, {})
        fav_raw = row1.get("C", "")
        favorites = [s.strip() for s in re.split(r"[、,，]", fav_raw) if s.strip()]
        characters.append({
            "id": row1.get("A", ""),
            "code_alias_current": code_alias,
            "label": label,
            "profile": row1.get("B", ""),
            "favorite_gifts": favorites,
            "stage_locks": [
                parse_int_or_str(row1.get("D")),
                parse_int_or_str(row2.get("E")),
                parse_int_or_str(row3.get("F")),
            ],
            "breakthrough_mechanic": row1.get("G", ""),
            "secret_unlock_rule": row3.get("G", ""),
        })

    lock_progression = []
    for r in range(17, 26):
        row = sheet.get(r)
        if not row:
            continue
        lock_progression.append({
            "character": row.get("A", ""),
            "cap_before": parse_int_or_str(row.get("B")),
            "breakthrough_minigame": row.get("C", ""),
            "cap_after": parse_int_or_str(row.get("D")),
        })

    return {
        "source_sheet": "角色與事件鎖",
        "characters": characters,
        "lock_progression": lock_progression,
    }


def build_events_and_moves(sheet: Dict[int, Dict[str, str]]) -> Dict[str, Any]:
    special_events = []
    for r in range(29, 40):
        row = sheet.get(r)
        if not row or "A" not in row:
            continue
        special_events.append({
            "id": row["A"],
            "name": row.get("B", ""),
            "character": row.get("C", ""),
            "location": row.get("D", ""),
            "schedule_window": row.get("E", None),
            "affection_required": parse_int_or_str(row.get("F")),
            "description": row.get("G", None),
            "one_time_priority": True,
        })

    repeatable_moves = []
    for r in range(44, 69):
        row = sheet.get(r)
        if not row or "A" not in row:
            continue
        repeatable_moves.append({
            "id": row["A"],
            "name": row.get("B", ""),
            "character": row.get("C", ""),
            "location": row.get("D", ""),
            "schedule_window": row.get("E", None),
            "affection_required": parse_int_or_str(row.get("F")),
            "description": row.get("G", None),
            "repeatable": True,
        })

    return {
        "source_sheet": "角色與事件鎖",
        "special_events": special_events,
        "repeatable_moves": repeatable_moves,
    }


def _parse_char_schedule_week(sheet: Dict[int, Dict[str, str]]) -> Dict[tuple[str, str], Dict[str, Any]]:
    """Extract the 7-day cycle (28 slots) from a 行程表-角色X sheet (first 7 days = rows 5..32)."""
    week_map: Dict[tuple[str, str], Dict[str, Any]] = {}
    for r in range(5, 33):
        row = sheet.get(r)
        if not row or "B" not in row or "C" not in row:
            continue
        weekday = row["B"]
        period_label = row["C"].replace("\n", " ")
        period = period_label.split("(")[0].strip()
        week_map[(weekday, period)] = {
            "location": row.get("D", ""),
            "activity": row.get("E", ""),
            "position": row.get("F", ""),
            "sprite": row.get("G", ""),
            "note": row.get("H", None),
            "period_label": period_label,
        }
    return week_map


def build_schedules(sheets: Dict[str, Dict[int, Dict[str, str]]]) -> Dict[str, Any]:
    char_a = _parse_char_schedule_week(sheets["行程表-角色A"])
    char_b = _parse_char_schedule_week(sheets["行程表-角色B"])
    char_c = _parse_char_schedule_week(sheets["行程表-角色C"])
    char_e = _parse_char_schedule_week(sheets["行程表-角色E"]) if "行程表-角色E" in sheets else {}

    weekdays = ["一", "二", "三", "四", "五", "六", "日"]
    periods = ["上午", "下午", "夜晚", "深夜"]
    slots = []
    for wd in weekdays:
        for pd in periods:
            entry_a = char_a.get((wd, pd), {})
            entry_b = char_b.get((wd, pd), {})
            entry_c = char_c.get((wd, pd), {})
            entry_e = char_e.get((wd, pd), {})
            slots.append({
                "weekday": wd,
                "period": pd,
                "period_label": entry_a.get("period_label", pd),
                "char_A": entry_a,
                "char_B": entry_b,
                "char_C": entry_c,
                "char_E": entry_e,
            })
    return {
        "source_sheet": "行程表-角色A/B/C/D/E",
        "cycle_days": 7,
        "slots": slots,
    }


def build_art_manifest(sheet: Dict[int, Dict[str, str]]) -> Dict[str, Any]:
    assets = []
    by_category: Dict[str, int] = {}
    by_phase: Dict[str, int] = {}
    by_status: Dict[str, int] = {}
    for r in sorted(sheet.keys()):
        if r < 7:
            continue
        row = sheet.get(r)
        if not row or "A" not in row or not row["A"].startswith("ART-"):
            continue
        category = row.get("B", "")
        status = row.get("G", "")
        phase = row.get("I", "")
        by_category[category] = by_category.get(category, 0) + 1
        by_phase[phase] = by_phase.get(phase, 0) + 1
        by_status[status] = by_status.get(status, 0) + 1
        assets.append({
            "id": row["A"],
            "category": category,
            "name": row.get("C", ""),
            "description": row.get("D", ""),
            "filename": row.get("E", ""),
            "spec": row.get("F", ""),
            "status": status,
            "basis": row.get("H", ""),
            "phase": phase,
            "notes": row.get("J", ""),
        })
    return {
        "source_sheet": "美術清單(場景)",
        "total_slots": len(assets),
        "summary_by_category": by_category,
        "summary_by_phase": by_phase,
        "summary_by_status": by_status,
        "assets": assets,
    }


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_game_js_data(path: Path, bundle: Dict[str, Any]) -> None:
    """Export all structured design datasets as a synchronous JS bundle for browser and RPG Maker MV."""
    path.parent.mkdir(parents=True, exist_ok=True)
    header = (
        "/*\n"
        " * Auto-generated by tools/export_design_docs.py from design/source/遊戲企劃表.xlsx\n"
        " * Do not edit manually; re-run `python3 tools/export_design_docs.py` after updating the spreadsheet.\n"
        " */\n"
        "(function () {\n"
        '    "use strict";\n'
        "    window.GameDesignData = "
    )
    footer = ";\n})();\n"
    body = json.dumps(bundle, ensure_ascii=False, indent=2)
    path.write_text(header + body + footer, encoding="utf-8")


def main() -> None:
    if not XLSX_PATH.exists():
        raise FileNotFoundError(f"Missing source workbook: {XLSX_PATH}")

    sheets = load_workbook_sheets(XLSX_PATH)
    extracted_images = extract_embedded_images(XLSX_PATH, ASSETS_DIR)

    rooms_data = build_rooms(sheets["區域&道具"])
    chars_data = build_characters_and_locks(sheets["角色與事件鎖"])
    events_data = build_events_and_moves(sheets["角色與事件鎖"])
    schedules_data = build_schedules(sheets)
    art_data = build_art_manifest(sheets["美術清單(場景)"])

    outputs = {
        DATA_DIR / "rooms.json": rooms_data,
        DATA_DIR / "characters_and_locks.json": chars_data,
        DATA_DIR / "events_and_moves.json": events_data,
        DATA_DIR / "schedules.json": schedules_data,
        DATA_DIR / "art_manifest.json": art_data,
    }

    for out_path, data in outputs.items():
        write_json(out_path, data)
        print(f"Wrote {out_path.relative_to(REPO_ROOT)}")

    write_game_js_data(
        GAME_JS_DATA_PATH,
        {
            "rooms": rooms_data,
            "characters_and_locks": chars_data,
            "events_and_moves": events_data,
            "schedules": schedules_data,
            "art_manifest": art_data,
        },
    )
    print(f"Wrote {GAME_JS_DATA_PATH.relative_to(REPO_ROOT)}")

    for img in extracted_images:
        print(f"Extracted {img}")


if __name__ == "__main__":
    main()
