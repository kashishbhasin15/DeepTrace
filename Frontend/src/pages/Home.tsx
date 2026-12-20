import "./Home.css";
export default function Home() {
  return (
    <div className="pg on" id="p-home">
      <div className="dt-story">
        <div className="dt-main">
          <video
            id="dt-v"
            className="dt-film"
            poster="assets/face.webp"
            muted
            playsInline
            loop
            preload="auto"
          ></video>
          <div className="dt-open">
            <h2>
              Unmask the <em className="dt-em">artificial.</em>
            </h2>
            <button id="dt-enter">
              Scroll to enter{" "}
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>
          <div className="dt-content">
            <article className="dt-art">
              <small>AI-powered image forensics</small>
              <h1 className="dt-h1">
                What if <br />
                reality is
                <br />
                <em className="dt-em">artificial?</em>
              </h1>
              <p>
                Explore the layers of a digital face and see how AI can help
                detect manipulated images.
              </p>
            </article>
            <div className="dt-act">
              <button
                className="dt-btn dt-pri"
                onClick={() => {
                  location.hash = "scan";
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
                  <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                  <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                  <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                  <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                  <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                  <path d="M9 9h.01" />
                  <path d="M15 9h.01" />
                </svg>
                Analyze Image
              </button>
              <button className="dt-btn" id="dt-tb">
                Explore Technology
              </button>
            </div>
          </div>
          <button
            className="dt-play"
            id="dt-pp"
            aria-label="Pause video"
          ></button>
        </div>
      </div>
      <dialog id="dt-tech" aria-label="Technology">
        <form method="dialog">
          <button aria-label="Close">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </form>
        <small>Technology</small>
        <h2>Inside DeepTrace</h2>
        <p>
          Image classifiers learn patterns from examples of original and
          manipulated images. Compression and unfamiliar editing techniques can
          affect their predictions.
        </p>
        <p>
          The animation illustrates facial layers. It does not show an actual
          prediction.
        </p>
      </dialog>

      <section id="reveal">
        <div className="wrap">
          <span className="tag rv">Dither veil</span>
          <h2 className="rv">
            Half human. Half <span className="grad">synthetic.</span>
          </h2>
          <p className="lead rv d1">
            Our models see the difference your eyes can’t. Move your cursor over
            the image to burn through the dither and reveal the real colours.
            Click for a shockwave.
          </p>
          <div className="dvw rv d2">
            <canvas id="dv"></canvas>
            <div className="lab glass a">
              AUTHENTIC<i>natural skin texture</i>
            </div>
            <div className="lab glass b">
              SYNTHETIC<i>generated surface</i>
            </div>
            <div className="hint glass">move your cursor · click</div>
          </div>
        </div>
      </section>

      <section id="story">
        <div className="stk">
          <div className="ly">
            <img src="assets/img1.jpg" alt="" />
          </div>
          <div className="ly">
            <img src="assets/img6.jpg" alt="" />
          </div>
          <div className="ly">
            <img src="assets/img4.jpg" alt="" />
          </div>
          <div className="ly">
            <img src="assets/img2.jpg" alt="" />
          </div>
          <div className="hud">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
          <div className="sl" id="sl"></div>
          <div className="pn glass">
            <b>01 · DETECT</b>
            <h3>Find the face.</h3>
            <p>Locate faces and 68 landmarks to check the geometry.</p>
          </div>
          <div className="pn glass">
            <b>02 · MAP</b>
            <h3>Map every contour.</h3>
            <p>A dense mesh exposes warped skin and impossible curves.</p>
          </div>
          <div className="pn glass">
            <b>03 · ANALYZE</b>
            <h3>Read the noise.</h3>
            <p>Frequency analysis finds artifacts left by generators.</p>
          </div>
          <div className="pn glass">
            <b>04 · DECIDE</b>
            <h3>One clear verdict.</h3>
            <p>A neural classifier combines every signal into a score.</p>
          </div>
          <div className="dots">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <span className="tag rv">Signals</span>
          <h2 className="rv">
            What the <span className="grad">AI</span> looks at
          </h2>
          <div className="g3">
            <div className="glass cd rv">
              <img src="assets/img7.jpg" alt="" />
              <div>
                <h3>Skin texture</h3>
                <p>
                  Real pores and micro-detail versus smooth generated surfaces.
                </p>
              </div>
            </div>
            <div className="glass cd rv d1">
              <img src="assets/img8.jpg" alt="" />
              <div>
                <h3>Light and shadow</h3>
                <p>
                  Reflections, specular highlights and consistent light sources.
                </p>
              </div>
            </div>
            <div className="glass cd rv d2">
              <img src="assets/img6.jpg" alt="" />
              <div>
                <h3>Facial geometry</h3>
                <p>
                  Landmark symmetry and proportions that break under synthesis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="stats">
            <div className="glass rv">
              <b className="grad" data-n="94.65" data-d="2">
                0
              </b>
              <span>% detection accuracy</span>
            </div>
            <div className="glass rv d1">
              <b className="grad" data-n="2" data-d="0">
                0
              </b>
              <span>seconds average scan</span>
            </div>
            <div className="glass rv d2">
              <b className="grad" data-n="12572" data-d="0">
                0
              </b>
              <span>images verified</span>
            </div>
            <div className="glass rv d3">
              <b className="grad mdl">ViT-B/16</b>
              <span>Vision Transformer · trained model</span>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <img className="bg" src="assets/img2.jpg" alt="" />
        <div className="glass rv">
          <span className="tag">Start now</span>
          <h2>
            The truth is one <span className="grad">upload</span> away.
          </h2>
          <p className="lead centered">
            Protect your newsroom, platform or family from synthetic media.
          </p>
          <button
            className="sb"
            onClick={() => {
              location.hash = "scan";
            }}
          >
            Scan an image
          </button>
        </div>
      </section>
    </div>
  );
}
