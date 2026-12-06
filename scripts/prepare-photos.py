"""Export reviewed WebP crops from a private JSON list. Requires Pillow."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
import re
from PIL import Image, ImageCms, ImageEnhance, ImageFilter, ImageOps
from io import BytesIO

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
        rotations = {0: None, 90: Image.Transpose.ROTATE_90, 180: Image.Transpose.ROTATE_180, 270: Image.Transpose.ROTATE_270}
        if rotation := rotations[item.get("rotate", 0)]:
            img = img.transpose(rotation)
        rgb = item.get("rgb", [1, 1, 1])
        channels = [ch.point([min(255, round(n * gain)) for n in range(256)]) for ch, gain in zip(img.split(), rgb)]
        img = Image.merge("RGB", channels)
        img = ImageEnhance.Brightness(img).enhance(item.get("brightness", 1))
        img = ImageEnhance.Contrast(img).enhance(item.get("contrast", 1))
        widths = sorted({min(width, img.width) for width in (480, 800, 1200)})
        files = []
        for width in widths:
            resized = img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS)
            resized = resized.filter(ImageFilter.UnsharpMask(radius=0.85, percent=38, threshold=3))
            name = f"{key}-{width}.webp"
            resized.save(output / name, "WEBP", quality=86, method=6)
            files.append(name)
        index[key] = {"width": widths[-1], "height": round(img.height * widths[-1] / img.width), "widths": widths}
        records.append({**item, "sha256": sha256(source.read_bytes()).hexdigest(), "files": files,
                        "sharpening": {"radius": 0.85, "percent": 38, "threshold": 3}, "webp_quality": 86})
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True) + "\n")
    manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n")

if __name__ == "__main__":
    main()
