// The build embeds the list of public source URLs from the JUTSYL catalogue.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Range",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Expose-Headers": "Accept-Ranges, Content-Length, Content-Range",
  "X-Content-Type-Options": "nosniff",
};
function message(text, status) {
  return new Response(text, { status, headers: { ...cors, "Cache-Control": "no-store" } });
}

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    if (incoming.pathname !== "/pdf") return message("JUTSYL PDF delivery", 404);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!["GET", "HEAD"].includes(request.method)) return message("Method unavailable", 405);
    const source = incoming.searchParams.get("source");
    if (!catalogue.has(source)) return message("Unknown document", 404);
    const range = request.headers.get("Range");
    if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return message("Invalid byte range", 416);
    const headers = new Headers({ Accept: "application/pdf,*/*;q=0.5" });
    if (range) headers.set("Range", range);
    try {
      const upstream = await fetch(source, { method: request.method, headers, redirect: "manual" });
      if (!upstream.ok || /html/i.test(upstream.headers.get("Content-Type") || "")) {
        await upstream.body?.cancel();
        return message("The document provider could not serve this PDF.", upstream.status === 416 ? 416 : 502);
      }
      const outgoing = new Headers(cors);
      outgoing.set("Content-Type", "application/pdf");
      const download = incoming.searchParams.get("download") === "1";
      const filename = new URL(source).pathname.split("/").pop();
      outgoing.set("Content-Disposition", download ? "attachment; filename*=UTF-8''" + filename : "inline");
      outgoing.set("Cache-Control", "public, max-age=900");
      // Only advertise byte offsets if the body has not been transport-compressed.
      if (!upstream.headers.has("Content-Encoding")) {
        for (const field of ["Accept-Ranges", "Content-Length", "Content-Range"]) {
          const value = upstream.headers.get(field);
          if (value) outgoing.set(field, value);
        }
      }
      return new Response(upstream.body, { status: upstream.status, headers: outgoing });
    } catch {
      return message("The document provider is unavailable.", 502);
    }
  },
};
