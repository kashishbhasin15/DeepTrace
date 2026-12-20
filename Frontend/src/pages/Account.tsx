import { useState } from "react";
import { user, toast, signin, signup, logout, message } from "../store";
import "./Account.css";
export default function Account() {
  const [up, mode] = useState(false),
    [error, fail] = useState(""),
    [pending, setPending] = useState(false);
  const u = user();
  if (!u)
    return (
      <form
        onSubmit={async (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget),
            name = String(data.get("an")).trim(),
            email = String(data.get("ae")).trim(),
            pw = String(data.get("ap"));
          if (pending) return;
          setPending(true);
          try {
            if (!/^\S+@\S+\.\S+$/.test(email)) throw "Enter a valid email.";
            if (up && pw.length < 6)
              throw "Password must be at least 6 characters.";
            if (up) {
              if (!name) throw "Enter your name.";
              await signup(name, email, pw);
            } else await signin(email, pw);
            fail("");
            mode(false);
            toast("Welcome!");
          } catch (err) {
            fail(message(err));
          } finally {
            setPending(false);
          }
        }}
      >
        <span className="tag">Account</span>
        <h1 className="h1s">
          Your scans, <span className="grad">everywhere.</span>
        </h1>
        <p className="lead">
          Create a free account to keep your history and reports together.
        </p>
        <div className="ac">
          <div className="glass pitch">
            <img src="assets/img7.jpg" alt="" />
            <h2 className="pitch-title">Why sign up?</h2>
            <ul>
              <li>Scan history saved to your account</li>
              <li>Reopen any forensic report</li>
              <li>View model attention heatmaps</li>
              <li>Delete scans from your history</li>
            </ul>
          </div>
          <div className="glass fm">
            <div className="seg">
              <button
                className={up ? "" : "on"}
                type="button"
                onClick={() => mode(false)}
              >
                Sign in
              </button>
              <button
                className={up ? "on" : ""}
                type="button"
                onClick={() => mode(true)}
              >
                Create account
              </button>
            </div>
            <div id="fn" hidden={!up}>
              <label>USERNAME</label>
              <input name="an" autoComplete="name" />
            </div>
            <label>EMAIL</label>
            <input name="ae" type="email" autoComplete="email" />
            <label>PASSWORD</label>
            <input
              name="ap"
              type="password"
              autoComplete={up ? "new-password" : "current-password"}
            />
            <div className="err" id="er">
              {error}
            </div>
            <button id="go" disabled={pending} className="sb submit-button">
              {up ? "Create account" : "Sign in"}
            </button>
            <p className="local-note">
              Sign in to upload images, view reports and manage your scan
              history.
            </p>
          </div>
        </div>
      </form>
    );
  return (
    <>
      <span className="tag">Account</span>
      <div className="row profile-heading">
        <div className="avb">
          <i>{u.username[0].toUpperCase()}</i>
        </div>
        <div>
          <h1 className="h1s profile-name">{u.username}</h1>
          <div className="member-date">{u.email}</div>
        </div>
      </div>
      <div className="row">
        {["scan", "report", "history"].map((path, i) => (
          <button
            className="gb"
            key={path}
            onClick={() => (location.hash = path)}
          >
            {["Upload", "Report", "History"][i]}
          </button>
        ))}
        <button className="sb" onClick={logout}>
          Sign out
        </button>
      </div>
    </>
  );
}
