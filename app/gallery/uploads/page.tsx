"use client";
import { useCallback, useEffect, useState } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";


const CATS = ["Scent", "Spaces", "Modelling"] as const;
type Cat = (typeof CATS)[number];
const MAX_FILE_MB = 50;
const SAFE_UPLOAD_BYTES = 49 * 1048576;

interface Row {
  id: string;
  type: "photo" | "video";
  category: Cat;
  title: string;
  file_path: string;
  poster_path: string | null;
}

interface Entry {
  key: string;
  file: File;
  preview: string;
  title: string;
  category: Cat;
  status: "ready" | "working" | "done" | "error";
  msg?: string;
}

interface PhotoPrepResult {
  blob: Blob;
  ratio: number;
}

interface VideoPrepResult {
  poster: Blob;
  ratio: number;
  duration: number;
}

type FFmpegInstance = import("@ffmpeg/ffmpeg").FFmpeg;

const pub = (p: string): string => supabase.storage.from("gallery").getPublicUrl(p).data.publicUrl;
const niceTitle = (n: string): string => n.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("This image can't be read. Please use a JPG or PNG."));
    i.src = src;
  });
const toBlob = (c: HTMLCanvasElement, quality = 0.92) =>
  new Promise<Blob>((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error("Could not process the file."))), "image/jpeg", quality));

// Shrinks and encodes photos while preserving as much quality as possible.
async function prepPhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    let scale = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
    let quality = 0.92;
    let blob: Blob;

    do {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      blob = await toBlob(c, quality);
      if (blob.size <= SAFE_UPLOAD_BYTES) break;
      if (quality > 0.78) quality -= 0.07;
      else scale *= 0.85;
    } while (scale >= 0.1);

    if (blob!.size > SAFE_UPLOAD_BYTES) throw new Error(`This photo could not be compressed below ${MAX_FILE_MB} MB.`);
    return { blob: blob!, ratio: img.naturalWidth / img.naturalHeight };
  } finally { URL.revokeObjectURL(url); }
}

let ffmpegInstance: FFmpegInstance | null = null;
let ffmpegLoading: Promise<FFmpegInstance> | null = null;

async function getFFmpeg() {
  if (ffmpegInstance) return ffmpegInstance;
  if (!ffmpegLoading) {
    ffmpegLoading = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const ffmpeg = new FFmpeg();
      await ffmpeg.load({
        coreURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js",
        wasmURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm",
      });
      ffmpegInstance = ffmpeg;
      return ffmpeg;
    })();
  }
  return ffmpegLoading;
}

async function compressVideo(file: File, duration: number) {
  if (file.size <= SAFE_UPLOAD_BYTES) return file;

  const [{ fetchFile }] = await Promise.all([import("@ffmpeg/util")]);
  const ffmpeg = await getFFmpeg();
  const inputName = `input-${crypto.randomUUID()}${file.name.match(/\.[^.]+$/)?.[0] || ".mp4"}`;
  const outputName = `output-${crypto.randomUUID()}.mp4`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  try {
    const audioKbps = 128;
    const targetVideoKbps = Math.max(
      500,
      Math.floor(((SAFE_UPLOAD_BYTES * 8) / Math.max(duration, 1)) / 1000 - audioKbps)
    );

    await ffmpeg.exec([
      "-i", inputName,
      "-vf", "scale='min(1920,iw)':-2",
      "-c:v", "libx264", "-preset", "medium", "-crf", "20",
      "-b:v", `${targetVideoKbps}k`,
      "-maxrate", `${Math.round(targetVideoKbps * 1.12)}k`,
      "-bufsize", `${Math.round(targetVideoKbps * 2)}k`,
      "-c:a", "aac", "-b:a", `${audioKbps}k`,
      "-movflags", "+faststart",
      outputName,
    ]);

    const data = await ffmpeg.readFile(outputName);
    if (typeof data === "string") throw new Error("Could not read the compressed video.");
    const bytes = new Uint8Array(data);
    if (bytes.byteLength > SAFE_UPLOAD_BYTES) {
      throw new Error(`This video could not be compressed below ${MAX_FILE_MB} MB. Try a shorter or lower-resolution version.`);
    }
    return new File([bytes], file.name.replace(/\.[^.]+$/, "") + ".mp4", { type: "video/mp4" });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}

// Reads the video's shape and grabs a still frame to use as its cover.
async function prepVideo(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "metadata"; v.src = url;
    await new Promise<void>((res, rej) => { v.onloadedmetadata = () => res(); v.onerror = () => rej(new Error("This video can't be read. Please use an MP4.")); });
    v.currentTime = Math.max(0.1, Math.min(1, (v.duration || 2) / 2));
    await new Promise<void>(res => { v.onseeked = () => res(); });
    const s = Math.min(1, 1200 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * s);
    c.height = Math.round(v.videoHeight * s);
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    return { poster: await toBlob(c), ratio: v.videoWidth / v.videoHeight, duration: v.duration || 1 };
  } finally { URL.revokeObjectURL(url); }
}

export default function Uploads() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, authSession: Session | null) => setSession(authSession));
    return () => sub.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    const { data } = await supabase.from("gallery_items").select("*").order("created_at", { ascending: false });
    setRows((data as Row[]) ?? []);
  }, []);
  useEffect(() => { if (session) refresh(); }, [session, refresh]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthErr("That email or password isn't right. Please try again.");
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next: Entry[] = Array.from(files)
      .filter(f => f.type.startsWith("image/") || f.type.startsWith("video/"))
      .map(f => ({ key: crypto.randomUUID(), file: f, preview: URL.createObjectURL(f), title: niceTitle(f.name), category: "Scent", status: "ready" }));
    setEntries(p => [...p, ...next]);
  };
  const patch = (key: string, d: Partial<Entry>) => setEntries(p => p.map(e => (e.key === key ? { ...e, ...d } : e)));

  async function uploadOne(e: Entry) {
    const isVideo = e.file.type.startsWith("video/");
    const id = crypto.randomUUID();
    const bucket = supabase.storage.from("gallery");
    let file_path: string, poster_path: string | null = null, ratio: number;

    if (isVideo) {
      const { poster, ratio: r, duration } = await prepVideo(e.file);
      ratio = r;
      const video = await compressVideo(e.file, duration);
      const ext = video.name.split(".").pop()?.toLowerCase() || "mp4";
      file_path = `videos/${id}.${ext}`;
      poster_path = `posters/${id}.jpg`;
      const up = await bucket.upload(file_path, video, { contentType: video.type, cacheControl: "31536000" });
      if (up.error) throw up.error;
      const pu = await bucket.upload(poster_path, poster, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (pu.error) { await bucket.remove([file_path]); throw pu.error; }
    } else {
      const { blob, ratio: r } = await prepPhoto(e.file);
      ratio = r;
      file_path = `photos/${id}.jpg`;
      const up = await bucket.upload(file_path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (up.error) throw up.error;
    }

    const ins = await supabase.from("gallery_items").insert({
      type: isVideo ? "video" : "photo", category: e.category, title: e.title.trim() || "Untitled",
      file_path, poster_path, ratio: Math.round(ratio * 1000) / 1000,
    });
    if (ins.error) { await bucket.remove([file_path, ...(poster_path ? [poster_path] : [])]); throw ins.error; }
  }

  const uploadAll = async () => {
    setBusy(true);
    for (const e of entries.filter(x => x.status === "ready" || x.status === "error")) {
      patch(e.key, { status: "working", msg: undefined });
      try { await uploadOne(e); patch(e.key, { status: "done" }); }
      catch (err) { patch(e.key, { status: "error", msg: err instanceof Error ? err.message : "Upload failed. Please try again." }); }
    }
    setBusy(false);
    refresh();
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Remove "${r.title}" from the gallery?`)) return;
    await supabase.storage.from("gallery").remove([r.file_path, ...(r.poster_path ? [r.poster_path] : [])]);
    await supabase.from("gallery_items").delete().eq("id", r.id);
    refresh();
  };

  if (!ready) return <main className="up"><p className="up-note">Loading…</p></main>;

  if (!session)
    return (
      <main className="up up-center">
        <form className="up-card up-login" onSubmit={signIn}>
          <img src="/logo.png" alt="Scent Doctor" />
          <h1>Welcome back, Joy</h1>
          <p>Sign in to add photos and videos to your gallery.</p>
          <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label>
          {authErr && <p className="up-err" role="alert">{authErr}</p>}
          <button className="pill solid" type="submit">Sign in</button>
        </form>
      </main>
    );

  const pending = entries.filter(e => e.status === "ready" || e.status === "error").length;

  return (
    <main className="up">
      <header className="up-top">
        <img src="/logo.png" alt="Scent Doctor" />
        <button className="pill ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>

      <section className="up-wrap">
        <h1>Add to your gallery</h1>
        <label className="up-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
          <input type="file" accept="image/*,video/*" multiple onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
          <strong>Choose photos and videos</strong>
          <span>or drag them here. Photos and videos are automatically compressed to stay under {MAX_FILE_MB} MB.</span>
        </label>

        {entries.length > 0 && (
          <>
            <ul className="up-list">
              {entries.map(e => (
                <li key={e.key} className={`up-item ${e.status}`}>
                  {e.file.type.startsWith("video/") ? <video src={e.preview} muted playsInline /> : <img src={e.preview} alt="" />}
                  <div className="up-fields">
                    <input value={e.title} onChange={ev => patch(e.key, { title: ev.target.value })} aria-label="Title" placeholder="Title" disabled={e.status === "working" || e.status === "done"} />
                    <select value={e.category} onChange={ev => patch(e.key, { category: ev.target.value as Cat })} aria-label="Category" disabled={e.status === "working" || e.status === "done"}>
                      {CATS.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <small className="up-status">
                      {e.status === "ready" && (e.file.type.startsWith("video/") ? "Video, ready" : "Photo, ready")}
                      {e.status === "working" && "Compressing & uploading…"}
                      {e.status === "done" && "Added to the gallery ✓"}
                      {e.status === "error" && <span className="up-err">{e.msg}</span>}
                    </small>
                  </div>
                  {e.status !== "working" && <button className="up-x" onClick={() => setEntries(p => p.filter(x => x.key !== e.key))} aria-label="Remove from list">×</button>}
                </li>
              ))}
            </ul>
            <div className="up-actions">
              <button className="pill gold" onClick={uploadAll} disabled={busy || pending === 0}>{busy ? "Uploading…" : `Upload ${pending} ${pending === 1 ? "file" : "files"}`}</button>
              <button className="pill ghost" onClick={() => setEntries(p => p.filter(e => e.status !== "done"))}>Clear finished</button>
            </div>
          </>
        )}

        <h2>On your gallery now</h2>
        {rows.length === 0 && <p className="up-note">Nothing uploaded yet.</p>}
        <ul className="up-grid">
          {rows.map(r => (
            <li key={r.id}>
              <img src={pub(r.type === "video" && r.poster_path ? r.poster_path : r.file_path)} alt="" loading="lazy" />
              {r.type === "video" && <span className="up-badge">Video</span>}
              <div><b>{r.title}</b><small>{r.category}</small></div>
              <button onClick={() => remove(r)} aria-label={`Remove ${r.title}`}>Remove</button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}