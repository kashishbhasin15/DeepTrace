import os
import hmac
from flask import Flask, request, jsonify
from PIL import UnidentifiedImageError, Image
from model import analyze_image

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 11 * 1024 * 1024
secret = os.environ["ML_API_KEY"].encode()
if len(secret) < 32:
    raise RuntimeError("Set ML_API_KEY to a random value of at least 32 characters")

@app.get("/")
def health():
    return jsonify(status="ready")

@app.post("/predict")
def predict():
    if not hmac.compare_digest(request.headers.get("X-ML-Key", "").encode(), secret):
        return jsonify(message="Unauthorized"), 401
    file = request.files.get("image")
    if file is None:
        return jsonify(message="Image required"), 400
    data = file.read(10485761)
    if len(data) > 10485760:
        return jsonify(message="Maximum 10 MB"), 413
    try:
        result = analyze_image(data)
    except (ValueError, OSError, UnidentifiedImageError, Image.DecompressionBombError):
        return jsonify(message="Invalid image or over 12 megapixels"), 400
    result["image"] = {"filename":file.filename}
    return jsonify(result)
