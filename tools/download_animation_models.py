#!/usr/bin/env python3
"""
Cherry-Game 動畫製作流程 — 本機 ComfyUI 模型準備腳本

用途：
  依照 docs/art/動畫製作流程.md 的目錄規格，自動建立 ComfyUI/models/* 子資料夾，
  並從 HuggingFace 官方儲存庫下載公開權重（支援斷點續傳與 --dry-run 預覽）。

使用範例：
  python tools/download_animation_models.py --comfyui-dir "C:/ComfyUI" --wan-version 2.1 --dry-run
  python tools/download_animation_models.py --comfyui-dir "C:/ComfyUI" --wan-version 2.1
  python tools/download_animation_models.py --comfyui-dir "C:/ComfyUI" --wan-version 2.2
"""

from __future__ import annotations

import argparse
import os
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class ModelSpec:
    stage: str
    name: str
    rel_path: str
    url: str


STAGE1_MODELS: list[ModelSpec] = [
    ModelSpec(
        stage="stage1",
        name="Pixel Art XL LoRA",
        rel_path="models/loras/pixel-art-xl.safetensors",
        url="https://huggingface.co/nerijs/pixel-art-xl/resolve/main/pixel-art-xl.safetensors",
    ),
    ModelSpec(
        stage="stage1",
        name="IP-Adapter Plus SDXL (ViT-H)",
        rel_path="models/ipadapter/ip-adapter-plus_sdxl_vit-h.safetensors",
        url="https://huggingface.co/h94/IP-Adapter/resolve/main/sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors",
    ),
    ModelSpec(
        stage="stage1",
        name="IP-Adapter CLIP Vision ViT-H",
        rel_path="models/clip_vision/CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors",
        url="https://huggingface.co/h94/IP-Adapter/resolve/main/models/image_encoder/model.safetensors",
    ),
]

CONTROLNET_MODELS: list[ModelSpec] = [
    ModelSpec(
        stage="stage1_controlnet",
        name="ControlNet Union SDXL 1.0 ProMax",
        rel_path="models/controlnet/controlnet-union-sdxl-1.0-promax.safetensors",
        url="https://huggingface.co/xinsir/controlnet-union-sdxl-1.0/resolve/main/diffusion_pytorch_model_promax.safetensors",
    ),
]

WAN_SHARED_MODELS: list[ModelSpec] = [
    ModelSpec(
        stage="wan_shared",
        name="UMT5-XXL Text Encoder (FP8)",
        rel_path="models/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors",
    ),
    ModelSpec(
        stage="wan_shared",
        name="Wan 2.1 VAE",
        rel_path="models/vae/wan_2.1_vae.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files/vae/wan_2.1_vae.safetensors",
    ),
]

WAN21_MODELS: list[ModelSpec] = [
    ModelSpec(
        stage="wan2.1",
        name="Wan 2.1 CLIP Vision H",
        rel_path="models/clip_vision/clip_vision_h.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files/clip_vision/clip_vision_h.safetensors",
    ),
    ModelSpec(
        stage="wan2.1",
        name="Wan 2.1 I2V 480P 14B (FP8)",
        rel_path="models/diffusion_models/wan2.1_i2v_480p_14B_fp8_e4m3fn.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files/diffusion_models/wan2.1_i2v_480p_14B_fp8_e4m3fn.safetensors",
    ),
]

WAN22_MODELS: list[ModelSpec] = [
    ModelSpec(
        stage="wan2.2",
        name="Wan 2.2 I2V High Noise 14B (FP8)",
        rel_path="models/diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors",
    ),
    ModelSpec(
        stage="wan2.2",
        name="Wan 2.2 I2V Low Noise 14B (FP8)",
        rel_path="models/diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors",
        url="https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors",
    ),
]


def select_models(args: argparse.Namespace) -> list[ModelSpec]:
    selected: list[ModelSpec] = []
    if not args.skip_stage1:
        selected.extend(STAGE1_MODELS)
        if not args.skip_controlnet:
            selected.extend(CONTROLNET_MODELS)

    if args.wan_version in ("2.1", "2.2", "both"):
        selected.extend(WAN_SHARED_MODELS)
    if args.wan_version in ("2.1", "both"):
        selected.extend(WAN21_MODELS)
    if args.wan_version in ("2.2", "both"):
        selected.extend(WAN22_MODELS)
    return selected


def format_mb(num_bytes: int) -> str:
    return f"{num_bytes / (1024 * 1024):.1f} MB"


def download_file(spec: ModelSpec, dest: Path, hf_token: str | None) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists():
        print(f"[SKIP] 已存在：{dest} ({format_mb(dest.stat().st_size)})")
        return

    part_path = dest.with_suffix(dest.suffix + ".part")
    existing_size = part_path.stat().st_size if part_path.exists() else 0

    headers = {"User-Agent": "Cherry-Game-Model-Downloader/1.0"}
    if hf_token:
        headers["Authorization"] = f"Bearer {hf_token}"
    if existing_size > 0:
        headers["Range"] = f"bytes={existing_size}-"

    req = urllib.request.Request(spec.url, headers=headers)
    print(f"[DOWN] {spec.name}")
    print(f"       URL  -> {spec.url}")
    print(f"       DEST -> {dest}")

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            status = getattr(resp, "status", 200)
            if existing_size > 0 and status == 206:
                mode = "ab"
                downloaded = existing_size
            else:
                mode = "wb"
                downloaded = 0

            content_length = resp.headers.get("Content-Length")
            total_size = (
                (downloaded + int(content_length)) if content_length and content_length.isdigit() else None
            )

            chunk_size = 1024 * 1024  # 1 MB
            with open(part_path, mode) as fh:
                while True:
                    chunk = resp.read(chunk_size)
                    if not chunk:
                        break
                    fh.write(chunk)
                    downloaded += len(chunk)
                    if total_size:
                        pct = downloaded * 100.0 / total_size
                        sys.stdout.write(
                            f"\r       進度：{format_mb(downloaded)} / {format_mb(total_size)} ({pct:5.1f}%)"
                        )
                    else:
                        sys.stdout.write(f"\r       已下載：{format_mb(downloaded)}")
                    sys.stdout.flush()
            print()

        part_path.replace(dest)
        print(f"[ OK ] 完成：{dest}")
    except urllib.error.HTTPError as err:
        print(f"[ERR ] HTTP {err.code} 下載失敗：{spec.url}", file=sys.stderr)
        raise
    except Exception as err:
        print(f"[ERR ] 下載中斷（保留 .part 供下次續傳）：{err}", file=sys.stderr)
        raise


def print_manual_checklist(comfy_dir: Path) -> None:
    print("\n=== 仍需至 Civitai 手動挑選下載的模型 ===")
    print(f"1. SDXL 動漫底模（Illustrious / NoobAI / Pony 系列）")
    print(f"   放置路徑：{comfy_dir / 'models' / 'checkpoints'}")
    print(f"2. Chibi / Q 版比例 LoRA（對應所選底模）")
    print(f"   放置路徑：{comfy_dir / 'models' / 'loras'}")
    print(f"3. Wan 2.1 或 Wan 2.2 對應動作 Motion LoRA（注意版本不可混用）")
    print(f"   放置路徑：{comfy_dir / 'models' / 'loras'}")
    print("\n=== ComfyUI 自訂節點提醒 ===")
    print("- 請在 ComfyUI Manager 安裝：ComfyUI_IPAdapter_plus（第一階段鎖定角色頭像用）")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="下載 Cherry-Game 動畫製作流程所需的 HuggingFace 官方 ComfyUI 模型權重"
    )
    parser.add_argument(
        "--comfyui-dir",
        required=True,
        type=Path,
        help="本機 ComfyUI 根目錄（其下應包含 models/ 資料夾）",
    )
    parser.add_argument(
        "--wan-version",
        choices=("2.1", "2.2", "both", "none"),
        default="2.1",
        help="要下載的 Wan I2V 模型版本（預設：2.1）",
    )
    parser.add_argument(
        "--skip-stage1",
        action="store_true",
        help="略過第一階段（Pixel Art LoRA / IP-Adapter / ControlNet）",
    )
    parser.add_argument(
        "--skip-controlnet",
        action="store_true",
        help="略過 ControlNet Union SDXL 下載",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="僅列出待下載清單與目標路徑，不實際建立或下載檔案",
    )
    parser.add_argument(
        "--hf-token",
        default=os.environ.get("HF_TOKEN"),
        help="選填：HuggingFace Access Token（亦可設定環境變數 HF_TOKEN）",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    comfy_dir: Path = args.comfyui_dir.expanduser().resolve()
    models = select_models(args)

    if not models:
        print("沒有選取任何模型，結束執行。")
        return 0

    print(f"目標 ComfyUI 目錄：{comfy_dir}")
    print(f"預計處理 {len(models)} 個 HuggingFace 官方模型：\n")

    for idx, spec in enumerate(models, start=1):
        dest = comfy_dir / spec.rel_path
        if args.dry_run:
            status = "已存在" if dest.exists() else "待下載"
            print(f"{idx:2d}. [{status}] {spec.name}")
            print(f"    目標：{dest}")
            print(f"    來源：{spec.url}")
        else:
            download_file(spec, dest, args.hf_token)

    print_manual_checklist(comfy_dir)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
