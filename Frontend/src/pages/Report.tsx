import { useState, useEffect, type CSSProperties } from "react";
import { useHistory, getReport, message, toast, type Entry } from "../store";
import "./Report.css";
import { downloadReport } from "../utils/downloadReport";


const label = (key: string) =>
  key.replace(/[A-Z]/g, (x) => " " + x).replace(/^./, (x) => x.toUpperCase());
export default function Report() {
  const { current, status } = useHistory();
  const [downloading, setDownloading] = useState(false);
  const [e, set] = useState<Entry>(),
    [error, fail] = useState(""),
    [view, show] = useState("Original");
  useEffect(() => {
    let active = true;
    if (current)
      getReport(current.k)
        .then((x) => {
          if (active) set(x);
        })
        .catch((err) => {
          if (active) fail(message(err));
        });
    return () => {
      active = false;
    };
  }, [current]);
  if (error || status) return <p role="status">{error || status}</p>;
  if (!current)
    return (
      <div className="glass pan2">
        <h2>No report yet</h2>
        <button className="sb" onClick={() => (location.hash = "scan")}>
          Upload an image
        </button>
      </div>
    );
  if (!e) return <p>Loading report…</p>;
  const r = e.result,
    color = e.bad ? "var(--red)" : "var(--ok)";
  const views: Record<string, string | undefined> = {
    Original: e.img,
    Overlay: r.heatmap?.overlay,
    Heatmap: r.heatmap?.image,
  };
  return (
    <div id="rpt">
      <div className="row report-heading">
        <span className="tag report-tag">Forensic report</span>
        <span>{new Date(e.t).toLocaleString()}</span>
      </div>
      <div className="glass vb" style={{ "--vc": color } as CSSProperties}>
        <div className="ring big">
          <svg viewBox="0 0 120 120">
            <circle className="bg2" cx="60" cy="60" r="50" />
            <circle
              className="fg"
              cx="60"
              cy="60"
              r="50"
              style={{
                stroke: color,
                strokeDashoffset: 314 * (1 - e.conf / 100),
              }}
            />
          </svg>
          <div>{e.conf}%</div>
        </div>
        <div>
          <span className="tag">ViT-B/16 · model confidence</span>
          <h1 className="vd" style={{ color }}>
            {r.prediction.class}
          </h1>
          <p className="lead verdict-copy">{e.name}</p>Automated predictions can
          be wrong. Attention shows where the model focused and cannot establish
          tampering.
        </div>
      </div>
      <div className="rp">
        <div className="glass pan2">
          <div className="pv">
            <img id="ri" src={views[view]} alt={view} />
          </div>
          <div className="row image-details">
            {Object.keys(views)
              .filter((k) => views[k])
              .map((k) => (
                <button
                  className="gb heatmap-toggle"
                  aria-pressed={view === k}
                  key={k}
                  onClick={() => show(k)}
                >
                  {k}
                </button>
              ))}
          </div>
        </div>
        <div className="glass pan2">
          <h3>Class probabilities</h3>
          {Object.entries(r.probabilities ?? {}).map(([k, v]) => (
            <div className="br" key={k}>
              <div>
                {k}
                <em>{v}%</em>
              </div>
              <p>
                <i style={{ width: v + "%", background: "var(--cyan)" }} />
              </p>
            </div>
          ))}
          <p>{r.reasoning}</p>
        </div>
      </div>
      <div className="rp">
        <div className="glass pan2">
          <h3>Attention analysis</h3>
          {Object.entries(r.attentionAnalysis ?? {}).map(([k, v]) => (
            <div className="br" key={k}>
              {label(k)}{" "}
              <strong>
                {v}
                {k.endsWith("Percentage") ? "%" : ""}
              </strong>
            </div>
          ))}
        </div>
        <div className="glass pan2">
          <h3>Key indicators</h3>
          {r.keyIndicators?.map((i) => (
            <p key={i.name}>
              {i.name} · {i.value} ({i.score})
            </p>
          ))}
          {r.visualPatterns?.map((v) => (
            <p key={v}>{v}</p>
          ))}
        </div>
      </div>
      {Object.entries(r.geminiReport ?? {}).map(([k, v]) => (
        <article className="glass pan2" key={k}>
          <h3>{label(k)}</h3>
          <p>{v}</p>
        </article>
      ))}
      <div className="row">
        <button className="sb" onClick={() => (location.hash = "scan")}>
          Scan another
        </button>
        <button
          className="gb"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                [e.name, r.prediction.class, e.conf + "%", r.reasoning].join(
                  "\n",
                ),
              );
              toast("Summary copied");
            } catch {
              toast("Clipboard unavailable");
            }
          }}
        >
          Copy summary
        </button>
        <button
  className="download-report-btn"
  disabled={downloading}
  onClick={async () => {
    try {
      setDownloading(true);

      await downloadReport(e);

      toast("Report generated successfully");
    } catch (error) {
      console.error("PDF Error:", error);
      toast("Failed to generate report");
    } finally {
      setDownloading(false);
    }
  }}
>
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>

  {downloading ? "Generating PDF..." : "Download Report"}
</button>
        <button className="gb" onClick={() => (location.hash = "history")}>
          History
        </button>
      </div>
    </div>
  );
}
