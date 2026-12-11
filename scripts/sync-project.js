const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const htmlDir = path.join(root, "html");
const managerPath = path.join(__dirname, "progress-manager.js");
const managerSource = fs.readFileSync(managerPath, "utf8").trim();
const heroesPath = path.join(htmlDir, "조달히어로즈.html");
const startMarker = "<!-- PPS_PROGRESS_MANAGER_START -->";
const endMarker = "<!-- PPS_PROGRESS_MANAGER_END -->";
const games = [
  ["조달SOS.html", "sos"],
  ["조달길잡이.html", "guide"],
  ["조달놀이터.html", "playground"],
  ["조달배달왕.html", "delivery"],
  ["조달히어로즈.html", "heroes"],
];

function replaceOnce(source, from, to, label) {
  if (source.includes(to)) return source;
  if (!source.includes(from)) throw new Error(`Missing ${label} in Heroes game`);
  if (source.indexOf(from) !== source.lastIndexOf(from)) {
    throw new Error(`Ambiguous ${label} in Heroes game`);
  }
  return source.replace(from, to);
}

function synchronizeHeroesProgression(html) {
  const bossAndStageData =
    'const dt=[{id:"unfair_contract_beast",name:"불공정 계약 괴수",icon:"🦖",image:ot,desc:"공정한 계약을 방해하는 중간 보스다.",stats:{maxHp:90,atk:10,def:5,maxAp:1,crit:0,speed:7},pattern:[{kind:"attack",weight:40},{kind:"heavyAttack",weight:25},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"덩치도 이빨도 크다. 큰 한 방이 올 것 같으니 미리 대비해 보자."},{id:"budget_blackhole",name:"예산 블랙홀",icon:"🕳️",image:rt,desc:"모든 예산을 빨아들이는 최종 보스다.",stats:{maxHp:130,atk:11,def:6,maxAp:1,crit:5,speed:9},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"drainAp",weight:25},{kind:"defend",weight:10}],atkGrowthPerTurn:1,boss:!0,strategyHint:"모든 걸 빨아들이는 구멍이다. 시간이 갈수록 거세질 것 같은데…"},{id:"tender_phantom",name:"입찰 유령",icon:"👻",image:ot,desc:"마감 기한을 넘긴 입찰 서류를 조종하는 중간 보스다.",stats:{maxHp:105,atk:11,def:6,maxAp:1,crit:3,speed:8},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"유령은 예상치 못한 방향에서 나타난다. 방어와 회복을 준비하자."},{id:"system_tyrant",name:"시스템 폭군",icon:"🖥️",image:rt,desc:"나라장터의 절차를 왜곡하는 최종 보스다.",stats:{maxHp:150,atk:13,def:7,maxAp:1,crit:6,speed:10},pattern:[{kind:"attack",weight:30},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:25},{kind:"defend",weight:10}],atkGrowthPerTurn:1,boss:!0,strategyHint:"시스템의 규칙을 무너뜨려야 한다. 공격력을 높이는 패턴에 주의하자."},{id:"quality_corruption_dragon",name:"품질 타락 용",icon:"🐉",image:ot,desc:"검증을 피한 불량 품질을 품은 중간 보스다.",stats:{maxHp:120,atk:12,def:7,maxAp:1,crit:4,speed:8},pattern:[{kind:"attack",weight:30},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"강한 공격과 방어가 반복된다. 약점 노출 타이밍을 기다리자."},{id:"procurement_sovereign",name:"조달 절대왕",icon:"👑",image:rt,desc:"공정한 조달의 원칙을 시험하는 최종 보스다.",stats:{maxHp:175,atk:14,def:8,maxAp:1,crit:8,speed:11},pattern:[{kind:"attack",weight:25},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:25},{kind:"defend",weight:15}],atkGrowthPerTurn:1,boss:!0,strategyHint:"모든 임무의 마지막 상대다. 회복과 방어를 아끼지 말고 끝까지 버티자."}],oe=[{id:"contract_wasteland",name:"계약의 황무지",icon:"📜",theme:"공공조달 및 계약",eduDesc:"조달청은 국가기관·지방자치단체 등이 필요로 하는 물자와 시설공사 계약을 공정하고 투명하게 체결하도록 지원합니다. 공공조달 계약을 방해하는 적들을 물리치세요!",difficulty:1,enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"unfair_contract_beast",finalBossId:"budget_blackhole",battleScales:[1,1.1,1.2,1,1.3,1.4,1],unlocked:!0},{id:"g2b_labyrinth",name:"나라장터 미궁",icon:"🏪",theme:"나라장터(국가종합전자조달시스템)",eduDesc:"나라장터는 모든 공공조달 과정을 온라인으로 처리하는 국가종합전자조달시스템입니다.",difficulty:2,enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"tender_phantom",finalBossId:"system_tyrant",battleScales:[1.2,1.3,1.4,1.2,1.5,1.6,1.2],unlocked:!1},{id:"quality_lab",name:"품질 검증 연구소",icon:"🔬",theme:"조달물품 품질관리",eduDesc:"조달청은 공공기관에 공급되는 물품의 품질을 검사하고 관리하여 우수한 제품이 공급되도록 합니다.",difficulty:3,enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"quality_corruption_dragon",finalBossId:"procurement_sovereign",battleScales:[1.4,1.5,1.6,1.4,1.7,1.8,1.4],unlocked:!1}],re=["normal","normal","normal","midBoss","normal","normal","finalBoss"],P=re.length;';

  if (!html.includes('id:"tender_phantom"')) {
    const updated = html.replace(
      /const dt=\[\{[\s\S]*?\}],oe=\[\{[\s\S]*?\}],re=\["normal","normal","normal","midBoss","normal","normal","finalBoss"\],P=re\.length;/,
      bossAndStageData,
    );
    if (updated === html) throw new Error("Could not replace Heroes boss and stage data");
    html = updated;
  }

  html = replaceOnce(html, "Ge=\"pps_roguelike_meta\",V=1;", 'Ge="pps_roguelike_meta",V=2;', "Heroes metadata version");
  html = replaceOnce(
    html,
    "function me(){const e=je(be(Ge));return!e||e.version!==V?{version:V,totalRuns:0,clearedRuns:0}:e}",
    "function me(){const e=je(be(Ge));return!e||e.version!==V?{version:V,totalRuns:0,clearedRuns:0,clearedStages:[],unlockedStages:[oe[0].id]}:e}",
    "Heroes metadata defaults",
  );
  html = replaceOnce(
    html,
    "function le(e){return oe.find(t=>t.id===e)}",
    'function le(e){return oe.find(t=>t.id===e)}function isStageUnlocked(e){const t=me();return e.id===oe[0].id||t.unlockedStages?.includes(e.id)||t.clearedStages?.includes(e.id)}',
    "Heroes stage unlock helper",
  );
  html = replaceOnce(
    html,
    "const n=me();return ze({...n,clearedRuns:n.clearedRuns+1}),Re(),\"runClear\"",
    'const n=me(),a=le(d.stageId),s=oe.findIndex(i=>i.id===d.stageId),i=s>=0&&s+1<oe.length?oe[s+1].id:null;return ze({...n,clearedRuns:n.clearedRuns+1,clearedStages:[...new Set([...n.clearedStages??[],d.stageId])],unlockedStages:[...new Set([...n.unlockedStages??[],...i?[i]:[]])]}),Re(),"runClear"',
    "Heroes stage unlock on victory",
  );
  html = replaceOnce(
    html,
    'c.className=`card mission-card${i.unlocked?"":" mission-card--locked"}`',
    'c.className=`card mission-card${isStageUnlocked(i)?"":" mission-card--locked"}`',
    "Heroes mission lock class",
  );
  html = replaceOnce(
    html,
    '${i.unlocked?"":\'<p class="mission-card__locked-label">🔒 추후 업데이트 예정</p>\'}',
    '${isStageUnlocked(i)?"":\'<p class="mission-card__locked-label">🔒 이전 스테이지를 클리어하면 해금됩니다.</p>\'}',
    "Heroes mission lock label",
  );
  html = replaceOnce(
    html,
    "i.unlocked&&c.appendChild(D({label:\"임무 수락\"",
    "isStageUnlocked(i)&&c.appendChild(D({label:\"임무 수락\"",
    "Heroes mission unlock button",
  );
  html = replaceOnce(
    html,
    'D({label:"장비 및 도감 (준비 중)",variant:"secondary",disabled:!0,onClick:()=>{}})',
    'D({label:"장비 및 도감",variant:"secondary",onClick:()=>openCollection()})',
    "Heroes collection menu",
  );
  return html;
}

let heroesHtml = synchronizeHeroesProgression(fs.readFileSync(heroesPath, "utf8"));
fs.writeFileSync(heroesPath, heroesHtml, "utf8");
const heroesBase64 = Buffer.from(heroesHtml).toString("base64");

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

for (const [filename, filePath] of [
  ["조달놀이터.html", path.join(htmlDir, "조달놀이터.html")],
  ["index.html", path.join(root, "index.html")],
]) {
  let html = fs.readFileSync(filePath, "utf8");
  const gameStart = html.indexOf("{id:'g4',");
  const base64Start = html.indexOf("b64:'", gameStart);
  const base64End = html.indexOf("'", base64Start + "b64:'".length);

  if (gameStart === -1 || base64Start === -1 || base64End === -1) {
    throw new Error(`Missing embedded Heroes game in ${filename}`);
  }

  html =
    html.slice(0, base64Start + "b64:'".length) +
    heroesBase64 +
    html.slice(base64End);
  fs.writeFileSync(filePath, html, "utf8");
}

fs.copyFileSync(
  path.join(htmlDir, "조달놀이터.html"),
  path.join(root, "exe", "index.html"),
);
console.log("Synchronized game data tools and Electron launcher.");
