import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { Tv, Search, Plus, Heart, Clock3, Globe2, Settings, ShieldCheck, Play, Radio, Upload, Volume2, Maximize2, RefreshCw } from "lucide-react";

type Channel = { id: string; name: string; group: string; country: string; url: string; logo?: string };
const starter: Channel[] = [
  { id:"demo1", name:"Add your first channel", group:"Getting started", country:"—", url:"" }
];

function parseM3U(raw: string): Channel[] {
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);
  const result: Channel[] = [];
  let meta = "";
  for (const line of lines) {
    const s = line.trim();
    if (s.startsWith("#EXTINF")) meta = s;
    else if (s && !s.startsWith("#") && meta) {
      const name = meta.split(",").slice(1).join(",").trim() || "Unnamed channel";
      const group = meta.match(/group-title="([^"]*)"/)?.[1] || "Other";
      const logo = meta.match(/tvg-logo="([^"]*)"/)?.[1];
      const country = meta.match(/tvg-country="([^"]*)"/)?.[1] || "Global";
      result.push({ id: crypto.randomUUID(), name, group, country, url:s, logo });
      meta = "";
    }
  }
  return result;
}

export default function App() {
  const [channels,setChannels] = useState<Channel[]>(() => {
    try { return JSON.parse(localStorage.getItem("gtv-channels") || "[]"); } catch { return []; }
  });
  const [active,setActive] = useState<Channel | null>(null);
  const [query,setQuery] = useState("");
  const [group,setGroup] = useState("All channels");
  const [favorites,setFavorites] = useState<string[]>([]);
  const [showAdult,setShowAdult] = useState(false);
  const [adultUnlocked,setAdultUnlocked] = useState(false);
  const [notice,setNotice] = useState("Import an M3U/M3U8 playlist to begin.");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { localStorage.setItem("gtv-channels", JSON.stringify(channels)); },[channels]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active?.url) { if (video) video.removeAttribute("src"); return; }
    let hls: Hls | undefined;
    if (active.url.includes(".m3u8") && Hls.isSupported()) {
      hls = new Hls({ enableWorker:true, maxBufferLength:30, manifestLoadingMaxRetry:5 });
      hls.loadSource(active.url); hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event,data) => { if (data.fatal) { setNotice("Stream unavailable. Trying to recover…"); hls?.recoverMediaError(); } });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) video.src = active.url;
    else video.src = active.url;
    return () => { hls?.destroy(); };
  },[active]);
  const groups = useMemo(() => ["All channels",...Array.from(new Set(channels.map(c=>c.group)))],[channels]);
  const filtered = channels.filter(c => (group==="All channels" || c.group===group) && (c.name.toLowerCase().includes(query.toLowerCase()) || c.country.toLowerCase().includes(query.toLowerCase())));
  function importFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseM3U(String(reader.result || ""));
      if (!parsed.length) { setNotice("No valid M3U entries found in this file."); return; }
      setChannels(parsed); setGroup("All channels"); setActive(null); setNotice(`Imported ${parsed.length} channels.`);
    };
    reader.readAsText(file);
  }
  function toggleFavorite(id:string) { setFavorites(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]); }
  const isAdult = (c:Channel) => /adult|xxx|18\+|porn/i.test(c.group+" "+c.name);
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Tv size={23}/></div><div><b>GLOBAL TV</b><small>PRO PLAYER</small></div></div>
      <div className="side-label">LIBRARY</div>
      <button className={group==="All channels"?"nav active":"nav"} onClick={()=>setGroup("All channels")}><Globe2/> All channels <span>{channels.length}</span></button>
      <button className="nav" onClick={()=>setGroup("Favorites")}><Heart/> Favorites <span>{favorites.length}</span></button>
      <div className="side-label">CATEGORIES</div>
      {groups.filter(g=>g!=="All channels").map(g=><button key={g} className={group===g?"nav active":"nav"} onClick={()=>setGroup(g)}><Radio/> {g}</button>)}
      <div className="side-spacer"/>
      <button className="nav" onClick={()=>setShowAdult(v=>!v)}><ShieldCheck/> Adult category <span>{showAdult?"On":"Off"}</span></button>
      <button className="nav" onClick={()=>fileRef.current?.click()}><Upload/> Import playlist</button>
      <div className="sidebar-foot"><span className="live-dot"/> PLAYER READY <small>v0.1.0 · Windows</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">YOUR WORLD. LIVE.</div><h1>Discover television</h1></div><div className="top-actions"><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search channels…"/></div><button className="icon-btn" title="Import playlist" onClick={()=>fileRef.current?.click()}><Plus/></button><input ref={fileRef} type="file" accept=".m3u,.m3u8,.txt" hidden onChange={e=>importFile(e.target.files?.[0])}/></div></header>
      <section className="player-layout">
        <div className="player-card"><div className="video-wrap">{active?.url?<video ref={videoRef} controls autoPlay playsInline/>:<div className="empty-player"><div className="play-orb"><Play size={28} fill="currentColor"/></div><b>{active?.name || "Your screen to the world"}</b><span>{active ? "Stream address is missing" : "Choose a channel or import a playlist to start watching"}</span></div>}<div className="video-top"><span className="live-pill"><i/> LIVE</span><span className="video-tools"><Volume2 size={17}/><Maximize2 size={17}/></span></div></div><div className="player-info"><div><div className="eyebrow">NOW PLAYING</div><h2>{active?.name || "Nothing playing yet"}</h2><p>{active?.group || "Select a channel from your library"}</p></div><button className="icon-btn" onClick={()=>active&&toggleFavorite(active.id)}><Heart fill={active&&favorites.includes(active.id)?"#e87991":"none"} color={active&&favorites.includes(active.id)?"#e87991":"currentColor"}/></button></div></div>
        <div className="side-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR LIBRARY</div><h3>Channel guide</h3></div><span className="count">{filtered.length}</span></div><div className="filter-row">{groups.slice(0,4).map(g=><button key={g} onClick={()=>setGroup(g)} className={group===g?"chip selected":"chip"}>{g==="All channels"?"All":g}</button>)}</div><div className="channel-list">{(group==="Favorites"?channels.filter(c=>favorites.includes(c.id)):filtered).filter(c=>showAdult||!isAdult(c)).map(c=><button key={c.id} className={active?.id===c.id?"channel selected-channel":"channel"} onClick={()=>{if(isAdult(c)&&!adultUnlocked){const pin=window.prompt("Adult category. Enter your 4-digit PIN (default: 0000).");if(pin!=="0000")return;setAdultUnlocked(true);}setActive(c);}}><div className="channel-logo">{c.logo?<img src={c.logo} onError={e=>{e.currentTarget.style.display="none"}}/>:<Tv size={18}/>}</div><div className="channel-meta"><b>{c.name}</b><small>{c.country} · {c.group}</small></div><span className="channel-play"><Play size={14}/></span></button>)}{!filtered.length&&<div className="empty-list"><Tv size={25}/><b>No channels yet</b><span>Import an M3U playlist to populate your guide.</span><button className="primary-btn" onClick={()=>fileRef.current?.click()}><Upload size={15}/> Import playlist</button></div>}</div><div className="panel-foot"><span><i className="live-dot"/> {notice}</span><button onClick={()=>setNotice("Playlist is stored locally in this app.")}><RefreshCw size={14}/></button></div></div>
      </section>
      <section className="bottom-row"><div className="feature-card"><div className="feature-icon"><Globe2/></div><div><b>Television without borders</b><p>Organize channels from around the world in one place.</p></div></div><div className="feature-card"><div className="feature-icon"><Clock3/></div><div><b>Your library, your control</b><p>Playlists are stored locally on this device.</p></div></div><div className="feature-card"><div className="feature-icon"><Settings/></div><div><b>Stream settings</b><p>Playback reconnect and stream options are coming soon.</p></div></div></section>
      <footer>GLOBAL TV PRO <span>·</span> Streams are supplied by you. Use only sources you are authorized to access.</footer>
    </main>
  </div>;
}