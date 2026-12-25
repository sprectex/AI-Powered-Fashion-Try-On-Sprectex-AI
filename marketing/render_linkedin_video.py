"""Render a LinkedIn marketing video for Sprectex AI try-on."""
from __future__ import annotations

import math
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(r"C:\SprectexAi-Fashion")
ASSETS = ROOT / "public" / "assets"
OUT_DIR = ROOT / "marketing"
OUT_PATH = OUT_DIR / "sprectex-ai-linkedin.mp4"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

W, H, FPS = 1920, 1080, 30
RED = (225, 6, 0)
INK = (26, 18, 20)
MUTED = (92, 74, 78)
WHITE = (255, 255, 255)
CREAM = (255, 245, 246)

FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_LIGHT = r"C:\Windows\Fonts\segoeuil.ttf"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def fade(t: float, start: float, dur: float = 0.45) -> float:
    return ease((t - start) / dur)


def load_logo() -> Image.Image:
    logo = Image.open(ASSETS / "sprectex-logo.png").convert("RGBA")
    arr = np.array(logo)
    rgb = arr[:, :, :3].astype(np.int16)
    dark = (rgb[:, :, 0] < 28) & (rgb[:, :, 1] < 28) & (rgb[:, :, 2] < 28)
    arr[:, :, 3] = np.where(dark, 0, arr[:, :, 3])
    return Image.fromarray(arr, "RGBA")


def fit_cover(img: Image.Image, size: tuple[int, int]) -> Image.Image:
    tw, th = size
    scale = max(tw / img.width, th / img.height)
    nw, nh = int(img.width * scale), int(img.height * scale)
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    return resized.crop((left, top, left + tw, top + th))


def decode_video(path: Path, width: int, height: int) -> list[Image.Image]:
    cmd = [
        FFMPEG,
        "-i",
        str(path),
        "-vf",
        f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    frame_size = width * height * 3
    raw = proc.stdout
    frames = []
    for i in range(0, len(raw), frame_size):
        chunk = raw[i : i + frame_size]
        if len(chunk) < frame_size:
            break
        frames.append(Image.frombytes("RGB", (width, height), chunk))
    return frames


def text_size(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont) -> tuple[int, int]:
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0], box[3] - box[1]


def draw_centered(draw: ImageDraw.ImageDraw, text: str, y: int, fnt: ImageFont.FreeTypeFont, fill) -> None:
    tw, _ = text_size(draw, text, fnt)
    draw.text(((W - tw) / 2, y), text, font=fnt, fill=fill)


def new_canvas(color=WHITE) -> Image.Image:
    return Image.new("RGB", (W, H), color)


def paste_logo(canvas: Image.Image, logo: Image.Image, y: int, height: int = 168) -> None:
    ratio = height / logo.height
    sized = logo.resize((int(logo.width * ratio), height), Image.Resampling.LANCZOS)
    canvas.paste(sized, ((W - sized.width) // 2, y), sized)


def scene_title(t: float, logo: Image.Image) -> Image.Image:
    canvas = new_canvas(WHITE)
    draw = ImageDraw.Draw(canvas)
    a = fade(t, 0.0, 0.6)
    overlay = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    od = ImageDraw.Draw(overlay)
    paste_logo(overlay, logo, 250, 210)
    draw_centered(od, "SPRECTEX AI", 500, font(FONT_BOLD, 42), (*RED, int(255 * a)))
    draw_centered(od, "AI fashion try-on for brands and stores", 570, font(FONT_LIGHT, 40), (*INK, int(255 * a)))
    draw_centered(od, "Studio  ·  Plugin  ·  API  ·  In-store kiosk", 640, font(FONT_REG, 26), (*MUTED, int(255 * a)))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay).convert("RGB")
    return canvas


def scene_hero(t: float, frames: list[Image.Image]) -> Image.Image:
    idx = min(len(frames) - 1, int(t * 24))
    canvas = frames[idx].copy()
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for i in range(280):
        alpha = int(170 * (i / 280))
        sd.rectangle((0, H - 280 + i, W, H - 279 + i), fill=(10, 8, 8, alpha))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shade).convert("RGB")
    draw = ImageDraw.Draw(canvas)
    a = fade(t, 0.2)
    draw.text((96, 820), "See the garment on the customer.", font=font(FONT_BOLD, 54), fill=WHITE)
    draw.text((96, 900), "Virtual try-on for online stores and physical retail.", font=font(FONT_REG, 28), fill=(245, 230, 230))
    if a < 1:
        veil = Image.new("RGB", (W, H), (0, 0, 0))
        canvas = Image.blend(veil, canvas, a)
    return canvas


def scene_statement(t: float) -> Image.Image:
    canvas = new_canvas(CREAM)
    draw = ImageDraw.Draw(canvas)
    a = fade(t, 0.0)
    draw_centered(draw, "WHAT WE SELL", 300, font(FONT_BOLD, 22), RED)
    draw_centered(draw, "Try-on for stores.", 370, font(FONT_BOLD, 72), INK)
    draw_centered(draw, "Not a clothing shop.", 470, font(FONT_LIGHT, 64), RED)
    draw_centered(
        draw,
        "Sprectex AI lets shoppers see a brand's garments on themselves",
        600,
        font(FONT_REG, 30),
        MUTED,
    )
    draw_centered(draw, "before they decide — online or in store.", 648, font(FONT_REG, 30), MUTED)
    if a < 1:
        canvas = Image.blend(new_canvas(WHITE), canvas, a)
    return canvas


def scene_products(t: float) -> Image.Image:
    canvas = new_canvas(WHITE)
    draw = ImageDraw.Draw(canvas)
    draw.text((120, 90), "ONE TRY-ON SYSTEM", font=font(FONT_BOLD, 20), fill=RED)
    draw.text((120, 130), "Four ways to deploy", font=font(FONT_BOLD, 52), fill=INK)
    cards = [
        ("01", "Virtual Try-On Studio", "Shoppers upload a photo and see the garment on their own body."),
        ("02", "Store Plugin", "Add a Try-On button to product pages. The shopper stays on your site."),
        ("03", "Try-On API", "Send a person image and a garment image. Receive the fitted result."),
        ("04", "In-Store Kiosk", "A touchscreen mirror in the boutique, with camera capture and catalogue."),
    ]
    for i, (num, title, body) in enumerate(cards):
        appear = fade(t, 0.15 + i * 0.18, 0.4)
        if appear <= 0:
            continue
        col, row = i % 2, i // 2
        x = 120 + col * 860
        y = 250 + row * 340
        y += int((1 - appear) * 24)
        draw.rounded_rectangle((x, y, x + 800, y + 300), radius=8, fill=CREAM, outline=(240, 214, 216), width=2)
        draw.text((x + 40, y + 36), num, font=font(FONT_BOLD, 20), fill=RED)
        draw.text((x + 40, y + 90), title, font=font(FONT_BOLD, 36), fill=INK)
        draw.text((x + 40, y + 160), body, font=font(FONT_REG, 24), fill=MUTED)
    return canvas


def scene_before_after(t: float, before: Image.Image, after: Image.Image) -> Image.Image:
    canvas = new_canvas(WHITE)
    left = fit_cover(before, (860, 860))
    right = fit_cover(after, (860, 860))
    canvas.paste(left, (80, 140))
    canvas.paste(right, (980, 140))
    draw = ImageDraw.Draw(canvas)
    wipe = ease(min(1.0, t / 2.4))
    reveal_w = int(860 * wipe)
    if reveal_w < 860:
        cover = left.crop((reveal_w, 0, 860, 860))
        canvas.paste(cover, (980 + reveal_w, 140))
    draw.rectangle((80, 1000, 280, 1048), fill=INK)
    draw.text((104, 1008), "BEFORE", font=font(FONT_BOLD, 22), fill=WHITE)
    draw.rectangle((980, 1000, 1168, 1048), fill=RED)
    draw.text((1004, 1008), "AFTER", font=font(FONT_BOLD, 22), fill=WHITE)
    draw.text((80, 48), "From photo to fitted look", font=font(FONT_BOLD, 40), fill=INK)
    return canvas


def scene_how(t: float) -> Image.Image:
    canvas = new_canvas(CREAM)
    draw = ImageDraw.Draw(canvas)
    draw.text((120, 100), "HOW IT WORKS", font=font(FONT_BOLD, 20), fill=RED)
    draw.text((120, 140), "Three steps. Same engine everywhere.", font=font(FONT_BOLD, 46), fill=INK)
    steps = [
        ("01", "Add a photo", "Upload a full-body photo, or capture one on a kiosk camera."),
        ("02", "Choose a garment", "Pick a look from the brand catalogue, plugin, or kiosk menu."),
        ("03", "See the try-on", "Sprectex AI maps the body and returns the garment on that person."),
    ]
    for i, (num, title, body) in enumerate(steps):
        appear = fade(t, 0.1 + i * 0.2, 0.4)
        x = 120 + i * 580
        y = 320 + int((1 - appear) * 20)
        draw.rounded_rectangle((x, y, x + 540, y + 520), radius=8, fill=WHITE)
        draw.text((x + 40, y + 48), num, font=font(FONT_BOLD, 22), fill=RED)
        draw.text((x + 40, y + 140), title, font=font(FONT_BOLD, 36), fill=INK)
        # wrap body
        words = body.split()
        line = ""
        yy = y + 220
        for word in words:
            trial = (line + " " + word).strip()
            if text_size(draw, trial, font(FONT_REG, 24))[0] > 450:
                draw.text((x + 40, yy), line, font=font(FONT_REG, 24), fill=MUTED)
                yy += 40
                line = word
            else:
                line = trial
        if line:
            draw.text((x + 40, yy), line, font=font(FONT_REG, 24), fill=MUTED)
    return canvas


def scene_end(t: float, logo: Image.Image) -> Image.Image:
    canvas = new_canvas(WHITE)
    overlay = canvas.convert("RGBA")
    paste_logo(overlay, logo, 180, 190)
    canvas = overlay.convert("RGB")
    draw = ImageDraw.Draw(canvas)
    draw_centered(draw, "See it on the customer.", 430, font(FONT_BOLD, 56), INK)
    draw_centered(draw, "Book a demo for plugin, API, or in-store kiosk.", 520, font(FONT_REG, 30), MUTED)
    # CTA pills
    draw.rounded_rectangle((560, 640, 1360, 730), radius=4, fill=RED)
    draw_centered(draw, "tryon.sprectexai.com", 662, font(FONT_BOLD, 34), WHITE)
    draw_centered(draw, "www.sprectexai.com", 770, font(FONT_BOLD, 28), RED)
    return canvas


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    logo = load_logo()
    before = Image.open(ASSETS / "before.png").convert("RGB")
    after = Image.open(ASSETS / "after.png").convert("RGB")
    hero_frames = decode_video(ASSETS / "homepagevideo.mp4", W, H)

    scenes = [
        (4.0, lambda t: scene_title(t, logo)),
        (8.0, lambda t: scene_hero(t, hero_frames)),
        (4.0, scene_statement),
        (7.0, scene_products),
        (6.0, lambda t: scene_before_after(t, before, after)),
        (6.0, scene_how),
        (5.0, lambda t: scene_end(t, logo)),
    ]

    cmd = [
        FFMPEG,
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
        str(OUT_PATH),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    total = 0
    for duration, renderer in scenes:
        frames = int(duration * FPS)
        for i in range(frames):
            t = i / FPS
            frame = renderer(t)
            # short crossfade at scene start
            if i < 8 and total > 0:
                frame = Image.blend(prev, frame, i / 8)
            proc.stdin.write(frame.tobytes())
            prev = frame
            total += 1

    proc.stdin.close()
    code = proc.wait()
    if code != 0:
        raise SystemExit(f"ffmpeg failed with {code}")
    print(f"wrote {OUT_PATH} frames={total} seconds={total / FPS:.1f}")


if __name__ == "__main__":
    main()
