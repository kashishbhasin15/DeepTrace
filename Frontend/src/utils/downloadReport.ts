import { jsPDF } from "jspdf";
import type { Entry } from "../store";

async function loadImage(src: string): Promise<string> {
  const response = await fetch(src);

  if (!response.ok) {
    throw new Error("Unable to load image");
  }

  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob);

  const canvas = document.createElement("canvas");
  canvas.width = 224;
  canvas.height = 224;

  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#080c16";
  ctx.fillRect(0, 0, 224, 224);

  const scale = Math.min(
    224 / bitmap.width,
    224 / bitmap.height
  );

  const width = bitmap.width * scale;
  const height = bitmap.height * scale;

  ctx.drawImage(
    bitmap,
    (224 - width) / 2,
    (224 - height) / 2,
    width,
    height
  );

  bitmap.close();

  return canvas.toDataURL("image/png");
}

export async function downloadReport(e: Entry) {
  const pdf = new jsPDF("p", "mm", "a4");

  const r = e.result;

  const pageWidth = 210;
  const pageHeight = 297;

  let y = 42;

  function header() {
    pdf.setFillColor(5, 10, 24);
    pdf.rect(0, 0, pageWidth, 30, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.setTextColor(45, 225, 255);

    pdf.text("DEEPTRACE", 15, 14);

    pdf.setFontSize(10);
    pdf.setTextColor(220, 230, 245);

    pdf.text("AI Image Forensic Report", 15, 23);

    pdf.setFontSize(9);

    pdf.text(
      "ViT-B/16",
      195,
      17,
      { align: "right" }
    );
  }

  function checkPage(space: number) {
    if (y + space > pageHeight - 20) {
      pdf.addPage();
      header();
      y = 42;
    }
  }

  function heading(title: string) {
    checkPage(22);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(15, 55, 110);

    pdf.text(title, 15, y);

    y += 3;

    pdf.setDrawColor(80, 180, 220);
    pdf.line(15, y, 195, y);

    y += 8;
  }

  function paragraph(text: string) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(45, 50, 65);

    const lines: string[] = pdf.splitTextToSize(
      String(text),
      180
    );

    for (const line of lines) {
      checkPage(6);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(45, 50, 65);

      pdf.text(line, 15, y);

      y += 5.5;
    }

    y += 3;
  }

  function formatLabel(key: string) {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (value) => value.toUpperCase());
  }

  header();

  // Report information
  heading("Report Information");

  paragraph(`Report ID: ${e.k}`);
  paragraph(`File Name: ${e.name}`);
  paragraph(`Analysis Date: ${new Date(e.t).toLocaleString()}`);
  paragraph("Model: Vision Transformer (ViT-B/16)");

  // Prediction
  heading("Detection Result");

  pdf.setFillColor(240, 245, 252);

  pdf.roundedRect(15, y, 180, 24, 3, 3, "F");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);

  if (e.bad) {
    pdf.setTextColor(210, 45, 65);
  } else {
    pdf.setTextColor(15, 155, 95);
  }

  pdf.text(
    `Prediction: ${r.prediction.class}`,
    20,
    y + 9
  );

  pdf.setFontSize(12);
  pdf.setTextColor(30, 40, 65);

  pdf.text(
    `Confidence: ${r.prediction.confidence}%`,
    20,
    y + 18
  );

  y += 34;

  // Images
  checkPage(85);
  heading("Visual Analysis");

  const images = [
    {
      title: "Original Image",
      src: e.img,
    },
    {
      title: "Attention Heatmap",
      src: r.heatmap?.image,
    },
    {
      title: "Attention Overlay",
      src: r.heatmap?.overlay,
    },
  ];

  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    const x = 15 + i * 62;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(30, 40, 65);

    pdf.text(item.title, x + 27, y, {
      align: "center",
    });

    try {
      if (!item.src) {
        throw new Error("Image unavailable");
      }

      const image = await loadImage(item.src);

      pdf.addImage(
        image,
        "PNG",
        x,
        y + 5,
        54,
        54
      );
    } catch {
      pdf.setFontSize(9);
      pdf.text("Image unavailable", x + 5, y + 30);
    }
  }

  y += 70;

  // Class probabilities
  heading("Class Probabilities");

  for (const [key, value] of Object.entries(
    r.probabilities ?? {}
  )) {
    checkPage(16);

    pdf.setFontSize(10);
    pdf.setTextColor(30, 40, 65);

    pdf.text(key, 15, y);

    pdf.text(`${value}%`, 195, y, {
      align: "right",
    });

    y += 3;

    pdf.setFillColor(225, 232, 245);
    pdf.roundedRect(15, y, 180, 3, 1, 1, "F");

    pdf.setFillColor(20, 165, 210);

    const barWidth = Math.max(
      0,
      Math.min(180, (value / 100) * 180)
    );

    if (barWidth > 0) {
      pdf.rect(15, y, barWidth, 3, "F");
    }

    y += 10;
  }

  // Attention analysis
  heading("Attention Analysis");

  for (const [key, value] of Object.entries(
    r.attentionAnalysis ?? {}
  )) {
    paragraph(
      `${formatLabel(key)}: ${value}${
        key.endsWith("Percentage") ? "%" : ""
      }`
    );
  }

  // Key indicators
  heading("Key Indicators");

  for (const indicator of r.keyIndicators ?? []) {
    paragraph(
      `${indicator.name}: ${indicator.value} ` +
      `(Score: ${indicator.score})`
    );
  }

  // Visual patterns
  heading("Visual Patterns");

  for (const pattern of r.visualPatterns ?? []) {
    paragraph(`- ${pattern}`);
  }

  // Model reasoning
  if (r.reasoning) {
    heading("Model Interpretation");
    paragraph(r.reasoning);
  }

  // Gemini report
  if (r.geminiReport) {
    for (const [key, value] of Object.entries(
      r.geminiReport
    )) {
      heading(formatLabel(key));
      paragraph(value);
    }
  }

  // Disclaimer
  heading("Disclaimer");

  paragraph(
    "This report is generated using automated machine learning " +
    "analysis. Predictions and attention heatmaps may contain " +
    "errors and should not be treated as definitive forensic " +
    "proof of authenticity or manipulation."
  );

  // Footer and page numbering
  const totalPages = pdf.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);

    pdf.setDrawColor(200, 210, 225);
    pdf.line(15, 282, 195, 282);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 110, 130);

    pdf.text("DeepTrace | AI Image Forensics", 15, 289);

    pdf.text(
      `Page ${i} of ${totalPages}`,
      195,
      289,
      { align: "right" }
    );
  }

  pdf.save(`DeepTrace-Report-${e.k}.pdf`);
}