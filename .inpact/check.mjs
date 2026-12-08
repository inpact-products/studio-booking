// Runs a task's INPACT checks on this repo's code, the same checks the learner ran on the task page.
// usage: node .inpact/check.mjs <task id>      env: INPACT_SITE (https://… or a local folder of task pages)
// Exit code 1 when any required check fails. Writes a summary for GitHub Actions when GITHUB_STEP_SUMMARY is set.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const task = process.argv[2];
const site = (process.env.INPACT_SITE || "").replace(/\/$/, "");
const product = process.env.INPACT_PRODUCT || "studio-booking";
if (!/^T[\d.]+[a-z]?$/.test(task || "")) { console.log("No INPACT task id, so there are no task checks to run."); process.exit(0); }
if (!site) { console.log("::warning::Set the INPACT_SITE repository variable to run the task checks."); process.exit(0); }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(ROOT, path.join(dir, e.name)).split(path.sep).join("/");
    if (/^(node_modules|dist|\.git|\.github|\.inpact|\.inpact-pages)(\/|$)/.test(rel)) continue;
    if (e.isDirectory()) walk(path.join(dir, e.name));
    else if (rel === "index.html" || rel === "package.json" || rel.startsWith("src/")) files[rel] = fs.readFileSync(path.join(ROOT, rel), "utf8");
  }
})(ROOT);
const folders = [...new Set(Object.keys(files).flatMap((f) => f.split("/").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("/"))))].sort();

const page = /^https?:/.test(site) ? `${site}/tasks/${product}/flow-${task}.html` : "file://" + path.resolve(site, `flow-${task}.html`);
const browser = await chromium.launch();
const pg = await browser.newPage();
// The task page opens drafts by owner: signed out, that's "guest" (inpact-ws-guest-<task>). Older pages read inpact-ws-<task>.
const ws = JSON.stringify({ files, folders, open: [], cur: null, done: {}, owner: "guest" });
await pg.addInitScript(([t, v]) => { localStorage.setItem("inpact-ws-guest-" + t, v); localStorage.setItem("inpact-ws-" + t, v); }, [task, ws]);
const resp = await pg.goto(page);
if (resp && resp.status() >= 400) { console.log(`::error::Couldn't open the task page ${page} (${resp.status()}).`); process.exit(1); }
await pg.waitForFunction("window.TSC && TSC.ready && typeof Babel !== 'undefined'", null, { timeout: 90000 });
await pg.waitForTimeout(300);
const steps = await pg.evaluate(async () => {
  const out = [];
  for (const st of document.querySelectorAll(".step")) {
    if (!st.querySelector(".runchk")) continue;
    await runChecks(st);
    out.push({
      step: st.dataset.s,
      title: (st.querySelector("h3,h2,summary") || {}).textContent || "",
      summary: st.querySelector(".runchk").nextElementSibling.textContent,
      rows: [...st.querySelectorAll(".tst")].map((li) => ({ cls: li.className, text: li.innerText.replace(/\s+/g, " ").trim().slice(0, 300) })),
    });
  }
  return out;
});
await browser.close();

const bad = steps.filter((s) => !s.summary.startsWith("All automatic"));
const lines = [`## INPACT checks for ${task}`, ""];
for (const s of steps) {
  lines.push(`${bad.includes(s) ? "❌" : "✅"} Step ${s.step}: ${s.title.trim()}`);
  if (bad.includes(s)) for (const r of s.rows) if (!/\b(ok|self)\b/.test(r.cls) && r.text.replace(/[\s·]/g, "")) lines.push(`  - ${r.text}`);
}
lines.push("", bad.length ? `${bad.length} of ${steps.length} steps have failing checks.` : `All ${steps.length} steps pass.`);
console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
process.exit(bad.length ? 1 : 0);
