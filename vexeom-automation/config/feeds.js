// Run `npm run check-feeds` to see which URLs respond. Dead feeds are skipped.
export const FEEDS = [
  { name: "Aviation Week",              category: "aviation", url: "https://aviationweek.com/rss.xml" },
  { name: "FlightGlobal",               category: "aviation", url: "https://www.flightglobal.com/rss" },
  { name: "Simple Flying",              category: "airlines", url: "https://simpleflying.com/feed/" },
  { name: "FLYING Magazine",            category: "aviation", url: "https://www.flyingmag.com/feed/" },
  { name: "Breaking Defense",           category: "defense",  url: "https://breakingdefense.com/feed/" },
  { name: "Defense News",               category: "defense",  url: "https://www.defensenews.com/arc/outboundfeeds/rss/?outputType=xml" },
  { name: "Air & Space Forces Magazine",category: "defense",  url: "https://www.airandspaceforces.com/feed/" },
  { name: "The Aviationist",            category: "defense",  url: "https://theaviationist.com/feed/" },
  { name: "SpaceNews",                  category: "space",    url: "https://spacenews.com/feed/" },
  { name: "NASA",                       category: "space",    url: "https://www.nasa.gov/feed/" },
];
