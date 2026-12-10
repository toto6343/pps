const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const htmlDir = path.join(root, "html");
const managerPath = path.join(__dirname, "progress-manager.js");
const managerSource = fs.readFileSync(managerPath, "utf8").trim();
const startMarker = "<!-- PPS_PROGRESS_MANAGER_START -->";
const endMarker = "<!-- PPS_PROGRESS_MANAGER_END -->";
const games = [
  ["조달SOS.html", "sos"],
  ["조달길잡이.html", "guide"],
  ["조달놀이터.html", "playground"],
  ["조달배달왕.html", "delivery"],
  ["조달히어로즈.html", "heroes"],
];

for (const [filename, gameId] of games) {
  const filePath = path.join(htmlDir, filename);
  let html = fs.readFileSync(filePath, "utf8");
  const body = html.match(/<body\b[^>]*>/i);
  if (!body) throw new Error(`Missing body element in ${filename}`);

  if (/data-pps-game=["'][^"']*["']/i.test(body[0])) {
    html = html.replace(
      /(<body\b[^>]*?)\sdata-pps-game=["'][^"']*["']/i,
      `$1 data-pps-game="${gameId}"`,
    );
  } else {
    html = html.replace(body[0], body[0].replace(/>$/, ` data-pps-game="${gameId}">`));
  }

  const block = `${startMarker}\n<script>\n${managerSource}\n</script>\n${endMarker}`;
  const markerPattern = new RegExp(
    `${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
  );
  if (markerPattern.test(html)) {
    html = html.replace(markerPattern, block);
  } else {
    if (!/<\/body>/i.test(html)) throw new Error(`Missing body end in ${filename}`);
    html = html.replace(/<\/body>/i, `${block}\n</body>`);
  }
  fs.writeFileSync(filePath, html, "utf8");
}

fs.copyFileSync(
  path.join(htmlDir, "조달놀이터.html"),
  path.join(root, "exe", "index.html"),
);
console.log("Synchronized game data tools and Electron launcher.");
