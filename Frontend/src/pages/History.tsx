import { useState } from "react";
import { useHistory, user, select, remove, toast, message } from "../store";
import "./History.css";
const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  return s < 60
    ? "just now"
    : s < 3600
      ? ((s / 60) | 0) + " min ago"
      : s < 86400
        ? ((s / 3600) | 0) + " h ago"
        : new Date(t).toLocaleDateString();
};

export default function History() {
  const { a, set, status } = useHistory();
  const [filter, choose] = useState("all"),
    [q, search] = useState("");
  const u = user()!;
  if (status) return <p role="status">{status}</p>;
  const matches = a.filter(
    (x) =>
      (filter === "all" || x.bad === (filter === "bad")) &&
      x.name.toLowerCase().includes(q.toLowerCase()),
  );
  const bad = a.filter((x) => x.bad).length,
    avg = Math.round(a.reduce((s, x) => s + x.conf, 0) / a.length),
    pts = a
      .slice(0, 12)
      .reverse()
      .map(
        (x, i, r) =>
          (i / Math.max(1, r.length - 1)) * 200 + "," + (50 - x.conf * 0.46),
      )
      .join(" ");

  return (
    <>
      <span className="tag">History</span>
      <h1 className="h1s">
        Your <span className="grad">scans.</span>
      </h1>
      <p className="lead">Saved to {u.username}’s account.</p>
      {!a.length ? (
        <button className="sb" onClick={() => (location.hash = "scan")}>
          Scan an image
        </button>
      ) : (
        <>
          <div className="hs">
            <div className="glass">
              <b className="grad">{a.length}</b>
              <span>total scans</span>
            </div>
            <div className="glass">
              <b className="flag-count">{bad}</b>
              <span>fake or AI-generated</span>
            </div>
            <div className="glass">
              <b className="grad">{avg}%</b>
              <span>average confidence</span>
            </div>
            <div className="glass">
              <svg viewBox="0 0 200 54" className="trend">
                <polyline
                  points={pts}
                  fill="none"
                  stroke="#22e6ff"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span>confidence trend</span>
            </div>
          </div>

          <div className="fl">
            {Object.entries({
              all: "All",
              ok: "Authentic",
              bad: "Fake or AI",
            }).map(([f, label]) => (
              <button
                key={f}
                className={"gb " + (filter === f ? "sel" : "")}
                onClick={() => choose(f)}
              >
                {label}
              </button>
            ))}
            <input
              placeholder="Search file name…"
              value={q}
              onChange={(ev) => search(ev.target.value)}
            />
          </div>
          <div className="hg">
            {matches.map((x) => (
              <div
                className="glass hc"
                key={x.k}
                onClick={() => {
                  select(x);
                  location.hash = "report";
                }}
              >
                <img src={x.img} alt="" />
                <span className={"vt vc " + (x.bad ? "bad" : "ok")}>
                  {x.result.prediction.class}
                </span>
                <button
                  className="del"
                  title="Delete"
                  onClick={async (ev) => {
                    ev.stopPropagation();
                    const next = a.filter((y) => x.k !== y.k);
                    try {
                      await remove(x.k);
                      set(next);
                      toast("Scan deleted");
                    } catch (e) {
                      toast(message(e));
                    }
                  }}
                >
                  ✕
                </button>
                <div className="bd">
                  <b>{x.name}</b>
                  <div>
                    {x.conf}% confidence · {ago(x.t)}
                  </div>
                </div>
              </div>
            ))}
            {!matches.length && <p className="lead">No scans match.</p>}
          </div>
        </>
      )}
    </>
  );
}
