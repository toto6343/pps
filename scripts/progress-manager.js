(() => {
  const games = {
    sos: {
      label: "조달 SOS",
      keys: [
        "pps.sos.best.normal.v1",
        "pps.sos.best.hard.v1",
        "sosBestN",
        "sosBestK",
      ],
      main: "#app",
      announcements: ["#fb"],
    },
    guide: {
      label: "조달 길잡이",
      keys: ["pps.guide.best.v1", "pb"],
      main: "#app",
      announcements: ["#msg", "#fact"],
    },
    playground: {
      label: "조달 놀이터",
      keys: [],
      main: "#app",
      announcements: [],
    },
    delivery: {
      label: "조달 배달왕",
      keys: [
        "pps.delivery.best.v1",
        "pps.delivery.mute.v1",
        "dk2-best",
        "dk-mute",
      ],
      main: "#wrap",
      announcements: [],
    },
    heroes: {
      label: "조달 히어로즈",
      keys: [
        "pps.heroes.run.v1",
        "pps.heroes.meta.v1",
        "pps.heroes.muted.v1",
        "pps_roguelike_run",
        "pps_roguelike_meta",
        "pps_roguelike_muted",
      ],
      main: "#app",
      announcements: [],
    },
  };
  const gameId = document.body.dataset.ppsGame;
  const game = games[gameId];
  if (!game) return;

  const style = document.createElement("style");
  style.textContent = `
    :focus-visible{outline:3px solid #b42335!important;outline-offset:3px!important}
    @media(prefers-reduced-motion:reduce){
      *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
    }
    .pps-progress-manager{position:fixed;right:12px;bottom:12px;z-index:10000;font:14px/1.45 system-ui,sans-serif;color:#14243d}
    .pps-progress-manager summary{cursor:pointer;background:#fff;border:2px solid #063762;border-radius:12px;padding:8px 12px;font-weight:700;box-shadow:0 2px 8px #0003}
    .pps-progress-manager__panel{width:min(310px,calc(100vw - 24px));margin-top:8px;padding:12px;background:#fff;border:2px solid #063762;border-radius:12px;box-shadow:0 4px 16px #0004}
    .pps-progress-manager__panel p{margin:0 0 8px}
    .pps-progress-manager__actions{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .pps-progress-manager__actions button{min-height:40px;padding:6px;border:1px solid #063762;border-radius:8px;background:#f2f6fb;color:#14243d;font:inherit;cursor:pointer}
    .pps-progress-manager__actions button:last-child{grid-column:1/-1}
    .pps-progress-manager__status{margin-top:8px!important;color:#374151}
    .pps-progress-manager__status[data-error=true]{color:#a11628}
  `;
  document.head.appendChild(style);

  const main = document.querySelector(game.main);
  if (main && !main.hasAttribute("role")) main.setAttribute("role", "main");
  if (gameId === "delivery") {
    const canvas = document.querySelector("#cv");
    if (canvas) {
      canvas.tabIndex = 0;
      canvas.setAttribute(
        "aria-label",
        "조달 배달왕 게임 화면. 방향키 또는 화면 드래그로 이동하세요.",
      );
    }
  }
  for (const selector of game.announcements) {
    const target = document.querySelector(selector);
    if (target) {
      target.setAttribute("aria-live", "polite");
      target.setAttribute("aria-atomic", "true");
    }
  }

  const manager = document.createElement("details");
  manager.className = "pps-progress-manager";
  manager.setAttribute("role", "region");
  manager.setAttribute("aria-label", `${game.label} 저장 데이터 관리`);

  const summary = document.createElement("summary");
  summary.textContent = "저장 데이터";
  const panel = document.createElement("div");
  panel.className = "pps-progress-manager__panel";
  const note = document.createElement("p");
  note.textContent =
    "기록은 이 브라우저에 저장됩니다. 다른 기기에서 이어 하려면 백업 파일을 보관하세요.";
  const actions = document.createElement("div");
  actions.className = "pps-progress-manager__actions";
  const exportButton = document.createElement("button");
  exportButton.type = "button";
  exportButton.textContent = "백업 내보내기";
  const importButton = document.createElement("button");
  importButton.type = "button";
  importButton.textContent = "백업 복원";
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.textContent = "이 게임 기록 초기화";
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json,application/json";
  fileInput.hidden = true;
  const status = document.createElement("p");
  status.className = "pps-progress-manager__status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  function report(message, isError = false) {
    status.textContent = message;
    status.dataset.error = String(isError);
  }

  function readValues() {
    const values = {};
    for (const key of game.keys) {
      const value = localStorage.getItem(key);
      if (value !== null) values[key] = value;
    }
    return values;
  }

  function handleStorageError(error) {
    console.error("Could not access saved game data.", error);
    report("저장 데이터에 접근하지 못했습니다. 브라우저 저장소 설정을 확인하세요.", true);
  }

  if (game.keys.length === 0) {
    exportButton.disabled = true;
    importButton.disabled = true;
    resetButton.disabled = true;
    report("이 게임은 진행 데이터를 저장하지 않습니다.");
  }

  exportButton.addEventListener("click", () => {
    try {
      const values = readValues();
      if (Object.keys(values).length === 0) {
        report("내보낼 저장 데이터가 없습니다.");
        return;
      }
      const backup = {
        format: "pps-game-progress",
        version: 1,
        game: gameId,
        exportedAt: new Date().toISOString(),
        values,
      };
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup, null, 2)], {
          type: "application/json",
        }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `pps-${gameId}-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      report("백업 파일을 다운로드했습니다.");
    } catch (error) {
      handleStorageError(error);
    }
  });

  importButton.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    if (file.size > 1024 * 1024) {
      report("백업 파일이 너무 큽니다.", true);
      return;
    }
    try {
      const backup = JSON.parse(await file.text());
      if (
        backup.format !== "pps-game-progress" ||
        backup.version !== 1 ||
        backup.game !== gameId ||
        !backup.values ||
        typeof backup.values !== "object" ||
        Array.isArray(backup.values)
      ) {
        throw new Error("Unsupported backup format.");
      }
      const entries = Object.entries(backup.values);
      if (
        entries.some(
          ([key, value]) => !game.keys.includes(key) || typeof value !== "string",
        )
      ) {
        throw new Error("Backup contains unsupported data.");
      }
      if (!window.confirm("현재 이 게임의 저장 데이터를 백업 내용으로 바꿀까요?")) {
        report("복원을 취소했습니다.");
        return;
      }
      for (const key of game.keys) localStorage.removeItem(key);
      for (const [key, value] of entries) localStorage.setItem(key, value);
      report("복원했습니다. 화면을 새로고침합니다.");
      setTimeout(() => location.reload(), 400);
    } catch (error) {
      console.error("Could not restore saved game data.", error);
      report("백업 파일을 읽거나 복원하지 못했습니다.", true);
    }
  });

  resetButton.addEventListener("click", () => {
    if (!window.confirm("이 게임의 기록과 설정을 모두 삭제할까요?")) return;
    try {
      for (const key of game.keys) localStorage.removeItem(key);
      report("이 게임의 기록을 삭제했습니다. 화면을 새로고침합니다.");
      setTimeout(() => location.reload(), 400);
    } catch (error) {
      handleStorageError(error);
    }
  });

  actions.append(exportButton, importButton, resetButton);
  panel.append(note, actions, fileInput, status);
  manager.append(summary, panel);
  document.body.appendChild(manager);
})();
