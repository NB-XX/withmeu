// Keep relative playlist, audio and CMAF references inside the same directory.
export async function serveVod(path, origin = "*") {
  const headers = {
    "Access-Control-Allow-Origin": origin,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
  };
  const match = /^\/api\/vod\/([a-f0-9]{96})\/(\1(?:_(?:audio|\d+)(?:init|_\d+)?)?\.(m3u8|cmfv|cmfa))$/i.exec(path);
  if (!match) return new Response(null, { status: 404, headers });
  const [, id, file, ext] = match;
  try {
    const source = await fetch("https://withfan-vod.com/video-out/" + id + "/" + file, {
      redirect: "manual",
    });
    if (!source.ok) return new Response(null, { status: source.status, headers });
    headers["Content-Type"] = {
      m3u8: "application/vnd.apple.mpegurl", cmfv: "video/mp4", cmfa: "audio/mp4",
    }[ext.toLowerCase()];
    return new Response(source.body, { headers });
  } catch (err) {
    console.error("VOD fetch failed", err.message);
    return new Response(null, { status: 502, headers });
  }
}
