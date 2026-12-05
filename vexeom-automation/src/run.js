import Parser from "rss-parser";
import fs from "node:fs/promises";
import path from "node:path";
import { FEEDS } from "../config/feeds.js";

const MODEL = process.env.LLM_MODEL || "openai/gpt-oss-120b";
const LOOKBACK_HOURS = Number(process.env.LOOKBACK_HOURS || 36);
const TOP_N = Number(process.env.TOP_N || 6);
const MAX_CANDIDATES = 40;
const OUT_DIR = process.env.OUT_DIR || "content/daily";

// GitHub cron runs in UTC. We schedule 06:00 and 07:00 UTC and only proceed
// when it is 7am in London, so the brief lands at 7am all year (BST/GMT).
function londonHour() {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", hour12: false }).format(new Date())) % 24;
}
if (process.env.GITHUB_EVENT_NAME === "schedule" && londonHour() !== 7) {
  console.log("Not 7am in London. Skipping.");
  process.exit(0);
}

const parser = new Parser({ timeout: 15000, headers: { "User-Agent": "VexeomBot/1.0" } });

async function collect() {
  const cutoff = Date.now() - LOOKBACK_HOURS * 3600 * 1000;
  const results = await Promise.allSettled(FEEDS.map((f) => parser.parseURL(f.url)));
  const items = [];
  results.forEach((r, i) => {
    const f = FEEDS[i];
    if (r.status !== "fulfilled") return console.warn(`Skipped ${f.name}: ${r.reason?.message}`);
    for (const it of r.value.items) {
      const ts = new Date(it.isoDate || it.pubDate || 0).getTime();
      if (!ts || ts < cutoff || !it.link || !it.title) continue;
      items.push({
        source: f.name, category: f.category, title: it.title.trim(), link: it.link,
        published: new Date(ts).toISOString(),
        snippet: (it.contentSnippet || "").replace(/\s+/g, " ").slice(0, 250),
      });
    }
  });
  const seen = new Set();
  const unique = items.filter((x) => (seen.has(x.link) ? false : seen.add(x.link)));
  unique.sort((a, b) => b.published.localeCompare(a.published));
  return unique.slice(0, MAX_CANDIDATES).map((x, i) => ({ id: i, ...x }));
}

const SYSTEM = (await fs.readFile(new URL("../config/prompt.txt", import.meta.url), "utf8")).replaceAll("{{TOP_N}}", String(TOP_N));

async function main() {
  if (!process.env.GROQ_API_KEY) throw new Error("GROQ_API_KEY is not set");
  const candidates = await collect();
  if (candidates.length === 0) throw new Error("No recent items found. Run `npm run check-feeds`.");
  console.log(`Collected ${candidates.length} candidates`);

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.3,
      max_tokens: 6000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: JSON.stringify(candidates.map(({ id, source, title, snippet }) => ({ id, source, title, snippet }))) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Groq error ${res.status}: ${await res.text()}`);
  const json = await res.json();
  const brief = JSON.parse(json.choices[0].message.content);

  // Attach real source names/links from our data, never from the model.
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const stories = brief.stories
    .filter((s) => byId.has(s.id))
    .map((s) => ({ ...s, source: byId.get(s.id).source, url: byId.get(s.id).link, category: byId.get(s.id).category, published: byId.get(s.id).published }));

  const date = new Date().toISOString().slice(0, 10);
  const data = { date, headline: brief.headline, intro: brief.intro, bottom_line: brief.bottom_line || "", stories };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(path.join(OUT_DIR, "latest.json"), JSON.stringify(data, null, 2));
  await fs.writeFile(path.join(OUT_DIR, `${date}.json`), JSON.stringify(data, null, 2));

  const esc = (s) => String(s).replace(/"/g, '\\"');
  const md = `---
title: "${esc(data.headline)}"
date: ${date}
description: "${esc(data.intro)}"
---

${data.intro}

${stories.map((s) => `## ${s.headline}

${s.summary}

**Why it matters:** ${s.why_it_matters}

*Source: [${s.source}](${s.url})*
`).join("\n")}
`;
  await fs.writeFile(path.join(OUT_DIR, `${date}.md`), md);
  console.log(`Wrote ${stories.length} stories to ${OUT_DIR}/${date}.md`);
}

main().catch((e) => { console.error(e); process.exit(1); });
