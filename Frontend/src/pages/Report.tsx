// import { useState, useEffect, type CSSProperties } from "react";
// import { useHistory, getReport, message, toast, type Entry } from "../store";
// import "./Report.css";
// import { downloadReport } from "../utils/downloadReport";


// const label = (key: string) =>
//   key.replace(/[A-Z]/g, (x) => " " + x).replace(/^./, (x) => x.toUpperCase());
// export default function Report() {
//   const { current, status } = useHistory();
//   const [downloading, setDownloading] = useState(false);
//   const [e, set] = useState<Entry>(),
//     [error, fail] = useState(""),
//     [view, show] = useState("Original");
//   useEffect(() => {
//     let active = true;
//     if (current)
//       getReport(current.k)
//         .then((x) => {
//           if (active) set(x);
//         })
//         .catch((err) => {
//           if (active) fail(message(err));
//         });
//     return () => {
//       active = false;
//     };
//   }, [current]);
//   if (error || status) return <p role="status">{error || status}</p>;
//   if (!current)
//     return (
//       <div className="glass pan2">
//         <h2>No report yet</h2>
//         <button className="sb" onClick={() => (location.hash = "scan")}>
//           Upload an image
//         </button>
//       </div>
//     );
//   if (!e) return <p>Loading report…</p>;
//   const r = e.result,
//     color = e.bad ? "var(--red)" : "var(--ok)";
//   const views: Record<string, string | undefined> = {
//     Original: e.img,
//     Overlay: r.heatmap?.overlay,
//     Heatmap: r.heatmap?.image,
//   };
//   return (
//     <div id="rpt">
//       <div className="row report-heading">
//         <span className="tag report-tag">Forensic report</span>
//         <span>{new Date(e.t).toLocaleString()}</span>
//       </div>
//       <div className="glass vb" style={{ "--vc": color } as CSSProperties}>
//         <div className="ring big">
//           <svg viewBox="0 0 120 120">
//             <circle className="bg2" cx="60" cy="60" r="50" />
//             <circle
//               className="fg"
//               cx="60"
//               cy="60"
//               r="50"
//               style={{
//                 stroke: color,
//                 strokeDashoffset: 314 * (1 - e.conf / 100),
//               }}
//             />
//           </svg>
//           <div>{e.conf}%</div>
//         </div>
//         <div>
//           <span className="tag">ViT-B/16 · model confidence</span>
//           <h1 className="vd" style={{ color }}>
//             {r.prediction.class}
//           </h1>
//           <p className="lead verdict-copy">{e.name}</p>Automated predictions can
//           be wrong. Attention shows where the model focused and cannot establish
//           tampering.
//         </div>
//       </div>
//       <div className="rp">
//         <div className="glass pan2">
//           <div className="pv">
//             <img id="ri" src={views[view]} alt={view} />
//           </div>
//           <div className="row image-details">
//             {Object.keys(views)
//               .filter((k) => views[k])
//               .map((k) => (
//                 <button
//                   className="gb heatmap-toggle"
//                   aria-pressed={view === k}
//                   key={k}
//                   onClick={() => show(k)}
//                 >
//                   {k}
//                 </button>
//               ))}
//           </div>
//         </div>
//         <div className="glass pan2">
//           <h3>Class probabilities</h3>
//           {Object.entries(r.probabilities ?? {}).map(([k, v]) => (
//             <div className="br" key={k}>
//               <div>
//                 {k}
//                 <em>{v}%</em>
//               </div>
//               <p>
//                 <i style={{ width: v + "%", background: "var(--cyan)" }} />
//               </p>
//             </div>
//           ))}
//           <p>{r.reasoning}</p>
//         </div>
//       </div>
//       <div className="rp">
//         <div className="glass pan2">
//           <h3>Attention analysis</h3>
//           {Object.entries(r.attentionAnalysis ?? {}).map(([k, v]) => (
//             <div className="br" key={k}>
//               {label(k)}{" "}
//               <strong>
//                 {v}
//                 {k.endsWith("Percentage") ? "%" : ""}
//               </strong>
//             </div>
//           ))}
//         </div>
//         <div className="glass pan2">
//           <h3>Key indicators</h3>
//           {r.keyIndicators?.map((i) => (
//             <p key={i.name}>
//               {i.name} · {i.value} ({i.score})
//             </p>
//           ))}
//           {r.visualPatterns?.map((v) => (
//             <p key={v}>{v}</p>
//           ))}
//         </div>
//       </div>
//       {Object.entries(r.geminiReport ?? {}).map(([k, v]) => (
//         <article className="glass pan2" key={k}>
//           <h3>{label(k)}</h3>
//           <p>{v}</p>
//         </article>
//       ))}
//       <div className="row">
//         <button className="sb" onClick={() => (location.hash = "scan")}>
//           Scan another
//         </button>
//         <button
//           className="gb"
//           onClick={async () => {
//             try {
//               await navigator.clipboard.writeText(
//                 [e.name, r.prediction.class, e.conf + "%", r.reasoning].join(
//                   "\n",
//                 ),
//               );
//               toast("Summary copied");
//             } catch {
//               toast("Clipboard unavailable");
//             }
//           }}
//         >
//           Copy summary
//         </button>
//         <button
//   className="download-report-btn"
//   disabled={downloading}
//   onClick={async () => {
//     try {
//       setDownloading(true);

//       await downloadReport(e);

//       toast("Report generated successfully");
//     } catch (error) {
//       console.error("PDF Error:", error);
//       toast("Failed to generate report");
//     } finally {
//       setDownloading(false);
//     }
//   }}
// >
//   <svg
//     width="20"
//     height="20"
//     viewBox="0 0 24 24"
//     fill="none"
//     stroke="currentColor"
//     strokeWidth="2"
//     strokeLinecap="round"
//     strokeLinejoin="round"
//   >
//     <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//     <polyline points="7 10 12 15 17 10" />
//     <line x1="12" y1="15" x2="12" y2="3" />
//   </svg>

//   {downloading ? "Generating PDF..." : "Download Report"}
// </button>
//         <button className="gb" onClick={() => (location.hash = "history")}>
//           History
//         </button>
//       </div>
//     </div>
//   );
// }











import { useState, useEffect, type CSSProperties } from "react";
import { useHistory, getReport, message, toast, type Entry } from "../store";
import { downloadReport } from "../utils/downloadReport";
import "./Report.css";

const tabs = [
  "Overview",
  "Visual analysis",
  "AI insights",
  "Attention",
  "Conclusion",
];
const label = (s: string) =>
  s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (x) => x.toUpperCase());
const clamp = (n: number) => Math.max(0, Math.min(100, n));
const tone = (s: string) =>
  /ai|synthetic/i.test(s)
    ? "#c2a0ff"
    : /fake|manipulat/i.test(s)
      ? "#ff7993"
      : /real|authentic/i.test(s)
        ? "#55efbc"
        : "#69e9ff";
function Meter({ value, title }: { value: number; title: string }) {
  const [progress, set] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(1);
      return;
    }
    const start = performance.now();
    let id = 0;
    function tick(now: number) {
      const t = clamp((now - start) / 11) / 100;
      set(1 - (1 - t) ** 3);
      if (t < 1) id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="dt-meter" aria-label={title + " " + value + "%"}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle
          r="55"
          cx="60"
          cy="60"
          strokeDasharray="1 4"
          strokeWidth="3"
          stroke="#7795b466"
        />
        <circle cx="60" cy="60" r="46" stroke="#ffffff12" strokeWidth="6" />
        <circle
          cx="60"
          cy="60"
          r="46"
          pathLength="100"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={100 - clamp(value) * progress}
        />
      </svg>
      <div>
        {Number((value * progress).toFixed(2))}%<small>{title}</small>
      </div>
    </div>
  );
}

function Viewer({ e, inspect }: { e: Entry; inspect: boolean }) {
  const heat = e.result.heatmap;
  const original = heat?.originalImage || e.img;
  const views: Record<string, string | undefined> = {
    Original: e.img,
    Compare: heat?.overlay,
    Overlay: heat?.overlay,
    Heatmap: heat?.image,
  };
  const [mode, change] = useState(
    inspect && heat?.overlay ? "Compare" : "Original",
  );
  const [split, slide] = useState(50);
  const [zoom, magnify] = useState(false);
  const compare = mode === "Compare";
  return (
    <div className="dt-card dt-view">
      <div className="dt-row">
        <strong>Image viewer</strong>
        <button aria-pressed={zoom} onClick={() => magnify(!zoom)}>
          {zoom ? "Reset" : "2× zoom"}
        </button>
      </div>
      <div
        className="dt-frame"
        onPointerMove={(ev) => {
          const box = ev.currentTarget.getBoundingClientRect();
          ev.currentTarget.style.setProperty(
            "--focus",
            [
              ((ev.clientX - box.left) / box.width) * 100 + "%",
              ((ev.clientY - box.top) / box.height) * 100 + "%",
            ].join(" "),
          );
        }}
        onPointerLeave={(ev) =>
          ev.currentTarget.style.removeProperty("--focus")
        }
      >
        <div className={zoom ? "dt-photo enlarged" : "dt-photo"}>
          <img
            src={compare ? original : views[mode]}
            alt={compare ? "Model input" : mode + " · " + e.name}
            style={{ objectFit: mode === "Original" ? "contain" : "fill" }}
          />
          {compare && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                clipPath: "inset(0 0 0 " + split + "%)",
              }}
            >
              <img src={views.Compare} alt="Attention overlay" />
            </div>
          )}
        </div>
        {compare && (
          <>
            <i className="dt-divider" style={{ left: split + "%" }}>
              ↔
            </i>
            <input
              type="range"
              min="0"
              max="100"
              value={split}
              aria-label="Compare model input and overlay"
              onChange={(ev) => slide(+ev.target.value)}
            />
          </>
        )}
        {!compare && <i className="dt-beam" key={mode} />}
      </div>
      <div className="dt-modes">
        {Object.keys(views)
          .filter((k) => views[k])
          .map((k) => (
            <button
              key={k}
              aria-pressed={mode === k}
              onClick={() => {
                change(k);
                magnify(false);
              }}
            >
              {k}
            </button>
          ))}
      </div>
      <small>
        {compare
          ? "Drag to compare input (left) and overlay (right)"
          : zoom
            ? "Move over the image to inspect details"
            : mode === "Original"
              ? "Original image · 224 × 224 viewer"
              : "Brighter regions indicate model focus"}
      </small>
    </div>
  );
}
function Attention({ e }: { e: Entry }) {
  const fields = Object.entries(e.result.attentionAnalysis ?? {});
  const scores = fields.filter(([, v]) => typeof v === "number");
  const region = String(e.result.attentionAnalysis?.strongestRegion ?? "");
  function points(scale: number, data = false) {
    return scores
      .map(([k, v], i) => {
        const a = (i * 2 * Math.PI) / scores.length - Math.PI / 2;
        const r =
          scale *
          (data
            ? clamp(Number(v) * (k.endsWith("Percentage") ? 1 : 100)) / 100
            : 1);
        return [90 + Math.cos(a) * r, 90 + Math.sin(a) * r].join(",");
      })
      .join(" ");
  }
  if (!fields.length) return <p>No attention data for this scan.</p>;
  return (
    <div className="dt-attention">
      <div>
        {scores.length >= 3 && (
          <svg
            viewBox="0 0 180 180"
            aria-label="Attention metrics, clockwise from top"
            role="img"
          >
            {[19, 38, 57, 76].map((r) => (
              <polygon
                points={points(r)}
                key={r}
                fill="none"
                stroke="#ffffff30"
              />
            ))}
            <polygon
              className="dt-radar"
              points={points(76, true)}
              stroke="#69e9ff"
              strokeWidth="2"
              fill="#48d5ff45"
            />
            {points(85)
              .split(" ")
              .map((pt, i) => (
                <text
                  key={i}
                  x={pt.split(",")[0]}
                  y={pt.split(",")[1]}
                  dy="3"
                  textAnchor="middle"
                  fontSize="10"
                  fill="white"
                >
                  {i + 1}
                </text>
              ))}
          </svg>
        )}
        {region && (
          <div className="dt-row">
            <div className="dt-grid" aria-hidden="true">
              {[
                "top-left",
                "top-center",
                "top-right",
                "middle-left",
                "center",
                "middle-right",
                "bottom-left",
                "bottom-center",
                "bottom-right",
              ].map((k) => (
                <i key={k} className={k === region ? "lit" : ""} />
              ))}
            </div>
            <small>
              Strongest region
              <br />
              {region}
            </small>
          </div>
        )}
      </div>
      <div>
        {scores.map(([k, v], i) => (
          <div className="dt-row dt-stat" key={k}>
            <span>
              {i + 1} · {label(k)}
            </span>
            <b>
              {v}
              {k.endsWith("Percentage") ? "%" : ""}
            </b>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Report() {
  const { current, status } = useHistory();
  const [entry, set] = useState<Entry>();
  const [error, fail] = useState("");
  const key = current?.k;
  useEffect(() => {
    let active = true;
    fail("");
    set(undefined);
    if (key)
      getReport(key)
        .then((x) => {
          if (active) set(x);
        })
        .catch((err) => {
          if (active) fail(message(err));
        });
    return () => {
      active = false;
    };
  }, [key]);
  if (status || error) return <p role="status">{status || error}</p>;
  if (!key)
    return (
      <div className="dt-card">
        <h2>No report yet</h2>
        <button className="sb" onClick={() => (location.hash = "scan")}>
          Upload an image
        </button>
      </div>
    );
  if (!entry || entry.k !== key) return <p role="status">Loading report…</p>;
  return <Dashboard key={key} e={entry} />;
}
function Dashboard({ e }: { e: Entry }) {
  const [tab, open] = useState(0),
    [busy, working] = useState(false);
  const r = e.result,
    verdict = r.prediction.class,
    ai = r.geminiReport ?? {};
  const probs = Object.entries(r.probabilities ?? {}).sort(
    (a, b) => b[1] - a[1],
  );
  const total = probs.reduce((n, [, v]) => n + clamp(v), 0);
  let offset = 0;
  const segments = probs.map(([k, v]) => {
    const from = offset;
    offset += (100 * clamp(v)) / (total || 1);
    return tone(k) + " " + from + "% " + offset + "%";
  });
  const group: Record<string, number> = {
    executiveSummary: 0,
    modelPredictionAndConfidence: 0,
    classProbabilityAnalysis: 0,
    numericalAttentionAnalysis: 3,
    keyIndicatorsAndVisualPatterns: 2,
    interpretationAndLimitations: 4,
    finalAssessment: 4,
  };
  const notes = Object.entries(ai).filter(
    ([k, v]) => v && (group[k] ?? 2) === tab,
  );
  async function save() {
    working(true);
    try {
      await downloadReport(e);
      toast("Report generated successfully");
    } catch {
      toast("Failed to generate report");
    } finally {
      working(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        [e.name, verdict, e.conf + "%", r.reasoning].filter(Boolean).join("\n"),
      );
      toast("Summary copied");
    } catch {
      toast("Clipboard unavailable");
    }
  }
  return (
    <div
      id="rpt"
      className="dt-report"
      style={{ "--accent": tone(verdict) } as CSSProperties}
    >
      <header className="dt-row dt-top">
        <div>
          <small className="dt-kicker">DeepTrace / ViT-B/16</small>
          <h1>Forensic report</h1>
        </div>
        <div className="dt-actions">
          <button onClick={() => (location.hash = "history")}>History</button>
          <button onClick={() => (location.hash = "scan")}>＋ New scan</button>
          <button className="dt-download" disabled={busy} onClick={save}>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
            </svg>
            {busy ? "Generating…" : "Download PDF"}
          </button>
        </div>
      </header>
      <div className="dt-tabs" role="group" aria-label="Report sections">
        {tabs.map((t, i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => open(i)}>
            {t}
          </button>
        ))}
      </div>
      <div className={"dt-main-grid" + (tab === 1 ? " inspecting" : "")}>
        <Viewer key={String(tab === 1)} e={e} inspect={tab === 1} />
        <div className="dt-card dt-info" key={tab}>
          {tab === 0 ? (
            <>
              <div className="dt-result">
                <Meter title="Confidence" value={e.conf} />
                <div>
                  <small className="dt-kicker">Model prediction</small>
                  <h2 aria-label={verdict}>
                    {Array.from(verdict).map((s, i) => (
                      <span
                        aria-hidden="true"
                        key={i}
                        style={{ animationDelay: i * 28 + "ms" }}
                      >
                        {s}
                      </span>
                    ))}
                  </h2>
                  <div className="dt-file" title={e.name}>
                    {e.name}
                  </div>
                  <small>{new Date(e.t).toLocaleString()}</small>
                </div>
              </div>
              <h3>Class probabilities</h3>
              <div className="dt-probs">
                {total > 0 && (
                  <div
                    className="dt-donut"
                    aria-hidden="true"
                    style={{
                      background: "conic-gradient(" + segments.join(",") + ")",
                    }}
                  />
                )}
                <div>
                  {probs.map(([k, v]) => (
                    <div
                      key={k}
                      className="dt-score"
                      title={k + " · " + v + "%"}
                    >
                      <div className="dt-row">
                        <span>{k}</span>
                        <b>{v}%</b>
                      </div>
                      <div>
                        <i
                          style={{ width: clamp(v) + "%", background: tone(k) }}
                        />
                      </div>
                    </div>
                  ))}
                  {!probs.length && <small>Scores unavailable</small>}
                </div>
              </div>
            </>
          ) : (
            <>
              <h2>{tabs[tab]}</h2>
              {tab === 1 && (
                <>
                  <p>
                    Inspect the uploaded image alongside the model’s 224 × 224
                    input. The comparison uses the same crop and scale as the
                    overlay.
                  </p>
                  {r.heatmap?.overlay ? (
                    <p>
                      Choose Compare and move the divider. Use the arrow keys
                      for finer control. Select 2× zoom to inspect a smaller
                      area.
                    </p>
                  ) : (
                    <p>No overlay was saved for this scan.</p>
                  )}
                  <h3>Visual patterns</h3>
                  {r.visualPatterns?.length ? (
                    r.visualPatterns.map((s, i) => (
                      <p className="dt-pattern" key={i}>
                        {s}
                      </p>
                    ))
                  ) : (
                    <p>No visual patterns available.</p>
                  )}
                </>
              )}
              {tab === 2 && (
                <>
                  <div className="dt-indicators">
                    {r.keyIndicators?.map((i) => (
                      <div key={i.name}>
                        <Meter
                          value={Number((i.score * 100).toFixed(2))}
                          title={i.value}
                        />
                        {i.name}
                      </div>
                    ))}
                  </div>
                  <p>{r.reasoning || "No model explanation was saved."}</p>
                </>
              )}
              {tab === 3 && <Attention e={e} />}
              {tab === 4 && (
                <>
                  <p>
                    The model classified <strong>{e.name}</strong> as{" "}
                    <strong>{verdict}</strong> with {e.conf}% confidence.
                  </p>
                  <p>
                    Check the source and original file before relying on this
                    result. A confidence score alone cannot verify an image’s
                    origin.
                  </p>
                </>
              )}
            </>
          )}
          {notes.map(([k, v], i) => (
            <details key={k} open={tab === 4 && i === 0}>
              <summary>{label(k)}</summary>
              <p>{v}</p>
            </details>
          ))}
        </div>
      </div>
      <footer className="dt-row dt-foot">
        <small>
          Attention highlights model focus. It cannot prove that an image was
          edited.
        </small>
        <button onClick={copy}>Copy summary</button>
      </footer>
    </div>
  );
}
