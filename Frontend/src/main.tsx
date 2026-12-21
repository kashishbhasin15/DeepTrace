import { createRoot } from "react-dom/client";
import { useState, useLayoutEffect } from "react";
import "./global.css";
import { effects } from "./effects";
import { user, restore, loading } from "./store";
import Home from "./pages/Home";
import Scan from "./pages/Scan";
import Report from "./pages/Report";
import History from "./pages/History";
import Account from "./pages/Account";

const routes = {
  scan: Scan,
  report: Report,
  history: History,
  account: Account,
};
function route(): keyof typeof routes | "home" {
  const key = location.hash === "#upload" ? "scan" : location.hash.slice(1);
  return Object.hasOwn(routes, key) ? (key as keyof typeof routes) : "home";
}
function App() {
  const [requested, setPage] = useState(route);
  const [, refresh] = useState(0);
  const u = user();
  const page = !u && requested !== "home" ? "account" : requested;
  useLayoutEffect(() => {
    const change = () => setPage(route());
    const sync = () => refresh((n) => n + 1);
    window.addEventListener("hashchange", change);
    window.addEventListener("profile", sync);
    const cleanup = effects();
    void restore();
    return () => {
      cleanup();
      window.removeEventListener("hashchange", change);
      window.removeEventListener("profile", sync);
    };
  }, []);
  useLayoutEffect(() => {
    document.body.classList.toggle("sub", page !== "home");
    document
      .querySelectorAll<HTMLElement>("nav [data-p]")
      .forEach((a) => a.classList.toggle("act", a.dataset.p === page));
    document.getElementById("p-home")!.classList.toggle("on", page === "home");
    scrollTo(0, 0);
    window.dispatchEvent(new Event("pagechange"));
  }, [page, u]);
  const Page = page === "home" ? null : routes[page];
  return (
    <>
      <div id="bar"></div>
      {/* <canvas id="gc"></canvas> */}
      <nav className="glass">
        <a
          className="dtlogo"
          href="#home"
          onClick={() => {
            scrollTo(0, 0);
          }}
        >
          <svg
            viewBox="0 0 42 42"
            width="34"
            fill="none"
            stroke="#67edff"
            strokeWidth="3"
          >
            <path d="M4 37.0V4.0 C48 4.0 48 37.0 4 37.0Z" />
            <path d="M10 34.0V7.0 C42 7.0 42 34.0 10 34.0Z" />
            <path d="M16 31.0V10.0 C36 10.0 36 31.0 16 31.0Z" />
          </svg>
          DEEPTRACE
        </a>
        <span className="l">
          <a data-p="home" href="#home">
            Home
          </a>
          {u && (
            <>
              <a data-p="scan" href="#scan">
                Upload
              </a>
              <a data-p="report" href="#report">
                Report
              </a>
              <a data-p="history" href="#history">
                History
              </a>
            </>
          )}
        </span>
        <span className="actions">
          <button className="dt-skip" id="dt-skip">
            Skip intro
          </button>
          {u && (
            <a data-p="scan" href="#scan" className="mo">
              Upload
            </a>
          )}
          <a id="acb" className="acp" href="#account" data-p="account">
            <i className="av">{u ? u.username[0].toUpperCase() : "→"}</i>
            {u ? u.username.split(" ")[0] : "Sign in"}
          </a>
        </span>
      </nav>
      
      <Home />
      <div className="aur">
        <i></i>
        <i></i>
      </div>
      {Page && (
        <div className="pg on" id={"p-" + page}>
          <div className="sub">
            {loading ? (
              <p>Checking session…</p>
            ) : (
              <Page key={u?.id ?? "public"} />
            )}
          </div>
        </div>
      )}
      <div id="toast" className="glass"></div>
      <footer>© 2026 DeepTrace</footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
