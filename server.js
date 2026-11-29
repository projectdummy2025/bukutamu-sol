const http = require("http");
const fs = require("fs");
const path = require("path");

function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnv();

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const STATIC_ROUTES = {
  "/": { file: "index.html", type: "text/html; charset=utf-8" },
  "/index.html": { file: "index.html", type: "text/html; charset=utf-8" },
  "/style.css": { file: "style.css", type: "text/css; charset=utf-8" },
  "/app.js": { file: "app.js", type: "application/javascript; charset=utf-8" },
  "/abi.json": { file: "abi.json", type: "application/json; charset=utf-8" }
};

const server = http.createServer((req, res) => {
  if (req.url === "/config") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        contractAddress: process.env.CONTRACT_ADDRESS || "",
        sepoliaRpc: process.env.SEPOLIA_RPC || "https://ethereum-sepolia-rpc.publicnode.com",
        baseSepoliaRpc: process.env.BASE_SEPOLIA_RPC || "https://sepolia.base.org"
      })
    );
    return;
  }

  const route = STATIC_ROUTES[req.url];
  if (!route) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
    return;
  }

  fs.readFile(path.join(PUBLIC_DIR, route.file), (err, content) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Gagal membaca file");
      return;
    }
    res.writeHead(200, { "Content-Type": route.type });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
