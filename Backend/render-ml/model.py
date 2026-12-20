import base64, io
from pathlib import Path
import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

cv2.setNumThreads(1)
options=ort.SessionOptions()
options.intra_op_num_threads=1
options.inter_op_num_threads=1
options.enable_cpu_mem_arena=False
options.enable_mem_pattern=False
options.add_session_config_entry("session.disable_prepacking","1")
options.graph_optimization_level=ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
session=ort.InferenceSession(str(Path(__file__).with_name("vit.onnx")),options,providers=["CPUExecutionProvider"])
labels=["AI-Generated Images","fake","real"]

# Base64
def encode(img):
    _, buffer = cv2.imencode(".png", img)
    return "data:image/png;base64," + base64.b64encode(buffer).decode()



# Analysis
def analyze_attention(a):
    a = cv2.resize(a, (224, 224))
    a = cv2.normalize(a, None, 0, 1, cv2.NORM_MINMAX)

    regions = [
        "top-left", "top-center", "top-right",
        "middle-left", "center", "middle-right",
        "bottom-left", "bottom-center", "bottom-right"
    ]

    scores = [
        np.mean(a[i*74:(i+1)*74, j*74:(j+1)*74])
        for i in range(3)
        for j in range(3)
    ]

    mean = float(a.mean())
    maximum = float(a.max())
    high = float((a >= .75).mean() * 100)
    strongest = regions[int(np.argmax(scores))]
    center = float(scores[4])

    border = np.concatenate([
        a[:40].ravel(),
        a[-40:].ravel(),
        a[:, :40].ravel(),
        a[:, -40:].ravel()
    ])

    boundary = float(border.mean())
    concentration = min(float(a.std() * 2), 1)

    return {
        "map": a,
        "meanAttention": round(mean, 3),
        "maximumAttention": round(maximum, 3),
        "highAttentionPercentage": round(high, 2),
        "strongestRegion": strongest,
        "centralRegionScore": round(center, 3),
        "boundaryAttention": round(boundary, 3),
        "concentrationScore": round(concentration, 3)
    }


def level(x):
    return "High" if x >= .67 else "Medium" if x >= .34 else "Low"


# Main analysis
def analyze_image(image_bytes):
    with Image.open(io.BytesIO(image_bytes),formats=["JPEG","PNG","WEBP"]) as source:
        if source.width*source.height>12000000:
            raise ValueError("Image too large")
        image=source.convert("RGB")
    resized=image.resize((224,224),Image.Resampling.BILINEAR)
    x=np.asarray(resized,dtype=np.float32)/255
    x=(x-np.float32([.485,.456,.406]))/np.float32([.229,.224,.225])
    tensor=np.ascontiguousarray(x.transpose(2,0,1)[None])
    logits,attention=session.run(None,{"image":tensor})
    exp=np.exp(logits[0]-logits.max())
    probs=exp/exp.sum()
    index=int(probs.argmax())
    predicted=labels[index]
    confidence=float(probs[index])*100
    probabilities={k:round(float(p)*100,2) for k,p in zip(labels,probs)}
    analysis=analyze_attention(attention[-1,0,0,1:].reshape(14,14))
    a = (analysis.pop("map") * 255).astype(np.uint8)

    heatmap = cv2.applyColorMap(
        a,
        cv2.COLORMAP_JET
    )

    original = np.array(
        image.resize((224, 224))
    )

    original = cv2.cvtColor(
        original,
        cv2.COLOR_RGB2BGR
    )

    overlay = cv2.addWeighted(
        original, .6, heatmap, .4, 0
    )

    concentration = analysis["concentrationScore"]
    center = analysis["centralRegionScore"]
    boundary = analysis["boundaryAttention"]

    indicators = [
        {
            "name": "Attention Concentration",
            "value": level(concentration),
            "score": concentration
        },
        {
            "name": "Central Region Attention",
            "value": level(center),
            "score": center
        },
        {
            "name": "Boundary Attention",
            "value": level(boundary),
            "score": boundary
        }
    ]

    patterns = [
        f"Strongest model attention is around the "
        f"{analysis['strongestRegion']} region.",
        (
            "Attention is strongly localized."
            if concentration >= .67
            else "Attention is moderately localized."
            if concentration >= .34
            else "Attention is relatively distributed."
        ),
        (
            "High attention is present in the central region."
            if center >= .67
            else "Moderate attention is present in the central region."
            if center >= .34
            else "Low attention is present in the central region."
        ),
        (
            "Elevated attention is present near image boundaries."
            if boundary >= .67
            else "Moderate attention is present near image boundaries."
            if boundary >= .34
            else "Boundary attention is relatively low."
        ),
        f"{analysis['highAttentionPercentage']}% of the image receives high attention."
    ]

    reasoning = (
        f"The ViT model classified this image as "
        f"{predicted} with {confidence:.2f}% confidence. "
        f"The strongest model attention is around the "
        f"{analysis['strongestRegion']} region. "
        f"Approximately {analysis['highAttentionPercentage']}% "
        f"of the image receives high attention. "
        f"This heatmap provides model interpretability and "
        f"should not be treated as definitive forensic evidence."
    )

    return {
        "success": True,

        "prediction": {
            "class": predicted,
            "confidence": round(confidence, 2)
        },

        "probabilities": probabilities,

        "heatmap": {
            "originalImage": encode(original),
            "image": encode(heatmap),
            "overlay": encode(overlay)
        },

        "attentionAnalysis": analysis,

        "keyIndicators": indicators,

        "visualPatterns": patterns,

        "reasoning": reasoning
    }