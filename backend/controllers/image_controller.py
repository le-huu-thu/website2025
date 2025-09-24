from flask import Blueprint, request, jsonify, send_file
from PIL import Image
import io
import zipfile
import os

image_bp = Blueprint("image_bp", __name__)

SUPPORTED_FORMATS = ["JPEG", "PNG", "WEBP", "BMP"]

def parse_int(value, default=0):
    try:
        return int(value)
    except (ValueError, TypeError):
        return default

@image_bp.route("/convert", methods=["POST"])
def convert_images():
    if "files" not in request.files:
        return jsonify({"error": "No files uploaded"}), 400

    files = request.files.getlist("files")
    target_format = request.form.get("format", "JPEG").upper()
    width = parse_int(request.form.get("width"), 0)
    height = parse_int(request.form.get("height"), 0)
    quality = parse_int(request.form.get("quality"), 85)

    if target_format not in SUPPORTED_FORMATS:
        return jsonify({"error": f"Unsupported format: {target_format}"}), 400

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zipf:
        for file in files:
            img = Image.open(file.stream)

            if width > 0 and height > 0:
                img = img.resize((width, height), Image.LANCZOS)

            img_io = io.BytesIO()
            save_kwargs = {"format": target_format}
            if target_format in ["JPEG", "WEBP"]:
                save_kwargs["quality"] = quality
                save_kwargs["optimize"] = True

            img.save(img_io, **save_kwargs)
            img_io.seek(0)

            filename = os.path.splitext(file.filename)[0]
            ext = target_format.lower() if target_format != "JPEG" else "jpg"
            zipf.writestr(f"{filename}.{ext}", img_io.read())

    zip_buffer.seek(0)
    return send_file(
        zip_buffer,
        mimetype="application/zip",
        as_attachment=True,
        download_name="converted_images.zip"
    )
