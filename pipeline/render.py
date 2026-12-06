# Renders Gym Class App Store screenshots (2796x1290) and an App Preview (1920x886) from their own gameplay clips.
import os, subprocess, sys
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

S = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(S, "gymsrc")
OUT = os.path.join(S, "gymout"); os.makedirs(OUT, exist_ok=True)
FF = os.path.join(S, "ffm", "imageio_ffmpeg", "binaries", "ffmpeg-win-x86_64-v9.0.2.exe")
BASE = "http://127.0.0.1:18451/frame.html"
# key -> (clip, poster, seconds into clip for the still)
SHOTS = {
    "credence": ("credence-quarter.DnKm8ZEY.mp4", "credence-quarter.Dxllf6lq.jpg"),
    "kart": ("kart-pack.Dgmp2yiX.mp4", "kart-pack.BVONXxzI.jpg"),
    "drawback": ("drawback-cat.fkr22Frv.mp4", "drawback-cat.OFww868P.jpg"),
    "stack": ("stack-checkpoint.BMMfBFMN.mp4", "stack-checkpoint.C6hsJUuF.jpg"),
    "tumble": ("tumble-sweeper.DXPZgvYH.mp4", "tumble-sweeper.Ud8z8rL_.jpg"),
    "football": ("football-catch.DmEGOGnt.mp4", "football-catch.lFSyalqI.jpg"),
}
SIZES = {"shot": (2796, 1290), "prev": (1920, 886)}
BOX = (534, 72, 802, 501)  # screen box in CSS px (unrotated), from frame.html
ROT = -2.5

def layers(b, key, kind):
    W, H = SIZES[kind]; dsf = W / 1398
    paths = {}
    for m in ("over", "mask"):
        pg = b.new_page(viewport={"width": 1398, "height": 645}, device_scale_factor=dsf)
        pg.goto(f"{BASE}?s={key}" + ("&mask=1" if m == "mask" else ""), wait_until="networkidle")
        pg.wait_for_function("window.ready === true"); pg.wait_for_timeout(200)
        p = os.path.join(OUT, f"_{kind}_{key}_{m}.png"); pg.screenshot(path=p); pg.close()
        im = Image.open(p)
        if im.size != (W, H): im.resize((W, H), Image.LANCZOS).save(p)
        paths[m] = p
    return paths

def geom(kind):
    W, H = SIZES[kind]; k = W / 1398
    x, y, w, h = BOX
    cw, ch = int(w * k * 1.08) // 2 * 2, int(h * k * 1.08) // 2 * 2   # overscan so rotation never shows edges
    cx, cy = (x + w / 2) * k, (y + h / 2) * k
    return W, H, cw, ch, int(cx - cw / 2), int(cy - ch / 2)

def still(key, paths):
    W, H, cw, ch, ox, oy = geom("shot")
    poster = Image.open(os.path.join(SRC, SHOTS[key][1])).convert("RGB")
    r = max(cw / poster.width, ch / poster.height)
    poster = poster.resize((int(poster.width * r) + 1, int(poster.height * r) + 1), Image.LANCZOS)
    l, t = (poster.width - cw) // 2, (poster.height - ch) // 2
    poster = poster.crop((l, t, l + cw, t + ch)).rotate(-ROT, resample=Image.BICUBIC, expand=False)
    canvas = Image.new("RGB", (W, H)); canvas.paste(poster, (ox, oy))
    over = Image.open(paths["over"]).convert("RGB"); mask = Image.open(paths["mask"]).convert("L")
    out = Image.composite(canvas, over, mask)
    p = os.path.join(OUT, f"gymclass-appstore-{list(SHOTS).index(key) + 1}-{key}.png"); out.save(p, optimize=True)
    out.convert("RGB").resize((1398, 645), Image.LANCZOS).save(p.replace(".png", "-web.jpg"), quality=86)
    return p

def segment(key, paths, dur=3.2):
    W, H, cw, ch, ox, oy = geom("prev")
    clip = os.path.join(SRC, SHOTS[key][0]); out = os.path.join(OUT, f"_seg_{key}.mp4")
    fc = (f"[1:v]fps=30,scale={cw}:{ch}:force_original_aspect_ratio=increase,crop={cw}:{ch},rotate={-ROT}*PI/180:c=black,"
          f"pad={W}:{H}:{ox}:{oy}:black,format=gbrp[clip];[0:v]format=gbrp[over];[2:v]scale={W}:{H},format=gray,format=gbrp[m3];"
          f"[over][clip][m3]maskedmerge,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]")
    subprocess.run([FF, "-loglevel", "error", "-y", "-loop", "1", "-t", str(dur), "-i", paths["over"],
                    "-stream_loop", "-1", "-t", str(dur), "-i", clip, "-loop", "1", "-t", str(dur), "-i", paths["mask"],
                    "-filter_complex", fc, "-map", "[v]", "-r", "30", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-t", str(dur), out], check=True)
    return out

if __name__ == "__main__":
    mode = sys.argv[1]
    keys = sys.argv[2:] or list(SHOTS)
    with sync_playwright() as p:
        b = p.chromium.launch()
        if mode == "stills":
            for k in keys: print(still(k, layers(b, k, "shot")))
        elif mode == "preview":
            segs = [segment(k, layers(b, k, "prev")) for k in keys]
            lst = os.path.join(OUT, "_list.txt")
            open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
            dst = os.path.join(OUT, "gymclass-app-preview-1920x886.mp4")
            subprocess.run([FF, "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-f", "lavfi", "-t", str(3.2 * len(segs)), "-i", "anullsrc=r=44100:cl=stereo",
                            "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-shortest", "-movflags", "+faststart", dst], check=True)
            print(dst)
        b.close()
