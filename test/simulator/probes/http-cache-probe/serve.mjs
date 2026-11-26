// Answers GET /cached with a count of the requests that reached it and a response a browser keeps for an
// hour, and GET /plain with its own count and no caching headers. Logs each request it serves.
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8797);
const hits = new Map();

createServer((req, res) => {
    const path = new URL(req.url ?? "/", "http://probe").pathname;
    const hit = (hits.get(path) ?? 0) + 1;
    hits.set(path, hit);
    console.log(`${new Date().toISOString()} ${req.method} ${path} hit=${hit}`);
    const headers = { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" };
    if (path === "/cached") {
        const now = new Date();
        headers["Cache-Control"] = "public, max-age=3600";
        headers["Last-Modified"] = now.toUTCString();
        headers["Expires"] = new Date(now.getTime() + 3600_000).toUTCString();
    }
    res.writeHead(200, headers);
    res.end(`hit=${hit}`);
}).listen(port, "0.0.0.0", () => console.log(`listening on ${port}`));
