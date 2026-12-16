// Screenshots every game in app/games.json into public/previews/<slug>.webp, skipping ones that exist.
// Usage: CHROME=/path/to/chrome-headless-shell node scripts/previews.mjs   (also needs cwebp; delete a .webp to redo it)
import { execFile, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";

const run = promisify(execFile);
const games = JSON.parse(readFileSync("app/games.json", "utf8"));
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // must match app/Games.tsx
const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
mkdirSync("public/previews", { recursive: true });

// Load the page, give its JS 8s to render, then grab the viewport over the DevTools protocol.
async function capture(url) {
  const chrome = spawn(process.env.CHROME, ["--remote-debugging-port=0", "--hide-scrollbars", "--window-size=1200,750",
    "--use-angle=swiftshader", "--enable-unsafe-swiftshader", `--user-agent=${ua}`, "--lang=en-US", url]);
  const killer = setTimeout(() => chrome.kill("SIGKILL"), 45000);
  try {
    const port = await new Promise((resolve, reject) => {
      chrome.stderr.on("data", (d) => { const m = /ws:\/\/[^:]+:(\d+)\//.exec(d); if (m) resolve(m[1]); });
      chrome.on("exit", () => reject(new Error("chrome exited")));
    });
    await sleep(8000);
    const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    const shot = new Promise((resolve, reject) => {
      ws.onmessage = (e) => { const msg = JSON.parse(e.data); if (msg.id === 1) resolve(msg.result.data); };
      ws.onerror = ws.onclose = () => reject(new Error("devtools connection closed"));
    });
    ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Page.captureScreenshot" }));
    const data = await shot;
    ws.onclose = null;
    ws.close();
    return Buffer.from(data, "base64");
  } finally {
    clearTimeout(killer);
    chrome.kill("SIGKILL");
  }
}

async function shoot(g) {
  const png = join(tmpdir(), `${slug(g.name)}.png`);
  try {
    writeFileSync(png, await capture(g.url));
    await run("cwebp", ["-quiet", "-q", "72", "-resize", "600", "0", png, "-o", `public/previews/${slug(g.name)}.webp`]);
    console.log("ok  ", g.name);
  } catch (e) {
    console.log("FAIL", g.name, e.message);
  } finally {
    rmSync(png, { force: true });
  }
}

const todo = games.filter((g) => !existsSync(`public/previews/${slug(g.name)}.webp`));
for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map(shoot)); // 6 at a time
