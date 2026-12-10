from __future__ import annotations

import math
import os
import shutil
import subprocess
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "brag-output"
WORK = OUT / "work"
FRAMES = WORK / "frames"
W, H = 960, 540
FPS = 30

PAPER = "#FAFAF5"
FOREST = "#2E7D32"
FOREST_DARK = "#123D24"
FOREST_SOFT = "#315F3B"
TURMERIC = "#F9A825"
INK = "#1A1A1A"
MUTED = "#6B6B60"
RULE = "#E2E2D8"
WHITE = "#FFFFFF"
RED = "#C62828"
BLUE = "#1D6FA5"

FONT_DIR = Path("C:/Windows/Fonts")
REGULAR = str(FONT_DIR / "segoeui.ttf")
SEMIBOLD = str(FONT_DIR / "segoeuib.ttf")
LIGHT = str(FONT_DIR / "segoeuil.ttf")


def font(path: str, size: int):
    return ImageFont.truetype(path, size)


def text(draw, xy, value, size, fill=INK, bold=False, anchor=None, spacing=4):
    draw.text(xy, value, font=font(SEMIBOLD if bold else REGULAR, size), fill=fill, anchor=anchor, spacing=spacing)


def wrap(draw, xy, value, size, fill=INK, width=380, line_gap=8, bold=False):
    f = font(SEMIBOLD if bold else REGULAR, size)
    words = value.split()
    lines, line = [], ""
    for word in words:
        trial = f"{line} {word}".strip()
        if draw.textbbox((0, 0), trial, font=f)[2] <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    y = xy[1]
    for line in lines:
        draw.text((xy[0], y), line, font=f, fill=fill)
        y += size + line_gap
    return y


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def mark(im, xy, scale=1.0, dark=False):
    d = ImageDraw.Draw(im)
    x, y = xy
    cream = PAPER if not dark else "#DDEBDD"
    for dx in (-22, 0, 22):
        d.arc((x + dx - 7 * scale, y - 28 * scale, x + dx + 7 * scale, y + 2 * scale), 180, 360, fill=cream, width=max(2, int(3 * scale)))
    rounded(d, (x - 36 * scale, y + 9 * scale, x + 36 * scale, y + 18 * scale), 5 * scale, cream)
    rounded(d, (x - 40 * scale, y + 18 * scale, x + 40 * scale, y + 66 * scale), 18 * scale, TURMERIC)
    d.line((x, y + 54 * scale, x, y + 34 * scale), fill="#1B5E20", width=max(2, int(2 * scale)))
    d.ellipse((x - 13 * scale, y + 42 * scale, x - 3 * scale, y + 47 * scale), fill="#1B5E20")
    d.ellipse((x + 3 * scale, y + 42 * scale, x + 13 * scale, y + 47 * scale), fill="#1B5E20")
    d.ellipse((x - 3 * scale, y + 31 * scale, x + 3 * scale, y + 42 * scale), fill="#1B5E20")


def phone_frame(im, box=(590, 46, 886, 508)):
    d = ImageDraw.Draw(im)
    rounded(d, box, 32, "#0C2115")
    rounded(d, (box[0] + 8, box[1] + 8, box[2] - 8, box[3] - 8), 25, PAPER)
    d.rounded_rectangle((box[0] + 104, box[1] + 11, box[0] + 190, box[1] + 17), radius=4, fill="#0C2115")
    return (box[0] + 8, box[1] + 8, box[2] - 8, box[3] - 8)


def phone_header(d, box, title, subtitle=None, dark=False):
    x1, y1, x2, y2 = box
    color = FOREST if dark else PAPER
    d.rectangle((x1, y1, x2, y1 + 78), fill=color)
    text(d, (x1 + 20, y1 + 18), title, 15, PAPER if dark else INK, True)
    if subtitle:
        text(d, (x1 + 20, y1 + 42), subtitle, 9, "#C6D8CB" if dark else MUTED)


def add_phone_scene(im, p):
    d = ImageDraw.Draw(im)
    box = phone_frame(im)
    x1, y1, x2, y2 = box
    phone_header(d, box, "Add Items")
    rounded(d, (x1 + 16, y1 + 92, x2 - 16, y1 + 133), 12, WHITE, RULE)
    text(d, (x1 + 31, y1 + 105), "⌕  tomato", 13, INK)
    text(d, (x1 + 20, y1 + 158), "RESULTS", 9, MUTED, True)
    rounded(d, (x1 + 16, y1 + 174, x2 - 16, y1 + 221), 12, WHITE, RULE)
    text(d, (x1 + 30, y1 + 188), "🍅  Tomato", 13, INK, True)
    text(d, (x2 - 53, y1 + 191), "›", 20, MUTED)
    rounded(d, (x1 + 16, y1 + 242, x2 - 16, y1 + 385), 16, "#F1F7F1")
    text(d, (x1 + 32, y1 + 260), "Tomato", 18, INK, True)
    text(d, (x1 + 32, y1 + 291), "Amount        500 g", 11, MUTED)
    text(d, (x1 + 32, y1 + 317), "Storage       Fridge", 11, MUTED)
    text(d, (x1 + 32, y1 + 350), "Use in ~10 days (est.)", 11, FOREST, True)
    rounded(d, (x1 + 16, y2 - 61, x2 - 16, y2 - 20), 12, FOREST)
    text(d, ((x1 + x2) // 2, y2 - 41), "ADD TO PANTRY", 11, WHITE, True, "mm")
    text(d, (75, 106), "A calmer kitchen", 16, TURMERIC, True)
    wrap(d, (75, 143), "Start with what is already on hand.", 42, INK, 430, 8, True)
    wrap(d, (75, 290), "Type it once. RasOi estimates from the day you add it.", 17, MUTED, 420, 6)


def home_scene(im, p):
    d = ImageDraw.Draw(im)
    box = phone_frame(im)
    x1, y1, x2, y2 = box
    phone_header(d, box, "TONIGHT · YOUR KITCHEN", "Cook what expires first.", True)
    text(d, (x1 + 20, y1 + 96), "USE FIRST", 9, MUTED, True)
    for idx, (name, days, icon) in enumerate([("Tomato", "today", "🍅"), ("Coriander", "~2d", "🌿"), ("Milk", "~3d", "🥛")]):
        xx = x1 + 16 + idx * 90
        rounded(d, (xx, y1 + 118, xx + 82, y1 + 207), 12, WHITE, RULE)
        text(d, (xx + 12, y1 + 132), icon, 19)
        text(d, (xx + 12, y1 + 163), name, 9, INK, True)
        text(d, (xx + 12, y1 + 184), days, 9, RED if idx == 0 else MUTED, True)
    rounded(d, (x1 + 16, y1 + 228, x2 - 16, y1 + 397), 17, FOREST_DARK)
    text(d, (x1 + 32, y1 + 248), "TONIGHT'S PICK", 9, TURMERIC, True)
    text(d, (x1 + 32, y1 + 283), "Tomato Rasam", 21, WHITE, True)
    wrap(d, (x1 + 32, y1 + 316), "Uses what needs attention first.", 11, "#D6E5D9", 205, 3)
    rounded(d, (x1 + 32, y1 + 365, x2 - 32, y1 + 397), 10, TURMERIC)
    text(d, ((x1 + x2) // 2, y1 + 381), "COOK THIS →", 10, INK, True, "mm")
    text(d, (75, 106), "The next decision,", 16, TURMERIC, True)
    wrap(d, (75, 143), "made visible.", 48, INK, 440, 5, True)
    wrap(d, (75, 300), "Use First brings urgency out of the fridge and into tonight.", 17, MUTED, 420, 6)


def cook_scene(im, p):
    d = ImageDraw.Draw(im)
    box = phone_frame(im)
    x1, y1, x2, y2 = box
    phone_header(d, box, "Tomato Rasam")
    text(d, (x1 + 20, y1 + 100), "Uses from your pantry", 10, FOREST, True)
    rounded(d, (x1 + 16, y1 + 125, x2 - 16, y1 + 177), 12, "#F1F7F1")
    text(d, (x1 + 31, y1 + 139), "●  Tomato", 13, INK, True)
    text(d, (x1 + 31, y1 + 160), "use today (est.)", 9, RED)
    text(d, (x1 + 20, y1 + 214), "A simple, use-it-up dinner.", 16, INK, True)
    for i, line in enumerate(["1. Heat the pan", "2. Add tomato and spices", "3. Simmer and serve"]):
        text(d, (x1 + 24, y1 + 259 + i * 26), line, 11, MUTED)
    rounded(d, (x1 + 16, y2 - 70, x2 - 16, y2 - 28), 12, FOREST)
    text(d, ((x1 + x2) // 2, y2 - 49), "I COOKED THIS!", 11, WHITE, True, "mm")
    text(d, (75, 106), "Not a dashboard.", 16, TURMERIC, True)
    wrap(d, (75, 143), "A reason to cook tonight.", 42, INK, 445, 7, True)
    wrap(d, (75, 292), "30 curated use-it-up recipes. Ranked by what is closest to its estimate.", 17, MUTED, 430, 6)


def impact_scene(im, p):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), fill=FOREST_DARK)
    mark(im, (82, 67), 0.7, True)
    text(d, (122, 52), "RasOi", 27, WHITE, True)
    text(d, (75, 146), "A ledger, not a promise.", 17, TURMERIC, True)
    wrap(d, (75, 181), "See what your kitchen actually logged.", 39, WHITE, 440, 7, True)
    wrap(d, (75, 330), "Exact counts. Labelled estimates. The low scenario always starts at 0.0.", 16, "#D6E5D9", 420, 6)
    box = phone_frame(im, (590, 38, 886, 510))
    x1, y1, x2, y2 = box
    phone_header(d, box, "TRACKED, NOT PROMISED", "What your kitchen logged", True)
    text(d, (x1 + 20, y1 + 100), "THIS WEEK", 9, MUTED, True)
    text(d, (x1 + 20, y1 + 125), "Items used", 11, MUTED)
    text(d, (x1 + 20, y1 + 150), "3", 39, FOREST, True)
    text(d, (x1 + 72, y1 + 169), "of 5", 13, MUTED)
    d.line((x1 + 20, y1 + 190, x2 - 20, y1 + 190), fill=RULE, width=1)
    text(d, (x1 + 20, y1 + 215), "Food cooked", 11, MUTED)
    text(d, (x1 + 20, y1 + 241), "~₹84 (est.)", 20, INK, True)
    text(d, (x1 + 20, y1 + 279), "CO₂e range", 11, MUTED)
    text(d, (x1 + 20, y1 + 305), "~0.0–1.8 kg (est.)", 16, INK, True)
    rounded(d, (x1 + 16, y1 + 351, x2 - 16, y1 + 429), 12, "#F1F7F1")
    wrap(d, (x1 + 29, y1 + 366), "Global averages. Not India-specific.", 10, MUTED, 220, 2)


def cause_scene(im, p):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), fill="#DCE6DD")
    # A quiet, abstract fridge grid: the cause without inventing a metric.
    for x in range(0, W, 80):
        d.line((x, 0, x + 260, H), fill="#C6D4C8", width=2)
    for y in range(90, H, 75):
        d.line((0, y, W, y - 80), fill="#C6D4C8", width=2)
    rounded(d, (72, 92, 888, 448), 30, "#F7FAF5")
    text(d, (110, 135), "THE CAUSE", 14, FOREST, True)
    wrap(d, (110, 178), "Expiry is visible.\nThe decision is not.", 50, INK, 650, 7, True)
    text(d, (110, 358), "Good food becomes invisible when dinner stays undefined.", 17, MUTED)
    mark(im, (802, 370), 0.75)


def close_scene(im, p):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), fill=FOREST_DARK)
    # Subtle moving grain and radial warmth.
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((580, -120, 1170, 470), fill=(249, 168, 37, 26))
    im = Image.alpha_composite(im.convert("RGBA"), glow).convert("RGB")
    d = ImageDraw.Draw(im)
    mark(im, (480, 166), 1.35, True)
    text(d, (480, 285), "RasOi", 60, WHITE, True, "mm")
    text(d, (480, 352), "Use it first.", 22, TURMERIC, True, "mm")
    text(d, (480, 414), "Offline · Private · No guilt", 14, "#D6E5D9", False, "mm")
    return im


def custom_frame(global_t: float) -> Image.Image:
    im = Image.new("RGB", (W, H), PAPER)
    # Product scenes start at global 8s.
    if global_t < 13:
        cause_scene(im, global_t)
    elif global_t < 25:
        add_phone_scene(im, global_t)
    elif global_t < 37:
        home_scene(im, global_t)
    elif global_t < 46:
        cook_scene(im, global_t)
    elif global_t < 54:
        impact_scene(im, global_t)
    else:
        im = close_scene(im, global_t)
    # Premium motion: slow scale pulse and edge vignette.
    pulse = 1.0 + 0.004 * math.sin(global_t * 1.3)
    if pulse != 1.0:
        nw, nh = int(W * pulse), int(H * pulse)
        scaled = im.resize((nw, nh), Image.Resampling.LANCZOS)
        im = scaled.crop(((nw - W) // 2, (nh - H) // 2, (nw + W) // 2, (nh + H) // 2))
    return im


def make_audio(path: Path):
    rate, seconds = 48000, 60
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(rate)
        for n in range(rate * seconds):
            t = n / rate
            # A restrained harmonic bed in the brand's warm, resolved mood.
            phase = 2 * math.pi * (110 * t + 0.6 * math.sin(t * 0.14))
            chord = math.sin(phase) * 0.11 + math.sin(phase * 2) * 0.045 + math.sin(phase * 1.5) * 0.035
            swell = min(1.0, t / 3) * min(1.0, (seconds - t) / 4)
            val = chord * swell
            # Soft section accents, not alarms.
            for beat in (8, 13, 25, 37, 46, 54):
                age = t - beat
                if 0 <= age < 0.22:
                    val += math.sin(2 * math.pi * 660 * age) * math.exp(-age * 24) * 0.08
            sample = max(-1, min(1, val))
            packed = int(sample * 32767).to_bytes(2, "little", signed=True)
            wf.writeframesraw(packed + packed)


def run():
    FRAMES.mkdir(parents=True, exist_ok=True)
    # Render the product portion at 30fps. The generated kitchen hook is prepended later.
    for idx in range(52 * FPS):
        global_t = 8 + idx / FPS
        custom_frame(global_t).save(FRAMES / f"frame-{idx:05d}.jpg", quality=92, subsampling=0)

    custom_frame(58.5).save(OUT / "brag.jpg", quality=95)
    make_audio(WORK / "rasoi-bed.wav")

    custom = WORK / "rasoi-product.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-framerate", str(FPS), "-i", str(FRAMES / "frame-%05d.jpg"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", str(custom)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    hook = Path("C:/Users/Bhuwan/.cursor/projects/d-projects-apps-rasoi/assets/rasoi-kitchen-hook.mp4")
    hook_text = WORK / "rasoi-hook.mp4"
    font_file = "C\\:/Windows/Fonts/segoeui.ttf"
    if hook.exists():
        vf = (
            "scale=960:540:force_original_aspect_ratio=decrease,"
            "pad=960:540:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1,"
            "drawbox=x=0:y=0:w=iw:h=ih:color=black@0.24:t=fill,"
            f"drawtext=fontfile='{font_file}':text='What should I cook before this goes bad?':"
            "fontcolor=white:fontsize=42:x=80:y=h-150:enable='between(t,2,8)'"
        )
        subprocess.run([
            "ffmpeg", "-y", "-i", str(hook), "-t", "8", "-vf", vf, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", str(hook_text)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        hook_text = custom

    concat = WORK / "concat.txt"
    concat.write_text(f"file '{hook_text.as_posix()}'\nfile '{custom.as_posix()}'\n", encoding="utf-8")
    silent = WORK / "silent-film.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat), "-t", "60",
        "-vf", "scale=960:540:flags=lanczos,fps=30,setsar=1",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(silent)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Put the settled poster in frame 0, then preserve the full 60s film.
    poster_clip = WORK / "poster-frame.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-loop", "1", "-i", str(OUT / "brag.jpg"), "-t", "0.04",
        "-r", str(FPS), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(poster_clip)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    concat_final = WORK / "concat-final.txt"
    concat_final.write_text(f"file '{poster_clip.as_posix()}'\nfile '{silent.as_posix()}'\n", encoding="utf-8")
    video_no_audio = WORK / "video-no-audio.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-i", str(poster_clip), "-i", str(silent),
        "-filter_complex", "[0:v]setpts=PTS-STARTPTS[poster];[1:v]setpts=PTS-STARTPTS[film];"
        "[poster][film]concat=n=2:v=1:a=0,scale=1920:1080:flags=lanczos,fps=30,setsar=1[v]",
        "-map", "[v]", "-t", "60", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(video_no_audio)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run([
        "ffmpeg", "-y", "-i", str(video_no_audio), "-i", str(WORK / "rasoi-bed.wav"),
        "-map", "0:v:0", "-map", "1:a:0", "-t", "60", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
        "-shortest", str(OUT / "brag.mp4")
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Rendered {OUT / 'brag.mp4'}")


if __name__ == "__main__":
    run()
