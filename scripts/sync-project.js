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

function createEnemyImage(label, icon, background, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><defs><radialGradient id="g"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${background}"/></radialGradient></defs><rect width="220" height="220" rx="42" fill="url(#g)"/><circle cx="110" cy="92" r="58" fill="#fff" fill-opacity=".22"/><text x="110" y="112" text-anchor="middle" font-size="74" font-family="sans-serif">${icon}</text><text x="110" y="186" text-anchor="middle" font-size="21" font-weight="700" fill="#fff" font-family="sans-serif">${label}</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function synchronizeHeroesProgression(html) {
  const stageUnlockDeclaration =
    "function isStageUnlocked(e){const t=me();return e.id===oe[0].id||t.unlockedStages?.includes(e.id)||t.clearedStages?.includes(e.id)}";
  const duplicateStageUnlock =
    `${stageUnlockDeclaration}function hasUnlockedCollection(){const e=me();return(e.clearedStages?.length??0)>0}${stageUnlockDeclaration}`;
  if (html.includes(duplicateStageUnlock)) {
    html = html.replace(
      duplicateStageUnlock,
      `${stageUnlockDeclaration}function hasUnlockedCollection(){const e=me();return(e.clearedStages?.length??0)>0}`,
    );
  }
  const enemyImageDefinitions = {
    budget_eater: ["예산 먹보", "👾", "#1f6feb", "#0d2f68"],
    deadline_monster: ["납기 지연 괴물", "🐌", "#f08c00", "#713a00"],
    defect_golem: ["품질 불량 골렘", "🗿", "#607d8b", "#263238"],
    contract_loophole_imp: ["계약 허점 임프", "📄", "#805ad5", "#312e81"],
    quote_mimic: ["견적 미믹", "💰", "#d97706", "#78350f"],
    approval_bottleneck: ["승인 병목 게이트", "🚧", "#dc2626", "#7f1d1d"],
    bid_delay_wraith: ["입찰 지연 망령", "⌛", "#7c3aed", "#312e81"],
    e_document_bug: ["전자문서 버그", "🪲", "#0891b2", "#164e63"],
    data_mismatch_specter: ["데이터 불일치 유령", "📊", "#2563eb", "#1e3a8a"],
    counterfeit_sentinel: ["위조품 감시자", "🛡️", "#0f766e", "#134e4a"],
    test_evasion_slime: ["시험 회피 슬라임", "🧪", "#16a34a", "#14532d"],
    inspection_breaker: ["검수 파괴자", "🔨", "#b91c1c", "#450a0a"],
    unfair_contract_beast: ["불공정 계약 괴수", "🦖", "#dc2626", "#450a0a"],
    budget_blackhole: ["예산 블랙홀", "🕳️", "#111827", "#020617"],
    tender_phantom: ["입찰 유령", "👻", "#7c3aed", "#2e1065"],
    system_tyrant: ["시스템 폭군", "🖥️", "#2563eb", "#172554"],
    quality_corruption_dragon: ["품질 타락 용", "🐉", "#16a34a", "#14532d"],
    procurement_sovereign: ["조달 절대왕", "👑", "#d97706", "#451a03"],
  };
  const enemyImageEntries = Object.entries(enemyImageDefinitions)
    .map(([id, [label, icon, background, accent]]) =>
      `${id}:${JSON.stringify(createEnemyImage(label, icon, background, accent))}`,
    )
    .join(",");
  if (html.includes(",const enemyImages=")) {
    html = html.replace(",const enemyImages=", ",enemyImages=");
  }
  if (html.includes(";lt=[")) {
    html = html.replace(/,enemyImages=(\{[\s\S]*?\});lt=\[/, ",enemyImages=$1,lt=[");
  }
  if (!html.includes(",enemyImages=")) {
    html = html.replace("lt=[", `,enemyImages={${enemyImageEntries}},lt=[`);
  }
  for (const [id, variable] of [
    ["budget_eater", "budget_eater"],
    ["deadline_monster", "deadline_monster"],
    ["defect_golem", "defect_golem"],
    ["contract_loophole_imp", "contract_loophole_imp"],
    ["quote_mimic", "quote_mimic"],
    ["approval_bottleneck", "approval_bottleneck"],
    ["bid_delay_wraith", "bid_delay_wraith"],
    ["e_document_bug", "e_document_bug"],
    ["data_mismatch_specter", "data_mismatch_specter"],
    ["counterfeit_sentinel", "counterfeit_sentinel"],
    ["test_evasion_slime", "test_evasion_slime"],
    ["inspection_breaker", "inspection_breaker"],
    ["unfair_contract_beast", "unfair_contract_beast"],
    ["budget_blackhole", "budget_blackhole"],
    ["tender_phantom", "tender_phantom"],
    ["system_tyrant", "system_tyrant"],
    ["quality_corruption_dragon", "quality_corruption_dragon"],
    ["procurement_sovereign", "procurement_sovereign"],
  ]) {
    const pattern = new RegExp(`(id:"${id}",[\\s\\S]*?image:)(${["it","st","ct","ot","rt"].join("|")})`);
    if (html.includes(`image:enemyImages.${variable}`)) continue;
    if (!html.includes(`id:"${id}"`)) throw new Error(`Missing enemy ${id}`);
    html = html.replace(pattern, `$1enemyImages.${variable}`);
  }
  const enemyData =
    'lt=[{id:"budget_eater",name:"예산 먹보",icon:"👾",image:it,desc:"나라 살림의 예산을 야금야금 먹어치우는 먹보 괴물이다.",stats:{maxHp:45,atk:8,def:3,maxAp:1,crit:0,speed:8},pattern:[{kind:"attack",weight:50},{kind:"drainAp",weight:30},{kind:"defend",weight:20}],strategyHint:"큰 입으로 뭔가를 삼키려는 눈치다. 빼앗기기 전에 아껴 쓰는 게 좋을지도?"},{id:"deadline_monster",name:"납기 지연 괴물",icon:"🐌",image:st,desc:"약속한 납기일을 번번이 어기는 느림보 괴물이다.",stats:{maxHp:55,atk:6,def:2,maxAp:1,crit:0,speed:4},pattern:[{kind:"attack",weight:70},{kind:"heavyAttack",weight:30}],atkGrowthPerTurn:2,strategyHint:"시계를 짊어진 달팽이다. 느긋해 보이지만 시간을 끌면 곤란해질지도?"},{id:"defect_golem",name:"품질 불량 골렘",icon:"🗿",image:ct,desc:"기준에 못 미치는 불량 자재로 만들어진 골렘이다.",stats:{maxHp:60,atk:7,def:8,maxAp:1,crit:0,speed:5},pattern:[{kind:"attack",weight:60},{kind:"defend",weight:40}],strategyHint:"온몸에 금이 간 단단한 돌덩이다. 약한 곳이 어딘가 있지 않을까?"},{id:"contract_loophole_imp",name:"계약 허점 임프",icon:"📄",image:it,desc:"계약서의 빈틈을 노려 조건을 비틀어 놓는 임프다.",stats:{maxHp:50,atk:9,def:4,maxAp:1,crit:2,speed:9},pattern:[{kind:"attack",weight:45},{kind:"heavyAttack",weight:25},{kind:"defend",weight:30}],strategyHint:"작은 글씨와 빈틈을 잘 살펴야 한다."},{id:"quote_mimic",name:"견적 미믹",icon:"💰",image:st,desc:"그럴듯한 가격표로 예산을 속이는 상자 괴물이다.",stats:{maxHp:58,atk:8,def:5,maxAp:1,crit:3,speed:7},pattern:[{kind:"attack",weight:40},{kind:"drainAp",weight:35},{kind:"defend",weight:25}],strategyHint:"표면의 가격만 믿지 말고 비교 견적을 확인하자."},{id:"approval_bottleneck",name:"승인 병목 게이트",icon:"🚧",image:ct,desc:"필요한 승인을 계속 막아 업무 흐름을 늦추는 게이트다.",stats:{maxHp:64,atk:7,def:7,maxAp:1,crit:1,speed:5},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:25},{kind:"defend",weight:40}],strategyHint:"병목을 해소하려면 절차와 책임자를 차례대로 확인해야 한다."},{id:"bid_delay_wraith",name:"입찰 지연 망령",icon:"⌛",image:it,desc:"입찰 마감 직전 서류를 가로막는 망령이다.",stats:{maxHp:68,atk:10,def:5,maxAp:1,crit:3,speed:8},pattern:[{kind:"attack",weight:40},{kind:"heavyAttack",weight:30},{kind:"drainAp",weight:30}],strategyHint:"마감 시간을 지키기 위해 서류를 미리 점검하자."},{id:"e_document_bug",name:"전자문서 버그",icon:"🪲",image:st,desc:"전자 입찰 문서의 데이터를 뒤섞는 프로그램 벌레다.",stats:{maxHp:72,atk:9,def:6,maxAp:1,crit:4,speed:10},pattern:[{kind:"attack",weight:35},{kind:"drainAp",weight:35},{kind:"defend",weight:30}],strategyHint:"문서의 형식과 데이터가 일치하는지 반복 확인해야 한다."},{id:"data_mismatch_specter",name:"데이터 불일치 유령",icon:"📊",image:ct,desc:"입찰 정보와 실제 데이터가 어긋나도록 만드는 유령이다.",stats:{maxHp:76,atk:11,def:7,maxAp:1,crit:3,speed:7},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"defend",weight:35}],strategyHint:"서로 다른 정보원을 대조하면 약점을 찾을 수 있다."},{id:"counterfeit_sentinel",name:"위조품 감시자",icon:"🛡️",image:it,desc:"정품과 위조품을 뒤섞어 검수선을 혼란시키는 감시자다.",stats:{maxHp:82,atk:12,def:8,maxAp:1,crit:4,speed:8},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"defend",weight:35}],strategyHint:"규격과 인증 표시를 하나씩 대조해 보자."},{id:"test_evasion_slime",name:"시험 회피 슬라임",icon:"🧪",image:st,desc:"품질 시험의 기준을 피해 도망치는 점액 생물이다.",stats:{maxHp:88,atk:11,def:9,maxAp:1,crit:5,speed:9},pattern:[{kind:"attack",weight:30},{kind:"drainAp",weight:35},{kind:"defend",weight:35}],strategyHint:"시험 기록과 결과를 남겨 흔적을 놓치지 말자."},{id:"inspection_breaker",name:"검수 파괴자",icon:"🔨",image:ct,desc:"검수 절차와 품질 기준을 부수려는 강력한 파괴자다.",stats:{maxHp:94,atk:13,def:10,maxAp:1,crit:4,speed:7},pattern:[{kind:"attack",weight:30},{kind:"heavyAttack",weight:40},{kind:"defend",weight:30}],strategyHint:"강한 공격에 대비해 방어와 회복을 균형 있게 사용하자."}];function ae(e){return[...lt,...dt].find(t=>t.id===e)}';
  const bossAndStageData =
    'const dt=[{id:"unfair_contract_beast",name:"불공정 계약 괴수",icon:"🦖",image:ot,desc:"공정한 계약을 방해하는 중간 보스다.",stats:{maxHp:90,atk:10,def:5,maxAp:1,crit:0,speed:7},pattern:[{kind:"attack",weight:40},{kind:"heavyAttack",weight:25},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"덩치도 이빨도 크다. 큰 한 방이 올 것 같으니 미리 대비해 보자."},{id:"budget_blackhole",name:"예산 블랙홀",icon:"🕳️",image:rt,desc:"모든 예산을 빨아들이는 최종 보스다.",stats:{maxHp:130,atk:11,def:6,maxAp:1,crit:5,speed:9},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"drainAp",weight:25},{kind:"defend",weight:10}],atkGrowthPerTurn:1,boss:!0,strategyHint:"모든 걸 빨아들이는 구멍이다. 시간이 갈수록 거세질 것 같은데…"},{id:"tender_phantom",name:"입찰 유령",icon:"👻",image:ot,desc:"마감 기한을 넘긴 입찰 서류를 조종하는 중간 보스다.",stats:{maxHp:105,atk:11,def:6,maxAp:1,crit:3,speed:8},pattern:[{kind:"attack",weight:35},{kind:"heavyAttack",weight:30},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"유령은 예상치 못한 방향에서 나타난다. 방어와 회복을 준비하자."},{id:"system_tyrant",name:"시스템 폭군",icon:"🖥️",image:rt,desc:"나라장터의 절차를 왜곡하는 최종 보스다.",stats:{maxHp:150,atk:13,def:7,maxAp:1,crit:6,speed:10},pattern:[{kind:"attack",weight:30},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:25},{kind:"defend",weight:10}],atkGrowthPerTurn:1,boss:!0,strategyHint:"시스템의 규칙을 무너뜨려야 한다. 공격력을 높이는 패턴에 주의하자."},{id:"quality_corruption_dragon",name:"품질 타락 용",icon:"🐉",image:ot,desc:"검증을 피한 불량 품질을 품은 중간 보스다.",stats:{maxHp:120,atk:12,def:7,maxAp:1,crit:4,speed:8},pattern:[{kind:"attack",weight:30},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:20},{kind:"defend",weight:15}],boss:!0,strategyHint:"강한 공격과 방어가 반복된다. 약점 노출 타이밍을 기다리자."},{id:"procurement_sovereign",name:"조달 절대왕",icon:"👑",image:rt,desc:"공정한 조달의 원칙을 시험하는 최종 보스다.",stats:{maxHp:175,atk:14,def:8,maxAp:1,crit:8,speed:11},pattern:[{kind:"attack",weight:25},{kind:"heavyAttack",weight:35},{kind:"drainAp",weight:25},{kind:"defend",weight:15}],atkGrowthPerTurn:1,boss:!0,strategyHint:"모든 임무의 마지막 상대다. 회복과 방어를 아끼지 말고 끝까지 버티자."}],oe=[{id:"contract_wasteland",name:"계약의 황무지",icon:"📜",theme:"공공조달 및 계약",eduDesc:"조달청은 국가기관·지방자치단체 등이 필요로 하는 물자와 시설공사 계약을 공정하고 투명하게 체결하도록 지원합니다. 공공조달 계약을 방해하는 적들을 물리치세요!",difficulty:1,enemyPool:["contract_loophole_imp","quote_mimic","approval_bottleneck"],midBossId:"unfair_contract_beast",finalBossId:"budget_blackhole",battleScales:[1,1.1,1.2,1.15,1.35,1.5,1.25],unlocked:!0},{id:"g2b_labyrinth",name:"나라장터 미궁",icon:"🏪",theme:"나라장터(국가종합전자조달시스템)",eduDesc:"나라장터는 모든 공공조달 과정을 온라인으로 처리하는 국가종합전자조달시스템입니다.",difficulty:2,enemyPool:["bid_delay_wraith","e_document_bug","data_mismatch_specter"],midBossId:"tender_phantom",finalBossId:"system_tyrant",battleScales:[1.35,1.45,1.55,1.35,1.7,1.85,1.45],unlocked:!1},{id:"quality_lab",name:"품질 검증 연구소",icon:"🔬",theme:"조달물품 품질관리",eduDesc:"조달청은 공공기관에 공급되는 물품의 품질을 검사하고 관리하여 우수한 제품이 공급되도록 합니다.",difficulty:3,enemyPool:["counterfeit_sentinel","test_evasion_slime","inspection_breaker"],midBossId:"quality_corruption_dragon",finalBossId:"procurement_sovereign",battleScales:[1.65,1.75,1.85,1.65,2.05,2.25,1.9],unlocked:!1}],re=["normal","normal","normal","midBoss","normal","normal","finalBoss"],P=re.length;';

  if (!html.includes('id:"tender_phantom"')) {
    const updated = html.replace(
      /const dt=\[\{[\s\S]*?\}],oe=\[\{[\s\S]*?\}],re=\["normal","normal","normal","midBoss","normal","normal","finalBoss"\],P=re\.length;/,
      bossAndStageData,
    );
    if (updated === html) throw new Error("Could not replace Heroes boss and stage data");
    html = updated;
  }

  if (!html.includes('id:"contract_loophole_imp"')) {
    const updated = html.replace(
      /lt=\[\{[\s\S]*?\}\];function ae\(e\)\{return\[\.\.\.lt,\.\.\.dt\]\.find\(t=>t\.id===e\)\}/,
      enemyData,
    );
    if (updated === html) throw new Error("Could not replace Heroes enemy data");
    html = updated;
  }

  html = replaceOnce(
    html,
    'enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"tender_phantom"',
    'enemyPool:["bid_delay_wraith","e_document_bug","data_mismatch_specter"],midBossId:"tender_phantom"',
    "Heroes stage 2 enemy pool",
  );
  html = replaceOnce(
    html,
    'enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"quality_corruption_dragon"',
    'enemyPool:["counterfeit_sentinel","test_evasion_slime","inspection_breaker"],midBossId:"quality_corruption_dragon"',
    "Heroes stage 3 enemy pool",
  );
  html = replaceOnce(
    html,
    'enemyPool:["budget_eater","deadline_monster","defect_golem"],midBossId:"unfair_contract_beast"',
    'enemyPool:["contract_loophole_imp","quote_mimic","approval_bottleneck"],midBossId:"unfair_contract_beast"',
    "Heroes stage 1 enemy pool",
  );

  html = replaceOnce(
    html,
    "battleScales:[1,1.1,1.2,1,1.3,1.4,1]",
    "battleScales:[1,1.1,1.2,1.15,1.35,1.5,1.25]",
    "Heroes stage 1 difficulty",
  );
  html = replaceOnce(
    html,
    "battleScales:[1.2,1.3,1.4,1.2,1.5,1.6,1.2]",
    "battleScales:[1.35,1.45,1.55,1.35,1.7,1.85,1.45]",
    "Heroes stage 2 difficulty",
  );
  html = replaceOnce(
    html,
    "battleScales:[1.4,1.5,1.6,1.4,1.7,1.8,1.4]",
    "battleScales:[1.65,1.75,1.85,1.65,2.05,2.25,1.9]",
    "Heroes stage 3 difficulty",
  );

  html = replaceOnce(html, "Ge=\"pps_roguelike_meta\",V=7;", 'Ge="pps_roguelike_meta",V=8;', "Heroes metadata version");
  html = replaceOnce(
    html,
    "function me(){const e=je(be(Ge));return!e||e.version!==V?{version:V,totalRuns:0,clearedRuns:0,clearedStages:[],unlockedStages:[oe[0].id]}:e}",
    "function me(){const e=je(be(Ge));return!e||e.version!==V?{version:V,totalRuns:0,clearedRuns:0,clearedStages:[],unlockedStages:[oe[0].id],inventory:ye()}: {...e,clearedStages:e.clearedStages??[],unlockedStages:e.unlockedStages??[oe[0].id],inventory:e.inventory??ye()}}",
    "Heroes metadata defaults",
  );
  html = replaceOnce(
    html,
    "function le(e){return oe.find(t=>t.id===e)}",
    'function le(e){return oe.find(t=>t.id===e)}function isStageUnlocked(e){const t=me();return e.id===oe[0].id||t.unlockedStages?.includes(e.id)||t.clearedStages?.includes(e.id)}function hasUnlockedCollection(){const e=me();return(e.clearedStages?.length??0)>0}',
    "Heroes stage unlock helper",
  );
  html = replaceOnce(
    html,
    "const n=me(),a=le(d.stageId),s=oe.findIndex(i=>i.id===d.stageId),i=s>=0&&s+1<oe.length?oe[s+1].id:null;return ze({...n,clearedRuns:n.clearedRuns+1,clearedStages:[...new Set([...n.clearedStages??[],d.stageId])],unlockedStages:[...new Set([...n.unlockedStages??[],...i?[i]:[]])]}),Re(),\"runClear\"",
    'const n=me(),s=oe.findIndex(i=>i.id===d.stageId),i=s>=0&&s+1<oe.length?oe[s+1].id:null;return ze({...n,clearedRuns:n.clearedRuns+1,clearedStages:[...new Set([...n.clearedStages??[],d.stageId])],unlockedStages:[...new Set([...n.unlockedStages??[],...i?[i]:[]])],inventory:JSON.parse(JSON.stringify(A))}),Re(),"runClear"',
    "Heroes stage unlock on victory",
  );
  html = replaceOnce(
    html,
    "const s=he(t)??X;Ee(ye());const i=ee(s,A)",
    "const s=he(t)??X,r=me();Ee(e===oe[0].id?ye():r.inventory??ye());const i=ee(s,A)",
    "Heroes stage inventory carry",
  );
  html = replaceOnce(
    html,
    "d={stageId:e,characterId:s.id,battleIndex:0,currentHp:i.maxHp,enemyIds:c,defeatedEnemies:[],rewardsTaken:[],status:\"active\"},W=null;const r=me();return ze",
    "d={stageId:e,characterId:s.id,battleIndex:0,currentHp:i.maxHp,enemyIds:c,defeatedEnemies:[],rewardsTaken:[],status:\"active\"},W=null;return ze",
    "Heroes stage metadata reuse",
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
    'D({label:"장비 및 도감",variant:"secondary",onClick:()=>openCollection()})',
    'D({label:hasUnlockedCollection()?"장비 및 도감":"장비 및 도감 (스테이지 클리어 후)",variant:"secondary",disabled:!hasUnlockedCollection(),onClick:()=>openCollection()})',
    "Heroes collection menu",
  );
  const collectionStart = html.indexOf("function openCollection(){");
  const collectionEnd = html.indexOf("function nn(){", collectionStart);
  if (collectionStart === -1 || collectionEnd === -1) {
    throw new Error("Missing Heroes collection screen");
  }
  const collectionFunction =
    'function openCollection(){if(!hasUnlockedCollection())return;const e=me(),t=document.createElement("div");t.className="collection";const n=document.createElement("p");n.className="collection__summary",n.textContent=`클리어한 스테이지 ${e.clearedStages.length} / ${oe.length} · 획득 장비 ${e.inventory.ownedEquipment.length} / ${de.length} · 획득 스킬 ${e.inventory.ownedSkills.length} / ${we.length}`,t.appendChild(n);const a=document.createElement("section");a.className="collection__section";const s=document.createElement("h2");s.textContent="장비",a.appendChild(s);const i=document.createElement("div");i.className="collection__list";for(const c of de){const r=e.inventory.ownedEquipment.includes(c.id),l=document.createElement("article");l.className=`card collection__item${r?"":" collection__item--locked"}`,l.innerHTML=`<strong>${r?c.icon+" "+c.name:"🔒 미획득 장비"}</strong><p>${r?c.desc:"스테이지를 클리어하면 새 장비를 획득할 수 있습니다."}</p>`,i.appendChild(l)}a.appendChild(i),t.appendChild(a);const c=document.createElement("section");c.className="collection__section";const r=document.createElement("h2");r.textContent="스킬",c.appendChild(r);const l=document.createElement("div");l.className="collection__list";for(const o of we){const u=e.inventory.ownedSkills.includes(o.id),d=document.createElement("article");d.className=`card collection__item${u?"":" collection__item--locked"}`,d.innerHTML=`<strong>${u?o.icon+" "+o.name:"🔒 미획득 스킬"}</strong><p>${u?o.desc:"전투 보상으로 획득할 수 있습니다."}</p><small>AP ${o.apCost} · ${o.category}</small>`,l.appendChild(d)}c.appendChild(l),t.appendChild(c),L({title:"장비 및 도감",content:t,className:"modal--collection"})}';
  html = `${html.slice(0, collectionStart)}${collectionFunction}${html.slice(collectionEnd)}`;
  if (!html.includes(".collection__section")) {
    html = html.replace(
      "</head>",
      '<style>.collection__summary{font-size:.85rem;color:#566784;text-align:center}.collection__section{display:flex;flex-direction:column;gap:8px}.collection__section h2{font-size:1rem;color:#1f6feb}.collection__list{display:flex;flex-direction:column;gap:8px}.collection__item{display:flex;flex-direction:column;gap:4px;font-size:.85rem}.collection__item p{color:#566784;line-height:1.45}.collection__item small{color:#1f6feb}.collection__item--locked{opacity:.55}</style></head>',
    );
  }
  html = replaceOnce(
    html,
    'const o=document.createElement("div");return o.className="screen__actions",o.append(D({label:"다시 시작",onClick:()=>v.show("mission")}),D({label:"메인으로"',
    'const o=document.createElement("div"),u=a&&n?oe[oe.findIndex(e=>e.id===n.id)+1]:null;return o.className="screen__actions",o.append(D({label:u?"다음 스테이지로":"다시 시작",onClick:()=>v.show("mission")}),D({label:"메인으로"',
    "Heroes next stage result action",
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
