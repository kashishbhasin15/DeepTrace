import { useState, useRef, useEffect } from "react";
import { type Entry, detect, toast, message } from "../store";
import "./Scan.css";
function shrink(im: HTMLImageElement, w: number) {
  const k = Math.min(1, w / im.naturalWidth),
    c = document.createElement("canvas");
  c.width = Math.round(im.naturalWidth * k);
  c.height = Math.round(im.naturalHeight * k);
  c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.72);
}
export default function Scan() {
  const busy = useRef(false);
  const input = useRef<HTMLInputElement>(null),
    active = useRef(true);
  const [preview, show] = useState(""),
    [result, finish] = useState<Entry>(),
    [over, hover] = useState(false);
  function reset() {
    show("");

    finish(undefined);
  }
  async function run(file?: File) {
    if (busy.current || !file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 10485760
    )
      return toast("Choose a JPG, PNG or WebP up to 10 MB");
    busy.current = true;
    reset();
    const im = new Image(),
      url = URL.createObjectURL(file);
    try {
      im.src = url;
      await im.decode();
      if (!active.current) return;
      show(shrink(im, 1000));
      const e = await detect(file);
      if (!active.current) return;
      finish(e);
    } catch (err) {
      reset();
      toast(message(err));
    } finally {
      URL.revokeObjectURL(url);
      busy.current = false;
    }
  }
  useEffect(() => {
    active.current = true;
    const paste = (ev: ClipboardEvent) => run(ev.clipboardData?.files[0]);
    window.addEventListener("paste", paste);
    return () => {
      active.current = false;
      busy.current = false;
      window.removeEventListener("paste", paste);
    };
  }, []);
  return (
    <>
      <span className="tag">New scan</span>
      <h1 className="h1s">
        Drop it. <span className="grad">We’ll scan it.</span>
      </h1>
      <p className="lead">
        Drop an image on the orb, click it, or paste one with Ctrl + V.
      </p>
      <p className="lead">Images and results are saved to your account.</p>
      {!preview ? (
        <div id="s-in">
          <div
            className={"orbw " + (over ? "ov" : "")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") input.current?.click();
            }}
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              hover(true);
            }}
            onDragLeave={() => hover(false)}
            onDrop={(e) => {
              e.preventDefault();
              hover(false);
              run(e.dataTransfer.files[0]);
            }}
          >
            <i className="rn" />
            <i className="rn" />
            <i className="rn" />
            <div className="orb glass">
              <div>
                ⬆<b>Drop image</b>
                <span>JPG · PNG · WEBP · 10 MB</span>
              </div>
            </div>
          </div>
          <div className="chips">
            <div className="glass">ViT-B/16</div>
            <div className="glass">🧾 Report and history</div>
          </div>
          <input
            id="f"
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => {
              run(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="glass lv">
          <div>
            <div className="pv">
              <img src={preview} alt="Preview" />
              {!result && <div className="sc" />}
            </div>
          </div>
          <div>
            <ul className="st">
              <li className={result ? "done" : "run"} role="status">
                {result
                  ? "Report saved"
                  : "Uploading and analysing your image… Keep this page open."}
              </li>
            </ul>
            {result && (
              <div id="s-sum">
                <div
                  className="vd"
                  style={{ color: result.bad ? "var(--red)" : "var(--ok)" }}
                >
                  {result.result.prediction.class}
                </div>
                Confidence {result.conf}% · saved to history
                <div className="row">
                  <button
                    className="sb"
                    onClick={() => (location.hash = "report")}
                  >
                    View full report →
                  </button>
                  <button className="gb" onClick={reset}>
                    Scan another
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
