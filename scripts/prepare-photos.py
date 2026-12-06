"""Export reviewed WebP crops from a private JSON list. Requires Pillow."""
from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
import json
from math import dist, pi, sin
from pathlib import Path
import re
from PIL import Image, ImageCms, ImageDraw, ImageEnhance, ImageFilter, ImageOps


def rectify(img, corners):
    """Map original corners in UL, UR, LR, LL order to a rectangle."""
    ul, ur, lr, ll = [(x * img.width, y * img.height) for x, y in corners]
    width = round((dist(ul, ur) + dist(ll, lr)) / 2)
    height = round((dist(ul, ll) + dist(ur, lr)) / 2)
    return img.transform((width, height), Image.Transform.QUAD, (*ul, *ll, *lr, *ur),
                         Image.Resampling.BICUBIC)


def clean_surface(img, spots):
    """Clone small adjacent areas of the same background, with feathered edges."""
    for x, y, sample_x, sample_y, radius in spots:
        if not (0 < radius <= .06 and all(0 <= point <= 1 for point in (x, y, sample_x, sample_y))):
            raise ValueError("Corrección puntual fuera de rango")
        r = max(2, round(radius * img.width))
        target_x, target_y = round(x * img.width), round(y * img.height)
        source_x, source_y = round(sample_x * img.width), round(sample_y * img.height)
        if any(not (r <= px <= img.width - r and r <= py <= img.height - r)
               for px, py in ((target_x, target_y), (source_x, source_y))):
            raise ValueError("La corrección puntual debe quedar dentro de la foto")
        sample = img.crop((source_x - r, source_y - r, source_x + r, source_y + r))
        mask = Image.new("L", sample.size)
        ImageDraw.Draw(mask).ellipse((r//4, r//4, 2*r - r//4 - 1, 2*r - r//4 - 1), fill=255)
        img.paste(sample, (target_x - r, target_y - r), mask.filter(ImageFilter.GaussianBlur(r/6)))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("selection", type=Path)
    parser.add_argument("manifest", type=Path)
    args = parser.parse_args()
    project = Path(__file__).resolve().parents[1]
    originals, selection, manifest = (p.resolve() for p in (args.originals, args.selection, args.manifest))
    if any(p == project or project in p.parents for p in (originals, selection, manifest)):
        parser.error("Los tres argumentos deben quedar fuera del repositorio")
    index_path = project / "src/data/photos.json"
    index = json.loads(index_path.read_text()) if index_path.exists() else {}
    output = project / "public/images"
    output.mkdir(parents=True, exist_ok=True)
    records = []
    for item in json.loads(selection.read_text()):
        key = item["key"]
        source = (originals / item["path"]).resolve()
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", key) or originals not in source.parents:
            parser.error("Ruta o identificador inválido")
        with Image.open(source) as original:
            img = ImageOps.exif_transpose(original).convert("RGB")
            if icc := original.info.get("icc_profile"):
                img = ImageCms.profileToProfile(img, BytesIO(icc), ImageCms.createProfile("sRGB"))
        box = item["crop"]
        if not (0 <= box[0] < box[2] <= 1 and 0 <= box[1] < box[3] <= 1):
            parser.error(f"Recorte inválido en {key}")
        img = img.crop(tuple(round(p * size) for p, size in zip(box, (*img.size, *img.size))))
        if corners := item.get("perspective"):
            if len(corners) != 4 or any(not 0 <= v <= 1 for pt in corners for v in pt):
                parser.error(f"Perspectiva inválida en {key}")
            img = rectify(img, corners)
        rotations = {0: None, 90: Image.Transpose.ROTATE_90, 180: Image.Transpose.ROTATE_180, 270: Image.Transpose.ROTATE_270}
        if rotation := rotations[item.get("rotate", 0)]:
            img = img.transpose(rotation)
        rgb = item.get("rgb", [1, 1, 1])
        channels = [ch.point([min(255, round(n * gain)) for n in range(256)]) for ch, gain in zip(img.split(), rgb)]
        img = Image.merge("RGB", channels)
        img = ImageEnhance.Brightness(img).enhance(item.get("brightness", 1))
        img = ImageEnhance.Contrast(img).enhance(item.get("contrast", 1))
        if lift := item.get("midtones", 0):
            curve = [max(0, min(255, round(n + lift * sin(pi * n / 255)**2))) for n in range(256)]
            img = img.point(curve * 3)
        if noise := item.get("denoise", 0):
            img = Image.blend(img, img.filter(ImageFilter.MedianFilter(3)), noise)
        clean_surface(img, item.get("clean", []))
        max_width = item.get("max_width", 1200)
        # Keep a photo's previously published sizes and URLs available.
        prior = index.get(key, {}).get("widths", [])
        if any(width > img.width for width in prior):
            parser.error(f"El nuevo recorte no permite mantener los anchos publicados de {key}")
        sizes = {min(width, img.width) for width in (360, 640, 960, max_width) if width <= max_width}
        widths = sorted(sizes.union(prior))
        quality = item.get("quality", 84)
        sharpening = {"radius": 0.85, "percent": item.get("sharpen", 34), "threshold": 3}
        files = []
        for width in widths:
            resized = img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS)
            resized = resized.filter(ImageFilter.UnsharpMask(**sharpening))
            name = f"{key}-{width}.webp"
            resized.save(output / name, "WEBP", quality=quality, method=6)
            files.append(name)
        index[key] = {"width": widths[-1], "height": round(img.height * widths[-1] / img.width), "widths": widths}
        records.append({**item, "sha256": sha256(source.read_bytes()).hexdigest(), "files": files,
                        "sharpening": sharpening, "webp_quality": quality})
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True) + "\n")
    manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n")

if __name__ == "__main__":
    main()
