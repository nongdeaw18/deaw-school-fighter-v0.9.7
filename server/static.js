import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const types = {
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".gif": "image/gif",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".html": "text/html",
  ".css": "text/css",
};
http
  .createServer(async (req, res) => {
    let name =
      new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    if (
      !/^(assets\/[a-zA-Z0-9_/-]+\.(png|jpg|webp|gif|mp3|ogg)|config\/[a-zA-Z0-9_.-]+\.json|media\.js|index\.html|admin\.html|style\.css|studio\.css|config\.js|js\/[a-zA-Z0-9_/.-]+\.js)$/.test(
        name,
      )
    )
      return res.writeHead(404).end();
    try {
      let data = await readFile(new URL("../" + name, import.meta.url));
      if (name === "config.js" && process.env.DSF_API)
        data = "export const SERVER_URL=" + JSON.stringify(process.env.DSF_API);
      res.writeHead(200, {
        "Content-Type": (types[extname(name)] || "application/octet-stream") + "; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(8080, "127.0.0.1", () => console.log("http://127.0.0.1:8080"));
