import Parser from "rss-parser";
import { FEEDS } from "../config/feeds.js";

const parser = new Parser({ timeout: 15000, headers: { "User-Agent": "VexeomBot/1.0" } });
for (const f of FEEDS) {
  try {
    const feed = await parser.parseURL(f.url);
    console.log(`OK    ${f.name} (${feed.items.length} items)`);
  } catch (e) {
    console.log(`FAIL  ${f.name} -> ${e.message}`);
  }
}
