const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const htmlDir = path.join(root, "html");
const managerSource = fs
  .readFileSync(path.join(__dirname, "progress-manager.js"), "utf8")
  .trim();
const launcherSource = fs.readFileSync(
  path.join(htmlDir, "조달놀이터.html"),
  "utf8",
);
const expectedFiles = [
  "조달SOS.html",
  "조달길잡이.html",
  "조달놀이터.html",
  "조달배달왕.html",
  "조달히어로즈.html",
];
const actualFiles = fs
  .readdirSync(htmlDir)
  .filter((name) => name.endsWith(".html"))
  .sort();
assert.deepEqual(actualFiles, [...expectedFiles].sort(), "HTML game filenames changed.");

for (const filename of expectedFiles) {
  const html = fs.readFileSync(path.join(htmlDir, filename), "utf8");
  assert.match(html, /<!doctype html>/i, `${filename} needs a doctype.`);
  assert.match(html, /<html\b[^>]*lang=["']ko["']/i, `${filename} needs Korean language metadata.`);
  assert.match(html, /<meta\b[^>]*name=["']viewport["']/i, `${filename} needs viewport metadata.`);
  assert.match(html, /<title\b[^>]*>.+?<\/title>/i, `${filename} needs a title.`);
  assert.match(html, /data-pps-game=/, `${filename} needs a progress-manager game id.`);
  assert.match(html, /<!-- PPS_PROGRESS_MANAGER_START -->[\s\S]*<!-- PPS_PROGRESS_MANAGER_END -->/);
  assert.ok(html.includes(managerSource), `${filename} has stale progress-manager output.`);

  const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.ok(scriptTags.length > 0, `${filename} has no inline scripts.`);
  for (const [index, scriptTag] of scriptTags.entries()) {
    const attributes = scriptTag[1];
    const script = scriptTag[2];
    if (/\bsrc\s*=/i.test(attributes) || !script.trim()) continue;
    const tempPath = path.join(os.tmpdir(), `pps-html-${process.pid}-${index}.js`);
    try {
      fs.writeFileSync(tempPath, script, "utf8");
      execFileSync(process.execPath, ["--check", tempPath], { stdio: "pipe" });
    } finally {
      fs.rmSync(tempPath, { force: true });
    }
  }
}

assert.doesNotMatch(launcherSource, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
assert.match(launcherSource, /frame-src 'self' blob:/);
const guideSource = fs.readFileSync(path.join(htmlDir, "조달길잡이.html"), "utf8");
assert.match(guideSource, /navigator\.clipboard\.writeText/);
const electronMain = fs.readFileSync(path.join(root, "exe", "main.js"), "utf8");
for (const setting of [
  /contextIsolation:\s*true/,
  /nodeIntegration:\s*false/,
  /sandbox:\s*true/,
  /webSecurity:\s*true/,
]) {
  assert.match(electronMain, setting, `Electron security setting ${setting} is missing.`);
}

assert.deepEqual(
  fs.readFileSync(path.join(root, "exe", "index.html")),
  fs.readFileSync(path.join(htmlDir, "조달놀이터.html")),
  "Electron launcher must match the canonical playground HTML.",
);

const embeddedHeroes = launcherSource.match(/\{id:'g4',[\s\S]*?b64:'([^']+)'/);
assert.ok(embeddedHeroes, "Playground launcher is missing the embedded Heroes game.");
assert.deepEqual(
  Buffer.from(embeddedHeroes[1], "base64"),
  fs.readFileSync(path.join(htmlDir, "조달히어로즈.html")),
  "Playground launcher must embed the current Heroes game.",
);
const heroesSource = fs.readFileSync(
  path.join(htmlDir, "조달히어로즈.html"),
  "utf8",
);
for (const bossId of [
  "tender_phantom",
  "system_tyrant",
  "quality_corruption_dragon",
  "procurement_sovereign",
]) {
  assert.match(heroesSource, new RegExp(`id:"${bossId}"`), `${bossId} boss is missing.`);
}
for (const enemyId of [
  "contract_loophole_imp",
  "quote_mimic",
  "approval_bottleneck",
  "bid_delay_wraith",
  "e_document_bug",
  "data_mismatch_specter",
  "counterfeit_sentinel",
  "test_evasion_slime",
  "inspection_breaker",
]) {
  assert.match(heroesSource, new RegExp(`id:"${enemyId}"`), `${enemyId} enemy is missing.`);
}
assert.ok(
  heroesSource.includes(
    'enemyPool:["contract_loophole_imp","quote_mimic","approval_bottleneck"]',
  ),
);
assert.ok(
  heroesSource.includes(
    'enemyPool:["bid_delay_wraith","e_document_bug","data_mismatch_specter"]',
  ),
);
assert.ok(
  heroesSource.includes(
    'enemyPool:["counterfeit_sentinel","test_evasion_slime","inspection_breaker"]',
  ),
);
const stageEnemyPools = [...heroesSource.matchAll(/enemyPool:\[([^\]]+)\]/g)].map(
  ([, value]) => value.match(/"[^"]+"/g)?.map((id) => id.slice(1, -1)) ?? [],
);
assert.equal(stageEnemyPools.length, 3);
assert.equal(
  stageEnemyPools.flat().length,
  new Set(stageEnemyPools.flat()).size,
  "Heroes stage enemy pools must not overlap.",
);
const enemyIds = [
  "budget_eater",
  "deadline_monster",
  "defect_golem",
  "contract_loophole_imp",
  "quote_mimic",
  "approval_bottleneck",
  "bid_delay_wraith",
  "e_document_bug",
  "data_mismatch_specter",
  "counterfeit_sentinel",
  "test_evasion_slime",
  "inspection_breaker",
  "unfair_contract_beast",
  "budget_blackhole",
  "tender_phantom",
  "system_tyrant",
  "quality_corruption_dragon",
  "procurement_sovereign",
];
for (const enemyId of enemyIds) {
  assert.ok(
    heroesSource.includes(`image:enemyImages.${enemyId}`),
    `${enemyId} needs a unique image.`,
  );
}
assert.ok(
  heroesSource.includes(",enemyImages=") &&
    heroesSource.includes(",lt=["),
  "Heroes images and enemy list must share one const declaration.",
);
assert.match(heroesSource, /function isStageUnlocked/);
assert.equal(
  [...heroesSource.matchAll(/function isStageUnlocked\(e\)/g)].length,
  1,
  "Heroes stage unlock helper must be declared once.",
);
assert.match(heroesSource, /clearedStages:\[\],unlockedStages:\[oe\[0\]\.id\]/);
assert.ok(
  heroesSource.includes(
    "unlockedStages:[...new Set([...n.unlockedStages??[],...i?[i]:[]])]",
  ),
);
assert.match(
  heroesSource,
  /label:hasUnlockedCollection\(\)\?"장비 및 도감":"장비 및 도감 \(스테이지 클리어 후\)",variant:"secondary",disabled:!hasUnlockedCollection\(\),onClick:\(\)=>openCollection\(\)/,
);
assert.ok(
  heroesSource.includes(
    "function openCollection(){if(!hasUnlockedCollection())return;",
  ),
);
assert.equal(
  [...heroesSource.matchAll(/function openCollection\(/g)].length,
  1,
  "Heroes collection screen must be declared once.",
);
assert.ok(
  heroesSource.includes("획득 스킬 ${e.inventory.ownedSkills.length} / ${we.length}"),
);
assert.match(heroesSource, /V=8/);
assert.ok(
  heroesSource.includes(
    "battleScales:[1,1.1,1.2,1.15,1.35,1.5,1.25]",
  ),
);
assert.ok(
  heroesSource.includes(
    "battleScales:[1.35,1.45,1.55,1.35,1.7,1.85,1.45]",
  ),
);
assert.ok(
  heroesSource.includes(
    "battleScales:[1.65,1.75,1.85,1.65,2.05,2.25,1.9]",
  ),
);
assert.ok(
  heroesSource.includes(
    "inventory:JSON.parse(JSON.stringify(A))",
  ),
);
assert.ok(
  heroesSource.includes(
    "Ee(e===oe[0].id?ye():r.inventory??ye())",
  ),
);
assert.match(
  heroesSource,
  /label:u\?"다음 스테이지로":"다시 시작"/,
);
console.log(`Validated ${expectedFiles.length} standalone games and Electron launcher.`);
