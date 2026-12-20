import { useEffect, useState } from "react";
export interface Analysis {
  prediction: { class: string; confidence: number };
  probabilities: Record<string, number>;
  heatmap?: { overlay: string; image: string; originalImage: string };
  attentionAnalysis?: Record<string, string | number>;
  keyIndicators?: { name: string; value: string; score: number }[];
  visualPatterns?: string[];
  reasoning?: string;
  geminiReport?: Record<string, string>;
}
interface ImageRecord {
  _id: string;
  fileName: string;
  createdAt: string;
  imageUrl: string;
  detectionResult: Analysis;
}
export interface Entry {
  k: string;
  name: string;
  t: number;
  img: string;
  result: Analysis;
  conf: number;
  bad: boolean;
}
function entry(r: ImageRecord): Entry {
  const result = r.detectionResult;
  return {
    k: r._id,
    name: r.fileName,
    t: Date.parse(r.createdAt),
    img: r.imageUrl,
    result,
    conf: result.prediction.confidence,
    bad: result.prediction.class.toLowerCase() !== "real",
  };
}
type User = { id: string; username: string; email: string };
let account: User | undefined,
  selected = "",
  version = 0;
export let loading = true;
export const user = () => account;
export const sync = () => window.dispatchEvent(new Event("profile"));
let timer = 0;
export function toast(message: string) {
  const el = document.getElementById("toast")!;
  el.textContent = message;
  el.classList.add("on");
  clearTimeout(timer);
  timer = window.setTimeout(() => el.classList.remove("on"), 3500);
}
function session(u?: User) {
  version++;
  selected = "";
  account = u;
  loading = false;
  sync();
}
export const message = (e: unknown) =>
  e instanceof Error ? e.message : String(e);
async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const start = version;
  let res: Response;
  try {
    res = await fetch("/api/" + path, {
      credentials: "same-origin",
      cache: "no-store",
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the API. Check the backend connection.");
  }
  const data = await res.json().catch(() => null);
  if (start !== version) throw new Error("Session changed.");
  if (res.status === 401 && account) {
    session();
    toast("Please sign in again.");
  }
  if (!res.ok || !data)
    throw new Error(data?.message || "Backend unavailable. Please try again.");
  return data;
}
export async function restore() {
  try {
    session((await api<{ user: User }>("auth/profile")).user);
  } catch (e) {
    session();
    if (message(e) !== "Unauthorized") toast(message(e));
  }
}
const channels =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("deeptrace-session")
    : null;
channels?.addEventListener("message", () => location.reload());
async function auth(
  path: string,
  email: string,
  password: string,
  username?: string,
) {
  const r = await api<{ user: User }>("auth/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, username }),
  });
  session(r.user);
  channels?.postMessage("change");
  if (!["#report", "#history", "#scan"].includes(location.hash))
    location.hash = "scan";
}
export const signup = (name: string, email: string, password: string) =>
  auth("signup", email, password, name);
export const signin = (email: string, password: string) =>
  auth("login", email, password);
export async function logout() {
  try {
    await api("auth/logout", { method: "POST" });
    session();
    channels?.postMessage("change");
    location.hash = "account";
  } catch (e) {
    toast(message(e));
  }
}
export function select(x: Entry) {
  selected = x.k;
}
export async function detect(file: File) {
  const body = new FormData();
  body.append("image", file);
  const r = await api<{ imageRecord: ImageRecord }>("images/detect", {
    method: "POST",
    body,
  });
  const item = entry(r.imageRecord);
  select(item);
  return item;
}
export async function remove(k: string) {
  await api("images/" + encodeURIComponent(k), { method: "DELETE" });
  if (selected === k) selected = "";
}
export function useHistory() {
  const [a, set] = useState<Entry[]>([]),
    [status, statusSet] = useState("Loading scans…");
  useEffect(() => {
    let active = true;
    api<{ images: ImageRecord[] }>("images/my-images")
      .then((r) => {
        if (active) {
          set(r.images.map(entry));
          statusSet("");
        }
      })
      .catch((e) => {
        if (active) statusSet(message(e));
      });
    return () => {
      active = false;
    };
  }, []);
  return { a, set, status, current: a.find((x) => x.k === selected) ?? a[0] };
}
export async function getReport(k: string) {
  return entry(
    (
      await api<{ imageRecord: ImageRecord }>(
        "images/report/" + encodeURIComponent(k),
      )
    ).imageRecord,
  );
}
