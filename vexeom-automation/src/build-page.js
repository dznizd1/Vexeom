import fs from "node:fs/promises";
import path from "node:path";
import { FEEDS } from "../config/feeds.js";
import { HERO } from "../config/hero.js";

const SITE_DIR = process.env.SITE_DIR || "../website";
const TEMPLATE = path.join(SITE_DIR, "intelligence.html");
const OUT = path.join(SITE_DIR, "daily-brief.html");
const DATA = process.env.BRIEF_JSON || "content/daily/latest.json";

const SECTION_ORDER = ["Airlines & Careers", "Defense & Military Aviation", "Space", "Safety & Regulation", "Industry & Markets"];
const CATEGORY_FALLBACK = { airlines: "Airlines & Careers", defense: "Defense & Military Aviation", space: "Space", aviation: "Industry & Markets" };
const INDICATORS = ["Recovery", "Fatigue", "Cognitive Load", "Stress", "Circadian Stability", "Training Readiness", "Lifestyle Compatibility", "Financial Resilience", "Motivation Stability", "Career Sustainability"];

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "#");
const fmt = (d, opts) => new Date(d).toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });

const brief = JSON.parse(await fs.readFile(DATA, "utf8"));
const tpl = await fs.readFile(TEMPLATE, "utf8");

const start = tpl.indexOf('<div class="intel-wrap">');
const footerStart = tpl.indexOf("<footer>");
if (start === -1 || footerStart === -1) throw new Error("Template markers not found in intelligence.html");

const longDate = fmt(brief.date + "T00:00:00Z", { day: "numeric", month: "long", year: "numeric" });
const title = `Daily Aerospace & Aviation Brief, ${longDate} | VEXEOM`;

const css = `<style>
.brief-why-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;margin-top:8px}
.brief-why-item{padding:20px;border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:6px;line-height:1.6}
.brief-why-item h3{font-size:17px;margin:0 0 8px}
.brief-why-item p{margin:0;font-size:14px;opacity:.85}
.brief-cta-row{margin-top:26px;display:flex;flex-wrap:wrap;gap:12px}
.brief-btn{display:inline-block;padding:12px 20px;border:1px solid currentColor;border-radius:4px;color:inherit;text-decoration:none;font-size:13px;letter-spacing:.06em}
.brief-btn-primary{background:color-mix(in srgb,currentColor 14%,transparent);font-weight:600}
.brief-bottom{margin:24px 0 0;padding:18px 22px;border-left:3px solid color-mix(in srgb,currentColor 55%,transparent);background:color-mix(in srgb,currentColor 6%,transparent);border-radius:4px;line-height:1.6}
.brief-bottom-label{font-size:11px;letter-spacing:.14em;opacity:.7;margin-bottom:6px}
.brief-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:22px 0 0;font-size:12px}
.brief-chips-label{letter-spacing:.12em;opacity:.65;font-size:11px;margin-right:4px}
.brief-chip{padding:4px 12px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:999px}
.brief-section{margin-top:44px}
.brief-section h3{font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.75;padding-bottom:10px;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);margin:0 0 6px}
.brief-story{padding:22px 0;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent)}
.brief-story h4{font-size:19px;line-height:1.35;margin:0 0 6px}
.brief-meta{font-size:12px;opacity:.65;margin-bottom:10px}
.brief-story p{margin:0 0 10px;line-height:1.65}
.brief-why{font-size:14px;opacity:.9}
.brief-lens{font-size:14px;padding:10px 14px;border-left:2px solid color-mix(in srgb,currentColor 45%,transparent);background:color-mix(in srgb,currentColor 5%,transparent)}
.brief-why strong,.brief-lens strong{letter-spacing:.06em;font-size:11px;text-transform:uppercase;opacity:.85;margin-right:6px}
.brief-story a{color:inherit;text-decoration:underline;text-underline-offset:3px}
.brief-note{margin:48px 0 0;font-size:12px;line-height:1.6;opacity:.65}
</style>`;

const head = tpl.slice(0, start)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
  .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + esc(brief.intro) + b)
  .replace(/(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*(")/g, (m, a, b) => a + esc(title) + b)
  .replace(/(<meta (?:property|name)="(?:og|twitter):description" content=")[^"]*(")/g, (m, a, b) => a + esc(brief.intro) + b)
  .replace(/<link rel="canonical"[^>]*>/, "")
  .replace(/<meta property="og:url"[^>]*>/, "")
  .replace("</head>", () => css + "\n</head>");
const tail = tpl.slice(footerStart);

// Group stories by section, fixed order
const groups = new Map();
for (const s of brief.stories) {
  const sec = SECTION_ORDER.includes(s.section) ? s.section : CATEGORY_FALLBACK[s.category] || "Other Developments";
  if (!groups.has(sec)) groups.set(sec, []);
  groups.get(sec).push(s);
}
const orderedSections = [...SECTION_ORDER, "Other Developments"].filter((n) => groups.has(n));

// Only accept a lens if the indicator is one of the real ten and a note exists
const lensOf = (s) => {
  const l = s.vexeom_lens;
  return l && INDICATORS.includes(l.indicator) && l.note && String(l.note).trim() ? l : null;
};
const indicatorsToday = INDICATORS.filter((i) => brief.stories.some((s) => lensOf(s)?.indicator === i));

const sectionsHtml = orderedSections.map((name) => `
      <section class="brief-section">
        <h3>${esc(name)}</h3>${groups.get(name).map((s) => {
          const lens = lensOf(s);
          return `
        <article class="brief-story">
          <h4>${esc(s.headline)}</h4>
          <div class="brief-meta">${esc(s.source)} · reported ${esc(fmt(s.published, { day: "numeric", month: "short" }))}</div>
          <p>${esc(s.summary)}</p>
          <p class="brief-why"><strong>Why it matters</strong>${esc(s.why_it_matters)}</p>${lens ? `
          <p class="brief-lens"><strong>Vexeom lens · ${esc(lens.indicator)}</strong>${esc(lens.note)}</p>` : ""}
          <a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">Read the original report</a>
        </article>`;
        }).join("")}
      </section>`).join("\n");

const bottom = brief.bottom_line
  ? `<div class="brief-bottom"><div class="brief-bottom-label">BOTTOM LINE</div>${esc(brief.bottom_line)}</div>`
  : "";

const chips = indicatorsToday.length
  ? `<div class="brief-chips"><span class="brief-chips-label">INDICATORS IN PLAY TODAY</span>${indicatorsToday.map((i) => `<span class="brief-chip">${esc(i)}</span>`).join("")}</div>`
  : "";

const whyItems = HERO.points.map((p) => `
        <div class="brief-why-item"><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p></div>`).join("");

const body = `<div class="intel-wrap">
    <div class="intel-header">
      <div class="intel-eyebrow">${esc(HERO.eyebrow)}</div>
      <h1>${esc(HERO.title)}</h1>
      <p>${esc(HERO.lead)}</p>
    </div>
    <div class="intel-block intel-block-alt">
      <div class="intel-block-label">${esc(HERO.whyLabel)}</div>
      <div class="brief-why-grid">${whyItems}
      </div>
      <div class="brief-cta-row">
        <a class="brief-btn brief-btn-primary" href="${esc(HERO.ctaPrimary.href)}">${esc(HERO.ctaPrimary.text)}</a>
        <a class="brief-btn" href="${esc(HERO.ctaSecondary.href)}">${esc(HERO.ctaSecondary.text)}</a>
      </div>
    </div>
    <div class="intel-block">
      <div class="intel-block-label">THE NEWS — ${esc(longDate.toUpperCase())}</div>
      <h2>${esc(brief.headline)}</h2>
      <p>${esc(brief.intro)}</p>
      ${bottom}
      ${chips}${sectionsHtml}
      <p class="brief-note">Method: stories are selected and summarised by AI from published reporting by ${esc(FEEDS.map((f) => f.name).join(", "))}. Each item links to the original report, which remains the authoritative source. This brief is general information, not career, legal or investment advice.</p>
    </div>
    <div class="intel-block intel-block-alt">
      <h2>${esc(HERO.closing.title)}</h2>
      <p>${esc(HERO.closing.body)}</p>
      <div class="brief-cta-row">
        <a class="brief-btn brief-btn-primary" href="${esc(HERO.ctaPrimary.href)}">${esc(HERO.ctaPrimary.text)}</a>
        <a class="brief-btn" href="${esc(HERO.ctaSecondary.href)}">${esc(HERO.ctaSecondary.text)}</a>
      </div>
    </div>
  </div>
  `;

await fs.writeFile(OUT, head + body + tail);
console.log(`Wrote ${OUT} with ${brief.stories.length} stories in ${orderedSections.length} sections, ${indicatorsToday.length} indicators in play`);
