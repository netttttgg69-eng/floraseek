// Optional macOS smoke test. Serve the local build on an ephemeral loopback port.
// Keep the WebKit store separate from Safari and never load remote resources.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "darwin") throw new Error("This optional test requires macOS and Swift.");
const dist = resolve("dist");
const types = {
  ".css": "text/css", ".js": "text/javascript", ".html": "text/html; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg",
};
const server = createServer(async (request, response) => {
  if (request.method !== "GET" || request.headers.host !== "127.0.0.1:" + server.address().port) {
    return response.writeHead(403).end();
  }
  try {
    const path = new URL(request.url, "http://127.0.0.1").pathname;
    const file = resolve(dist, "." + path, extname(path) ? "" : "index.html");
    if (!file.startsWith(dist + sep) || !types[extname(file)]) return response.writeHead(404).end();
    const body = await readFile(file);
    response.writeHead(200, {
      "Content-Type": types[extname(file)],
      "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-src 'none'",
    });
    response.end(body);
  } catch { response.writeHead(404).end(); }
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const source = fileURLToPath(new URL("WebKitCheck.swift", import.meta.url));
  const child = spawn("swift", [source, String(server.address().port)], { stdio: "inherit", timeout: 180000 });
  process.exitCode = (await once(child, "exit"))[0] ?? 1;
} finally {
  server.close();
}
