(function () {
  "use strict";

  const STORAGE_KEY = "pokeca_binder_clean_v20";
  const BATTLE_DATA_KEY = "pokeca_battle_cards_v1";
  const DECK_RECORDS_KEY = "pokeca_deck_records_v1";
  const GEMINI_KEY_STORAGE = "pokeca_gemini_api_key";
  const GEMINI_MODEL_STORAGE = "pokeca_gemini_model";
  const LAST_BACKUP_STORAGE = "pokeca_last_backup_at";
  const LAST_BACKUP_TS_STORAGE = "pokeca_last_backup_ts";
  const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
  const DB_NAME = "PokecaPhotoDB";
  const DB_STORE = "photos";

  const POKEMON_TYPES = ["草", "炎", "水", "雷", "超", "闘", "悪", "鋼", "ドラゴン", "無色"];
  const TRAINER_TYPES = ["グッズ", "ポケモンのどうぐ", "サポート", "スタジアム", "エネルギー"];
  const TYPE_OPTIONS = [...POKEMON_TYPES, ...TRAINER_TYPES];
  const RARITY_OPTIONS = ["C", "U", "R", "RR", "RRR", "AR", "MA", "SR", "SAR", "UR", "MUR", "FUR", "30th", "ACE", "PROMO", "-"];
  const DEFAULT_REGULATIONS = ["J", "I", "H", "G", "F", "E以前"];

  const STATUS_PILL_OPTIONS = [
    { id: "OWNED", icon: "✅", label: "所持済み" },
    { id: "UNOWNED_REG", icon: "🌑", label: "未所持（0枚）" },
    { id: "EMPTY_SLOT", icon: "⬜", label: "未登録（空枠のみ）" },
    { id: "WISH", icon: "★", label: "欲しいカード" },
    { id: "SECRET", icon: "✨", label: "シークレット枠" }
  ];

  const TYPE_META = {
    "草": { icon: "🌿", border: "#22c55e", tint: "#f0fdf4" },
    "炎": { icon: "🔥", border: "#ef4444", tint: "#fef2f2" },
    "水": { icon: "💧", border: "#3b82f6", tint: "#eff6ff" },
    "雷": { icon: "⚡", border: "#eab308", tint: "#fefce8" },
    "超": { icon: "🔮", border: "#a855f7", tint: "#faf5ff" },
    "闘": { icon: "✊", border: "#d97706", tint: "#fffbeb" },
    "悪": { icon: "🌑", border: "#334155", tint: "#f1f5f9" },
    "鋼": { icon: "⚙️", border: "#64748b", tint: "#f8fafc" },
    "ドラゴン": { icon: "🐉", border: "#ca8a04", tint: "#fefce8" },
    "無色": { icon: "⭐", border: "#94a3b8", tint: "#f8fafc" },
    "グッズ": { icon: "🎒", border: "#0ea5e9", tint: "#f0f9ff" },
    "ポケモンのどうぐ": { icon: "🛠️", border: "#8b5cf6", tint: "#f5f3ff" },
    "サポート": { icon: "🧑", border: "#f97316", tint: "#fff7ed" },
    "スタジアム": { icon: "🏟️", border: "#10b981", tint: "#ecfdf5" },
    "エネルギー": { icon: "🔋", border: "#14b8a6", tint: "#f0fdfa" }
  };

  const PACK_THEMES = {
    purple: "linear-gradient(135deg, #4f46e5 0%, #9333ea 55%, #db2777 100%)",
    emerald: "linear-gradient(135deg, #059669 0%, #10b981 60%, #0d9488 100%)",
    blue: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)",
    sunset: "linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)",
    crimson: "linear-gradient(135deg, #be123c 0%, #ef4444 100%)",
    gold: "linear-gradient(135deg, #92400e 0%, #d97706 50%, #f59e0b 100%)",
    pink: "linear-gradient(135deg, #db2777 0%, #f43f5e 100%)",
    slate: "linear-gradient(135deg, #1e293b 0%, #475569 100%)"
  };

  const DECK_RATIO_META = [
    { key: "poke", barCls: "cat-pokemon", label: "ポケモン", color: "#10b981" },
    { key: "goods", barCls: "cat-goods", label: "グッズ", color: "#2563eb" },
    { key: "tool", barCls: "cat-tool", label: "どうぐ", color: "#9333ea" },
    { key: "support", barCls: "cat-support", label: "サポート", color: "#f97316" },
    { key: "stadium", barCls: "cat-stadium", label: "スタジアム", color: "#06b6d4" },
    { key: "energy", barCls: "cat-energy", label: "エネルギー", color: "#eab308" }
  ];

  function darkenHexColor(hex, factor = 0.24) {
    const m = String(hex || "").trim().match(/^#?([0-9a-fA-F]{6})$/);
    if (!m) return "#1e293b";
    const num = parseInt(m[1], 16);
    const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - factor)));
    const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - factor)));
    const b = Math.max(0, Math.round((num & 255) * (1 - factor)));
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  function resolvePackBadgeStyle(pack) {
    const custom = String((pack && pack.customColor) || "").trim();
    if (/^#[0-9a-fA-F]{6}$/.test(custom)) {
      const txt = /^#[0-9a-fA-F]{6}$/.test(String((pack && pack.customTextColor) || "").trim())
        ? pack.customTextColor
        : "#ffffff";
      return {
        bg: `linear-gradient(135deg, ${custom} 0%, ${darkenHexColor(custom, 0.22)} 100%)`,
        color: txt
      };
    }
    return {
      bg: PACK_THEMES[pack && pack.theme] || PACK_THEMES.purple,
      color: "#ffffff"
    };
  }

  const SECRET_RARITIES = new Set(["AR", "MA", "SR", "SAR", "UR", "MUR", "FUR", "30th", "SSR", "CSR", "CHR"]);

  /* ================= 診断エラー表示 & 安全ヘルパー ================= */
  const missingIds = [];
  function showDiagError(msg) {
    let bar = document.getElementById("pokecaDiagBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "pokecaDiagBar";
      bar.style.cssText = "position:fixed;top:8px;left:8px;right:8px;z-index:9999;background:#b91c1c;color:#fff;padding:10px 12px;border-radius:12px;font-size:12px;font-weight:700;box-shadow:0 8px 20px rgba(0,0,0,0.35);display:flex;align-items:flex-start;justify-content:space-between;gap:8px;";
      document.body.appendChild(bar);
    }
    bar.innerHTML = `<div style="word-break:break-all;">⚠️ エラー検出: ${escapeHtml(msg)}</div><button type="button" style="color:#fff;font-weight:900;font-size:14px;padding:0 4px;" onclick="this.parentElement.remove()">✕</button>`;
  }

  window.addEventListener("error", (e) => {
    showDiagError((e && e.message) ? `${e.message} (line ${e.lineno || "?"})` : "スクリプトエラー");
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = e && e.reason;
    showDiagError(r && r.message ? r.message : String(r || "非同期エラー"));
  });

  function $(id) { return document.getElementById(id); }
  function on(id, ev, fn, opts) {
    const el = $(id);
    if (el) el.addEventListener(ev, fn, opts);
    else missingIds.push(id);
  }

  /* iOS Safari互換クリップボードコピー */
  function fallbackCopyText(text, successMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    } catch (_) {
      showToast("コピーに失敗しました");
    }
  }
  function copyTextToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopyText(text, successMsg));
    } else {
      fallbackCopyText(text, successMsg);
    }
  }

  /* 対戦用ワザ・HPデータの読み書き（battle.js と共通キー） */
  function loadBattleCardsData() {
    try {
      const raw = localStorage.getItem(BATTLE_DATA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }
  function saveBattleCardsData(obj) {
    try {
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        localStorage.setItem(BATTLE_DATA_KEY, JSON.stringify(obj));
      }
    } catch (_) {}
  }
  function loadDeckRecords() {
    try {
      const raw = localStorage.getItem(DECK_RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }
  function saveDeckRecords(obj) {
    try {
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        localStorage.setItem(DECK_RECORDS_KEY, JSON.stringify(obj));
      }
    } catch (_) {}
  }

  /* iOS Safariでdisplay:noneのfile inputが無反応になるのを防ぐ */
  function patchFileInputsForIOS() {
    ["cameraInput", "albumInput", "batchAlbumInput", "jsonImportInput", "packPhotoImportInput"].forEach((id) => {
      const inp = $(id);
      if (!inp) return;
      inp.style.display = "block";
      inp.style.position = "fixed";
      inp.style.left = "-9999px";
      inp.style.top = "0";
      inp.style.width = "1px";
      inp.style.height = "1px";
      inp.style.opacity = "0";
      inp.style.pointerEvents = "none";
    });
  }

  function createEmptyNinePacks() {
    const specs = [
      { id: "pack_m1s", name: "メガシンフォニア", code: "M1S", releaseDate: "2025-08-01", defaultReg: "I", regularTotal: 63, total: 92, theme: "purple" },
      { id: "pack_m1l", name: "メガブレイブ", code: "M1L", releaseDate: "2025-08-01", defaultReg: "I", regularTotal: 63, total: 92, theme: "crimson" },
      { id: "pack_m2", name: "インフェルノX", code: "M2", releaseDate: "2025-09-26", defaultReg: "I", regularTotal: 80, total: 116, theme: "crimson" },
      { id: "pack_m2a", name: "MEGAドリームex", code: "M2a", releaseDate: "2025-11-28", defaultReg: "I", regularTotal: 193, total: 250, theme: "sunset" },
      { id: "pack_m3", name: "ムニキスゼロ", code: "M3", releaseDate: "2026-01-23", defaultReg: "J", regularTotal: 80, total: 117, theme: "emerald" },
      { id: "pack_m4", name: "ニンジャスピナー", code: "M4", releaseDate: "2026-03-13", defaultReg: "J", regularTotal: 83, total: 120, theme: "blue" },
      { id: "pack_m5", name: "アビスアイ", code: "M5", releaseDate: "2026-05-22", defaultReg: "J", regularTotal: 81, total: 119, theme: "blue" },
      { id: "pack_m6", name: "ストームエメラルダ", code: "M6", releaseDate: "2026-07-31", defaultReg: "J", regularTotal: 76, total: 113, theme: "emerald" },
      { id: "pack_m6a", name: "30th CELEBRATION", code: "M6a", releaseDate: "2026-09-16", defaultReg: "J", regularTotal: 103, total: 165, theme: "gold" }
    ];
    return specs.map((s) => ({ ...s, collapsed: false, cards: {} }));
  }

  /* 「ポケカ」フォルダ内の画像（51枚・34パック）の同梱カタログ */
  const BUNDLED_POKEKA_PACKS = [
    {
      id: "pack_ma", name: "プレミアムトレーナーボックス MEGA", code: "MA", releaseDate: "2025-08-01",
      defaultReg: "I", regularTotal: 43, total: 43, theme: "purple", sparseSlots: true,
      cards: {
        30: { name: "ふうせん", type: "ポケモンのどうぐ", rarity: "-", regulation: "I", imagePath: "cards/p1_9019.jpg" }
      }
    },
    {
      id: "pack_sv11w", name: "ホワイトフレア", code: "SV11W", releaseDate: "2025-06-06",
      defaultReg: "I", regularTotal: 86, total: 86, theme: "slate", sparseSlots: true,
      cards: {
        20: { name: "ダイケンキ", type: "水", rarity: "R", regulation: "I", imagePath: "cards/p1_9037.png" }
      }
    },
    {
      id: "pack_sv10", name: "ロケット団の栄光", code: "SV10", releaseDate: "2025-04-18",
      defaultReg: "I", regularTotal: 98, total: 98, theme: "crimson", sparseSlots: true,
      cards: {
        42: { name: "ロケット団のミミッキュ", type: "超", rarity: "U", regulation: "I", imagePath: "cards/p1_9030.png" },
        90: { name: "ロケット団のレシーバー", type: "グッズ", rarity: "U", regulation: "I", imagePath: "cards/p1_9031.png" },
        94: { name: "ロケット団のラムダ", type: "サポート", rarity: "U", regulation: "I", imagePath: "cards/p1_9032.png" }
      }
    },
    {
      id: "pack_sv9", name: "バトルパートナーズ", code: "SV9", releaseDate: "2025-01-24",
      defaultReg: "I", regularTotal: 100, total: 100, theme: "blue", sparseSlots: true,
      cards: {
        27: { name: "ナンジャモのマルマイン", type: "雷", rarity: "U", regulation: "I", imagePath: "cards/p1_9028.png" },
        32: { name: "ナンジャモのタイカイデン", type: "雷", rarity: "R", regulation: "I", imagePath: "cards/p1_9038.png" }
      }
    },
    {
      id: "pack_sv8a", name: "テラスタルフェスex", code: "SV8a", releaseDate: "2024-12-06",
      defaultReg: "H", regularTotal: 187, total: 187, theme: "purple", sparseSlots: true,
      cards: {
        14: { name: "ベラカス", type: "草", rarity: "-", regulation: "H", imagePath: "cards/p1_9029.png" }
      }
    },
    {
      id: "pack_sv8", name: "超電ブレイカー", code: "SV8", releaseDate: "2024-10-18",
      defaultReg: "H", regularTotal: 106, total: 106, theme: "gold", sparseSlots: true,
      cards: {
        3: { name: "アイアントex", type: "草", rarity: "RR", regulation: "H", imagePath: "cards/p1_9033.png" },
        57: { name: "シロデスナex", type: "超", rarity: "RR", regulation: "H", imagePath: "cards/p1_9035.png" },
        72: { name: "サザンドラex", type: "悪", rarity: "RR", regulation: "H", imagePath: "cards/p1_9034.png" }
      }
    },
    {
      id: "pack_svln", name: "スターターセット テラスタイプ：ステラ ニンフィアex", code: "SVLN", releaseDate: "2024-08-30",
      defaultReg: "G", regularTotal: 22, total: 22, theme: "pink", sparseSlots: true,
      cards: {
        16: { name: "ポケギア3.0", type: "グッズ", rarity: "-", regulation: "G", imagePath: "cards/p1_9024.png" }
      }
    },
    {
      id: "pack_svls", name: "スターターセット テラスタイプ：ステラ ソウブレイズex", code: "SVLS", releaseDate: "2024-08-30",
      defaultReg: "G", regularTotal: 22, total: 22, theme: "blue", sparseSlots: true,
      cards: {
        16: { name: "ポケギア3.0", type: "グッズ", rarity: "-", regulation: "G", imagePath: "cards/p1_9025.png" }
      }
    },
    {
      id: "pack_sv6a", name: "ナイトワンダラー", code: "SV6a", releaseDate: "2024-06-07",
      defaultReg: "H", regularTotal: 64, total: 64, theme: "purple", sparseSlots: true,
      cards: {
        39: { name: "モモワロウex", type: "悪", rarity: "RR", regulation: "H", imagePath: "cards/p1_9046.png" }
      }
    },
    {
      id: "pack_sv6", name: "変幻の仮面", code: "SV6", releaseDate: "2024-04-26",
      defaultReg: "H", regularTotal: 101, total: 133, theme: "emerald", sparseSlots: true,
      cards: {
        133: { name: "なかよしポフィン", type: "グッズ", rarity: "UR", regulation: "H", imagePath: "cards/p1_9018.jpg", isSecret: true }
      }
    },
    {
      id: "pack_sv5a", name: "クリムゾンヘイズ", code: "SV5a", releaseDate: "2024-03-22",
      defaultReg: "H", regularTotal: 66, total: 66, theme: "crimson", sparseSlots: true,
      cards: {
        6: { name: "リーフィア", type: "草", rarity: "U", regulation: "H", imagePath: "cards/p1_9039.png" },
        32: { name: "ハラバリー", type: "雷", rarity: "U", regulation: "H", imagePath: "cards/p1_9040.png" }
      }
    },
    {
      id: "pack_sv5k", name: "ワイルドフォース", code: "SV5K", releaseDate: "2024-01-26",
      defaultReg: "H", regularTotal: 71, total: 71, theme: "emerald", sparseSlots: true,
      cards: {
        6: { name: "シェイミ", type: "草", rarity: "U", regulation: "H", imagePath: "cards/p1_9045.png" },
        16: { name: "キバニア", type: "水", rarity: "C", regulation: "H", imagePath: "cards/p1_9041.png" },
        39: { name: "タンドン", type: "闘", rarity: "C", regulation: "H", imagePath: "cards/p1_9043.png" },
        43: { name: "アーボ", type: "悪", rarity: "C", regulation: "H", imagePath: "cards/p1_9042.png" },
        53: { name: "タケルライコex", type: "ドラゴン", rarity: "RR", regulation: "H", imagePath: "cards/p1_9036.png" },
        67: { name: "探検家の先導", type: "サポート", rarity: "U", regulation: "H", imagePath: "cards/p1_9044.png" },
        69: { name: "マツバの確信", type: "サポート", rarity: "U", regulation: "H", imagePath: "cards/p1_9022.jpg" }
      }
    },
    {
      id: "pack_sv5m", name: "サイバージャッジ", code: "SV5M", releaseDate: "2024-01-26",
      defaultReg: "H", regularTotal: 71, total: 71, theme: "blue", sparseSlots: true,
      cards: {
        62: { name: "プライムキャッチャー", type: "グッズ", rarity: "ACE", regulation: "H", imagePath: "cards/p1_9021.jpg" }
      }
    },
    {
      id: "pack_svhk", name: "スターターデッキ＆ビルドセット 古代のコライドンex", code: "SVHK", releaseDate: "2024-01-26",
      defaultReg: "G", regularTotal: 53, total: 53, theme: "crimson", sparseSlots: true,
      cards: {
        19: { name: "エネルギーつけかえ", type: "グッズ", rarity: "-", regulation: "G", imagePath: "cards/p1_9026.png" }
      }
    },
    {
      id: "pack_sv4a", name: "シャイニートレジャーex", code: "SV4a", releaseDate: "2023-12-01",
      defaultReg: "G", regularTotal: 190, total: 190, theme: "gold", sparseSlots: true,
      cards: {
        32: { name: "ラウドボーンex", type: "炎", rarity: "RR", regulation: "G", imagePath: "cards/p1_9059.png" }
      }
    },
    {
      id: "pack_sv4m", name: "未来の一閃", code: "SV4M", releaseDate: "2023-10-27",
      defaultReg: "G", regularTotal: 66, total: 66, theme: "blue", sparseSlots: true,
      cards: {
        63: { name: "ワザマシン エヴォリューション", type: "ポケモンのどうぐ", rarity: "U", regulation: "G", imagePath: "cards/p1_9056.png" }
      }
    },
    {
      id: "pack_svel", name: "スターターセット テラスタル ラウドボーンex", code: "SVEL", releaseDate: "2023-09-22",
      defaultReg: "G", regularTotal: 20, total: 20, theme: "sunset", sparseSlots: true,
      cards: {
        19: { name: "ボスの指令", type: "サポート", rarity: "-", regulation: "G", imagePath: "cards/p1_9027.png", memo: "ゲーチス" }
      }
    },
    {
      id: "pack_sv3a", name: "レイジングサーフ", code: "SV3a", releaseDate: "2023-09-22",
      defaultReg: "G", regularTotal: 62, total: 62, theme: "blue", sparseSlots: true,
      cards: {
        6: { name: "ガブリアスex", type: "水", rarity: "RR", regulation: "G", imagePath: "cards/p1_9060.png" },
        19: { name: "カプ・コケコex", type: "雷", rarity: "RR", regulation: "G", imagePath: "cards/p1_9061.png" }
      }
    },
    {
      id: "pack_sv3", name: "黒炎の支配者", code: "SV3", releaseDate: "2023-07-28",
      defaultReg: "G", regularTotal: 108, total: 108, theme: "sunset", sparseSlots: true,
      cards: {
        37: { name: "エレズン", type: "雷", rarity: "C", regulation: "G", imagePath: "cards/p1_9057.png" }
      }
    },
    {
      id: "pack_sv2d", name: "クレイバースト", code: "SV2D", releaseDate: "2023-04-14",
      defaultReg: "G", regularTotal: 71, total: 71, theme: "sunset", sparseSlots: true,
      cards: {
        69: { name: "ナンジャモ", type: "サポート", rarity: "U", regulation: "G", imagePath: "cards/p1_9055.png" }
      }
    },
    {
      id: "pack_sv1s", name: "スカーレットex", code: "SV1S", releaseDate: "2023-01-20",
      defaultReg: "G", regularTotal: 78, total: 78, theme: "crimson", sparseSlots: true,
      cards: {
        3: { name: "メェークル", type: "草", rarity: "C", regulation: "G", imagePath: "cards/p1_9058.png" }
      }
    },
    {
      id: "pack_sv1v", name: "バイオレットex", code: "SV1V", releaseDate: "2023-01-20",
      defaultReg: "G", regularTotal: 78, total: 78, theme: "purple", sparseSlots: true,
      cards: {
        42: { name: "フラベベ", type: "超", rarity: "C", regulation: "G", imagePath: "cards/p1_9062.png" }
      }
    },
    {
      id: "pack_s12a", name: "VSTARユニバース", code: "S12a", releaseDate: "2022-12-02",
      defaultReg: "F", regularTotal: 172, total: 172, theme: "gold", sparseSlots: true,
      cards: {
        103: { name: "ザマゼンタV", type: "鋼", rarity: "RR", regulation: "F", imagePath: "cards/p1_9064.png" }
      }
    },
    {
      id: "pack_s11", name: "ロストアビス", code: "S11", releaseDate: "2022-07-15",
      defaultReg: "F", regularTotal: 100, total: 100, theme: "purple", sparseSlots: true,
      cards: {
        97: { name: "ネジキ", type: "サポート", rarity: "U", regulation: "F", imagePath: "cards/p1_9063.png" }
      }
    },
    {
      id: "pack_s10a", name: "ダークファンタズマ", code: "S10a", releaseDate: "2022-05-13",
      defaultReg: "F", regularTotal: 71, total: 71, theme: "slate", sparseSlots: true,
      cards: {
        36: { name: "カイリキー", type: "闘", rarity: "R", regulation: "F", imagePath: "cards/p1_9054.png" },
        61: { name: "ヒスイ ゾロアークV", type: "無色", rarity: "RR", regulation: "F", imagePath: "cards/p1_9065.png" }
      }
    },
    {
      id: "pack_s10p", name: "スペースジャグラー", code: "S10P", releaseDate: "2022-04-08",
      defaultReg: "F", regularTotal: 67, total: 67, theme: "blue", sparseSlots: true,
      cards: {
        35: { name: "ハリテヤマ", type: "闘", rarity: "U", regulation: "F", imagePath: "cards/p1_9053.png" }
      }
    },
    {
      id: "pack_si", name: "スタートデッキ100", code: "SI", releaseDate: "2021-12-17",
      defaultReg: "E以前", regularTotal: 414, total: 414, theme: "slate", sparseSlots: true,
      cards: {
        398: { name: "ジャッジマン", type: "サポート", rarity: "-", regulation: "E以前", imagePath: "cards/p1_9023.jpg", memo: "レギュE" }
      }
    },
    {
      id: "pack_s8b", name: "VMAXクライマックス", code: "S8b", releaseDate: "2021-12-03",
      defaultReg: "E以前", regularTotal: 184, total: 184, theme: "gold", sparseSlots: true,
      cards: {
        63: { name: "サーナイト", type: "超", rarity: "-", regulation: "E以前", imagePath: "cards/p1_9067.png", memo: "レギュE" },
        150: { name: "キバナ", type: "サポート", rarity: "-", regulation: "E以前", imagePath: "cards/p1_9051.png", memo: "レギュE" },
        165: { name: "ローズ", type: "サポート", rarity: "-", regulation: "E以前", imagePath: "cards/p1_9052.png", memo: "レギュD" }
      }
    },
    {
      id: "pack_s7d", name: "摩天パーフェクト", code: "S7D", releaseDate: "2021-07-09",
      defaultReg: "E以前", regularTotal: 67, total: 67, theme: "slate", sparseSlots: true,
      cards: {
        23: { name: "ハリテヤマ", type: "闘", rarity: "U", regulation: "E以前", imagePath: "cards/p1_9050.png", memo: "レギュE" }
      }
    },
    {
      id: "pack_s5a", name: "双璧のファイター", code: "S5a", releaseDate: "2021-03-19",
      defaultReg: "E以前", regularTotal: 70, total: 70, theme: "emerald", sparseSlots: true,
      cards: {
        35: { name: "ガラル カモネギ", type: "闘", rarity: "C", regulation: "E以前", imagePath: "cards/p1_9047.png", memo: "レギュE" },
        36: { name: "ガラル ネギガナイト", type: "闘", rarity: "U", regulation: "E以前", imagePath: "cards/p1_9049.png", memo: "レギュE" }
      }
    },
    {
      id: "pack_s4a", name: "シャイニースターV", code: "S4a", releaseDate: "2020-11-20",
      defaultReg: "E以前", regularTotal: 190, total: 190, theme: "pink", sparseSlots: true,
      cards: {
        90: { name: "ガラル カモネギ", type: "闘", rarity: "-", regulation: "E以前", imagePath: "cards/p1_9048.png", memo: "レギュD" }
      }
    },
    {
      id: "pack_s4", name: "仰天のボルテッカー", code: "S4", releaseDate: "2020-09-18",
      defaultReg: "E以前", regularTotal: 100, total: 100, theme: "gold", sparseSlots: true,
      cards: {
        23: { name: "ガラル ヒヒダルマV", type: "水", rarity: "RR", regulation: "E以前", imagePath: "cards/p1_9066.png", memo: "レギュD" }
      }
    },
    {
      id: "pack_sm11", name: "ミラクルツイン", code: "SM11", releaseDate: "2019-05-31",
      defaultReg: "E以前", regularTotal: 94, total: 94, theme: "purple", sparseSlots: true,
      cards: {
        72: { name: "ケンタロス", type: "無色", rarity: "C", regulation: "E以前", imagePath: "cards/p1_9068.png", memo: "レギュC" }
      }
    },
    {
      id: "pack_sm9", name: "タッグボルト", code: "SM9", releaseDate: "2018-12-07",
      defaultReg: "E以前", regularTotal: 95, total: 95, theme: "gold", sparseSlots: true,
      cards: {
        1: { name: "セレビィ&フシギバナGX", type: "草", rarity: "RR", regulation: "E以前", imagePath: "cards/p1_9020.jpg", memo: "レギュC" }
      }
    }
  ];

  /* 「ポケカ2」フォルダ内の画像（既存登録済みパック M7『ハドウシーカー』シークレット枠24枚）
   * ※新規パック追加・所持枚数の増加は絶対に行わない
   */
  const BUNDLED_POKEKA2_PATCHES = [
    {
      code: "M7",
      nameAliases: ["ハドウシーカー", "M7"],
      cards: {
        91:  { name: "ジュカインex",         type: "草",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_007.png", isSecret: true },
        92:  { name: "フローゼルex",         type: "水",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_008.png", isSecret: true },
        93:  { name: "メガアブソルZex",      type: "超",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_009.png", isSecret: true },
        94:  { name: "シンボラーex",         type: "超",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_010.png", isSecret: true },
        95:  { name: "メガキラフロルex",     type: "悪",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_011.png", isSecret: true },
        96:  { name: "メガルカリオZex",      type: "鋼",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_012.png", isSecret: true },
        97:  { name: "トゲデマルex",         type: "鋼",           rarity: "SR",  regulation: "J", imagePath: "cards/p2_013.png", isSecret: true },
        98:  { name: "メガガブリアスZex",    type: "ドラゴン",     rarity: "SR",  regulation: "J", imagePath: "cards/p2_014.png", isSecret: true },
        99:  { name: "ポケギア3.0",          type: "グッズ",       rarity: "SR",  regulation: "I", imagePath: "cards/p2_015.png", isSecret: true },
        100: { name: "きずなのタスキ",       type: "ポケモンのどうぐ", rarity: "SR", regulation: "J", imagePath: "cards/p2_016.png", isSecret: true },
        101: { name: "コルニの本気",         type: "サポート",     rarity: "SR",  regulation: "J", imagePath: "cards/p2_017.png", isSecret: true },
        102: { name: "マキシの熱血",         type: "サポート",     rarity: "SR",  regulation: "J", imagePath: "cards/p2_018.png", isSecret: true },
        103: { name: "レポーター",           type: "サポート",     rarity: "SR",  regulation: "J", imagePath: "cards/p2_019.png", isSecret: true },
        104: { name: "ファイトアリーナ",     type: "スタジアム",   rarity: "SR",  regulation: "J", imagePath: "cards/p2_020.png", isSecret: true },
        105: { name: "テレパス超エネルギー", type: "エネルギー",   rarity: "SR",  regulation: "J", imagePath: "cards/p2_021.png", isSecret: true },
        106: { name: "シャドー悪エネルギー", type: "エネルギー",   rarity: "SR",  regulation: "J", imagePath: "cards/p2_022.png", isSecret: true },
        107: { name: "マグネット鋼エネルギー", type: "エネルギー", rarity: "SR",  regulation: "J", imagePath: "cards/p2_023.png", isSecret: true },
        108: { name: "メガアブソルZex",      type: "超",           rarity: "SAR", regulation: "J", imagePath: "cards/p2_001.png", isSecret: true },
        109: { name: "シンボラーex",         type: "超",           rarity: "SAR", regulation: "J", imagePath: "cards/p2_002.png", isSecret: true },
        110: { name: "メガルカリオZex",      type: "鋼",           rarity: "SAR", regulation: "J", imagePath: "cards/p2_003.png", isSecret: true },
        111: { name: "メガガブリアスZex",    type: "ドラゴン",     rarity: "SAR", regulation: "J", imagePath: "cards/p2_004.png", isSecret: true },
        112: { name: "コルニの本気",         type: "サポート",     rarity: "SAR", regulation: "J", imagePath: "cards/p2_005.png", isSecret: true },
        113: { name: "マキシの熱血",         type: "サポート",     rarity: "SAR", regulation: "J", imagePath: "cards/p2_006.png", isSecret: true },
        114: { name: "メガルカリオZex",      type: "鋼",           rarity: "MUR", regulation: "J", imagePath: "cards/p2_000.png", isSecret: true }
      }
    }
  ];

  function getPackSlotNumbers(pack) {
    if (!pack) return [];
    const cardsMap = pack.cards || {};
    if (pack.sparseSlots) {
      return Object.keys(cardsMap)
        .map((k) => Number(k))
        .filter((n) => Number.isFinite(n) && n >= 1)
        .sort((a, b) => a - b);
    }
    const list = [];
    const total = Number(pack.total) || 0;
    for (let s = 1; s <= total; s++) list.push(s);
    return list;
  }

  function migrateLegacyBundledImagePath(rawPath) {
    if (typeof rawPath !== "string" || !rawPath) return rawPath;
    let m = rawPath.match(/^ポケカ\/IMG_(\d{4})\.(jpg|jpeg|png|heic)$/i);
    if (m) {
      const num = Number(m[1]);
      if (num >= 9018 && num <= 9023) return `cards/p1_${m[1]}.jpg`;
      if (num >= 9024 && num <= 9068) return `cards/p1_${m[1]}.png`;
    }
    m = rawPath.match(/^ポケカ2\/ファイル_(\d{3})\.png$/i);
    if (m) return `cards/p2_${m[1]}.png`;
    return rawPath;
  }

  function seedBundledPhotosIntoCache() {
    (state.packs || []).forEach((p) => {
      const cards = p && p.cards;
      if (!cards || typeof cards !== "object") return;
      Object.entries(cards).forEach(([slotStr, c]) => {
        if (!c || !c.imagePath || c.userRemovedPhoto) return;
        const normalized = migrateLegacyBundledImagePath(c.imagePath);
        if (normalized !== c.imagePath) c.imagePath = normalized;
        const key = getPhotoKey(p.id, Number(slotStr));
        const cur = photoCache.get(key);
        if (!cur || (typeof cur === "string" && /^ポケカ2?\//.test(cur))) {
          photoCache.set(key, c.imagePath);
        }
      });
    });
  }

  function mergeBundledPokekaCatalogIntoState() {
    if (!state || !Array.isArray(state.packs)) return;
    let changed = false;

    // 既存ユーザーのlocalStorageに残っている日本語・大文字拡張子パスをcards/へ自動変換
    state.packs.forEach((p) => {
      if (!p || !p.cards || typeof p.cards !== "object") return;
      Object.values(p.cards).forEach((c) => {
        if (!c || !c.imagePath) return;
        const nextPath = migrateLegacyBundledImagePath(c.imagePath);
        if (nextPath !== c.imagePath) {
          c.imagePath = nextPath;
          changed = true;
        }
      });
    });

    BUNDLED_POKEKA_PACKS.forEach((tpl) => {
      const tplCodeLower = String(tpl.code || "").toLowerCase();
      let pack = state.packs.find((p) =>
        p && (p.id === tpl.id || (tplCodeLower && String(p.code || "").toLowerCase() === tplCodeLower))
      );
      if (!pack) {
        pack = {
          id: tpl.id,
          name: tpl.name,
          code: tpl.code,
          releaseDate: tpl.releaseDate,
          defaultReg: tpl.defaultReg,
          regularTotal: tpl.regularTotal,
          total: tpl.total,
          theme: tpl.theme,
          sparseSlots: true,
          collapsed: false,
          cards: {}
        };
        state.packs.push(pack);
        changed = true;
      } else {
        if (!pack.cards || typeof pack.cards !== "object") { pack.cards = {}; changed = true; }
        if ((Number(pack.total) || 0) < tpl.total) { pack.total = tpl.total; changed = true; }
      }

      Object.entries(tpl.cards || {}).forEach(([slotStr, meta]) => {
        const slotNum = Number(slotStr);
        const existing = pack.cards[slotNum] || pack.cards[slotStr];
        if (existing) {
          // 既存データ（qty/inUse/wished/memo等）は壊さず、空欄補完と未削除時の画像パス設定のみ行う
          if (!existing.name && meta.name) { existing.name = meta.name; changed = true; }
          if (!existing.type && meta.type) { existing.type = meta.type; changed = true; }
          if (!existing.rarity && meta.rarity) { existing.rarity = meta.rarity; changed = true; }
          if (!existing.regulation && meta.regulation) { existing.regulation = meta.regulation; changed = true; }
          if (!existing.userRemovedPhoto && (!existing.imagePath || /^ポケカ2?\//.test(existing.imagePath)) && meta.imagePath) {
            existing.imagePath = meta.imagePath;
            existing.hasPhoto = true;
            changed = true;
          }
          if (meta.isSecret && !existing.isSecret) { existing.isSecret = true; changed = true; }
        } else {
          pack.cards[slotNum] = {
            name: meta.name,
            type: meta.type,
            rarity: meta.rarity,
            regulation: meta.regulation,
            qty: 1,
            inUse: 0,
            manualInUseOffset: 0,
            usedInDecks: [],
            memo: meta.memo || "",
            hasPhoto: true,
            imagePath: meta.imagePath,
            wished: false,
            isSecret: Boolean(meta.isSecret || SECRET_RARITIES.has(meta.rarity) || slotNum > (pack.regularTotal || pack.total))
          };
          changed = true;
        }
      });
    });

    // 既存パック向けパッチ（ポケカ2）：新規パック追加・所持枚数変更なし
    BUNDLED_POKEKA2_PATCHES.forEach((patch) => {
      const targetCode = String(patch.code || "").toLowerCase();
      const aliases = (patch.nameAliases || []).map((a) => normalizeCardKey(a));
      const pack = state.packs.find((p) => {
        if (!p) return false;
        const pCode = String(p.code || "").trim().toLowerCase();
        const pName = normalizeCardKey(p.name || "");
        return (targetCode && pCode === targetCode) || aliases.some((al) => al && pName.includes(al));
      });
      if (!pack) return; // 未登録パックは絶対に新規作成しない

      if (!pack.cards || typeof pack.cards !== "object") { pack.cards = {}; changed = true; }
      Object.entries(patch.cards || {}).forEach(([slotStr, meta]) => {
        const slotNum = Number(slotStr);
        if ((Number(pack.total) || 0) < slotNum) { pack.total = slotNum; changed = true; }

        const existing = pack.cards[slotNum] || pack.cards[slotStr];
        if (existing) {
          // 所持枚数(qty)・使用中(inUse)・メモ・欲しい状態は絶対に変更しない
          if (!existing.name && meta.name) { existing.name = meta.name; changed = true; }
          if (!existing.type && meta.type) { existing.type = meta.type; changed = true; }
          if ((!existing.rarity || existing.rarity === "C" || existing.rarity === "-") && meta.rarity) {
            existing.rarity = meta.rarity;
            changed = true;
          }
          if (!existing.regulation && meta.regulation) { existing.regulation = meta.regulation; changed = true; }
          if (!existing.userRemovedPhoto && (!existing.imagePath || /^ポケカ2?\//.test(existing.imagePath)) && meta.imagePath) {
            existing.imagePath = meta.imagePath;
            existing.hasPhoto = true;
            changed = true;
          }
          if (meta.isSecret && !existing.isSecret) { existing.isSecret = true; changed = true; }
        } else {
          // 枠が未作成の場合のみ、所持枚数 0（未所持）で登録
          pack.cards[slotNum] = {
            name: meta.name,
            type: meta.type,
            rarity: meta.rarity,
            regulation: meta.regulation,
            qty: 0,
            inUse: 0,
            manualInUseOffset: 0,
            usedInDecks: [],
            memo: "",
            hasPhoto: true,
            imagePath: meta.imagePath,
            wished: false,
            isSecret: true
          };
          changed = true;
        }
      });
    });

    seedBundledPhotosIntoCache();
    if (changed) saveState();
  }

  function createDefaultDisplayBoard() {
    return { theme: "wood", slotCount: 3, slots: [null, null, null, null, null] };
  }
  function normalizeBinderCols(cols) {
    const n = Number(cols);
    return (n === 3 || n === 2) ? n : 5;
  }
  function normalizeDisplayBoard(raw) {
    const d = createDefaultDisplayBoard();
    if (!raw || typeof raw !== "object") return d;
    if (["wood", "acrylic", "velvet", "mint"].includes(raw.theme)) d.theme = raw.theme;
    const cnt = Number(raw.slotCount);
    d.slotCount = (cnt === 4 || cnt === 5) ? cnt : 3;
    if (Array.isArray(raw.slots)) {
      for (let i = 0; i < 5; i++) d.slots[i] = raw.slots[i] || null;
    }
    return d;
  }

  let state = { viewMode: "grid", binderCols: 5, packSort: "manual", deckSort: "manual", deckPriorityManual: false, regulations: [...DEFAULT_REGULATIONS], packs: [], decks: [], displayBoard: createDefaultDisplayBoard() };
  const photoCache = new Map();
  let dbInstance = null;

  let filterState = { query: "", types: new Set(), trainers: new Set(), regulations: new Set(), statuses: new Set() };
  let viewingTarget = null, viewerNavList = [], viewerNavIdx = -1, tempPhotoDataUrl = null, tempHasPhoto = false, isNavigatingViewer = false, sheetProgress = 0;
  let viewerZoomScale = 1, viewerPanX = 0, viewerPanY = 0, viewerFlipped = false;
  let viewerDirty = false, viewerPhotoDirty = false, viewerNeedsRenderOnClose = false;
  const preloadedImageUrls = new Map();

  let isPickingForDeck = false, editingDeckId = null, tempDeckCards = [], activeDetailDeckId = null;
  let selectedCarouselDeckId = null, coverPickerDeckId = null, displayPickerSlotIdx = -1, selectedPackTheme = "blue";
  let cropImg = null, cropScale = 1, cropOffsetX = 0, cropOffsetY = 0, cropRotation = 0, isDraggingCrop = false, dragStartX = 0, dragStartY = 0;
  let batchPackId = null, batchItems = [], editingPackId = null, confirmCallback = null;
  let deckZoomCards = [], deckZoomIdx = 0, dzScale = 1, dzPanX = 0, dzPanY = 0;
  let drawTestDeckPool = [], drawTestDrawnCount = 0;
  let ocrWorkerPromise = null;

  /* ================= Gemini API・保存容量・7日バックアップ通知 ================= */
  function getGeminiApiKey() { try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim(); } catch (_) { return ""; } }
  function getGeminiModel() { try { return localStorage.getItem(GEMINI_MODEL_STORAGE) || DEFAULT_GEMINI_MODEL; } catch (_) { return DEFAULT_GEMINI_MODEL; } }

  function recordBackupTimestamp() {
    try {
      const now = new Date();
      const str = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      localStorage.setItem(LAST_BACKUP_STORAGE, str);
      localStorage.setItem(LAST_BACKUP_TS_STORAGE, String(now.getTime()));
      refreshBackupBadge();
      renderStorageAndBackupStats();
    } catch (_) {}
  }

  function getLastBackupTimestampMs() {
    try {
      const ts = Number(localStorage.getItem(LAST_BACKUP_TS_STORAGE));
      if (!isNaN(ts) && ts > 0) return ts;
      const str = localStorage.getItem(LAST_BACKUP_STORAGE);
      if (str) {
        const m = str.match(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/);
        if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])).getTime();
      }
    } catch (_) {}
    return 0;
  }

  function refreshBackupBadge() {
    const badge = $("lastBackupDateBadge");
    if (!badge) return;
    try {
      const val = localStorage.getItem(LAST_BACKUP_STORAGE);
      badge.textContent = val ? `最終: ${val}` : "未実施";
    } catch (_) {}
  }

  function hasAnyUserData() {
    if (photoCache.size > 0) return true;
    if ((state.decks || []).length > 0) return true;
    return (state.packs || []).some((p) => Object.keys(p.cards || {}).length > 0);
  }

  function renderStorageAndBackupStats() {
    const photoCount = photoCache.size;
    let photoJsonBytes = 0;
    photoCache.forEach((v, k) => { photoJsonBytes += (String(k).length + String(v || "").length + 8); });
    const rawPhotoBytes = Math.round(photoJsonBytes * 0.75);
    const battleData = loadBattleCardsData();
    const textBytes = JSON.stringify(state).length + JSON.stringify(battleData).length;
    const totalFullBytes = photoJsonBytes + textBytes;

    const rawPhotoMB = (rawPhotoBytes / (1024 * 1024)).toFixed(2);
    const fullMB = (totalFullBytes / (1024 * 1024)).toFixed(2);
    const lightKB = Math.max(1, Math.round(textBytes / 1024));
    const battleCount = Object.keys(battleData).length;

    const lastTs = getLastBackupTimestampMs();
    const diffDays = lastTs > 0 ? Math.floor((Date.now() - lastTs) / (1000 * 60 * 60 * 24)) : -1;
    const hasData = hasAnyUserData();

    const statsBox = $("storageStatsBox");
    if (statsBox) {
      let statusLine = "";
      if (lastTs === 0) {
        statusLine = hasData
          ? `<div style="color:#b45309;font-weight:800;margin-top:3px;">⚠️ まだバックアップが作成されていません</div>`
          : `<div style="color:var(--text-secondary);margin-top:3px;">カード登録後にバックアップを作成できます</div>`;
      } else if (diffDays >= 7) {
        statusLine = `<div style="color:#b45309;font-weight:800;margin-top:3px;">⚠️ 前回のバックアップから ${diffDays}日 経過しています</div>`;
      } else {
        statusLine = `<div style="color:var(--accent-green-dark);font-weight:800;margin-top:3px;">✅ 最終バックアップから ${diffDays}日（安心な状態です）</div>`;
      }

      statsBox.innerHTML = `
        <div>📷 保存写真：<b>${photoCount.toLocaleString()}枚</b>（推定約 <b>${rawPhotoMB} MB</b>） ／ ⚔️ 対戦データ：<b>${battleCount}件</b></div>
        <div>📦 バックアップ目安：完全 <b>約 ${fullMB} MB</b> ／ 軽量 <b>約 ${lightKB} KB</b></div>
        ${statusLine}
      `;
    }

    const banner = $("backupReminderBanner");
    const bannerTxt = $("backupReminderText");
    if (banner && bannerTxt) {
      if (hasData && (lastTs === 0 || diffDays >= 7)) {
        banner.style.display = "flex";
        bannerTxt.textContent = lastTs === 0
          ? "⚠️ まだバックアップがありません。データ保護のため保存をおすすめします。"
          : `⚠️ 前回のバックアップから ${diffDays}日 経過しています。定期保存をおすすめします。`;
      } else {
        banner.style.display = "none";
      }
    }
  }

  /* ★ 欲しいカード一覧の集計・コピー */
  function collectWishListLines() {
    const lines = [];
    getSortedPacks().forEach((pack) => {
      const cardsMap = pack.cards || {};
      for (let s = 1; s <= pack.total; s++) {
        const c = cardsMap[s] || cardsMap[String(s)];
        if (!c || !c.wished) continue;
        const nm = (c.name && c.name.trim()) ? c.name.trim() : "名称未登録";
        const rar = (c.rarity && c.rarity !== "-") ? ` [${c.rarity}]` : "";
        const qty = Number(c.qty) || 0;
        const qtyNote = qty > 0 ? ` (所持${qty}枚)` : "";
        lines.push(`${pack.name} #${formatSlotNum(s)} ${nm}${rar}${qtyNote}`);
      }
    });
    return lines;
  }

  function copyWishListToClipboard() {
    const lines = collectWishListLines();
    if (lines.length === 0) return showToast("★ 欲しいカードがまだ登録されていません");
    const header = `【欲しいポケカ一覧（${lines.length}件）】\n`;
    copyTextToClipboard(header + lines.join("\n"), `欲しいカード ${lines.length}件 をコピーしました`);
  }

  /* ホーム画面用アイコン（icon.png）生成＆保存 */
  function downloadAppIconPng() {
    const size = 512;
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, "#34d399");
    bg.addColorStop(1, "#059669");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2, r = 178;

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.closePath();
    const redG = ctx.createLinearGradient(cx, cy - r, cx, cy);
    redG.addColorStop(0, "#f87171");
    redG.addColorStop(1, "#dc2626");
    ctx.fillStyle = redG;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = "#f8fafc";
    ctx.fill();

    ctx.lineWidth = 22;
    ctx.strokeStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(cx - r, cy - 16, r * 2, 32);

    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 20;
    ctx.strokeStyle = "#1e293b";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#10b981";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx - 64, cy - 86, 42, 22, -0.55, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.34)";
    ctx.fill();

    const trigger = (href, revoke) => {
      const a = document.createElement("a");
      a.href = href;
      a.download = "icon.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(href), 3000);
      showToast("icon.png を保存しました！GitHubにアップするとホーム画面アイコンになります");
    };

    if (c.toBlob) {
      c.toBlob((blob) => {
        if (blob) trigger(URL.createObjectURL(blob), true);
        else trigger(c.toDataURL("image/png"), false);
      }, "image/png");
    } else {
      trigger(c.toDataURL("image/png"), false);
    }
  }

  function refreshGeminiUiStatus() {
    const key = getGeminiApiKey(), model = getGeminiModel();
    const badge = $("aiModeStatusBadge"), keyInp = $("geminiApiKeyInput"), modSel = $("geminiModelSelect"), aiBtn = $("viewerAiReadBtn");
    if (keyInp && document.activeElement !== keyInp) keyInp.value = key;
    if (modSel) modSel.value = model;
    if (badge) {
      if (key) { badge.className = "ai-mode-badge is-gemini"; badge.textContent = `✨ Gemini AI有効 (${model})`; }
      else { badge.className = "ai-mode-badge is-offline"; badge.textContent = "オフライン解析（API未設定）"; }
    }
    if (aiBtn) aiBtn.textContent = key ? "✨ Gemini AI" : "✨ AI入力";
    refreshBackupBadge();
    renderStorageAndBackupStats();
  }

  function getAllRegulations() {
    const list = Array.isArray(state.regulations) && state.regulations.length > 0 ? state.regulations : [...DEFAULT_REGULATIONS];
    return [...list, "-"];
  }

  function showLoadingModal(title, sub, pct) {
    const el = $("loadingOverlay");
    if (!el) return;
    if ($("loadingTitleText")) $("loadingTitleText").textContent = title || "読み込み中...";
    if ($("loadingSubText")) $("loadingSubText").textContent = sub || "";
    if ($("loadingBarFill")) $("loadingBarFill").style.width = `${Math.max(0, Math.min(100, pct || 0))}%`;
    el.classList.add("is-open");
  }
  function hideLoadingModal() { if ($("loadingOverlay")) $("loadingOverlay").classList.remove("is-open"); }

  /* ================= IndexedDB & Storage ================= */
  function initDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = (e) => { dbInstance = e.target.result; resolve(dbInstance); };
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }
  function getPhotoKey(packId, slotNum) { return `${packId}__${slotNum}`; }
  function savePhotoToDB(key, dataUrl) {
    photoCache.set(key, dataUrl);
    return new Promise((resolve) => {
      if (!dbInstance) return resolve();
      try {
        const tx = dbInstance.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(dataUrl, key);
        tx.oncomplete = () => resolve(); tx.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }
  function deletePhotoFromDB(key) {
    photoCache.delete(key);
    return new Promise((resolve) => {
      if (!dbInstance) return resolve();
      try {
        const tx = dbInstance.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).delete(key);
        tx.oncomplete = () => resolve(); tx.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }
  function loadAllPhotosFromDB() {
    return new Promise((resolve) => {
      if (!dbInstance) return resolve();
      try {
        const tx = dbInstance.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).openCursor();
        req.onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            const val = typeof cursor.value === "string" ? migrateLegacyBundledImagePath(cursor.value) : cursor.value;
            photoCache.set(cursor.key, val);
            cursor.continue();
          }
          else resolve();
        };
        req.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} }
  function loadState() {
    try {
      const keys = [STORAGE_KEY, "pokeca_binder_clean_v19", "pokeca_binder_clean_v18", "pokeca_binder_clean_v17", "pokeca_binder_clean_v16", "pokeca_binder_clean_v15", "pokeca_binder_clean_v14", "pokeca_binder_clean_v13", "pokeca_binder_clean_v12", "pokeca_binder_clean_v11", "pokeca_binder_clean_v10", "pokeca_binder_clean_v9", "pokeca_binder_clean_v8"];
      let raw = null;
      for (const k of keys) { raw = localStorage.getItem(k); if (raw) break; }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.packs)) {
          const regs = Array.isArray(parsed.regulations) && parsed.regulations.length > 0 ? parsed.regulations : [...DEFAULT_REGULATIONS];
          parsed.packs.forEach((p) => {
            if (!p.cards || typeof p.cards !== "object") p.cards = {};
            if (!p.defaultReg) p.defaultReg = (p.releaseDate && p.releaseDate >= "2026-01-01") ? "J" : "I";
            if (!regs.includes(p.defaultReg) && p.defaultReg !== "-") regs.unshift(p.defaultReg);
          });
          const decks = Array.isArray(parsed.decks) ? parsed.decks.map((d) => ({ ...d, cards: Array.isArray(d.cards) ? d.cards : [] })) : [];
          state = {
            viewMode: parsed.viewMode || "grid",
            binderCols: normalizeBinderCols(parsed.binderCols),
            packSort: parsed.packSort || "manual",
            deckSort: parsed.deckSort || "manual",
            deckPriorityManual: Boolean(parsed.deckPriorityManual),
            regulations: regs,
            packs: parsed.packs,
            decks,
            displayBoard: normalizeDisplayBoard(parsed.displayBoard)
          };
          mergeBundledPokekaCatalogIntoState();
          syncAllDecksInUseCounts();
          return;
        }
      }
    } catch (_) {}
    state = { viewMode: "grid", binderCols: 5, packSort: "manual", deckSort: "manual", deckPriorityManual: false, regulations: [...DEFAULT_REGULATIONS], packs: createEmptyNinePacks(), decks: [], displayBoard: createDefaultDisplayBoard() };
    mergeBundledPokekaCatalogIntoState();
    saveState();
  }

  function updateHostBannerOffset() {
    let maxH = 0;
    const vh = window.innerHeight;
    document.querySelectorAll("body > div, body > aside, body > iframe").forEach((el) => {
      if (el.id || el.className) return;
      const st = window.getComputedStyle(el);
      if (st.position === "fixed" && st.display !== "none") {
        const r = el.getBoundingClientRect();
        if (r.height > 10 && r.height < 140 && r.bottom >= vh - 8) maxH = Math.max(maxH, Math.ceil(r.height));
      }
    });
    if (maxH === 0 && /tiiny\.(site|host)/i.test(window.location.hostname)) maxH = 52;
    document.documentElement.style.setProperty("--host-bottom-offset", `${maxH}px`);
  }

  function todayIsoDate() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  /* ================= デッキ使用中枚数の図鑑同期 ================= */
  function normalizeCardKey(str) {
    return String(str || "").replace(/[０-９Ａ-Ｚａ-ｚ]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xFEE0)).replace(/\s+/g, "").toLowerCase();
  }
  function getOrderedDecks() {
    const list = [...(state.decks || [])];
    if (state.deckSort === "newest") list.sort((a, b) => (b.createdDate || "").localeCompare(a.createdDate || "") || (b.createdAt || 0) - (a.createdAt || 0));
    else if (state.deckSort === "oldest") list.sort((a, b) => (a.createdDate || "").localeCompare(b.createdDate || "") || (a.createdAt || 0) - (b.createdAt || 0));
    return list;
  }
  function resolvePackByAnyIdOrCode(rawId) {
    if (!rawId) return null;
    const key = normalizeCardKey(rawId);
    return state.packs.find((p) =>
      String(p.id) === String(rawId) ||
      normalizeCardKey(p.id) === key ||
      normalizeCardKey(`pack_${p.code}`) === key ||
      normalizeCardKey(p.code) === key ||
      normalizeCardKey(p.name) === key
    ) || null;
  }

  function syncAllDecksInUseCounts() {
    const usageBySlotKey = new Map();
    const deckNamesBySlotKey = new Map();

    (state.decks || []).forEach((deck) => {
      (deck.cards || []).forEach((dc) => {
        const cnt = Number(dc.count) || 0;
        if (cnt <= 0) return;

        let matchedPack = dc.packId ? resolvePackByAnyIdOrCode(dc.packId) : null;
        let targetSlotNum = (dc.slotNum !== null && dc.slotNum !== undefined && dc.slotNum !== "") ? Number(dc.slotNum) : null;

        if (!matchedPack || !targetSlotNum || isNaN(targetSlotNum) || targetSlotNum < 1) {
          const found = findCardInBinder({ name: dc.name });
          if (found) { matchedPack = resolvePackByAnyIdOrCode(found.packId); targetSlotNum = Number(found.slotNum); }
        }

        if (matchedPack && targetSlotNum >= 1 && targetSlotNum <= matchedPack.total) {
          dc.packId = matchedPack.id;
          dc.slotNum = targetSlotNum;
          if (!matchedPack.cards || typeof matchedPack.cards !== "object") matchedPack.cards = {};

          if (!matchedPack.cards[targetSlotNum]) {
            matchedPack.cards[targetSlotNum] = {
              name: (dc.name && !dc.name.includes("#") && !dc.name.includes("＃")) ? dc.name : "",
              type: "草", rarity: "C", regulation: matchedPack.defaultReg || "I",
              qty: 0, inUse: 0, manualInUseOffset: 0, usedInDecks: [], memo: "",
              hasPhoto: false, wished: false, isSecret: targetSlotNum > (matchedPack.regularTotal || matchedPack.total)
            };
          }

          const sKey = `${matchedPack.id}__${targetSlotNum}`;
          usageBySlotKey.set(sKey, (usageBySlotKey.get(sKey) || 0) + cnt);
          const list = deckNamesBySlotKey.get(sKey) || [];
          list.push(`${deck.name}(${cnt}枚)`);
          deckNamesBySlotKey.set(sKey, list);
        }
      });
    });

    state.packs.forEach((pack) => {
      if (!pack.cards || typeof pack.cards !== "object") pack.cards = {};
      Object.keys(pack.cards).forEach((sStr) => {
        const card = pack.cards[sStr];
        if (!card) return;
        const slotNum = Number(sStr);
        const sKey = `${pack.id}__${slotNum}`;
        const autoUsed = usageBySlotKey.get(sKey) || 0;
        const manualExtra = Number(card.manualInUseOffset) || 0;
        card.inUse = Math.max(0, autoUsed + manualExtra);
        card.usedInDecks = deckNamesBySlotKey.get(sKey) || [];

        const pUrl = photoCache.get(getPhotoKey(pack.id, slotNum)) || "";
        if ((Number(card.qty) || 0) === 0 && card.inUse === 0 && !pUrl && !(card.name && card.name.trim()) && !card.wished) {
          delete pack.cards[sStr];
        }
      });
    });
  }

  function getDeckCreatedTimestamp(deck, fallbackIdx) {
    const ca = Number(deck && deck.createdAt);
    if (!isNaN(ca) && ca > 0) return ca;
    const m = String((deck && deck.id) || "").match(/^deck_(\d{10,})$/);
    if (m) return Number(m[1]);
    const dp = deck && deck.createdDate ? Date.parse(deck.createdDate) : NaN;
    if (!isNaN(dp) && dp > 0) return dp;
    return fallbackIdx;
  }

  function getPriorityDecks() {
    const list = (state.decks || []).map((d, idx) => ({ d, idx }));
    if (state.deckSort === "manual" && state.deckPriorityManual) {
      return list.map((x) => x.d);
    }
    list.sort((a, b) => {
      const da = String(a.d.createdDate || "");
      const db = String(b.d.createdDate || "");
      if (da && db && da !== db) return da.localeCompare(db);
      const ta = getDeckCreatedTimestamp(a.d, a.idx);
      const tb = getDeckCreatedTimestamp(b.d, b.idx);
      if (ta !== tb) return ta - tb;
      return a.idx - b.idx;
    });
    return list.map((x) => x.d);
  }

  function getPrecedingDecksForEditing(targetDeckId) {
    const priorityList = getPriorityDecks();
    if (!targetDeckId) return priorityList;
    const idx = priorityList.findIndex((d) => String(d.id) === String(targetDeckId));
    return idx >= 0 ? priorityList.slice(0, idx) : priorityList;
  }

  /* 編集中のデッキを除いた残り在庫プール・使用枚数マップを構築 */
  function buildRemainingStockPools(excludeDeckId = null, deckListOverride = null) {
    const remainingBySlot = new Map();
    const remainingByName = new Map();
    const ownedBySlot = new Map();
    const ownedByName = new Map();
    const manualLockBySlot = new Map();
    const manualLockByName = new Map();
    const usedByOtherDecksBySlot = new Map();
    const usedByOtherDecksByName = new Map();

    state.packs.forEach((p) => {
      Object.entries(p.cards || {}).forEach(([sStr, c]) => {
        if (!c) return;
        const slotNum = Number(sStr);
        const sKey = `${p.id}__${slotNum}`;
        const q = Number(c.qty) || 0;
        const manualLock = Math.max(0, Number(c.manualInUseOffset) || 0);
        const poolQty = Math.max(0, q - manualLock);
        ownedBySlot.set(sKey, q);
        manualLockBySlot.set(sKey, manualLock);
        remainingBySlot.set(sKey, poolQty);
        if (c.name) {
          const nKey = normalizeCardKey(c.name);
          if (nKey) {
            ownedByName.set(nKey, (ownedByName.get(nKey) || 0) + q);
            manualLockByName.set(nKey, (manualLockByName.get(nKey) || 0) + manualLock);
            remainingByName.set(nKey, (remainingByName.get(nKey) || 0) + poolQty);
          }
        }
      });
    });

    const sourceDecks = Array.isArray(deckListOverride) ? deckListOverride : getPrecedingDecksForEditing(excludeDeckId);
    sourceDecks.forEach((deck) => {
      if (!deck || (excludeDeckId && String(deck.id) === String(excludeDeckId))) return;
      (deck.cards || []).forEach((dc) => {
        const need = Math.max(0, Number(dc.count) || 0);
        if (need <= 0) return;
        const info = findCardInBinder(dc);
        const nKey = normalizeCardKey((info && info.name) || dc.name);

        if (info && info.packId && info.slotNum) {
          const sKey = `${info.packId}__${info.slotNum}`;
          usedByOtherDecksBySlot.set(sKey, (usedByOtherDecksBySlot.get(sKey) || 0) + need);
          const avail = remainingBySlot.get(sKey) || 0;
          const consume = Math.min(avail, need);
          remainingBySlot.set(sKey, avail - consume);
          if (nKey) {
            usedByOtherDecksByName.set(nKey, (usedByOtherDecksByName.get(nKey) || 0) + need);
            if (remainingByName.has(nKey)) remainingByName.set(nKey, Math.max(0, remainingByName.get(nKey) - consume));
          }
        } else if (nKey) {
          usedByOtherDecksByName.set(nKey, (usedByOtherDecksByName.get(nKey) || 0) + need);
          if (remainingByName.has(nKey)) {
            const avail = remainingByName.get(nKey) || 0;
            const consume = Math.min(avail, need);
            remainingByName.set(nKey, avail - consume);
          }
        }
      });
    });

    return {
      remainingBySlot,
      remainingByName,
      ownedBySlot,
      ownedByName,
      manualLockBySlot,
      manualLockByName,
      usedByOtherDecksBySlot,
      usedByOtherDecksByName
    };
  }

  /* 編集・選択中のデッキにおける1スロット分の空き在庫・不足枚数を算出 */
  function getSlotAvailabilityForEditing(packId, slotNum, pools = null) {
    const pack = resolvePackByAnyIdOrCode(packId);
    const exactPackId = pack ? pack.id : String(packId);
    const exactSlotNum = Number(slotNum);
    const card = pack && pack.cards ? (pack.cards[exactSlotNum] || pack.cards[String(exactSlotNum)] || null) : null;
    const owned = card ? (Number(card.qty) || 0) : 0;
    const manualLock = card ? Math.max(0, Number(card.manualInUseOffset) || 0) : 0;
    const activePools = pools || buildRemainingStockPools(editingDeckId);
    const sKey = `${exactPackId}__${exactSlotNum}`;
    const otherDeckUsed = activePools.usedByOtherDecksBySlot.get(sKey) || 0;
    const otherUsed = otherDeckUsed + manualLock;
    const availBeforeDeck = activePools.remainingBySlot.has(sKey)
      ? (activePools.remainingBySlot.get(sKey) || 0)
      : Math.max(0, owned - otherUsed);
    const selectedInDeck = getDeckSlotCount(exactPackId, exactSlotNum);
    const remainingAfterPick = Math.max(0, availBeforeDeck - selectedInDeck);
    const shortCnt = Math.max(0, selectedInDeck - availBeforeDeck);

    return { owned, otherUsed, availBeforeDeck, selectedInDeck, remainingAfterPick, shortCnt };
  }

  /* 編集中の tempDeckCards 全体について空き在庫・不足枚数を順次割り当て */
  function computeTempDeckAllocations() {
    const pools = buildRemainingStockPools(editingDeckId);
    let totalShort = 0;
    const items = [];

    (tempDeckCards || []).forEach((dc) => {
      const need = Math.max(0, Number(dc.count) || 0);
      const hasExplicitSlot = Boolean(dc.packId && dc.slotNum);
      const info = findCardInBinder(dc);
      const nKey = normalizeCardKey((info && info.name) || dc.name);

      let availBeforeRow = 0;
      let owned = 0;
      let otherUsed = 0;
      let foundInBinder = Boolean(info);

      if (hasExplicitSlot) {
        const p = resolvePackByAnyIdOrCode(dc.packId);
        const pId = p ? p.id : String(dc.packId);
        const sNum = Number(dc.slotNum);
        const sKey = `${pId}__${sNum}`;
        owned = pools.ownedBySlot.get(sKey) || (info ? info.qty : 0);
        otherUsed = (pools.usedByOtherDecksBySlot.get(sKey) || 0) + (pools.manualLockBySlot.get(sKey) || 0);
        availBeforeRow = pools.remainingBySlot.get(sKey) || 0;
        const consume = Math.min(availBeforeRow, need);
        pools.remainingBySlot.set(sKey, availBeforeRow - consume);
        if (nKey && pools.remainingByName.has(nKey)) {
          pools.remainingByName.set(nKey, Math.max(0, pools.remainingByName.get(nKey) - consume));
        }
      } else if (info && info.packId && info.slotNum) {
        const sKey = `${info.packId}__${info.slotNum}`;
        owned = nKey && pools.ownedByName.has(nKey) ? (pools.ownedByName.get(nKey) || 0) : (pools.ownedBySlot.get(sKey) || 0);
        otherUsed = nKey && pools.usedByOtherDecksByName.has(nKey)
          ? (pools.usedByOtherDecksByName.get(nKey) || 0) + (pools.manualLockByName.get(nKey) || 0)
          : (pools.usedByOtherDecksBySlot.get(sKey) || 0) + (pools.manualLockBySlot.get(sKey) || 0);
        if (nKey && pools.remainingByName.has(nKey)) {
          availBeforeRow = pools.remainingByName.get(nKey) || 0;
          const consume = Math.min(availBeforeRow, need);
          pools.remainingByName.set(nKey, availBeforeRow - consume);
          if (pools.remainingBySlot.has(sKey)) {
            pools.remainingBySlot.set(sKey, Math.max(0, (pools.remainingBySlot.get(sKey) || 0) - consume));
          }
        } else {
          availBeforeRow = pools.remainingBySlot.get(sKey) || 0;
          const consume = Math.min(availBeforeRow, need);
          pools.remainingBySlot.set(sKey, availBeforeRow - consume);
        }
      } else if (nKey && pools.remainingByName.has(nKey)) {
        owned = pools.ownedByName.get(nKey) || 0;
        otherUsed = (pools.usedByOtherDecksByName.get(nKey) || 0) + (pools.manualLockByName.get(nKey) || 0);
        availBeforeRow = pools.remainingByName.get(nKey) || 0;
        const consume = Math.min(availBeforeRow, need);
        pools.remainingByName.set(nKey, availBeforeRow - consume);
      }

      const short = Math.max(0, need - availBeforeRow);
      const remainingAfterRow = Math.max(0, availBeforeRow - need);
      totalShort += short;
      items.push({
        name: dc.name,
        count: need,
        owned,
        otherUsed,
        availBeforeRow,
        remainingAfterRow,
        short,
        foundInBinder
      });
    });

    return { totalShort, items };
  }

  function computeSequentialDeckAllocations() {
    const ordered = getPriorityDecks();
    const { remainingBySlot, remainingByName } = buildRemainingStockPools(null, []);

    const resultMap = new Map();
    ordered.forEach((deck) => {
      let totalCount = 0, shortCount = 0;
      const items = [];

      (deck.cards || []).forEach((dc) => {
        const need = Number(dc.count) || 0;
        totalCount += need;
        const info = findCardInBinder(dc);
        const nKey = normalizeCardKey(dc.name);

        let availForThisDeck = 0;
        if (info && info.packId && info.slotNum) {
          const sKey = `${info.packId}__${info.slotNum}`;
          availForThisDeck = remainingBySlot.get(sKey) || 0;
          const consume = Math.min(availForThisDeck, need);
          remainingBySlot.set(sKey, availForThisDeck - consume);
          if (nKey && remainingByName.has(nKey)) remainingByName.set(nKey, Math.max(0, remainingByName.get(nKey) - consume));
        } else if (nKey && remainingByName.has(nKey)) {
          availForThisDeck = remainingByName.get(nKey) || 0;
          const consume = Math.min(availForThisDeck, need);
          remainingByName.set(nKey, availForThisDeck - consume);
        }

        const short = Math.max(0, need - availForThisDeck);
        shortCount += short;
        items.push({
          name: dc.name, count: need, have: availForThisDeck, short,
          photoUrl: info ? info.photoUrl : "",
          type: info ? info.type : "草",
          rarity: info ? info.rarity : "C"
        });
      });

      resultMap.set(deck.id, { totalCount, shortCount, items });
    });
    return resultMap;
  }

  /* ================= Gemini AI 全体スキャン + オフラインフォールバック ================= */
  async function analyzeCardWithGemini(dataUrl, packDefaultReg = "I") {
    const apiKey = getGeminiApiKey();
    if (!apiKey) return null;

    const base64 = String(dataUrl || "").split(",")[1];
    if (!base64) return null;

    const model = getGeminiModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const allowedRegs = getAllRegulations().join(" / ");
    const prompt = `あなたは日本語版ポケモンカードゲームの鑑定・データ入力の専門家です。
添付されたポケモンカードの画像全体を精細に読み取り、以下のJSON形式のみを出力してください。余計な説明文やMarkdown記号は含めないでください。

{
  "cardNumber": 12,
  "name": "正確な日本語のカード名（例：メガサーナイトex、なかよしポフィン。進化マーク『たね』『1進化』やHP数値は含めない）",
  "type": "次のいずれか1つを厳密に選択: 草, 炎, 水, 雷, 超, 闘, 悪, 鋼, ドラゴン, 無色, グッズ, ポケモンのどうぐ, サポート, スタジアム, エネルギー",
  "rarity": "カード左下のレアリティ記号を次の中から厳密に1つ選択: C, U, R, RR, RRR, AR, MA, SR, SAR, UR, MUR, FUR, 30th, ACE, PROMO, -",
  "regulation": "カード左下の枠囲みレギュレーション記号を次の中から1つ選択: ${allowedRegs}（不明な場合は ${packDefaultReg}）"
}
※ cardNumber はカード左下の「012/063」の分子（左側）を半角整数で出力してください。読み取れない場合は null にしてください。`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: "image/jpeg", data: base64 } }
            ]
          }],
          generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
        })
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error((errJson.error && errJson.error.message) ? errJson.error.message : `HTTP ${res.status}`);
      }

      const data = await res.json();
      const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
        ? data.candidates[0].content.parts.map((p) => p.text || "").join("") : "";
      if (!text) throw new Error("空の応答が返されました");

      const cleanJson = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const parsed = JSON.parse(cleanJson);

      const validType = TYPE_OPTIONS.includes(parsed.type) ? parsed.type : "";
      const rarUpper = String(parsed.rarity || "").trim();
      const validRarity = RARITY_OPTIONS.includes(rarUpper)
        ? rarUpper
        : (RARITY_OPTIONS.includes(rarUpper.toUpperCase()) ? rarUpper.toUpperCase() : "");
      const regRaw = String(parsed.regulation || "").trim();
      const allRegs = getAllRegulations();
      const validReg = allRegs.includes(regRaw)
        ? regRaw
        : (allRegs.includes(regRaw.toUpperCase()) ? regRaw.toUpperCase() : packDefaultReg);

      const numVal = Number(parsed.cardNumber);
      const validNum = (!isNaN(numVal) && numVal >= 1 && numVal <= 500) ? Math.floor(numVal) : null;

      return {
        cardNumber: validNum,
        name: String(parsed.name || "").trim(),
        type: validType,
        rarity: validRarity,
        regulation: validReg,
        engine: "gemini",
        model
      };
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max, v = max;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return { h, s, v };
  }

  function detectTypeByCanvasColor(canvas) {
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const regions = [
      { x: Math.round(w * 0.86), y: Math.round(h * 0.04), w: Math.round(w * 0.07), h: Math.round(h * 0.05), weight: 2.5 },
      { x: Math.round(w * 0.03), y: Math.round(h * 0.20), w: Math.round(w * 0.04), h: Math.round(h * 0.55), weight: 1.0 },
      { x: Math.round(w * 0.92), y: Math.round(h * 0.20), w: Math.round(w * 0.04), h: Math.round(h * 0.55), weight: 1.0 }
    ];
    const scores = { "草": 0, "炎": 0, "水": 0, "雷": 0, "超": 0, "闘": 0, "悪": 0, "鋼": 0, "ドラゴン": 0, "無色": 0 };

    regions.forEach((reg) => {
      const d = ctx.getImageData(reg.x, reg.y, Math.max(4, reg.w), Math.max(4, reg.h)).data;
      for (let i = 0; i < d.length; i += 16) {
        const { h: hue, s, v } = rgbToHsv(d[i], d[i + 1], d[i + 2]);
        const wt = reg.weight;
        if (v < 0.34 && s < 0.45) scores["悪"] += wt * 0.9;
        else if (s < 0.18 && v >= 0.76) scores["無色"] += wt * 0.8;
        else if (s < 0.22 && v >= 0.42 && v < 0.76) scores["鋼"] += wt * 0.85;
        else if (hue >= 75 && hue < 155 && s >= 0.25) scores["草"] += wt * 1.25;
        else if ((hue >= 345 || hue < 18) && s >= 0.32) scores["炎"] += wt * 1.25;
        else if (hue >= 18 && hue < 38 && s >= 0.32) scores["闘"] += wt * 1.2;
        else if (hue >= 38 && hue < 64 && s >= 0.35) {
          if (v < 0.68) scores["ドラゴン"] += wt * 1.15;
          else scores["雷"] += wt * 1.25;
        } else if (hue >= 180 && hue < 235 && s >= 0.28) {
          if (v < 0.44) scores["悪"] += wt * 1.0;
          else scores["水"] += wt * 1.25;
        } else if (hue >= 255 && hue < 335 && s >= 0.25) scores["超"] += wt * 1.25;
      }
    });
    let best = "草", bestSc = -1;
    for (const [k, sc] of Object.entries(scores)) { if (sc > bestSc) { bestSc = sc; best = k; } }
    return best;
  }

  function createOtsuPaddedCrop(srcCanvas, rx, ry, rw, rh, scaleFactor) {
    const sx = Math.round(srcCanvas.width * rx), sy = Math.round(srcCanvas.height * ry);
    const sw = Math.round(srcCanvas.width * rw), sh = Math.round(srcCanvas.height * rh);
    const pad = 16, iw = Math.round(sw * scaleFactor), ih = Math.round(sh * scaleFactor);
    const out = document.createElement("canvas");
    out.width = iw + pad * 2; out.height = ih + pad * 2;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(srcCanvas, sx, sy, sw, sh, pad, pad, iw, ih);

    const imgData = ctx.getImageData(pad, pad, iw, ih);
    const d = imgData.data, total = iw * ih, grays = new Uint8Array(total), hist = new Uint32Array(256);
    let sumLum = 0;
    for (let p = 0; p < total; p++) {
      const i = p * 4, g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      grays[p] = g; hist[g]++; sumLum += g;
    }
    let sumB = 0, wB = 0, maxVar = 0, threshold = 128;
    for (let t = 0; t < 256; t++) {
      wB += hist[t]; if (wB === 0) continue;
      const wF = total - wB; if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB, mF = (sumLum - sumB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
      if (v > maxVar) { maxVar = v; threshold = t; }
    }
    const isDark = (sumLum / total) < 112;
    for (let p = 0; p < total; p++) {
      const i = p * 4, ink = isDark ? grays[p] > threshold : grays[p] < threshold, val = ink ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = val;
    }
    ctx.putImageData(imgData, pad, pad);
    return out;
  }

  function getOcrWorker() {
    if (ocrWorkerPromise) return ocrWorkerPromise;
    ocrWorkerPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => { ocrWorkerPromise = null; reject(new Error("timeout")); }, 15000);
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.async = true;
      s.onload = async () => {
        try {
          if (!window.Tesseract) throw new Error("no tesseract");
          const w = await window.Tesseract.createWorker("jpn+eng", 1, { logger: () => {} });
          clearTimeout(timer); resolve(w);
        } catch (e) { clearTimeout(timer); ocrWorkerPromise = null; reject(e); }
      };
      s.onerror = () => { clearTimeout(timer); ocrWorkerPromise = null; reject(new Error("load error")); };
      document.head.appendChild(s);
    });
    return ocrWorkerPromise;
  }

  async function analyzeCardOffline(cardCanvas, slotNum, regTotal, packDefaultReg = "I") {
    const colorType = detectTypeByCanvasColor(cardCanvas);
    const fallbackRarity = slotNum > regTotal ? "AR" : "C";
    try {
      const worker = await getOcrWorker();
      const nameCrop = createOtsuPaddedCrop(cardCanvas, 0.20, 0.03, 0.46, 0.072, 2.2);
      const labelCrop = createOtsuPaddedCrop(cardCanvas, 0.04, 0.025, 0.28, 0.055, 2.0);
      const rarityCrop = createOtsuPaddedCrop(cardCanvas, 0.03, 0.88, 0.44, 0.095, 2.4);

      const [nameRes, labelRes, rarityRes] = await Promise.all([
        worker.recognize(nameCrop),
        worker.recognize(labelCrop),
        worker.recognize(rarityCrop)
      ]);

      const rawName = (nameRes.data.text || "")
        .replace(/^(たね|1進化|2進化|V進化|グッズ|サポート|スタジアム|ポケモンのどうぐ)/, "")
        .replace(/HP\d+.*$/i, "")
        .replace(/[|｜\[\]【】「」『』<>＜＞_＿=＝~〜^＾*＊\\\/]+/g, "")
        .replace(/\s+/g, "").trim();
      const rawLabel = (labelRes.data.text || "").replace(/\s+/g, "").trim();
      const rawRarity = (rarityRes.data.text || "").toUpperCase().replace(/\s+/g, " ").trim();

      let detectedType = colorType;
      if (/ポケモンのどうぐ|どうぐ/.test(rawLabel)) detectedType = "ポケモンのどうぐ";
      else if (/サポート/.test(rawLabel)) detectedType = "サポート";
      else if (/スタジアム/.test(rawLabel)) detectedType = "スタジアム";
      else if (/グッズ/.test(rawLabel)) detectedType = "グッズ";
      else if (/エネルギー/.test(rawName)) detectedType = "エネルギー";

      let detectedNum = null;
      const numMatch = rawRarity.match(/(\d{1,3})\s*[\/／]\s*\d{2,3}/);
      if (numMatch) {
        const parsedN = Number(numMatch[1]);
        if (parsedN >= 1 && parsedN <= 500) detectedNum = parsedN;
      }

      const validRars = ["MUR", "FUR", "SAR", "SSR", "RRR", "CSR", "CHR", "ACE", "PROMO", "MA", "UR", "SR", "AR", "RR", "R", "U", "C"];
      let detectedRarity = "";
      const afterNum = rawRarity.match(/\d{2,3}\s*[\/／]\s*\d{2,3}\s*([A-Z]{1,5})/);
      if (afterNum && validRars.includes(afterNum[1])) detectedRarity = afterNum[1];
      else {
        const tokens = rawRarity.split(/[^A-Z0-9]+/).filter(Boolean);
        for (const rCode of validRars) { if (tokens.includes(rCode)) { detectedRarity = rCode; break; } }
      }

      return { cardNumber: detectedNum, name: rawName, type: detectedType, rarity: detectedRarity || fallbackRarity, regulation: packDefaultReg || "I", engine: "offline" };
    } catch (_) {
      return { cardNumber: null, name: "", type: colorType, rarity: fallbackRarity, regulation: packDefaultReg || "I", engine: "offline-color" };
    }
  }

  async function analyzeCardSmart(cardCanvas, slotNum, regTotal, packDefaultReg = "I") {
    const apiKey = getGeminiApiKey();
    if (apiKey) {
      try {
        const hiResDataUrl = cardCanvas.toDataURL("image/jpeg", 0.90);
        const gRes = await analyzeCardWithGemini(hiResDataUrl, packDefaultReg);
        if (gRes) {
          const fallbackType = detectTypeByCanvasColor(cardCanvas);
          const effSlot = gRes.cardNumber || slotNum;
          const fallbackRar = effSlot > regTotal ? "AR" : "C";
          return {
            cardNumber: gRes.cardNumber,
            name: gRes.name || "",
            type: gRes.type || fallbackType,
            rarity: gRes.rarity || fallbackRar,
            regulation: gRes.regulation || packDefaultReg || "I",
            engine: "gemini",
            model: gRes.model
          };
        }
      } catch (err) {
        const offlineRes = await analyzeCardOffline(cardCanvas, slotNum, regTotal, packDefaultReg);
        return { ...offlineRes, fallbackReason: err && err.message ? err.message : "API通信エラー" };
      }
    }
    return await analyzeCardOffline(cardCanvas, slotNum, regTotal, packDefaultReg);
  }

  function downscaleCanvasToSaveUrl(srcCanvas) {
    const out = document.createElement("canvas");
    out.width = 420; out.height = 586;
    out.getContext("2d").drawImage(srcCanvas, 0, 0, 420, 586);
    return out.toDataURL("image/jpeg", 0.85);
  }

  /* ================= パック一括レギュ適用 & UI補助 ================= */
  function applyPackRegulationBulk(packId, newReg) {
    const pack = state.packs.find((p) => p.id === packId);
    if (!pack) return;
    pack.defaultReg = newReg;
    Object.values(pack.cards || {}).forEach((card) => { if (card) card.regulation = newReg; });
    saveState();
  }

  function refreshRegulationSelectOptions() {
    const allRegs = getAllRegulations();
    const optsHtml = allRegs.map((rg) => `<option value="${escapeHtml(rg)}">${rg === "-" ? "なし" : escapeHtml(rg)}</option>`).join("");
    ["editRegulationSelect", "packDefaultRegSelect"].forEach((id) => {
      const sel = $(id);
      if (sel) {
        const prev = sel.value;
        sel.innerHTML = optsHtml;
        if (allRegs.includes(prev)) sel.value = prev;
      }
    });
  }

  function renderRegManagerModal() {
    const container = $("regListContainer");
    if (!container) return;
    container.innerHTML = "";
    (state.regulations || []).forEach((rg) => {
      const isDefault = DEFAULT_REGULATIONS.includes(rg);
      const chip = document.createElement("div");
      chip.style.cssText = "display:inline-flex;align-items:center;gap:6px;background:#f1f5f9;border:1px solid var(--border-light);border-radius:9999px;padding:5px 12px;font-weight:800;font-size:12.5px;";
      chip.innerHTML = `<span>🏷️ ${escapeHtml(rg)}</span>${!isDefault ? `<button type="button" class="rm-reg" style="color:var(--accent-red);font-weight:900;font-size:12px;">✕</button>` : ""}`;
      if (!isDefault) {
        chip.querySelector(".rm-reg").addEventListener("click", () => {
          state.regulations = state.regulations.filter((x) => x !== rg);
          filterState.regulations.delete(rg);
          saveState(); refreshRegulationSelectOptions(); rebuildPocketRegPills(); renderRegManagerModal(); renderAll();
        });
      }
      container.appendChild(chip);
    });
  }

  function askConfirm(message, onOk) {
    if ($("confirmMessageText")) $("confirmMessageText").textContent = message;
    confirmCallback = onOk;
    if ($("confirmModal")) $("confirmModal").classList.add("is-open");
  }
  function formatSlotNum(n) { return String(n).padStart(3, "0"); }
  function getSortedPacks() {
    const list = [...state.packs];
    if (state.packSort === "newest") list.sort((a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""));
    else if (state.packSort === "oldest") list.sort((a, b) => (a.releaseDate || "").localeCompare(b.releaseDate || ""));
    return list;
  }
  function hasAnyFilterActive() {
    return filterState.query !== "" || filterState.types.size > 0 || filterState.trainers.size > 0 || filterState.regulations.size > 0 || filterState.statuses.size > 0;
  }

  function renderAll() {
    syncAllDecksInUseCounts();
    refreshGeminiUiStatus();
    renderTopStats();
    renderBinder();
    renderGalleryTab();
    renderDecksTab();
    if (typeof renderDisplayBoardTab === "function") renderDisplayBoardTab();
    if (isPickingForDeck) renderDeckPickTray();
    if (activeDetailDeckId && $("pocketDeckSheet") && $("pocketDeckSheet").classList.contains("is-open")) {
      openDeckDetailModal(activeDetailDeckId);
    }
    if (typeof refreshPackPhotoSelect === "function") refreshPackPhotoSelect();
  }

  function applyBinderGridCols() {
    const cols = normalizeBinderCols(state.binderCols);
    state.binderCols = cols;
    const container = $("packsContainer");
    if (container) container.setAttribute("data-cols", String(cols));
    if ($("binderColsBtn")) $("binderColsBtn").textContent = `${cols}列`;
    if ($("viewModeLabel")) $("viewModeLabel").textContent = state.viewMode === "grid" ? `${cols}列図鑑` : "リスト";
  }

  function renderTopStats() {
    let totalQty = 0, ownedKinds = 0;
    state.packs.forEach((p) => {
      Object.values(p.cards || {}).forEach((c) => {
        if (!c) return;
        const q = Number(c.qty) || 0;
        if (q > 0) { totalQty += q; ownedKinds++; }
      });
    });
    if ($("totalCardsText")) $("totalCardsText").textContent = `${totalQty.toLocaleString()}枚`;
    if ($("totalKindsText")) $("totalKindsText").textContent = `(${ownedKinds}種)`;

    if ($("viewModeSwitch")) $("viewModeSwitch").classList.toggle("is-grid", state.viewMode === "grid");
    applyBinderGridCols();
    const isWishActive = filterState.statuses.has("WISH");
    if ($("wishFilterQuickBtn")) $("wishFilterQuickBtn").classList.toggle("is-wish-active", isWishActive);

    const wishBar = $("wishCopyBar");
    if (wishBar) {
      if (isWishActive) {
        const wishLines = collectWishListLines();
        wishBar.style.display = "flex";
        if ($("wishCopyCountText")) $("wishCopyCountText").textContent = `★ 欲しいカード: ${wishLines.length}件`;
      } else {
        wishBar.style.display = "none";
      }
    }

    const activeFilter = hasAnyFilterActive();
    if ($("openSearchSheetBtn")) $("openSearchSheetBtn").classList.toggle("is-active", activeFilter);
    if ($("openGallerySearchBtn")) $("openGallerySearchBtn").classList.toggle("is-active", activeFilter);

    const anyOpen = state.packs.some((p) => !p.collapsed);
    if ($("toggleAllPacksBtn")) $("toggleAllPacksBtn").textContent = anyOpen ? "📁 全閉" : "📂 全開";
  }

  function slotMatchesFilter(pack, slotNum, card, extraQuery = "") {
    const qText = (extraQuery || filterState.query || "").trim().toLowerCase();
    const hasTypeFilter = filterState.types.size > 0 || filterState.trainers.size > 0;
    const hasRegFilter = filterState.regulations.size > 0;
    const hasStatusFilter = filterState.statuses.size > 0;
    if (!qText && !hasTypeFilter && !hasRegFilter && !hasStatusFilter) return true;

    const q = card ? Number(card.qty) || 0 : 0;
    const photoUrl = photoCache.get(getPhotoKey(pack.id, slotNum)) || "";
    const hasName = Boolean(card && card.name && card.name.trim() !== "");
    const isReg = q > 0 || Boolean(photoUrl) || hasName;
    const isEmptySlot = !isReg;
    const regTotal = pack.regularTotal || pack.total;
    const isSecret = Boolean((card && (card.isSecret || SECRET_RARITIES.has(card.rarity))) || slotNum > regTotal);
    const effReg = (card && card.regulation) ? card.regulation : (pack.defaultReg || "I");

    if (hasStatusFilter) {
      let statusOk = false;
      if (filterState.statuses.has("OWNED") && q > 0) statusOk = true;
      if (filterState.statuses.has("UNOWNED_REG") && (q === 0 && isReg)) statusOk = true;
      if (filterState.statuses.has("EMPTY_SLOT") && isEmptySlot) statusOk = true;
      if (filterState.statuses.has("WISH") && Boolean(card && card.wished)) statusOk = true;
      if (filterState.statuses.has("SECRET") && isSecret) statusOk = true;
      if (!statusOk) return false;
    }
    if (hasTypeFilter) {
      if (!card) return false;
      if (!filterState.types.has(card.type) && !filterState.trainers.has(card.type)) return false;
    }
    if (hasRegFilter && !filterState.regulations.has(effReg)) return false;
    if (qText) {
      const hay = [pack.name, pack.code, formatSlotNum(slotNum), card ? card.name : "", card ? card.memo : "", card ? card.rarity : "", effReg].join(" ").toLowerCase();
      if (!hay.includes(qText)) return false;
    }
    return true;
  }

  function getDeckSlotCount(packId, slotNum) {
    return tempDeckCards
      .filter((c) => String(c.packId) === String(packId) && Number(c.slotNum) === Number(slotNum))
      .reduce((sum, c) => sum + (Number(c.count) || 0), 0);
  }

  /* 図鑑スロット上の「デッキ×N / 残N / 不足N」バッジHTMLを生成 */
  function buildSlotPickBadgesHtml(stock, hasReg) {
    if (!stock) return "";
    const bottomCls = hasReg ? "" : " at-bottom";
    if (stock.selectedInDeck > 0) {
      const deckBadge = `<span class="slot-deck-badge${bottomCls}${stock.shortCnt > 0 ? " is-short" : ""}">デッキ×${stock.selectedInDeck}</span>`;
      if (stock.shortCnt > 0) {
        return `${deckBadge}<span class="slot-short-badge${bottomCls}">不足${stock.shortCnt}</span>`;
      }
      if (stock.owned > 0 || stock.otherUsed > 0) {
        return `${deckBadge}<span class="slot-avail-badge above-deck${bottomCls}${stock.remainingAfterPick === 0 ? " is-zero" : ""}">残${stock.remainingAfterPick}</span>`;
      }
      return deckBadge;
    }
    if (stock.owned > 0 || stock.otherUsed > 0) {
      return `<span class="slot-avail-badge${bottomCls}${stock.availBeforeDeck === 0 ? " is-zero" : ""}">残${stock.availBeforeDeck}</span>`;
    }
    return "";
  }

  /* 指定スロットの「デッキ×N / 残N / 不足N」バッジを即更新する補助関数 */
  function syncSingleSlotPickElement(el, stock, hasReg) {
    if (!el) return;
    if (el.classList.contains("list-card-row")) {
      const statusEl = el.querySelector(".list-pick-status");
      if (statusEl && isPickingForDeck && stock) {
        const shortPart = stock.shortCnt > 0 ? ` <span style="color:var(--accent-red);font-weight:900;">不足${stock.shortCnt}</span>` : "";
        const pickPart = stock.selectedInDeck > 0 ? ` ・選択×${stock.selectedInDeck}` : "";
        statusEl.innerHTML = `所持${stock.owned}・他${stock.otherUsed}・残${stock.remainingAfterPick}${pickPart}${shortPart}`;
      }
      return;
    }

    el.querySelectorAll(".slot-deck-badge, .slot-avail-badge, .slot-short-badge").forEach((node) => node.remove());
    el.classList.remove("is-pick-short", "is-pick-exhausted");
    if (!isPickingForDeck || !stock) return;

    if (stock.shortCnt > 0) el.classList.add("is-pick-short");
    else if (stock.selectedInDeck === 0 && stock.owned > 0 && stock.availBeforeDeck === 0) el.classList.add("is-pick-exhausted");

    const html = buildSlotPickBadgesHtml(stock, hasReg);
    if (html) el.insertAdjacentHTML("beforeend", html);
  }

  function updateSlotDeckBadge(packId, slotNum, targetSlotEl) {
    const pack = resolvePackByAnyIdOrCode(packId);
    const exactPackId = pack ? pack.id : String(packId);
    const exactSlotNum = Number(slotNum);
    const card = pack && pack.cards ? (pack.cards[exactSlotNum] || pack.cards[String(exactSlotNum)] || null) : null;
    const packReg = (pack && pack.defaultReg) ? pack.defaultReg : "I";
    const cReg = (card && card.regulation) ? card.regulation : packReg;
    const hasReg = Boolean((card || (card && card.qty > 0)) && cReg && cReg !== "-");
    const stock = isPickingForDeck ? getSlotAvailabilityForEditing(exactPackId, exactSlotNum) : null;

    if (targetSlotEl) {
      const targetHasReg = targetSlotEl.classList.contains("is-empty") ? false : Boolean(targetSlotEl.querySelector(".slot-reg-badge") || hasReg);
      syncSingleSlotPickElement(targetSlotEl, stock, targetHasReg);
      return;
    }
    const pKey = String(exactPackId);
    const sKey = String(exactSlotNum);
    document.querySelectorAll("[data-pack-id]").forEach((el) => {
      if (el.dataset.packId === pKey && el.dataset.slotNum === sKey) {
        const elHasReg = el.classList.contains("is-empty") ? false : Boolean(el.querySelector(".slot-reg-badge") || hasReg);
        syncSingleSlotPickElement(el, stock, elHasReg);
      }
    });
  }

  /* エネルギーは無制限で追加可能（通常カードは4枚でループ解除） */
  function toggleDeckPickSlot(packId, slotNum, slotEl) {
    const pack = state.packs.find((p) => p.id === packId);
    const card = pack ? (pack.cards[slotNum] || pack.cards[String(slotNum)]) : null;
    const labelName = (card && card.name && card.name.trim()) ? card.name.trim() : `${pack ? pack.name : ""} #${formatSlotNum(slotNum)}`;
    const isEnergy = (card && card.type === "エネルギー") || /エネルギー/.test(labelName);
    const idx = tempDeckCards.findIndex((c) => String(c.packId) === String(packId) && Number(c.slotNum) === Number(slotNum));
    if (idx >= 0) {
      if (!isEnergy && tempDeckCards[idx].count >= 4) tempDeckCards.splice(idx, 1);
      else tempDeckCards[idx].count += 1;
    } else {
      tempDeckCards.push({ name: labelName, count: 1, packId, slotNum: Number(slotNum) });
    }
    updateSlotDeckBadge(packId, slotNum, slotEl);
    renderDeckPickTray();
  }

  function triggerBatchPicker(packId, startNum) {
    batchPackId = packId;
    if ($("batchStartNumInput")) $("batchStartNumInput").value = startNum || 1;
    const inp = $("batchAlbumInput");
    if (!inp) return showDiagError("batchAlbumInput が見つかりません");
    inp.value = "";
    inp.click();
  }

  function renderBinder() {
    syncAllDecksInUseCounts();
    const container = $("packsContainer");
    if (!container) return;
    container.innerHTML = "";
    const sortedPacks = getSortedPacks();
    const isFiltering = hasAnyFilterActive();
    const allRegs = getAllRegulations();
    const pickingPools = isPickingForDeck ? buildRemainingStockPools(editingDeckId) : null;

    const allFilteredTargets = [];
    if (isFiltering) {
      sortedPacks.forEach((p) => {
        const cm = p.cards || {};
        getPackSlotNumbers(p).forEach((s) => {
          if (slotMatchesFilter(p, s, cm[s] || cm[String(s)] || null)) {
            allFilteredTargets.push({ packId: p.id, slotNum: s });
          }
        });
      });
    }

    sortedPacks.forEach((pack, pIdx) => {
      const cardsMap = pack.cards || {};
      const regTotal = pack.regularTotal || pack.total;
      const packReg = pack.defaultReg || "I";
      let ownedReg = 0, ownedSec = 0;
      const secTotal = Math.max(0, pack.total - regTotal);
      const packSlotNums = getPackSlotNumbers(pack);

      packSlotNums.forEach((s) => {
        const c = cardsMap[s] || cardsMap[String(s)];
        if (c && (Number(c.qty) || 0) > 0) {
          if (s <= regTotal) ownedReg++;
          else ownedSec++;
        }
      });

      const visibleSlots = [];
      packSlotNums.forEach((s) => {
        if (slotMatchesFilter(pack, s, cardsMap[s] || cardsMap[String(s)] || null)) visibleSlots.push(s);
      });
      if (isFiltering && visibleSlots.length === 0) return;

      const navTargetsForPack = isFiltering
        ? allFilteredTargets
        : visibleSlots.map((s) => ({ packId: pack.id, slotNum: s }));

      const section = document.createElement("section");
      section.className = `pack-section${pack.collapsed && !isFiltering ? " is-collapsed" : ""}`;
      const badgeStyle = resolvePackBadgeStyle(pack);
      const regSelectOpts = allRegs.map((rg) => `<option value="${escapeHtml(rg)}" ${packReg === rg ? "selected" : ""}>レギュ ${rg === "-" ? "なし" : escapeHtml(rg)}</option>`).join("");

      const header = document.createElement("div");
      header.className = "pack-header-card";
      header.innerHTML = `
        <div class="pack-header-top">
          <div class="pack-btn-group">
            <button class="mini-round-btn up-btn" type="button" ${pIdx === 0 ? "disabled" : ""}>↑</button>
            <button class="mini-round-btn dn-btn" type="button" ${pIdx === sortedPacks.length - 1 ? "disabled" : ""}>↓</button>
            <button class="pack-batch-btn" type="button">📷 一括</button>
            <select class="pack-reg-select" title="パック全体のレギュレーション一括設定">${regSelectOpts}</select>
          </div>
          <div class="pack-btn-group">
            <button class="mini-round-btn cfg-btn" type="button">⚙️</button>
            <button class="mini-round-btn pack-toggle-btn" type="button">⌃</button>
          </div>
        </div>
        <div class="pack-logo-badge" style="background:${badgeStyle.bg};color:${badgeStyle.color};">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(pack.name)}</span>
          ${pack.code ? `<span class="pack-code-tag" style="color:${badgeStyle.color};">${escapeHtml(pack.code)}</span>` : ""}
        </div>
        <div class="pack-progress-row">
          <div class="pack-progress-pill">◆ 通常 ${ownedReg} / ${regTotal}</div>
          ${secTotal > 0 ? `<div class="pack-secret-pill">✨ SEC ${ownedSec} / ${secTotal}</div>` : ""}
        </div>
      `;

      header.querySelector(".up-btn").addEventListener("click", () => movePack(pack.id, -1));
      header.querySelector(".dn-btn").addEventListener("click", () => movePack(pack.id, 1));
      header.querySelector(".pack-batch-btn").addEventListener("click", () => triggerBatchPicker(pack.id, 1));
      header.querySelector(".pack-reg-select").addEventListener("change", (e) => {
        applyPackRegulationBulk(pack.id, e.target.value);
        renderAll();
        showToast(`「${pack.name}」のレギュレーションを「${e.target.value}」に一括設定しました`);
      });
      header.querySelector(".cfg-btn").addEventListener("click", () => openPackModal(pack.id));
      header.querySelector(".pack-toggle-btn").addEventListener("click", () => {
        pack.collapsed = !pack.collapsed; saveState(); renderTopStats(); renderBinder();
      });
      section.appendChild(header);

      const wrap = document.createElement("div");
      wrap.className = "pack-grid-wrap";

      if (state.viewMode === "grid") {
        const grid = document.createElement("div");
        grid.className = "binder-grid";

        visibleSlots.forEach((slotNum) => {
          const card = cardsMap[slotNum] || cardsMap[String(slotNum)] || null;
          const qty = card ? Number(card.qty) || 0 : 0;
          const inUse = card ? Number(card.inUse) || 0 : 0;
          const photoUrl = photoCache.get(getPhotoKey(pack.id, slotNum)) || "";
          const hasPhoto = Boolean(photoUrl);
          const hasName = Boolean(card && card.name && card.name.trim() !== "");
          const isUnownedReg = qty === 0 && (hasPhoto || hasName);
          const isSec = Boolean((card && (card.isSecret || SECRET_RARITIES.has(card.rarity))) || slotNum > regTotal);
          const cReg = (card && card.regulation) ? card.regulation : packReg;
          const hasReg = Boolean(cReg && cReg !== "-");
          const pickStock = isPickingForDeck ? getSlotAvailabilityForEditing(pack.id, slotNum, pickingPools) : null;

          const slotEl = document.createElement("div");
          const secHtml = isSec ? `<span class="slot-secret-star">${escapeHtml((card && card.rarity) || "SEC")}</span>` : "";
          const regHtml = hasReg ? `<span class="slot-reg-badge">${escapeHtml(cReg)}</span>` : "";
          const wishHtml = (card && card.wished) ? `<span class="slot-wish-star">★</span>` : "";
          const deckHtml = isPickingForDeck ? buildSlotPickBadgesHtml(pickStock, hasReg) : "";
          const inUseHtml = (!isPickingForDeck && inUse > 0) ? `<span class="slot-inuse-badge${hasReg ? "" : " at-bottom"}">使用${inUse}</span>` : "";
          const pickStateCls = isPickingForDeck && pickStock
            ? `${pickStock.shortCnt > 0 ? " is-pick-short" : ""}${(pickStock.selectedInDeck === 0 && qty > 0 && pickStock.availBeforeDeck === 0) ? " is-pick-exhausted" : ""}`
            : "";

          if (qty > 0) {
            const meta = TYPE_META[(card && card.type) || "無色"] || TYPE_META["無色"];
            slotEl.className = `card-slot is-owned${hasPhoto ? " has-photo" : ""}${isSec ? " is-secret-slot" : ""}${pickStateCls}`;
            slotEl.style.setProperty("--slot-border-color", meta.border);
            slotEl.style.setProperty("--slot-bg-tint", meta.tint);
            slotEl.innerHTML = hasPhoto
              ? `<img class="slot-photo-img" src="${photoUrl}" loading="lazy" />${secHtml}${regHtml}${wishHtml}${deckHtml}${inUseHtml}<span class="slot-photo-qty-pill">×${qty}</span>`
              : `${secHtml}${regHtml}${wishHtml}${deckHtml}${inUseHtml}<div class="mini-card-inner"><span class="mini-card-name">${escapeHtml((card && card.name) || formatSlotNum(slotNum))}</span><div class="mini-card-icon">${meta.icon}</div><div class="mini-card-bottom"><span class="mini-card-qty">×${qty}</span></div></div>`;
          } else if (isUnownedReg) {
            const meta = TYPE_META[(card && card.type) || "無色"] || TYPE_META["無色"];
            slotEl.className = `card-slot is-unowned-registered${hasPhoto ? " has-photo" : ""}${pickStateCls}`;
            slotEl.style.setProperty("--slot-bg-tint", meta.tint);
            slotEl.innerHTML = hasPhoto
              ? `<img class="slot-photo-img" src="${photoUrl}" loading="lazy" /><div class="slot-dim-overlay"></div>${secHtml}${regHtml}${wishHtml}${deckHtml}${inUseHtml}<span class="slot-unowned-badge">0枚</span>`
              : `${secHtml}${regHtml}${wishHtml}${deckHtml}${inUseHtml}<div class="mini-card-inner"><span class="mini-card-name">${escapeHtml((card && card.name) || formatSlotNum(slotNum))}</span><div class="mini-card-icon">${meta.icon}</div><div class="mini-card-bottom"></div></div><div class="slot-dim-overlay"></div><span class="slot-unowned-badge">0枚</span>`;
          } else {
            const emptyInUseHtml = (!isPickingForDeck && inUse > 0) ? `<span class="slot-inuse-badge at-bottom">使用${inUse}</span>` : "";
            const emptyDeckHtml = isPickingForDeck ? buildSlotPickBadgesHtml(pickStock, false) : "";
            slotEl.className = `card-slot is-empty${inUse > 0 ? " has-inuse" : ""}${pickStateCls}`;
            slotEl.innerHTML = `${emptyDeckHtml}${emptyInUseHtml}<span class="slot-empty-num">${formatSlotNum(slotNum)}</span>`;
          }

         slotEl.dataset.packId = String(pack.id);
          slotEl.dataset.slotNum = String(slotNum);
          slotEl.addEventListener("click", () => {
            if (isPickingForDeck) toggleDeckPickSlot(pack.id, slotNum, slotEl);
            else openDetailViewer(pack.id, slotNum, false, navTargetsForPack);
          });
          grid.appendChild(slotEl);
        });
        wrap.appendChild(grid);
     } else {
        const listDiv = document.createElement("div");
        listDiv.className = "list-view-container";
        const regPillEl = header.querySelector(".pack-progress-pill");
        const secPillEl = header.querySelector(".pack-secret-pill");

        const scheduleListSave = () => {
          clearTimeout(window.__pokecaListSaveTimer);
          window.__pokecaListSaveTimer = setTimeout(() => {
            saveState();
            if (typeof renderTopStats === "function") renderTopStats();
          }, 250);
        };

        visibleSlots.forEach((slotNum) => {
          const existing = cardsMap[slotNum] || cardsMap[String(slotNum)];
          const card = existing || { name: "", type: "草", rarity: "C", regulation: packReg, qty: 0, inUse: 0 };
          const initQty = Number(card.qty) || 0;
          const inUse = Number(card.inUse) || 0;
          const cReg = card.regulation || packReg;
          const meta = TYPE_META[card.type] || TYPE_META["無色"];
          const photoUrl = photoCache.get(getPhotoKey(pack.id, slotNum)) || "";
          const pickStock = isPickingForDeck ? getSlotAvailabilityForEditing(pack.id, slotNum, pickingPools) : null;
          const row = document.createElement("div");
          row.className = `list-card-row${initQty === 0 ? " is-zero" : ""}`;
          row.dataset.packId = String(pack.id);
          row.dataset.slotNum = String(slotNum);
          const pickStatusLine = isPickingForDeck && pickStock
            ? `<div class="list-pick-status" style="font-size:11px;color:var(--text-secondary);">所持${pickStock.owned}・他${pickStock.otherUsed}・残${pickStock.remainingAfterPick}${pickStock.selectedInDeck > 0 ? ` ・選択×${pickStock.selectedInDeck}` : ""}${pickStock.shortCnt > 0 ? ` <span style="color:var(--accent-red);font-weight:900;">不足${pickStock.shortCnt}</span>` : ""}</div>`
            : `<div style="font-size:11px;color:var(--text-secondary);">${meta.icon} ${escapeHtml(card.type || "草")} ${card.rarity && card.rarity !== "-" ? `・${escapeHtml(card.rarity)}` : ""} ${cReg && cReg !== "-" ? `・レギュ${escapeHtml(cReg)}` : ""} ・使用中 ${inUse}枚</div>`;
          row.innerHTML = `
            <div class="list-thumb">${photoUrl ? `<img src="${photoUrl}" loading="lazy" />` : `<span>${meta.icon}</span>`}</div>
            <div class="list-info">
              <div style="font-weight:800;font-size:13px;">#${formatSlotNum(slotNum)} ${escapeHtml(card.name || "未登録")}</div>
              ${pickStatusLine}
            </div>
            <div class="list-stepper">
              <button class="mini-step-btn minus" type="button">−</button>
              <span class="list-qty-num" style="font-weight:900;min-width:20px;text-align:center;">${initQty}</span>
              <button class="mini-step-btn plus" type="button">＋</button>
            </div>
          `;

          const qtyEl = row.querySelector(".list-qty-num");
          const updateQty = (delta) => {
            const curQty = Number(card.qty) || 0;
            const nextQty = Math.max(0, curQty + delta);
            if (nextQty === curQty) return;

            card.qty = nextQty;
            if (!pack.cards) pack.cards = {};
            pack.cards[slotNum] = card;

            // 1. この行の枚数表示と0枚クラスだけ即更新（renderAllは呼ばない）
            if (qtyEl) qtyEl.textContent = nextQty;
            row.classList.toggle("is-zero", nextQty === 0);

            // 2. 0枚⇔1枚以上が変わったときだけパック見出しの所持種類数を即更新
            const wasOwned = curQty > 0;
            const isOwned = nextQty > 0;
            if (wasOwned !== isOwned) {
              const diff = isOwned ? 1 : -1;
              if (slotNum <= regTotal) {
                ownedReg = Math.max(0, ownedReg + diff);
                if (regPillEl) regPillEl.textContent = `◆ 通常 ${ownedReg} / ${regTotal}`;
              } else {
                ownedSec = Math.max(0, ownedSec + diff);
                if (secPillEl) secPillEl.textContent = `✨ SEC ${ownedSec} / ${secTotal}`;
              }
            }

            // 3. 保存と上部集計は連打終了の0.25秒後に1回だけ実行
            scheduleListSave();
          };

          row.querySelector(".list-thumb").addEventListener("click", () => {
            if (isPickingForDeck) toggleDeckPickSlot(pack.id, slotNum, row);
            else openDetailViewer(pack.id, slotNum, false, navTargetsForPack);
          });
          row.querySelector(".list-info").addEventListener("click", () => {
            if (isPickingForDeck) toggleDeckPickSlot(pack.id, slotNum, row);
            else openDetailViewer(pack.id, slotNum, false, navTargetsForPack);
          });
          row.querySelector(".minus").addEventListener("click", () => updateQty(-1));
          row.querySelector(".plus").addEventListener("click", () => updateQty(1));
          listDiv.appendChild(row);
        });
        wrap.appendChild(listDiv);
      }

      section.appendChild(wrap);
      container.appendChild(section);
    });
  }

  function movePack(packId, delta) {
    if (state.packSort !== "manual") {
      state.packs = getSortedPacks();
      state.packSort = "manual";
      if ($("packSortSelect")) $("packSortSelect").value = "manual";
    }
    const i = state.packs.findIndex((p) => p.id === packId), t = i + delta;
    if (i < 0 || t < 0 || t >= state.packs.length) return;
    const [m] = state.packs.splice(i, 1);
    state.packs.splice(t, 0, m);
    saveState(); renderBinder();
  }

  /* ================= 絵のみ一覧タブ ================= */
  function renderGalleryTab() {
    const container = $("galleryGridContainer"), packSel = $("galleryPackFilter");
    if (!container || !packSel) return;
    const prevVal = packSel.value || "ALL";
    packSel.innerHTML = `<option value="ALL">すべてのパック</option>` + state.packs.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("");
    packSel.value = prevVal;

    const cols = Number($("galleryColsSelect") ? $("galleryColsSelect").value : 5) || 5;
    const photoOnly = Boolean($("galleryPhotoOnlyChk") && $("galleryPhotoOnlyChk").checked);
    const quickQ = $("galleryQuickSearchInput") ? $("galleryQuickSearchInput").value.trim() : "";
    const items = [];

    getSortedPacks().forEach((p) => {
      if (packSel.value !== "ALL" && p.id !== packSel.value) return;
      for (let s = 1; s <= p.total; s++) {
        const c = p.cards[s];
        if (!c || (Number(c.qty) || 0) <= 0) continue;
        if (!slotMatchesFilter(p, s, c, quickQ)) continue;
        const pUrl = photoCache.get(getPhotoKey(p.id, s)) || "";
        if (photoOnly && !pUrl) continue;
        items.push({ packId: p.id, slotNum: s, card: c, photoUrl: pUrl });
      }
    });

    if (items.length === 0) {
      container.innerHTML = `<div class="panel-card" style="text-align:center;color:var(--text-secondary);">条件に一致する所持カードがありません。</div>`;
      return;
    }

    const galleryNavTargets = items.map((x) => ({ packId: x.packId, slotNum: x.slotNum }));
    const grid = document.createElement("div");
    grid.style.cssText = `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:6px;`;
    items.forEach((it) => {
      const meta = TYPE_META[it.card.type] || TYPE_META["無色"];
      const el = document.createElement("div");
      el.className = `card-slot is-owned${it.photoUrl ? " has-photo" : ""}`;
      el.style.setProperty("--slot-border-color", meta.border);
      el.style.setProperty("--slot-bg-tint", meta.tint);
      el.innerHTML = it.photoUrl
        ? `<img class="slot-photo-img" src="${it.photoUrl}" loading="lazy" />`
        : `<div class="mini-card-inner"><span class="mini-card-name">${escapeHtml(it.card.name || formatSlotNum(it.slotNum))}</span><div class="mini-card-icon">${meta.icon}</div><div class="mini-card-bottom"></div></div>`;
      el.addEventListener("click", () => openDetailViewer(it.packId, it.slotNum, false, galleryNavTargets));
      grid.appendChild(el);
    });
    container.innerHTML = "";
    container.appendChild(grid);
  }

  /* ================= 大型カード詳細ビューア（絞り込み連動＆2本指ピンチズーム対応） ================= */
  function resetViewerZoom() {
    viewerZoomScale = 1; viewerPanX = 0; viewerPanY = 0;
    const cardBox = document.querySelector("#viewerSlideCurr .viewer-showcase-card");
    if (cardBox) cardBox.style.transform = "translate3d(0px, 0px, 0) scale(1)";
    if ($("viewerZoomResetBtn")) $("viewerZoomResetBtn").style.display = "none";
  }

  function applyViewerZoom() {
    const cardBox = document.querySelector("#viewerSlideCurr .viewer-showcase-card");
    if (cardBox) cardBox.style.transform = `translate3d(${viewerPanX}px, ${viewerPanY}px, 0) scale(${viewerZoomScale})`;
    const btn = $("viewerZoomResetBtn");
    if (btn) {
      btn.style.display = viewerZoomScale > 1.02 ? "inline-flex" : "none";
      btn.textContent = `${viewerZoomScale.toFixed(1)}x`;
    }
  }

  function setSheetProgress(val, animate = true) {
    sheetProgress = Math.max(0, Math.min(1, val));
    const overlay = $("detailViewerOverlay"), stage = $("viewerCardStage"), sheet = $("viewerBottomSheet");
    if (!overlay || !stage || !sheet) return;
    stage.classList.toggle("is-dragging-sheet", !animate);
    sheet.classList.toggle("is-dragging-sheet", !animate);
    overlay.style.setProperty("--sheet-progress", sheetProgress.toFixed(3));
    if ($("sheetHintText")) {
      $("sheetHintText").textContent = sheetProgress > 0.5
        ? "▼ 下にスライドしてカードを大きく表示（2本指で拡大可）"
        : "▲ 上にスライドして詳細・写真・一括登録・AI入力を編集";
    }
  }

  function toggleViewerFlip(forceState = null) {
    viewerFlipped = (typeof forceState === "boolean") ? forceState : !viewerFlipped;
    const inner = $("viewerFlipCardInner");
    if (inner) inner.classList.toggle("is-flipped", viewerFlipped);
    if ($("viewerFlipBtn")) $("viewerFlipBtn").textContent = viewerFlipped ? "🖼️ 表面へ" : "🔄 裏返す";
  }

  function findDecksContainingSlot(packId, slotNum, cardName) {
    const targetNameKey = normalizeCardKey(cardName || "");
    const hits = [];
    (state.decks || []).forEach((deck) => {
      let totalInDeck = 0;
      (deck.cards || []).forEach((dc) => {
        const cnt = Number(dc.count) || 0;
        if (cnt <= 0) return;
        const sameSlot = dc.packId && dc.slotNum && String(dc.packId) === String(packId) && Number(dc.slotNum) === Number(slotNum);
        const sameName = targetNameKey && normalizeCardKey(dc.name || "") === targetNameKey;
        if (sameSlot || sameName) totalInDeck += cnt;
      });
      if (totalInDeck > 0) hits.push({ id: deck.id, name: deck.name, count: totalInDeck });
    });
    return hits;
  }

  function renderShowcaseCardHtml(pack, slotNum, enableFlip = false) {
    if (!pack || slotNum < 1 || slotNum > pack.total) return `<div class="viewer-showcase-card" style="opacity:0;"></div>`;
    const card = pack.cards[slotNum] || null;
    const qty = card ? Number(card.qty) || 0 : 0;
    const inUse = card ? Number(card.inUse) || 0 : 0;
    const photoUrl = photoCache.get(getPhotoKey(pack.id, slotNum)) || "";
    const type = card && card.type ? card.type : "草";
    const rarity = card && card.rarity ? card.rarity : "-";
    const reg = (card && card.regulation) ? card.regulation : (pack.defaultReg || "-");
    const meta = TYPE_META[type] || TYPE_META["草"];
    const name = (card && card.name) ? card.name : `#${formatSlotNum(slotNum)}`;
    const isDimmed = qty === 0 && (Boolean(photoUrl) || Boolean(card && card.name));

    const frontFaceHtml = photoUrl
      ? `<img src="${photoUrl}" alt="${escapeHtml(name)}" />`
      : `<div class="showcase-fallback" style="background:${meta.tint};">
           <div style="font-weight:900;font-size:14px;">${escapeHtml(name)}</div>
           <div style="font-size:44px;text-align:center;margin:auto 0;">${meta.icon}</div>
           <div style="display:flex;justify-content:space-between;font-weight:800;font-size:11.5px;">
             <span>${escapeHtml(pack.code || "")} #${formatSlotNum(slotNum)}</span>
             <span>${qty}枚</span>
           </div>
         </div>`;

    if (!enableFlip) {
      return `<div class="viewer-showcase-card${isDimmed ? " is-dimmed" : ""}">${frontFaceHtml}</div>`;
    }

    const adoptedDecks = findDecksContainingSlot(pack.id, slotNum, card ? card.name : "");
    const decksHtml = adoptedDecks.length > 0
      ? adoptedDecks.map((d) => `
          <button type="button" class="viewer-back-deck-btn" data-jump-deck="${escapeHtml(d.id)}">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🃏 ${escapeHtml(d.name)}</span>
            <span style="flex-shrink:0;color:#fde047;">${d.count}枚 →</span>
          </button>`).join("")
      : `<div style="font-size:11px;color:#93c5fd;text-align:center;padding:12px 4px;">採用しているデッキはまだありません</div>`;

    return `
      <div class="viewer-showcase-card${isDimmed ? " is-dimmed" : ""}">
        <div id="viewerFlipCardInner" class="viewer-flip-card${viewerFlipped ? " is-flipped" : ""}">
          <div class="viewer-flip-face viewer-flip-front">${frontFaceHtml}</div>
          <div class="viewer-flip-face viewer-flip-back">
            <div class="viewer-back-emblem">
              <div style="font-size:10px;font-weight:800;color:#fde047;letter-spacing:0.06em;">POKÉMON CARD INFO</div>
              <div style="font-size:15px;font-weight:900;color:#fff;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(name)}</div>
              <div style="font-size:10.5px;color:#bfdbfe;margin-top:2px;">${meta.icon} ${escapeHtml(type)} / レア:${escapeHtml(rarity)} / レギュ:${escapeHtml(reg)}</div>
              <div style="font-size:10.5px;color:#a7f3d0;font-weight:800;margin-top:2px;">所持 ${qty}枚 ・ 使用中 ${inUse}枚</div>
            </div>
            <div style="font-size:10.5px;font-weight:900;color:#fde047;margin-top:6px;">📌 このカードを採用中のデッキ (${adoptedDecks.length}件)</div>
            <div class="viewer-back-decks">${decksHtml}</div>
            <div style="font-size:9.5px;color:#cbd5e1;text-align:center;">デッキ名タップで編集画面へ移動</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderShowcaseByTarget(target) {
    if (!target) return `<div class="viewer-showcase-card" style="opacity:0;"></div>`;
    const p = state.packs.find((x) => x.id === target.packId);
    return renderShowcaseCardHtml(p, target.slotNum);
  }

  function resetCarouselTrack(animate) {
    const track = $("viewerCarouselTrack");
    if (!track) return;
    track.style.transition = animate ? "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    track.style.transform = "translate3d(-33.333333%, 0, 0)";
  }

  function preloadPhotoUrl(url) {
    if (!url || typeof url !== "string") return;
    if (preloadedImageUrls.has(url)) return;
    if (preloadedImageUrls.size >= 60) {
      const oldest = preloadedImageUrls.keys().next().value;
      if (oldest) preloadedImageUrls.delete(oldest);
    }
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    if (typeof img.decode === "function") img.decode().catch(() => {});
    preloadedImageUrls.set(url, img);
  }

  function preloadViewerNeighbors(centerIdx) {
    if (!Array.isArray(viewerNavList) || viewerNavList.length === 0) return;
    [-2, -1, 1, 2].forEach((offset) => {
      const t = viewerNavList[centerIdx + offset];
      if (!t) return;
      const pUrl = photoCache.get(getPhotoKey(t.packId, t.slotNum));
      if (pUrl) preloadPhotoUrl(pUrl);
    });
  }

  function preloadDeckZoomNeighbors(centerIdx) {
    if (!Array.isArray(deckZoomCards) || deckZoomCards.length === 0) return;
    [-2, -1, 1, 2].forEach((offset) => {
      const item = deckZoomCards[centerIdx + offset];
      if (item && item.photoUrl) preloadPhotoUrl(item.photoUrl);
    });
  }

  function openDetailViewer(packId, slotNum, preserveSheetState = false, customNavList = null) {
    const pack = state.packs.find((p) => p.id === packId);
    if (!pack) return;
    const exactSlot = Math.max(1, Math.min(pack.total, Number(slotNum)));
    viewingTarget = { packId: pack.id, slotNum: exactSlot };

    if (Array.isArray(customNavList) && customNavList.length > 0) {
      viewerNavList = customNavList;
    } else if (!preserveSheetState || viewerNavList.length === 0) {
      viewerNavList = getPackSlotNumbers(pack).map((s) => ({ packId: pack.id, slotNum: s }));
    }
    viewerNavIdx = viewerNavList.findIndex((t) => t.packId === pack.id && Number(t.slotNum) === exactSlot);
    if (viewerNavIdx < 0) {
      viewerNavList = [{ packId: pack.id, slotNum: exactSlot }];
      viewerNavIdx = 0;
    }

    const prevTarget = viewerNavIdx > 0 ? viewerNavList[viewerNavIdx - 1] : null;
    const nextTarget = viewerNavIdx < viewerNavList.length - 1 ? viewerNavList[viewerNavIdx + 1] : null;

    if (!preserveSheetState) {
      refreshRegulationSelectOptions();
      refreshGeminiUiStatus();
      viewerNeedsRenderOnClose = false;
    }
    viewerDirty = false;
    viewerPhotoDirty = false;
    viewerFlipped = false;
    if ($("viewerFlipBtn")) $("viewerFlipBtn").textContent = "🔄 裏返す";
    resetViewerZoom();

    const existing = pack.cards[exactSlot] || null;
    const photoUrl = photoCache.get(getPhotoKey(pack.id, exactSlot)) || null;
    tempPhotoDataUrl = photoUrl;
    tempHasPhoto = Boolean(photoUrl);
    if (photoUrl) preloadPhotoUrl(photoUrl);
    requestAnimationFrame(() => preloadViewerNeighbors(viewerNavIdx));

    if ($("viewerHeaderLabel")) {
      const showPos = hasAnyFilterActive() || viewerNavList.length !== pack.total || viewerNavList.some((t) => t.packId !== pack.id);
      const posText = showPos ? ` (${viewerNavIdx + 1}/${viewerNavList.length})` : "";
      $("viewerHeaderLabel").textContent = `${pack.name} #${formatSlotNum(exactSlot)}${posText}`;
    }
    const wishBtn = $("viewerWishToggleBtn");
    const isWished = Boolean(existing && existing.wished);
    if (wishBtn) {
      wishBtn.classList.toggle("is-wished", isWished);
      wishBtn.textContent = isWished ? "★ 欲しい登録済" : "☆ 欲しい";
    }

    if ($("viewerSlidePrev")) $("viewerSlidePrev").innerHTML = renderShowcaseByTarget(prevTarget);
    if ($("viewerSlideCurr")) {
      $("viewerSlideCurr").innerHTML = renderShowcaseCardHtml(pack, exactSlot, true);
      $("viewerSlideCurr").querySelectorAll(".viewer-back-deck-btn").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const targetDeckId = btn.dataset.jumpDeck;
          if (!targetDeckId) return;
          await persistCurrentViewerSlot(true);
          selectedCarouselDeckId = targetDeckId;
          const deckTabBtn = document.querySelector('.nav-tab-btn[data-tab="decks"]');
          if (deckTabBtn) deckTabBtn.click();
          openDeckModal(targetDeckId);
        });
      });
    }
    if ($("viewerSlideNext")) $("viewerSlideNext").innerHTML = renderShowcaseByTarget(nextTarget);
    if ($("viewerPrevBtn")) $("viewerPrevBtn").style.visibility = prevTarget ? "visible" : "hidden";
    if ($("viewerNextBtn")) $("viewerNextBtn").style.visibility = nextTarget ? "visible" : "hidden";
    resetCarouselTrack(false);

    if ($("editQtyValue")) $("editQtyValue").textContent = existing ? Number(existing.qty) || 0 : 0;
    if ($("editInUseValue")) $("editInUseValue").textContent = existing ? Number(existing.inUse) || 0 : 0;
    if ($("editNameInput")) $("editNameInput").value = existing ? existing.name || "" : "";
    if ($("editTypeSelect")) $("editTypeSelect").value = existing && existing.type ? existing.type : "草";
    if ($("editRaritySelect")) $("editRaritySelect").value = existing && existing.rarity ? existing.rarity : "C";
    if ($("editRegulationSelect")) $("editRegulationSelect").value = (existing && existing.regulation) ? existing.regulation : (pack.defaultReg || "I");
    if ($("editMemoInput")) $("editMemoInput").value = existing ? existing.memo || "" : "";
    if ($("removePhotoBtn")) $("removePhotoBtn").style.display = tempHasPhoto ? "inline-flex" : "none";
    if ($("ocrStatusBox")) $("ocrStatusBox").style.display = "none";

    const usedList = (existing && Array.isArray(existing.usedInDecks) && existing.usedInDecks.length > 0)
      ? `使用中: ${existing.usedInDecks.join(" / ")}`
      : "デッキ保存時に自動加算・手動調整も可";
    if ($("sheetDeckListHint")) $("sheetDeckListHint").textContent = usedList;

    syncViewerSheetSummary();
    if (!preserveSheetState) setSheetProgress(0, false);
    if ($("detailViewerOverlay")) $("detailViewerOverlay").classList.add("is-open");
    requestAnimationFrame(() => resetCarouselTrack(false));
  }

  function syncViewerSheetSummary() {
    if (!viewingTarget) return;
    const qty = Number($("editQtyValue") ? $("editQtyValue").textContent : 0) || 0;
    const inUse = Number($("editInUseValue") ? $("editInUseValue").textContent : 0) || 0;
    const avail = Math.max(0, qty - inUse);
    const name = ($("editNameInput") ? $("editNameInput").value.trim() : "") || `#${formatSlotNum(viewingTarget.slotNum)} 未登録`;
    if ($("sheetCardTitleDisplay")) $("sheetCardTitleDisplay").textContent = name;
    if ($("sheetAvailDisplay")) {
      $("sheetAvailDisplay").textContent = qty === 0
        ? `未所持（0枚・暗転表示） / 使用中: ${inUse}枚`
        : `所持: ${qty}枚 ／ 使用中: ${inUse}枚 ／ 空き: ${avail}枚`;
    }
  }

  async function persistCurrentViewerSlot(closeAfter) {
    if (!viewingTarget) return;
    if (!viewerDirty && !viewerPhotoDirty) {
      if (closeAfter) {
        if ($("detailViewerOverlay")) $("detailViewerOverlay").classList.remove("is-open");
        viewingTarget = null;
        if (viewerNeedsRenderOnClose) {
          viewerNeedsRenderOnClose = false;
          renderAll();
        }
      }
      return;
    }

    const { packId, slotNum } = viewingTarget;
    const pack = state.packs.find((p) => p.id === packId);
    if (!pack) return;

    const hadPhotoChange = viewerPhotoDirty;
    viewerDirty = false;
    viewerPhotoDirty = false;
    viewerNeedsRenderOnClose = true;

    const prevCard = pack.cards[slotNum] || {};
    const qty = Number($("editQtyValue") ? $("editQtyValue").textContent : 0) || 0;
    const desiredInUse = Math.max(0, Number($("editInUseValue") ? $("editInUseValue").textContent : 0) || 0);
    const prevAutoInUse = Math.max(0, (Number(prevCard.inUse) || 0) - (Number(prevCard.manualInUseOffset) || 0));
    const manualInUseOffset = desiredInUse - prevAutoInUse;

    const name = $("editNameInput") ? $("editNameInput").value.trim() : "";
    const type = $("editTypeSelect") ? $("editTypeSelect").value : "草";
    const rarity = $("editRaritySelect") ? $("editRaritySelect").value : "C";
    const regulation = $("editRegulationSelect") ? $("editRegulationSelect").value : (pack.defaultReg || "I");
    const memo = $("editMemoInput") ? $("editMemoInput").value.trim() : "";
    const photoKey = getPhotoKey(packId, slotNum);
    const regTotal = pack.regularTotal || pack.total;

    const keep = qty > 0 || desiredInUse > 0 || tempHasPhoto || name !== "" || Boolean(prevCard.wished);
    if (!keep) {
      delete pack.cards[slotNum];
      await deletePhotoFromDB(photoKey);
    } else {
      let nextImagePath = prevCard.imagePath || "";
      let userRemovedPhoto = Boolean(prevCard.userRemovedPhoto);
      if (hadPhotoChange) {
        if (tempHasPhoto && tempPhotoDataUrl) {
          await savePhotoToDB(photoKey, tempPhotoDataUrl);
          if (!/^(?:cards|ポケカ2?)\//.test(tempPhotoDataUrl)) nextImagePath = "";
          else nextImagePath = migrateLegacyBundledImagePath(tempPhotoDataUrl);
          userRemovedPhoto = false;
        } else {
          await deletePhotoFromDB(photoKey);
          nextImagePath = "";
          userRemovedPhoto = true;
        }
      }

      pack.cards[slotNum] = {
        name, type, rarity, regulation, qty,
        inUse: desiredInUse, manualInUseOffset,
        usedInDecks: prevCard.usedInDecks || [],
        memo, hasPhoto: Boolean(tempHasPhoto && tempPhotoDataUrl),
        ...(nextImagePath ? { imagePath: nextImagePath } : {}),
        ...(userRemovedPhoto ? { userRemovedPhoto: true } : {}),
        wished: Boolean(prevCard.wished),
        isSecret: SECRET_RARITIES.has(rarity) || slotNum > regTotal
      };
    }
    syncAllDecksInUseCounts();
    saveState();
    if (closeAfter) {
      viewerNeedsRenderOnClose = false;
      if ($("detailViewerOverlay")) $("detailViewerOverlay").classList.remove("is-open");
      viewingTarget = null;
      renderAll();
    }
  }

  async function slideViewerTo(delta) {
    if (!viewingTarget || isNavigatingViewer) return;
    const nextIdx = viewerNavIdx + delta;
    if (nextIdx < 0 || nextIdx >= viewerNavList.length) { resetCarouselTrack(true); return; }
    const target = viewerNavList[nextIdx];
    if (!target) { resetCarouselTrack(true); return; }

    isNavigatingViewer = true;
    const track = $("viewerCarouselTrack");
    if (track) {
      track.style.transition = "transform 0.13s cubic-bezier(0.22, 1, 0.36, 1)";
      track.style.transform = delta > 0 ? "translate3d(-66.666666%, 0, 0)" : "translate3d(0%, 0, 0)";
    }
    const savePromise = (viewerDirty || viewerPhotoDirty) ? persistCurrentViewerSlot(false) : null;
    await new Promise((r) => setTimeout(r, 130));
    if (savePromise) await savePromise;
    openDetailViewer(target.packId, target.slotNum, true, viewerNavList);
    isNavigatingViewer = false;
  }

  /* ================= 63:88 クロッパー & AI解析 ================= */
  function openCropperWithFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        cropImg = img; cropRotation = 0; cropOffsetX = 0; cropOffsetY = 0;
        const c = $("cropperCanvas");
        cropScale = Math.max(c.width / img.width, c.height / img.height);
        const zr = $("cropZoomRange");
        if (zr) { zr.min = (cropScale * 0.6).toFixed(2); zr.max = (cropScale * 3.5).toFixed(2); zr.value = cropScale.toFixed(2); }
        drawCropper();
        if ($("cropperModal")) $("cropperModal").classList.add("is-open");
      };
      img.onerror = () => showToast("画像の読み込みに失敗しました");
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function drawCropper() {
    if (!cropImg || !$("cropperCanvas")) return;
    const c = $("cropperCanvas");
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.translate(c.width / 2 + cropOffsetX, c.height / 2 + cropOffsetY);
    ctx.rotate((cropRotation * Math.PI) / 180);
    ctx.scale(cropScale, cropScale);
    ctx.drawImage(cropImg, -cropImg.width / 2, -cropImg.height / 2);
    ctx.restore();
  }

  async function runAiAnalysisOnCanvasOrDataUrl(sourceCanvas, fallbackDataUrl) {
    const box = $("ocrStatusBox");
    const hasKey = Boolean(getGeminiApiKey());
    if (box) {
      box.style.display = "block";
      box.style.background = hasKey ? "#f5f3ff" : "#f0fdf4";
      box.style.borderColor = hasKey ? "#c4b5fd" : "#bbf7d0";
      box.textContent = hasKey
        ? `✨ Gemini AI (${getGeminiModel()}) で画像全体をスキャン中...`
        : "🔍 オフライン解析でカード情報を読取中...";
    }

    const processCanvas = async (canvas) => {
      const pack = viewingTarget ? state.packs.find((p) => p.id === viewingTarget.packId) : null;
      const regTotal = pack ? (pack.regularTotal || pack.total) : 80;
      const packDefaultReg = pack ? (pack.defaultReg || "I") : "I";
      const slotNum = viewingTarget ? viewingTarget.slotNum : 1;

      const analyzed = await analyzeCardSmart(canvas, slotNum, regTotal, packDefaultReg);
      if (analyzed.name && $("editNameInput")) $("editNameInput").value = analyzed.name;
      if (analyzed.type && $("editTypeSelect")) $("editTypeSelect").value = analyzed.type;
      if (analyzed.rarity && $("editRaritySelect")) $("editRaritySelect").value = analyzed.rarity;
      if (analyzed.regulation && $("editRegulationSelect")) $("editRegulationSelect").value = analyzed.regulation;
      viewerDirty = true;
      syncViewerSheetSummary();

      if (box) {
        const summary = [
          analyzed.cardNumber ? `#${formatSlotNum(analyzed.cardNumber)}` : "",
          analyzed.name ? `「${analyzed.name}」` : "",
          analyzed.type, analyzed.rarity, `レギュ${analyzed.regulation}`
        ].filter(Boolean).join(" / ");
        if (analyzed.engine === "gemini") {
          box.style.background = "#f5f3ff"; box.style.borderColor = "#c4b5fd";
          box.textContent = `✨ Gemini全体スキャン完了: ${summary}`;
        } else if (analyzed.fallbackReason) {
          box.style.background = "#fffbeb"; box.style.borderColor = "#fde68a";
          box.textContent = `⚠️ Geminiエラー(${analyzed.fallbackReason})→オフライン解析: ${summary}`;
        } else {
          box.style.background = "#f0fdf4"; box.style.borderColor = "#bbf7d0";
          box.textContent = `🔍 オフライン読取完了: ${summary}`;
        }
      }
    };

    if (sourceCanvas) {
      await processCanvas(sourceCanvas);
    } else if (fallbackDataUrl) {
      const img = new Image();
      img.onload = async () => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || 420; c.height = img.naturalHeight || 586;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        await processCanvas(c);
      };
      img.src = fallbackDataUrl;
    } else {
      if (box) box.style.display = "none";
      showToast("先にカードを撮影または選択してください");
    }
  }

  /* ================= 複数写真一括登録 ================= */
  function resolveBatchItemTargetSlot(it, idx) {
    const modeSel = $("batchAssignModeSelect");
    const mode = modeSel ? modeSel.value : "seq";
    const startNum = Math.max(1, Number($("batchStartNumInput") ? $("batchStartNumInput").value : 1) || 1);
    if (mode === "auto" && it.manualSlotNum) return it.manualSlotNum;
    if (mode === "auto" && it.detectedNumber) return it.detectedNumber;
    return startNum + idx;
  }

  async function handleBatchFilesSelected(fileList) {
    const files = Array.from(fileList || []).sort((a, b) => (a.lastModified || 0) - (b.lastModified || 0));
    if (files.length === 0) return;

    if (viewingTarget) {
      if ($("detailViewerOverlay")) $("detailViewerOverlay").classList.remove("is-open");
      viewingTarget = null;
    }

    const pack = state.packs.find((p) => p.id === batchPackId);
    const regTotal = pack ? (pack.regularTotal || pack.total) : 80;
    const packDefaultReg = pack ? (pack.defaultReg || "I") : "I";
    const startNum = Math.max(1, Number($("batchStartNumInput") ? $("batchStartNumInput").value : 1) || 1);
    const defaultQty = Number($("batchDefaultQtySelect") ? $("batchDefaultQtySelect").value : 1);
    const useGemini = Boolean(getGeminiApiKey());

    if ($("batchAssignModeSelect")) $("batchAssignModeSelect").value = useGemini ? "auto" : "seq";

    batchItems = [];
    const totalFiles = files.length;
    const titleLabel = useGemini ? "✨ Gemini AIで画像全体を解析中..." : "📷 オフラインで画像を解析中...";
    showLoadingModal(titleLabel, `0 / ${totalFiles} 枚処理中`, 5);
    await new Promise((r) => setTimeout(r, 30));

    try {
      for (let idx = 0; idx < totalFiles; idx++) {
        const f = files[idx], fallbackSlot = startNum + idx;
        const pct = Math.round(((idx + 0.5) / totalFiles) * 100);
        showLoadingModal(titleLabel, `${idx + 1} / ${totalFiles} 枚目を読み取り中...`, pct);

        const itemData = await new Promise((res) => {
          const r = new FileReader();
          r.onerror = () => res(null);
          r.onload = (ev) => {
            const img = new Image();
            img.onerror = () => res(null);
            img.onload = async () => {
              try {
                const hiC = document.createElement("canvas");
                hiC.width = 720; hiC.height = 1006;
                const sc = Math.max(720 / img.width, 1006 / img.height);
                hiC.getContext("2d").drawImage(img, (720 - img.width * sc) / 2, (1006 - img.height * sc) / 2, img.width * sc, img.height * sc);

                const analyzed = await analyzeCardSmart(hiC, fallbackSlot, regTotal, packDefaultReg);
                res({
                  dataUrl: downscaleCanvasToSaveUrl(hiC),
                  detectedNumber: analyzed.cardNumber,
                  manualSlotNum: null,
                  name: analyzed.name,
                  type: analyzed.type,
                  rarity: analyzed.rarity,
                  regulation: analyzed.regulation || packDefaultReg,
                  qty: isNaN(defaultQty) ? 1 : defaultQty,
                  engine: analyzed.engine
                });
              } catch (_) {
                res(null);
              }
            };
            img.src = ev.target.result;
          };
          r.readAsDataURL(f);
        });
        if (itemData) batchItems.push(itemData);
        if (useGemini && idx < totalFiles - 1) await new Promise((r) => setTimeout(r, 250));
      }
      showLoadingModal("✨ 確認画面を準備中...", `${totalFiles} / ${totalFiles} 枚完了`, 100);
      await new Promise((r) => setTimeout(r, 120));
    } finally {
      hideLoadingModal();
    }

    if (batchItems.length === 0) return showToast("画像を読み込めませんでした");
    renderBatchModalList();
    if ($("batchPhotoModal")) $("batchPhotoModal").classList.add("is-open");
  }

  function renderBatchModalList() {
    const list = $("batchItemsList");
    if (!list) return;
    const allRegs = getAllRegulations();
    const pack = state.packs.find((p) => p.id === batchPackId);

    list.innerHTML = batchItems.map((it, idx) => {
      const targetSlot = resolveBatchItemTargetSlot(it, idx);
      const existingCard = pack && pack.cards ? (pack.cards[targetSlot] || pack.cards[String(targetSlot)]) : null;
      const existingQty = existingCard ? Number(existingCard.qty) || 0 : 0;

      const typeOptsHtml = TYPE_OPTIONS.map((t) => `<option value="${t}" ${it.type === t ? "selected" : ""}>${TYPE_META[t].icon} ${t}</option>`).join("");
      const rarOptsHtml = RARITY_OPTIONS.map((r) => `<option value="${r}" ${it.rarity === r ? "selected" : ""}>${r}</option>`).join("");
      const regOptsHtml = allRegs.map((rg) => `<option value="${escapeHtml(rg)}" ${(it.regulation || "I") === rg ? "selected" : ""}>レギュ${rg === "-" ? "なし" : escapeHtml(rg)}</option>`).join("");
      const engBadge = it.engine === "gemini" ? `<span style="font-size:9px;color:#6d28d9;background:#ede9fe;padding:1px 5px;border-radius:9999px;font-weight:800;">✨AI</span>` : "";
      const existBadge = existingQty > 0 ? `<span style="font-size:9px;color:#b45309;background:#fef3c7;padding:1px 5px;border-radius:9999px;font-weight:800;">既存${existingQty}枚</span>` : "";

      return `
        <div style="display:flex;align-items:flex-start;gap:8px;background:#f8fafc;padding:8px;border-radius:12px;border:1px solid var(--border-light);">
          <img src="${it.dataUrl}" style="width:44px;aspect-ratio:63/88;object-fit:cover;border-radius:5px;flex-shrink:0;" />
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:4px;">
                <span style="font-weight:900;font-size:11.5px;">#</span>
                <input type="number" class="form-control b-slot" data-idx="${idx}" value="${targetSlot}" min="1" max="${pack ? pack.total : 500}" style="width:52px;padding:2px 4px;font-size:11.5px;font-weight:900;text-align:center;" />
                ${engBadge}${existBadge}
              </div>
              <div style="display:flex;align-items:center;gap:4px;">
                <span style="font-size:10.5px;font-weight:700;color:var(--text-secondary);">枚数</span>
                <input type="number" class="form-control b-qty" data-idx="${idx}" value="${it.qty}" min="0" style="width:46px;padding:2px 4px;font-size:12px;text-align:center;" />
              </div>
            </div>
            <input type="text" class="form-control b-name" data-idx="${idx}" value="${escapeHtml(it.name)}" placeholder="カード名" style="padding:4px 8px;font-size:12px;" />
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;">
              <select class="form-control b-type" data-idx="${idx}" style="padding:4px 4px;font-size:11px;">${typeOptsHtml}</select>
              <select class="form-control b-rar" data-idx="${idx}" style="padding:4px 4px;font-size:11px;">${rarOptsHtml}</select>
              <select class="form-control b-reg" data-idx="${idx}" style="padding:4px 4px;font-size:11px;">${regOptsHtml}</select>
            </div>
          </div>
        </div>
      `;
    }).join("");

    list.querySelectorAll(".b-slot").forEach((inp) => inp.addEventListener("input", (e) => {
      batchItems[Number(e.target.dataset.idx)].manualSlotNum = Math.max(1, Number(e.target.value) || 1);
    }));
    list.querySelectorAll(".b-name").forEach((inp) => inp.addEventListener("input", (e) => { batchItems[Number(e.target.dataset.idx)].name = e.target.value; }));
    list.querySelectorAll(".b-qty").forEach((inp) => inp.addEventListener("input", (e) => { batchItems[Number(e.target.dataset.idx)].qty = Math.max(0, Number(e.target.value) || 0); }));
    list.querySelectorAll(".b-type").forEach((sel) => sel.addEventListener("change", (e) => { batchItems[Number(e.target.dataset.idx)].type = e.target.value; }));
    list.querySelectorAll(".b-rar").forEach((sel) => sel.addEventListener("change", (e) => { batchItems[Number(e.target.dataset.idx)].rarity = e.target.value; }));
    list.querySelectorAll(".b-reg").forEach((sel) => sel.addEventListener("change", (e) => { batchItems[Number(e.target.dataset.idx)].regulation = e.target.value; }));
  }

  /* ================= デッキ管理・カテゴリ内訳・公式順整列・ルール検証 ================= */
  function findCardInBinder(item) {
    if (!item) return null;
    if (item.packId && item.slotNum) {
      const p = resolvePackByAnyIdOrCode(item.packId);
      if (p) {
        const c = p.cards[item.slotNum] || p.cards[String(item.slotNum)] || {};
        return {
          packId: p.id, slotNum: Number(item.slotNum), name: c.name || item.name, type: c.type || "草",
          rarity: c.rarity || "C", qty: Number(c.qty) || 0, inUse: Number(c.inUse) || 0,
          avail: Math.max(0, (Number(c.qty) || 0) - (Number(c.inUse) || 0)),
          photoUrl: photoCache.get(getPhotoKey(p.id, Number(item.slotNum))) || ""
        };
      }
    }
    const slotRefMatch = String(item.name || "").trim().match(/^(.+?)\s*[#＃](\d{1,3})$/);
    if (slotRefMatch) {
      const sNum = Number(slotRefMatch[2]), matchedPack = resolvePackByAnyIdOrCode(slotRefMatch[1]);
      if (matchedPack && sNum >= 1 && sNum <= matchedPack.total) {
        const c = matchedPack.cards[sNum] || matchedPack.cards[String(sNum)] || {};
        return {
          packId: matchedPack.id, slotNum: sNum, name: c.name || item.name, type: c.type || "草",
          rarity: c.rarity || "C", qty: Number(c.qty) || 0, inUse: Number(c.inUse) || 0,
          avail: Math.max(0, (Number(c.qty) || 0) - (Number(c.inUse) || 0)),
          photoUrl: photoCache.get(getPhotoKey(matchedPack.id, sNum)) || ""
        };
      }
    }
    const rawTarget = normalizeCardKey(item.name);
    const cleanTarget = normalizeCardKey(String(item.name || "").replace(/[（(][^）)]*[）)]/g, ""));
    if (!rawTarget && !cleanTarget) return null;

    let totalQty = 0, totalInUse = 0, bestPhoto = "", bestType = "草", bestRarity = "C", foundPackId = null, foundSlot = null, bestScore = -1;
    state.packs.forEach((p) => {
      Object.entries(p.cards || {}).forEach(([sStr, c]) => {
        if (!c || !c.name) return;
        const cKey = normalizeCardKey(c.name);
        if (cKey === rawTarget || (cleanTarget && cKey === cleanTarget)) {
          const q = Number(c.qty) || 0;
          const u = Number(c.inUse) || 0;
          const availSlot = Math.max(0, q - u);
          totalQty += q; totalInUse += u;
          const pUrl = photoCache.get(getPhotoKey(p.id, Number(sStr))) || "";
          if (!bestPhoto && pUrl) bestPhoto = pUrl;
          bestType = c.type || bestType;
          bestRarity = c.rarity || bestRarity;
          const score = availSlot > 0 ? (2000 + availSlot) : (q > 0 ? (1000 + q) : 0);
          if (foundPackId === null || score > bestScore) {
            foundPackId = p.id;
            foundSlot = Number(sStr);
            bestScore = score;
          }
        }
      });
    });
    if (foundPackId === null) return null;
    return { packId: foundPackId, slotNum: foundSlot, name: item.name, type: bestType, rarity: bestRarity, qty: totalQty, inUse: totalInUse, avail: Math.max(0, totalQty - totalInUse), photoUrl: bestPhoto };
  }

  function analyzeDeckStatsAndRules(cardsArray) {
    const counts = { poke: 0, goods: 0, tool: 0, support: 0, stadium: 0, energy: 0 };
    const nameCounts = new Map();
    let aceSpecCount = 0;
    const warnings = [];

    (cardsArray || []).forEach((dc) => {
      const cnt = Number(dc.count) || 0;
      if (cnt <= 0) return;
      const info = findCardInBinder(dc);
      const t = info ? info.type : "草";
      const rar = info ? info.rarity : "C";

      if (t === "グッズ") counts.goods += cnt;
      else if (t === "ポケモンのどうぐ") counts.tool += cnt;
      else if (t === "サポート") counts.support += cnt;
      else if (t === "スタジアム") counts.stadium += cnt;
      else if (t === "エネルギー" || /エネルギー/.test(dc.name || "")) counts.energy += cnt;
      else counts.poke += cnt;

      if (rar === "ACE") aceSpecCount += cnt;

      const nm = String(dc.name || "").trim();
      const isEnergyCard = (t === "エネルギー") || /エネルギー/.test(normalizeCardKey(nm));
      if (!isEnergyCard && nm !== "") {
        const nKey = normalizeCardKey(nm);
        const prev = nameCounts.get(nKey);
        nameCounts.set(nKey, { label: nm, total: (prev ? prev.total : 0) + cnt });
      }
    });

    nameCounts.forEach((v) => {
      if (v.total > 4) warnings.push(`⚠️ 「${v.label}」が合計${v.total}枚（4枚上限超過）`);
    });
    if (aceSpecCount > 1) warnings.push(`⚠️ ACE SPECが合計${aceSpecCount}枚（デッキに1枚まで）`);

    return { counts, warnings };
  }

  function renderBreakdownGridHtml(counts) {
    const items = [
      { cls: "cat-poke",    label: "ポケモン",   val: counts.poke },
      { cls: "cat-goods",   label: "グッズ",     val: counts.goods },
      { cls: "cat-tool",    label: "どうぐ",     val: counts.tool },
      { cls: "cat-support", label: "サポート",   val: counts.support },
      { cls: "cat-stadium", label: "スタジアム", val: counts.stadium },
      { cls: "cat-energy",  label: "エネ",       val: counts.energy }
    ];
    return items.map((it) => `
      <div class="deck-bd-chip ${it.cls}${it.val === 0 ? " is-zero" : ""}">
        <span class="deck-bd-label">${it.label}</span>
        <span class="deck-bd-num">${it.val}</span>
      </div>
    `).join("");
  }

  function getDeckCategoryOrder(dc) {
    const info = findCardInBinder(dc);
    const t = info ? info.type : (/エネルギー/.test(dc.name || "") ? "エネルギー" : "草");
    if (POKEMON_TYPES.includes(t)) return 1;
    if (t === "グッズ") return 2;
    if (t === "ポケモンのどうぐ") return 3;
    if (t === "サポート") return 4;
    if (t === "スタジアム") return 5;
    if (t === "エネルギー") return 6;
    return 7;
  }

  function renderDeckPickTray() {
    const alloc = computeTempDeckAllocations();
    const updateTrayTitle = () => {
      const sum = tempDeckCards.reduce((a, c) => a + (Number(c.count) || 0), 0);
      const shortTxt = alloc.totalShort > 0 ? `（不足${alloc.totalShort}枚）` : "（下の図鑑をタップで追加）";
      if ($("deckTrayTitle")) $("deckTrayTitle").textContent = `🃏 選択中: ${sum} / 60枚${shortTxt}`;
    };
    updateTrayTitle();

    const strip = $("deckTrayStrip");
    if (!strip) return;
    if (tempDeckCards.length === 0) {
      strip.innerHTML = `<span style="font-size:12px;color:var(--text-secondary);">図鑑のカード枠をタップするとここに並びます</span>`;
      return;
    }

    const prevScroll = strip.scrollLeft;
    strip.innerHTML = tempDeckCards.map((c, idx) => {
      const info = findCardInBinder(c), pUrl = info ? info.photoUrl : "", meta = TYPE_META[info ? info.type : "草"] || TYPE_META["草"];
      const itemAlloc = alloc.items[idx] || { remainingAfterRow: 0, short: 0 };
      const isShort = itemAlloc.short > 0;
      const stockCls = isShort ? "is-short" : (itemAlloc.remainingAfterRow === 0 ? "is-zero" : "");
      const stockLabel = isShort ? `不足${itemAlloc.short}` : `残${itemAlloc.remainingAfterRow}`;
      return `
        <div class="tray-card-item">
          <div class="tray-thumb${isShort ? " is-short" : ""}" style="${isShort ? "" : `border-color:${meta.border};`}">${pUrl ? `<img src="${pUrl}" loading="lazy" />` : `<span>${meta.icon}</span>`}</div>
          <span class="tray-stock-pill ${stockCls}">${stockLabel}</span>
          <div class="tray-step-row">
            <button class="tray-mini-btn minus" data-idx="${idx}" type="button">−</button>
            <span class="tray-cnt">${c.count}</span>
            <button class="tray-mini-btn plus" data-idx="${idx}" type="button">＋</button>
          </div>
        </div>
      `;
    }).join("");

    strip.querySelectorAll(".minus").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.idx);
      const target = tempDeckCards[i];
      if (!target) return;
      const { packId, slotNum } = target;

      if (target.count <= 1) tempDeckCards.splice(i, 1);
      else target.count -= 1;

      if (packId != null && slotNum != null && typeof updateSlotDeckBadge === "function") {
        updateSlotDeckBadge(packId, slotNum);
      }
      renderDeckPickTray();
    }));

    strip.querySelectorAll(".plus").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.idx);
      const target = tempDeckCards[i];
      if (!target) return;
      target.count += 1;
      if (target.packId != null && target.slotNum != null && typeof updateSlotDeckBadge === "function") {
        updateSlotDeckBadge(target.packId, target.slotNum);
      }
      renderDeckPickTray();
    }));

    strip.scrollLeft = prevScroll;
  }

  function buildConfiguredNameSet(battleMeta) {
    const configured = new Set();
    if (!battleMeta || typeof battleMeta !== "object") return configured;
    Object.entries(battleMeta).forEach(([k, val]) => {
      if (!val || !val.aiScanned) return;
      if (k.startsWith("name__")) configured.add(k.slice(6));
      if (val.savedCardName) configured.add(val.savedCardName);
    });
    (state.packs || []).forEach((p) => {
      Object.entries(p.cards || {}).forEach(([sn, c]) => {
        if (!c || !c.name) return;
        const sk = `${p.id}__${sn}`;
        if (battleMeta[sk] && battleMeta[sk].aiScanned) {
          configured.add(normalizeCardKey(c.name));
        }
      });
    });
    return configured;
  }

  function isDeckCardBattleConfigured(dc, binderInfo, battleMeta, nameCache) {
    const cardName = String((binderInfo && binderInfo.name) || dc.name || "").trim();
    const cardType = String((binderInfo && binderInfo.type) || "").trim();
    const isBasicEnergy = (cardType === "エネルギー" || /エネルギー/.test(cardName)) && cardName.startsWith("基本");
    if (isBasicEnergy) return true;
    if (!battleMeta || typeof battleMeta !== "object") return false;

    const packId = (binderInfo && binderInfo.packId) || dc.packId;
    const slotNum = (binderInfo && binderInfo.slotNum) || dc.slotNum;
    if (packId && slotNum) {
      const sk = `${packId}__${Number(slotNum)}`;
      if (battleMeta[sk] && battleMeta[sk].aiScanned) return true;
    }
    const nk = normalizeCardKey(cardName);
    if (!nk) return false;
    if (battleMeta[`name__${nk}`] && battleMeta[`name__${nk}`].aiScanned) return true;
    if (nameCache && nameCache.has(nk)) return true;
    return false;
  }

  function renderDeckRatioLegendHtml(counts) {
    return DECK_RATIO_META.map((m) => {
      const val = Number(counts && counts[m.key]) || 0;
      return `<span class="ratio-legend-item${val === 0 ? " is-zero" : ""}"><span class="ratio-legend-dot" style="background:${m.color};"></span>${m.label} ${val}</span>`;
    }).join("");
  }

  function updateDeckRatioBarEl(el, counts, legendEl = null) {
    if (el) {
      if (el.children.length !== DECK_RATIO_META.length) {
        el.innerHTML = DECK_RATIO_META.map((m) => `<div class="ratio-seg ${m.barCls}" data-seg="${m.key}"></div>`).join("");
      }
      const total = Math.max(1, DECK_RATIO_META.reduce((s, m) => s + (Number(counts && counts[m.key]) || 0), 0));
      DECK_RATIO_META.forEach((m) => {
        const val = Number(counts && counts[m.key]) || 0;
        const seg = el.querySelector(`[data-seg="${m.key}"]`);
        if (seg) seg.style.width = `${((val / total) * 100).toFixed(2)}%`;
      });
    }
    if (legendEl) legendEl.innerHTML = renderDeckRatioLegendHtml(counts);
  }

  function renderDeckRatioBarHtml(counts) {
    const total = Math.max(1, DECK_RATIO_META.reduce((s, m) => s + (Number(counts && counts[m.key]) || 0), 0));
    const segs = DECK_RATIO_META.map((m) => {
      const val = Number(counts && counts[m.key]) || 0;
      return `<div class="ratio-seg ${m.barCls}" style="width:${((val / total) * 100).toFixed(2)}%;"></div>`;
    }).join("");
    return `<div class="deck-ratio-bar">${segs}</div><div class="deck-ratio-legend">${renderDeckRatioLegendHtml(counts)}</div>`;
  }

  function formatDeckRecordLabel(deckId, records) {
    const rec = records && records[deckId];
    const wins = rec ? (Number(rec.wins) || 0) : 0;
    const losses = rec ? (Number(rec.losses) || 0) : 0;
    const total = wins + losses;
    if (total === 0) return "戦績：未対戦";
    const rate = Math.round((wins / total) * 100);
    return `戦績：${total}戦 ${wins}勝${losses}敗（勝率 ${rate}%）`;
  }

  function resolveDeckCoverCard(deck) {
    const cards = Array.isArray(deck && deck.cards) ? deck.cards : [];
    if (deck && deck.coverCard) {
      const customInfo = findCardInBinder(deck.coverCard);
      return {
        name: deck.coverCard.name || (customInfo && customInfo.name) || deck.name,
        type: (customInfo && customInfo.type) || deck.coverCard.type || "草",
        photoUrl: customInfo ? customInfo.photoUrl : ""
      };
    }
    const enriched = cards.map((dc) => {
      const info = findCardInBinder(dc);
      return {
        name: dc.name,
        type: info ? info.type : "草",
        photoUrl: info ? info.photoUrl : ""
      };
    });
    const best = enriched.find((c) => c.photoUrl && POKEMON_TYPES.includes(c.type))
      || enriched.find((c) => POKEMON_TYPES.includes(c.type))
      || enriched.find((c) => c.photoUrl)
      || enriched[0];
    return best || { name: deck ? deck.name : "DECK", type: "草", photoUrl: "" };
  }

  function openDeckCoverPicker(deckId) {
    const deck = state.decks.find((d) => d.id === deckId);
    if (!deck) return;
    coverPickerDeckId = deckId;
    const grid = $("deckCoverPickerGrid");
    if (grid) {
      const consolidated = consolidateDeckCardsList(deck.cards || [], false);
      if (consolidated.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);padding:16px;">デッキにカードがありません</div>`;
      } else {
        grid.innerHTML = consolidated.map((dc, idx) => {
          const info = findCardInBinder(dc);
          const pUrl = info ? info.photoUrl : "";
          const meta = TYPE_META[info ? info.type : "草"] || TYPE_META["草"];
          return `
            <button type="button" class="picker-thumb-item" data-cidx="${idx}">
              ${pUrl
                ? `<img src="${pUrl}" alt="${escapeHtml(dc.name)}" />`
                : `<div style="width:100%;height:100%;background:${meta.tint};display:flex;align-items:center;justify-content:center;font-size:24px;">${meta.icon}</div>`}
              <div class="picker-thumb-cap">${escapeHtml(dc.name)}</div>
            </button>
          `;
        }).join("");
        grid.querySelectorAll(".picker-thumb-item").forEach((btn) => {
          btn.addEventListener("click", () => {
            const dc = consolidated[Number(btn.dataset.cidx)];
            if (!dc) return;
            deck.coverCard = { packId: dc.packId || null, slotNum: dc.slotNum || null, name: dc.name };
            saveState();
            if ($("deckCoverPickerModal")) $("deckCoverPickerModal").classList.remove("is-open");
            renderDecksTab();
            showToast(`「${dc.name}」をデッキケースの表紙に設定しました`);
          });
        });
      }
    }
    if ($("deckCoverPickerModal")) $("deckCoverPickerModal").classList.add("is-open");
  }

  function renderDecksTab() {
    const container = $("decksListContainer");
    if (!container) return;
    if ($("deckSortSelect")) $("deckSortSelect").value = state.deckSort || "manual";
    const basis = $("deckCheckBasisSelect") ? $("deckCheckBasisSelect").value : "available";
    const list = getOrderedDecks(), seqAlloc = computeSequentialDeckAllocations();

    if (list.length === 0) {
      container.innerHTML = `<div class="panel-card" style="text-align:center;color:var(--text-secondary);">デッキがまだありません。「＋ デッキを追加」から作成できます。</div>`;
      return;
    }

    if (!selectedCarouselDeckId || !list.some((d) => d.id === selectedCarouselDeckId)) {
      selectedCarouselDeckId = list[0].id;
    }

    const battleMeta = loadBattleCardsData();
    const configuredNames = buildConfiguredNameSet(battleMeta);
    const records = loadDeckRecords();

    container.innerHTML = "";

    // 横スワイプ立体デッキケースカルーセル
    const carousel = document.createElement("div");
    carousel.className = "deck-case-carousel";
    list.forEach((deck) => {
      const deckCards = Array.isArray(deck.cards) ? deck.cards : [];
      const alloc = seqAlloc.get(deck.id) || { totalCount: 0, shortCount: 0 };
      let shortCnt = 0;
      if (basis === "available") shortCnt = alloc.shortCount;
      else deckCards.forEach((dc) => { const info = findCardInBinder(dc), have = info ? info.qty : 0; if (have < dc.count) shortCnt += dc.count - have; });

      const cover = resolveDeckCoverCard(deck);
      const coverMeta = TYPE_META[cover.type] || TYPE_META["草"];
      const recLabel = formatDeckRecordLabel(deck.id, records);
      const isSelected = deck.id === selectedCarouselDeckId;

      const caseEl = document.createElement("div");
      caseEl.className = `deck-case-card${isSelected ? " is-active" : ""}`;
      caseEl.dataset.deckId = deck.id;
      caseEl.innerHTML = `
        <div class="deck-case-lid"></div>
        <div class="deck-case-art">
          ${cover.photoUrl
            ? `<img src="${cover.photoUrl}" alt="${escapeHtml(deck.name)}" />`
            : `<div style="width:100%;height:100%;background:${coverMeta.tint};display:flex;flex-direction:column;align-items:center;justify-content:center;color:#0f172a;padding:6px;text-align:center;">
                 <span style="font-size:28px;">${coverMeta.icon}</span>
                 <span style="font-size:10px;font-weight:900;margin-top:4px;word-break:break-word;">${escapeHtml(cover.name)}</span>
               </div>`}
        </div>
        <div class="deck-case-title">${escapeHtml(deck.name)}</div>
        <div class="deck-case-meta">
          <span>${alloc.totalCount}/60枚</span>
          <span style="color:${shortCnt === 0 ? "#6ee7b7" : "#fca5a5"};">${shortCnt === 0 ? "在庫OK" : `不足${shortCnt}`}</span>
        </div>
        <div class="deck-case-record-pill">${escapeHtml(recLabel)}</div>
      `;
      caseEl.addEventListener("click", () => {
        selectedCarouselDeckId = deck.id;
        renderDecksTab();
      });
      carousel.appendChild(caseEl);
    });
    container.appendChild(carousel);

    // 選択中デッキの詳細・操作パネル
    const idx = list.findIndex((d) => d.id === selectedCarouselDeckId);
    const deck = list[Math.max(0, idx)];
    const deckCards = Array.isArray(deck.cards) ? deck.cards : [];
    const alloc = seqAlloc.get(deck.id) || { totalCount: 0, shortCount: 0, items: [] };
    let totalCnt = alloc.totalCount, shortCnt = 0;
    if (basis === "available") shortCnt = alloc.shortCount;
    else deckCards.forEach((dc) => { const info = findCardInBinder(dc), have = info ? info.qty : 0; if (have < dc.count) shortCnt += dc.count - have; });

    const { counts, warnings } = analyzeDeckStatsAndRules(deckCards);
    const dateLabel = deck.createdDate || (deck.createdAt ? new Date(deck.createdAt).toISOString().slice(0, 10) : "");
    const recLabel = formatDeckRecordLabel(deck.id, records);

    let unsetCount = 0;
    const thumbs = deckCards.slice(0, 16).map((dc) => {
      const info = findCardInBinder(dc), pUrl = info ? info.photoUrl : "";
      const isConfigured = isDeckCardBattleConfigured(dc, info, battleMeta, configuredNames);
      if (!isConfigured) unsetCount++;
      return `<div style="width:40px;aspect-ratio:63/88;border-radius:6px;background:#f1f5f9;border:1px solid var(--border-light);flex-shrink:0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;">
        ${pUrl ? `<img src="${pUrl}" style="width:100%;height:100%;object-fit:cover;" />` : `<span>${escapeHtml(String(dc.name || "").slice(0, 2))}</span>`}
        ${!isConfigured ? `<span class="badge-spec-unset">! 未設定</span>` : ""}
        <span style="position:absolute;right:1px;bottom:1px;background:rgba(15,23,42,0.82);color:#fff;font-size:8.5px;padding:0 3px;border-radius:9999px;">×${dc.count}</span>
      </div>`;
    }).join("");

    const card = document.createElement("div");
    card.className = "panel-card deck-case-detail-panel";
    card.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
        <div style="display:flex;align-items:center;gap:4px;min-width:0;">
          <button class="mini-round-btn d-up" type="button" ${idx <= 0 ? "disabled" : ""} title="優先順位を上げる">↑</button>
          <button class="mini-round-btn d-dn" type="button" ${idx >= list.length - 1 ? "disabled" : ""} title="優先順位を下げる">↓</button>
          <strong style="font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(deck.name)}</strong>
        </div>
        <div style="display:flex;gap:4px;flex-shrink:0;">
          <span class="badge-chip">${totalCnt}/60枚</span>
          <span class="badge-chip" style="background:${shortCnt === 0 ? "var(--accent-green-soft)" : "var(--accent-red-soft)"};color:${shortCnt === 0 ? "var(--accent-green-dark)" : "var(--accent-red)"};">${shortCnt === 0 ? "OK" : `不足${shortCnt}`}</span>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:11px;color:var(--text-secondary);margin-bottom:5px;padding-left:2px;">
        <span>${dateLabel ? `📅 ${escapeHtml(dateLabel)} ・ ` : ""}🏆 ${escapeHtml(recLabel)}</span>
        ${unsetCount > 0 ? `<span style="color:#b45309;font-weight:800;">⚠️ 未設定あり</span>` : `<span style="color:#059669;font-weight:800;">✅ 対戦ロジック済</span>`}
      </div>
      ${renderDeckRatioBarHtml(counts)}
      <div class="deck-breakdown-bar">${renderBreakdownGridHtml(counts)}</div>
      ${warnings.length > 0 ? `<div style="font-size:10.5px;color:#b91c1c;font-weight:800;margin-bottom:4px;">${escapeHtml(warnings.join(" / "))}</div>` : ""}
      <div style="display:flex;gap:5px;overflow-x:auto;padding:4px 0 9px;">${thumbs}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn-pill-primary d-btl" type="button" style="padding:7px 11px;font-size:11.5px;">⚔️ 対戦</button>
        <button class="btn-pill-secondary d-det" type="button" style="flex:1;justify-content:center;font-size:11.5px;">🖼️ 詳細・試引</button>
        <button class="btn-pill-secondary d-cov" type="button" style="font-size:11.5px;">🎨 表紙</button>
        <button class="btn-pill-secondary d-dup" type="button" style="font-size:11.5px;">📋 複製</button>
        <button class="btn-pill-secondary d-edt" type="button" style="font-size:11.5px;">✏️ 編集</button>
      </div>
    `;

    card.querySelector(".d-up").addEventListener("click", () => {
      if (state.deckSort !== "manual") {
        state.decks = getOrderedDecks();
        state.deckSort = "manual";
        if ($("deckSortSelect")) $("deckSortSelect").value = "manual";
      }
      state.deckPriorityManual = true;
      const realIdx = state.decks.findIndex((d) => d.id === deck.id);
      if (realIdx > 0) { const [m] = state.decks.splice(realIdx, 1); state.decks.splice(realIdx - 1, 0, m); saveState(); renderDecksTab(); }
    });
    card.querySelector(".d-dn").addEventListener("click", () => {
      if (state.deckSort !== "manual") {
        state.decks = getOrderedDecks();
        state.deckSort = "manual";
        if ($("deckSortSelect")) $("deckSortSelect").value = "manual";
      }
      state.deckPriorityManual = true;
      const realIdx = state.decks.findIndex((d) => d.id === deck.id);
      if (realIdx < state.decks.length - 1) { const [m] = state.decks.splice(realIdx, 1); state.decks.splice(realIdx + 1, 0, m); saveState(); renderDecksTab(); }
    });
    card.querySelector(".d-btl").addEventListener("click", () => {
      if (typeof window.openBattleLobby === "function") window.openBattleLobby(deck.name);
      else showToast("対戦モジュール読み込み中です");
    });
    card.querySelector(".d-det").addEventListener("click", () => openDeckDetailModal(deck.id));
    card.querySelector(".d-cov").addEventListener("click", () => openDeckCoverPicker(deck.id));
    card.querySelector(".d-dup").addEventListener("click", () => {
      const newDeck = { id: "deck_" + Date.now(), name: `${deck.name} (コピー)`, createdDate: todayIsoDate(), createdAt: Date.now(), coverCard: deck.coverCard ? { ...deck.coverCard } : null, cards: deckCards.map((c) => ({ ...c })) };
      state.decks.push(newDeck);
      selectedCarouselDeckId = newDeck.id;
      saveState(); renderAll(); showToast("デッキを複製し、使用中枚数を更新しました");
    });
    card.querySelector(".d-edt").addEventListener("click", () => openDeckModal(deck.id));
    container.appendChild(card);

    requestAnimationFrame(() => {
      const activeCase = carousel.querySelector(".deck-case-card.is-active");
      if (activeCase && typeof activeCase.scrollIntoView === "function") {
        activeCase.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  }

  /* 同名・同一スロットのカードを1枠にまとめる */
  function consolidateDeckCardsList(cardsArray, preserveBlank = false) {
    const result = [];
    const byKey = new Map();
    (cardsArray || []).forEach((item) => {
      if (!item) return;
      const cnt = Math.max(0, Number(item.count) || 0);
      if (cnt <= 0) return;
      const rawName = String(item.name || "").trim();
      if (!rawName && !item.packId) {
        if (preserveBlank) result.push({ ...item, count: cnt });
        return;
      }
      const key = (item.packId && item.slotNum)
        ? `slot:${item.packId}__${Number(item.slotNum)}`
        : `name:${normalizeCardKey(rawName)}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.count += cnt;
      } else {
        const copy = { ...item, count: cnt };
        byKey.set(key, copy);
        result.push(copy);
      }
    });
    return result;
  }

  function openDeckModal(deckId = null) {
    editingDeckId = deckId;
    const delBtn = $("deleteDeckBtn");
    if (deckId) {
      const d = state.decks.find((x) => x.id === deckId);
      if (!d) return;
      if ($("deckModalTitle")) $("deckModalTitle").textContent = "✏️ デッキを編集";
      if ($("deckNameInput")) $("deckNameInput").value = d.name || "";
      if ($("deckCreatedDateInput")) $("deckCreatedDateInput").value = d.createdDate || todayIsoDate();
      tempDeckCards = consolidateDeckCardsList((d.cards || []).map((c) => ({ ...c })), false);
      if (delBtn) delBtn.style.display = "inline-block";
    } else {
      if ($("deckModalTitle")) $("deckModalTitle").textContent = "＋ 新しいデッキ";
      if ($("deckNameInput")) $("deckNameInput").value = "";
      if ($("deckCreatedDateInput")) $("deckCreatedDateInput").value = todayIsoDate();
      tempDeckCards = [];
      if (delBtn) delBtn.style.display = "none";
    }
    renderDeckCardsEditor();
    if ($("deckModal")) $("deckModal").classList.add("is-open");
  }

  function updateDeckEditorStats() {
    const sum = tempDeckCards.reduce((a, x) => a + (Number(x.count) || 0), 0);
    if ($("deckTotalBadge")) $("deckTotalBadge").textContent = sum;

    const alloc = computeTempDeckAllocations();
    const shortBadge = $("deckEditorShortBadge");
    if (shortBadge) {
      if (alloc.totalShort > 0) {
        shortBadge.textContent = `不足 ${alloc.totalShort}枚`;
        shortBadge.style.background = "var(--accent-red-soft)";
        shortBadge.style.color = "var(--accent-red)";
      } else {
        shortBadge.textContent = "在庫OK";
        shortBadge.style.background = "var(--accent-green-soft)";
        shortBadge.style.color = "var(--accent-green-dark)";
      }
    }

    document.querySelectorAll("#deckCardsEditorList .dk-stock-info").forEach((el) => {
      const idx = Number(el.dataset.idx);
      const it = alloc.items[idx];
      if (!it) return;
      if (it.foundInBinder) {
        const statusPill = it.short > 0
          ? `<span class="deck-editor-short-pill">不足${it.short}</span>`
          : `<span class="deck-editor-ok-pill">残${it.remainingAfterRow}</span>`;
        el.innerHTML = `<span>所持${it.owned} / 他使用${it.otherUsed} / 空き${it.availBeforeRow}</span>${statusPill}`;
      } else {
        const statusPill = it.short > 0 ? `<span class="deck-editor-short-pill">不足${it.short}</span>` : "";
        el.innerHTML = `<span>図鑑未登録</span>${statusPill}`;
      }
    });

    const { counts, warnings } = analyzeDeckStatsAndRules(tempDeckCards);
    if ($("deckEditorRatioBar")) {
      updateDeckRatioBarEl($("deckEditorRatioBar"), counts, $("deckEditorRatioLegend"));
    }
    if ($("deckEditorBreakdownBar")) {
      $("deckEditorBreakdownBar").innerHTML = renderBreakdownGridHtml(counts);
    }
    const warnBox = $("deckRuleWarningBox");
    if (warnBox) {
      if (warnings.length > 0) {
        warnBox.style.display = "block";
        warnBox.innerHTML = warnings.map((w) => `<div>${escapeHtml(w)}</div>`).join("");
      } else {
        warnBox.style.display = "none";
      }
    }
  }

  function renderDeckCardsEditor() {
    const list = $("deckCardsEditorList");
    if (!list) return;
    tempDeckCards = consolidateDeckCardsList(tempDeckCards, true);
    list.innerHTML = tempDeckCards.map((c, idx) => {
      const info = findCardInBinder(c);
      if (info && !c.packId) { c.packId = info.packId; c.slotNum = info.slotNum; }
      const pUrl = info ? info.photoUrl : "";
      return `
        <div style="display:flex;align-items:center;gap:4px;background:#f8fafc;padding:5px 6px;border-radius:9px;border:1px solid var(--border-light);">
          <div style="display:flex;flex-direction:column;gap:2px;flex-shrink:0;">
            <button type="button" class="mini-round-btn dk-up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} style="width:20px;height:18px;font-size:10px;">↑</button>
            <button type="button" class="mini-round-btn dk-dn" data-idx="${idx}" ${idx === tempDeckCards.length - 1 ? "disabled" : ""} style="width:20px;height:18px;font-size:10px;">↓</button>
          </div>
          <div style="width:26px;aspect-ratio:63/88;border-radius:3px;overflow:hidden;background:#e2e8f0;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;">
            ${pUrl ? `<img src="${pUrl}" style="width:100%;height:100%;object-fit:cover;" />` : `🃏`}
          </div>
          <div style="flex:1;min-width:0;">
            <input type="text" class="form-control dk-nm" data-idx="${idx}" value="${escapeHtml(c.name)}" style="padding:5px 7px;font-size:12px;" />
            <div class="dk-stock-info deck-editor-stock-line" data-idx="${idx}"></div>
          </div>
          <div style="display:flex;align-items:center;gap:2px;flex-shrink:0;">
            <button type="button" class="mini-step-btn dk-minus" data-idx="${idx}" style="width:22px;height:22px;font-size:12px;">−</button>
            <input type="number" class="form-control dk-ct" data-idx="${idx}" value="${c.count}" min="1" max="60" style="width:38px;padding:4px 1px;text-align:center;font-size:12px;font-weight:900;" />
            <button type="button" class="mini-step-btn plus dk-plus" data-idx="${idx}" style="width:22px;height:22px;font-size:12px;">＋</button>
          </div>
          <button type="button" class="modal-close-x dk-rm" data-idx="${idx}" style="width:22px;height:22px;font-size:10px;flex-shrink:0;">✕</button>
        </div>
      `;
    }).join("");
    updateDeckEditorStats();

    list.querySelectorAll(".dk-up").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.dataset.idx);
      if (i > 0) { const [m] = tempDeckCards.splice(i, 1); tempDeckCards.splice(i - 1, 0, m); renderDeckCardsEditor(); }
    }));
    list.querySelectorAll(".dk-dn").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.dataset.idx);
      if (i < tempDeckCards.length - 1) { const [m] = tempDeckCards.splice(i, 1); tempDeckCards.splice(i + 1, 0, m); renderDeckCardsEditor(); }
    }));
    list.querySelectorAll(".dk-nm").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.idx);
        tempDeckCards[idx].name = e.target.value;
        const linked = findCardInBinder({ name: e.target.value });
        if (linked) { tempDeckCards[idx].packId = linked.packId; tempDeckCards[idx].slotNum = linked.slotNum; }
        else { tempDeckCards[idx].packId = null; tempDeckCards[idx].slotNum = null; }
        updateDeckEditorStats();
      });
      inp.addEventListener("change", () => {
        const beforeLen = tempDeckCards.length;
        const consolidated = consolidateDeckCardsList(tempDeckCards, true);
        if (consolidated.length !== beforeLen) {
          tempDeckCards = consolidated;
          renderDeckCardsEditor();
        }
      });
    });
    list.querySelectorAll(".dk-ct").forEach((inp) => inp.addEventListener("input", (e) => {
      tempDeckCards[Number(e.target.dataset.idx)].count = Math.max(1, Number(e.target.value) || 1);
      updateDeckEditorStats();
    }));
    list.querySelectorAll(".dk-minus").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.dataset.idx);
      const item = tempDeckCards[i];
      if (!item) return;
      if ((Number(item.count) || 1) <= 1) tempDeckCards.splice(i, 1);
      else item.count = (Number(item.count) || 1) - 1;
      renderDeckCardsEditor();
    }));
    list.querySelectorAll(".dk-plus").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.dataset.idx);
      const item = tempDeckCards[i];
      if (!item) return;
      item.count = (Number(item.count) || 0) + 1;
      renderDeckCardsEditor();
    }));
    list.querySelectorAll(".dk-rm").forEach((btn) => btn.addEventListener("click", () => {
      tempDeckCards.splice(Number(btn.dataset.idx), 1); renderDeckCardsEditor();
    }));
  }

  function parseRecipeAndLinkBinder(raw) {
    String(raw || "").split(/\r?\n/).forEach((line) => {
      const clean = line.trim(); if (!clean) return;
      let count = 1, name = clean;
      const m1 = clean.match(/^(\d+)\s*[枚xX×]?\s+(.+)$/), m2 = clean.match(/^(.+?)\s*[xX×]?\s*(\d+)\s*枚?$/);
      if (m1) { count = Number(m1[1]) || 1; name = m1[2].trim(); }
      else if (m2) { name = m2[1].trim(); count = Number(m2[2]) || 1; }
      if (!name) return;

      const linked = findCardInBinder({ name });
      const ex = tempDeckCards.find((c) => {
        if (linked && c.packId && String(linked.packId) === String(c.packId) && Number(linked.slotNum) === Number(c.slotNum)) return true;
        return normalizeCardKey(c.name) === normalizeCardKey(name);
      });
      if (ex) { ex.count += count; if (!ex.packId && linked) { ex.packId = linked.packId; ex.slotNum = linked.slotNum; } }
      else tempDeckCards.push({ name, count, packId: linked ? linked.packId : null, slotNum: linked ? linked.slotNum : null });
    });
  }

  /* ================= ポケポケ風・デッキ詳細シート ================= */
  function openDeckDetailModal(deckId) {
    const deck = state.decks.find((d) => d.id === deckId);
    if (!deck) return;
    activeDetailDeckId = deckId;
    const basis = $("deckCheckBasisSelect") ? $("deckCheckBasisSelect").value : "available";
    const deckCards = Array.isArray(deck.cards) ? deck.cards : [];

    if ($("pdsDeckTitleBar")) $("pdsDeckTitleBar").textContent = deck.name;
    if ($("pdsDateChip")) $("pdsDateChip").textContent = deck.createdDate ? `📅 ${deck.createdDate}` : "";

    const seqAlloc = computeSequentialDeckAllocations();
    const alloc = seqAlloc.get(deck.id);
    const missingLines = [];

    if (basis === "available" && alloc) {
      deckZoomCards = alloc.items.map((it, i) => {
        const rawDc = deckCards[i] || {};
        return { ...it, packId: rawDc.packId || null, slotNum: rawDc.slotNum || null };
      });
    } else {
      deckZoomCards = deckCards.map((dc) => {
        const info = findCardInBinder(dc), have = info ? info.qty : 0, short = Math.max(0, dc.count - have);
        return {
          name: dc.name, count: dc.count, short, have,
          packId: dc.packId || (info ? info.packId : null),
          slotNum: dc.slotNum || (info ? info.slotNum : null),
          photoUrl: info ? info.photoUrl : "", type: info ? info.type : "草", rarity: info ? info.rarity : "C"
        };
      });
    }

    // 同名・同一IDカードを1枠に統合して表示
    const groupedMap = new Map();
    const groupedList = [];
    deckZoomCards.forEach((c) => {
      const gKey = (c.packId && c.slotNum)
        ? `slot:${c.packId}__${Number(c.slotNum)}`
        : `name:${normalizeCardKey(c.name)}`;
      const prev = groupedMap.get(gKey);
      if (prev) {
        prev.count += Number(c.count) || 0;
        prev.short += Number(c.short) || 0;
      } else {
        const entry = { ...c, gKey, count: Number(c.count) || 0, short: Number(c.short) || 0 };
        groupedMap.set(gKey, entry);
        groupedList.push(entry);
      }
    });
    deckZoomCards = groupedList;
    deckZoomCards.forEach((it) => { if (it.short > 0) missingLines.push(`${it.short} ${it.name}`); });

    const totalDeckCards = deckZoomCards.reduce((sum, c) => sum + c.count, 0);
    if ($("pdsCountPill")) $("pdsCountPill").textContent = `🃏 ${totalDeckCards}/60`;

    const battleMeta = loadBattleCardsData();
    const configuredNames = buildConfiguredNameSet(battleMeta);
    const coverInfo = resolveDeckCoverCard(deck);
    const boxEl = $("pdsDeckBoxArt");
    if (boxEl) {
      if (coverInfo && coverInfo.photoUrl) boxEl.innerHTML = `<img src="${coverInfo.photoUrl}" alt="" />`;
      else if (deckZoomCards.length > 0) boxEl.innerHTML = `<span style="font-size:26px;">${(TYPE_META[deckZoomCards[0].type] || TYPE_META["草"]).icon}</span>`;
      else boxEl.innerHTML = `🃏`;
    }

    const gridHtml = deckZoomCards.map((c, groupIdx) => {
      const meta = TYPE_META[c.type] || TYPE_META["草"];
      const isShort = c.short > 0;
      const isConfigured = isDeckCardBattleConfigured(c, c, battleMeta, configuredNames);
      return `
        <div class="pds-tile-wrap">
          <div class="pds-card-tile${isShort ? " is-short" : ""}" data-gidx="${groupIdx}">
            ${c.photoUrl
              ? `<img src="${c.photoUrl}" alt="${escapeHtml(c.name)}" loading="lazy" />`
              : `<div class="pds-card-fallback" style="background:${meta.tint};">
                   <div style="font-weight:900;font-size:10px;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.name)}</div>
                   <div style="font-size:26px;margin:auto 0;">${meta.icon}</div>
                   <div style="font-size:9px;font-weight:800;color:#475569;">${escapeHtml(c.type)}</div>
                 </div>`}
            ${!isConfigured ? `<span class="badge-spec-unset">! 未設定</span>` : ""}
            ${isShort ? `<span class="pds-short-tag">不足${c.short}</span>` : ""}
            <span class="pds-qty-pill">×${c.count}</span>
          </div>
          <div class="pds-tile-controls">
            <button type="button" class="pds-ctrl-btn pds-dec" data-gidx="${groupIdx}" title="1枚減らす">−</button>
            <span style="font-size:11px;font-weight:900;color:#1e293b;">${c.count}枚</span>
            <button type="button" class="pds-ctrl-btn pds-inc" data-gidx="${groupIdx}" title="1枚増やす">＋</button>
            <button type="button" class="pds-ctrl-btn is-del pds-del" data-gidx="${groupIdx}" title="デッキから削除">✕</button>
          </div>
        </div>
      `;
    }).join("");

    const { counts } = analyzeDeckStatsAndRules(deckCards);
    const records = loadDeckRecords();
    const recLabel = formatDeckRecordLabel(deck.id, records);
    const allCardsText = deckZoomCards.map((c) => `${c.count} ${c.name}`).join("\n");
    const body = $("pdsScrollBody");
    if (body) {
      body.innerHTML = `
        <div style="font-size:11.5px;font-weight:800;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:5px 10px;margin-bottom:8px;">🏆 ${escapeHtml(recLabel)}</div>
        ${renderDeckRatioBarHtml(counts)}
        <div class="deck-breakdown-bar">${renderBreakdownGridHtml(counts)}</div>
        <div class="pds-card-grid-3">${gridHtml}</div>
        <div style="background:#fff;border:1px solid var(--border-light);border-radius:14px;padding:11px;margin-bottom:10px;box-shadow:var(--shadow-card);">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <span style="font-size:12px;font-weight:900;">📝 デッキ中身（文字リスト・計${totalDeckCards}枚）</span>
            <button id="copyAllDeckTextBtn" class="btn-pill-secondary" type="button" style="padding:3px 10px;font-size:11px;">📋 全文コピー</button>
          </div>
          <pre style="margin:0;font-family:inherit;font-size:12px;line-height:1.55;white-space:pre-wrap;max-height:140px;overflow-y:auto;color:var(--text-primary);">${escapeHtml(allCardsText || "カードが登録されていません")}</pre>
        </div>
        <button id="copyMissingBtn" class="btn-save-solid" type="button">📋 不足リストをコピー (${missingLines.length}種)</button>
      `;

      body.querySelectorAll(".pds-card-tile").forEach((el) => el.addEventListener("click", () => openDeckZoomAt(Number(el.dataset.gidx))));
      const mutateDeckGroupCount = (groupIdx, mode) => {
        const targetGroup = deckZoomCards[groupIdx];
        if (!targetGroup) return;
        deck.cards = consolidateDeckCardsList(deck.cards, false);
        const matchIdx = deck.cards.findIndex((dc) => {
          const k = (dc.packId && dc.slotNum)
            ? `slot:${dc.packId}__${Number(dc.slotNum)}`
            : `name:${normalizeCardKey(dc.name)}`;
          return k === targetGroup.gKey;
        });
        if (matchIdx < 0) return;
        if (mode === "del") {
          deck.cards.splice(matchIdx, 1);
        } else if (mode === "dec") {
          if ((Number(deck.cards[matchIdx].count) || 1) <= 1) deck.cards.splice(matchIdx, 1);
          else deck.cards[matchIdx].count -= 1;
        } else if (mode === "inc") {
          deck.cards[matchIdx].count = (Number(deck.cards[matchIdx].count) || 0) + 1;
        }
        syncAllDecksInUseCounts();
        saveState();
        renderAll();
      };
      body.querySelectorAll(".pds-dec").forEach((btn) => btn.addEventListener("click", () => mutateDeckGroupCount(Number(btn.dataset.gidx), "dec")));
      body.querySelectorAll(".pds-inc").forEach((btn) => btn.addEventListener("click", () => mutateDeckGroupCount(Number(btn.dataset.gidx), "inc")));
      body.querySelectorAll(".pds-del").forEach((btn) => btn.addEventListener("click", () => mutateDeckGroupCount(Number(btn.dataset.gidx), "del")));
      const copyAll = body.querySelector("#copyAllDeckTextBtn");
      if (copyAll) copyAll.addEventListener("click", () => copyTextToClipboard(allCardsText, "デッキの文字リストをコピーしました"));
      const copyMiss = body.querySelector("#copyMissingBtn");
      if (copyMiss) copyMiss.addEventListener("click", () => {
        const txt = missingLines.length > 0 ? missingLines.join("\n") : "不足カードはありません！";
        copyTextToClipboard(txt, "不足リストをコピーしました");
      });
    }
    if ($("pocketDeckSheet")) $("pocketDeckSheet").classList.add("is-open");
  }

  /* ================= 初手7枚ドローテスト ================= */
  function startDrawTestForDeck(deckId) {
    const deck = state.decks.find((d) => d.id === deckId);
    if (!deck) return;
    const pool = [];
    (deck.cards || []).forEach((dc) => {
      const info = findCardInBinder(dc);
      const cnt = Math.max(0, Number(dc.count) || 0);
      for (let i = 0; i < cnt; i++) {
        pool.push({
          name: dc.name,
          type: info ? info.type : (/エネルギー/.test(dc.name || "") ? "エネルギー" : "草"),
          photoUrl: info ? info.photoUrl : ""
        });
      }
    });
    if (pool.length === 0) return showToast("デッキにカードが入っていません");

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    drawTestDeckPool = pool;
    drawTestDrawnCount = Math.min(7, pool.length);
    renderDrawTestHand();
    if ($("drawTestModal")) $("drawTestModal").classList.add("is-open");
  }

  function renderDrawTestHand() {
    const hand = drawTestDeckPool.slice(0, drawTestDrawnCount);
    const hasPokemon = hand.some((c) => POKEMON_TYPES.includes(c.type));
    const banner = $("drawTestStatusBanner");
    if (banner) {
      if (hasPokemon) {
        banner.style.background = "var(--accent-green-soft)";
        banner.style.color = "var(--accent-green-dark)";
        banner.textContent = `✅ ポケモンあり（現在 ${hand.length}枚 ／ 山札残り ${Math.max(0, drawTestDeckPool.length - hand.length)}枚）`;
      } else {
        banner.style.background = "var(--accent-red-soft)";
        banner.style.color = "var(--accent-red)";
        banner.textContent = `⚠️ ポケモンなし・マリガン対象（現在 ${hand.length}枚）`;
      }
    }

    const grid = $("drawTestHandGrid");
    if (!grid) return;
    grid.innerHTML = hand.map((c) => {
      const meta = TYPE_META[c.type] || TYPE_META["草"];
      return `
        <div style="aspect-ratio:63/88;border-radius:7px;overflow:hidden;border:2px solid ${meta.border};background:${meta.tint};display:flex;flex-direction:column;justify-content:space-between;padding:4px;text-align:center;position:relative;">
          ${c.photoUrl
            ? `<img src="${c.photoUrl}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;" />`
            : `<div style="font-size:8.5px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.name)}</div>
               <div style="font-size:18px;margin:auto 0;">${meta.icon}</div>
               <div style="font-size:8px;font-weight:800;color:#475569;">${escapeHtml(c.type)}</div>`}
        </div>
      `;
    }).join("");
  }

  /* ================= デッキ拡大＆ピンチズーム ================= */
  function renderDeckZoomCard(item) {
    if (!item) return `<div class="deck-zoom-card-box" style="opacity:0;"></div>`;
    const meta = TYPE_META[item.type] || TYPE_META["草"];
    if (item.photoUrl) return `<div class="deck-zoom-card-box"><img src="${item.photoUrl}" /></div>`;
    return `
      <div class="deck-zoom-card-box" style="background:${meta.tint};padding:16px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="font-weight:900;font-size:16px;">${escapeHtml(item.name)}</div>
        <div style="font-size:52px;text-align:center;margin:auto 0;">${meta.icon}</div>
        <div style="font-weight:800;font-size:13px;text-align:right;">必要 ${item.count}枚</div>
      </div>
    `;
  }
  function openDeckZoomAt(idx) {
    if (deckZoomCards.length === 0) return;
    deckZoomIdx = Math.max(0, Math.min(deckZoomCards.length - 1, idx));
    dzScale = 1; dzPanX = 0; dzPanY = 0;
    if ($("deckZoomLabel")) $("deckZoomLabel").textContent = `${deckZoomCards[deckZoomIdx].name} (${deckZoomIdx + 1}/${deckZoomCards.length})`;
    if ($("dzSlidePrev")) $("dzSlidePrev").innerHTML = renderDeckZoomCard(deckZoomCards[deckZoomIdx - 1] || null);
    if ($("dzSlideCurr")) $("dzSlideCurr").innerHTML = renderDeckZoomCard(deckZoomCards[deckZoomIdx]);
    if ($("dzSlideNext")) $("dzSlideNext").innerHTML = renderDeckZoomCard(deckZoomCards[deckZoomIdx + 1] || null);
    const tr = $("deckZoomTrack");
    if (tr) { tr.style.transition = "none"; tr.style.transform = "translate3d(-33.333333%, 0, 0)"; }
    if ($("deckZoomOverlay")) $("deckZoomOverlay").classList.add("is-open");
    requestAnimationFrame(() => preloadDeckZoomNeighbors(deckZoomIdx));
  }
  function applyDeckZoomTransform() {
    const box = document.querySelector("#dzSlideCurr .deck-zoom-card-box");
    if (box) box.style.transform = `translate3d(${dzPanX}px, ${dzPanY}px, 0) scale(${dzScale})`;
    if ($("resetDeckZoomBtn")) $("resetDeckZoomBtn").textContent = `${dzScale.toFixed(1)}x`;
  }

  function syncPackColorPreview() {
    const useCustom = Boolean($("packUseCustomColorChk") && $("packUseCustomColorChk").checked);
    const customBg = $("packCustomColorInput") ? $("packCustomColorInput").value : "#2563eb";
    const customTxt = $("packCustomTextColorInput") ? $("packCustomTextColorInput").value : "#ffffff";
    const previewStyle = resolvePackBadgeStyle({
      theme: selectedPackTheme,
      customColor: useCustom ? customBg : "",
      customTextColor: useCustom ? customTxt : "#ffffff"
    });
    const badge = $("packColorPreviewBadge");
    if (badge) {
      badge.style.background = previewStyle.bg;
      badge.style.color = previewStyle.color;
    }
    const nameTxt = ($("packNameInput") && $("packNameInput").value.trim()) ? $("packNameInput").value.trim() : "サンプルパック";
    if ($("packColorPreviewText")) $("packColorPreviewText").textContent = nameTxt;
    document.querySelectorAll("#packThemeSwatches .pack-color-swatch").forEach((sw) => {
      sw.classList.toggle("is-selected", !useCustom && sw.dataset.theme === selectedPackTheme);
    });
  }

  /* ================= パック設定・検索シート ================= */
  function openPackModal(packId = null) {
    refreshRegulationSelectOptions();
    editingPackId = packId;
    const delBtn = $("deletePackBtn");
    if (packId) {
      const p = state.packs.find((x) => x.id === packId);
      if (!p) return;
      if ($("packModalTitle")) $("packModalTitle").textContent = "⚙️ パック編集";
      if ($("packNameInput")) $("packNameInput").value = p.name;
      if ($("packCodeInput")) $("packCodeInput").value = p.code || "";
      if ($("packReleaseDateInput")) $("packReleaseDateInput").value = p.releaseDate || "2026-09-16";
      if ($("packDefaultRegSelect")) $("packDefaultRegSelect").value = p.defaultReg || "I";
      if ($("packRegularTotalInput")) $("packRegularTotalInput").value = p.regularTotal || p.total;
      if ($("packTotalInput")) $("packTotalInput").value = p.total;
      selectedPackTheme = PACK_THEMES[p.theme] ? p.theme : "purple";
      const hasCustom = Boolean(p.customColor && /^#[0-9a-fA-F]{6}$/.test(p.customColor));
      if ($("packUseCustomColorChk")) $("packUseCustomColorChk").checked = hasCustom;
      if ($("packCustomColorInput")) $("packCustomColorInput").value = hasCustom ? p.customColor : "#2563eb";
      if ($("packCustomTextColorInput")) $("packCustomTextColorInput").value = (hasCustom && p.customTextColor) ? p.customTextColor : "#ffffff";
      if (delBtn) delBtn.style.display = "inline-block";
    } else {
      if ($("packModalTitle")) $("packModalTitle").textContent = "＋ 新しいパック";
      if ($("packNameInput")) $("packNameInput").value = "";
      if ($("packCodeInput")) $("packCodeInput").value = "";
      if ($("packDefaultRegSelect")) $("packDefaultRegSelect").value = (state.regulations && state.regulations[0]) || "J";
      if ($("packRegularTotalInput")) $("packRegularTotalInput").value = 63;
      if ($("packTotalInput")) $("packTotalInput").value = 92;
      selectedPackTheme = "blue";
      if ($("packUseCustomColorChk")) $("packUseCustomColorChk").checked = false;
      if ($("packCustomColorInput")) $("packCustomColorInput").value = "#2563eb";
      if ($("packCustomTextColorInput")) $("packCustomTextColorInput").value = "#ffffff";
      if (delBtn) delBtn.style.display = "none";
    }
    syncPackColorPreview();
    if ($("packModal")) $("packModal").classList.add("is-open");
  }

  function rebuildPocketRegPills() {
    const regGrid = $("pocketRegGrid");
    if (!regGrid) return;
    regGrid.innerHTML = "";
    (state.regulations || DEFAULT_REGULATIONS).forEach((rg) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "pocket-choice-pill"; btn.dataset.val = rg;
      btn.innerHTML = `<span>🏷️</span><span>レギュ ${escapeHtml(rg)}</span>`;
      btn.addEventListener("click", () => {
        if (filterState.regulations.has(rg)) filterState.regulations.delete(rg); else filterState.regulations.add(rg);
        syncPocketSearchSheetUI();
      });
      regGrid.appendChild(btn);
    });
  }

  function initPocketSearchPills() {
    const typeGrid = $("pocketTypeGrid"), trainerGrid = $("pocketTrainerGrid"), statusGrid = $("pocketStatusGrid");
    if (typeGrid) {
      POKEMON_TYPES.forEach((t) => {
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "pocket-choice-pill"; btn.dataset.val = t;
        btn.innerHTML = `<span>${TYPE_META[t].icon}</span><span>${t}</span>`;
        btn.addEventListener("click", () => { if (filterState.types.has(t)) filterState.types.delete(t); else filterState.types.add(t); syncPocketSearchSheetUI(); });
        typeGrid.appendChild(btn);
      });
    }
    if (trainerGrid) {
      TRAINER_TYPES.forEach((t) => {
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "pocket-choice-pill"; btn.dataset.val = t;
        btn.innerHTML = `<span>${TYPE_META[t].icon}</span><span>${t}</span>`;
        btn.addEventListener("click", () => { if (filterState.trainers.has(t)) filterState.trainers.delete(t); else filterState.trainers.add(t); syncPocketSearchSheetUI(); });
        trainerGrid.appendChild(btn);
      });
    }
    rebuildPocketRegPills();
    if (statusGrid) {
      STATUS_PILL_OPTIONS.forEach((st) => {
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "pocket-choice-pill"; btn.dataset.val = st.id;
        btn.innerHTML = `<span>${st.icon}</span><span>${st.label}</span>`;
        btn.addEventListener("click", () => { if (filterState.statuses.has(st.id)) filterState.statuses.delete(st.id); else filterState.statuses.add(st.id); syncPocketSearchSheetUI(); });
        statusGrid.appendChild(btn);
      });
    }
  }

  function syncPocketSearchSheetUI() {
    document.querySelectorAll("#pocketTypeGrid .pocket-choice-pill").forEach((b) => b.classList.toggle("is-selected", filterState.types.has(b.dataset.val)));
    document.querySelectorAll("#pocketTrainerGrid .pocket-choice-pill").forEach((b) => b.classList.toggle("is-selected", filterState.trainers.has(b.dataset.val)));
    document.querySelectorAll("#pocketRegGrid .pocket-choice-pill").forEach((b) => b.classList.toggle("is-selected", filterState.regulations.has(b.dataset.val)));
    document.querySelectorAll("#pocketStatusGrid .pocket-choice-pill").forEach((b) => b.classList.toggle("is-selected", filterState.statuses.has(b.dataset.val)));
    if ($("pocketTypeCountBadge")) $("pocketTypeCountBadge").textContent = filterState.types.size === 0 ? "すべて" : `${filterState.types.size}件選択`;
    if ($("pocketTrainerCountBadge")) $("pocketTrainerCountBadge").textContent = filterState.trainers.size === 0 ? "すべて" : `${filterState.trainers.size}件選択`;
    if ($("pocketRegCountBadge")) $("pocketRegCountBadge").textContent = filterState.regulations.size === 0 ? "すべて" : `${filterState.regulations.size}件選択`;
    if ($("pocketStatusCountBadge")) $("pocketStatusCountBadge").textContent = filterState.statuses.size === 0 ? "すべて" : `${filterState.statuses.size}件選択`;
  }

  function escapeHtml(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  let toastTimer = null;
  function showToast(msg) {
    const el = $("toastBanner");
    if (!el) return;
    el.textContent = msg; el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
  }

  // パック写真移行プルダウンを更新（各パックの登録写真数つき）
  function refreshPackPhotoSelect() {
    const sel = $("packPhotoExportSelect");
    if (!sel) return;
    const prevVal = sel.value;
    const packs = (typeof getSortedPacks === "function") ? getSortedPacks() : (state.packs || []);
    sel.innerHTML = packs.map((p) => {
      let pCnt = 0;
      for (let s = 1; s <= (p.total || 0); s++) {
        if (photoCache.get(getPhotoKey(p.id, s))) pCnt++;
      }
      return `<option value="${escapeHtml(String(p.id))}">${escapeHtml(p.name)}（写真 ${pCnt}枚）</option>`;
    }).join("");
    if (prevVal && packs.some((p) => String(p.id) === prevVal)) {
      sel.value = prevVal;
    }
  }

  // photoCache内のURL（blob: または data:）をBase64データURLへ変換
  async function photoUrlToDataUrl(url) {
    if (!url) return "";
    if (url.startsWith("data:")) return url;
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }

  /* ================= ディスプレイボード（観賞用ボード） ================= */
  function resolveDisplaySlotCard(slotItem) {
    if (!slotItem) return null;
    if (slotItem.packId && slotItem.slotNum) {
      const p = state.packs.find((x) => x.id === slotItem.packId);
      if (p) {
        const c = p.cards[slotItem.slotNum] || p.cards[String(slotItem.slotNum)];
        const pUrl = photoCache.get(getPhotoKey(p.id, Number(slotItem.slotNum))) || "";
        return {
          packId: p.id,
          slotNum: Number(slotItem.slotNum),
          name: (c && c.name) || slotItem.name || `#${formatSlotNum(slotItem.slotNum)}`,
          type: (c && c.type) || slotItem.type || "草",
          photoUrl: pUrl
        };
      }
    }
    const found = findCardInBinder(slotItem);
    if (found) return found;
    return { name: slotItem.name || "カード", type: slotItem.type || "草", photoUrl: "" };
  }

  function renderDisplayBoardTab() {
    state.displayBoard = normalizeDisplayBoard(state.displayBoard);
    const db = state.displayBoard;

    document.querySelectorAll(".display-count-btn").forEach((btn) => {
      const isAct = Number(btn.dataset.slots) === db.slotCount;
      btn.style.background = isAct ? "var(--accent-green-soft)" : "";
      btn.style.color = isAct ? "var(--accent-green-dark)" : "";
      btn.style.borderColor = isAct ? "var(--accent-green)" : "";
    });
    document.querySelectorAll("#displayThemePills .display-theme-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.theme === db.theme);
    });

    const stage = $("displayBoardStage");
    if (!stage) return;
    stage.className = `display-stage theme-${db.theme} has-${db.slotCount}`;
    let html = "";
    for (let i = 0; i < db.slotCount; i++) {
      const card = resolveDisplaySlotCard(db.slots[i]);
      if (card) {
        const meta = TYPE_META[card.type] || TYPE_META["草"];
        html += `
          <div class="display-card-slot" data-dslot="${i}" title="タップしてカードを変更">
            <div class="display-card-inner">
              ${card.photoUrl
                ? `<img src="${card.photoUrl}" alt="${escapeHtml(card.name)}" />`
                : `<span style="font-size:30px;">${meta.icon}</span>`}
              <div class="display-card-label">${escapeHtml(card.name)}</div>
            </div>
          </div>
        `;
      } else {
        html += `
          <div class="display-card-slot" data-dslot="${i}" title="タップしてカードを選ぶ">
            <div class="display-card-inner" style="background:rgba(255,255,255,0.12);border:1.5px dashed rgba(255,255,255,0.55);">
              <span style="font-size:24px;opacity:0.9;">＋</span>
              <span style="font-size:10px;font-weight:800;margin-top:4px;opacity:0.9;">枠${i + 1}を選択</span>
            </div>
          </div>
        `;
      }
    }
    stage.innerHTML = html;
    stage.querySelectorAll(".display-card-slot").forEach((el) => {
      el.addEventListener("click", () => openDisplaySlotPicker(Number(el.dataset.dslot)));
    });
  }

  function renderDisplayPickerGrid() {
    const grid = $("displayPickerGrid");
    if (!grid) return;
    const q = normalizeCardKey($("displayPickerSearchInput") ? $("displayPickerSearchInput").value : "");
    const scope = $("displayPickerScopeSelect") ? $("displayPickerScopeSelect").value : "all";

    const deckKeys = new Set();
    (state.decks || []).forEach((d) => {
      (d.cards || []).forEach((dc) => {
        if (dc.packId && dc.slotNum) deckKeys.add(`${dc.packId}__${Number(dc.slotNum)}`);
        if (dc.name) deckKeys.add(`name:${normalizeCardKey(dc.name)}`);
      });
    });

    const candidates = [];
    const seenKeys = new Set();
    (state.packs || []).forEach((p) => {
      for (let s = 1; s <= p.total; s++) {
        const c = p.cards[s] || p.cards[String(s)];
        const pUrl = photoCache.get(getPhotoKey(p.id, s)) || "";
        if (!c && !pUrl) continue;
        const qty = c ? Number(c.qty) || 0 : 0;
        const name = (c && c.name) ? c.name : `${p.code || ""} #${formatSlotNum(s)}`;
        const nk = normalizeCardKey(name);
        const slotKey = `${p.id}__${s}`;
        const inDeck = deckKeys.has(slotKey) || (nk && deckKeys.has(`name:${nk}`));

        if (scope === "owned" && qty <= 0) continue;
        if (scope === "decks" && !inDeck) continue;
        if (q && !nk.includes(q)) continue;
        if (seenKeys.has(slotKey)) continue;
        seenKeys.add(slotKey);

        candidates.push({
          packId: p.id,
          slotNum: s,
          name,
          type: (c && c.type) || "草",
          photoUrl: pUrl
        });
      }
    });

    if (candidates.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);padding:18px;">該当するカードがありません</div>`;
      return;
    }

    grid.innerHTML = candidates.slice(0, 120).map((it, idx) => {
      const meta = TYPE_META[it.type] || TYPE_META["草"];
      return `
        <button type="button" class="picker-thumb-item" data-pidx="${idx}">
          ${it.photoUrl
            ? `<img src="${it.photoUrl}" alt="${escapeHtml(it.name)}" loading="lazy" />`
            : `<div style="width:100%;height:100%;background:${meta.tint};display:flex;align-items:center;justify-content:center;font-size:22px;">${meta.icon}</div>`}
          <div class="picker-thumb-cap">${escapeHtml(it.name)}</div>
        </button>
      `;
    }).join("");

    grid.querySelectorAll(".picker-thumb-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = candidates[Number(btn.dataset.pidx)];
        if (!picked || displayPickerSlotIdx < 0) return;
        state.displayBoard = normalizeDisplayBoard(state.displayBoard);
        state.displayBoard.slots[displayPickerSlotIdx] = {
          packId: picked.packId,
          slotNum: picked.slotNum,
          name: picked.name,
          type: picked.type
        };
        saveState();
        if ($("displayPickerModal")) $("displayPickerModal").classList.remove("is-open");
        renderDisplayBoardTab();
        showToast(`枠${displayPickerSlotIdx + 1}に「${picked.name}」を飾りました`);
      });
    });
  }

  function openDisplaySlotPicker(slotIdx) {
    displayPickerSlotIdx = slotIdx;
    if ($("displayPickerTitle")) $("displayPickerTitle").textContent = `🖼️ 枠${slotIdx + 1}に飾るカードを選ぶ`;
    if ($("displayPickerSearchInput")) $("displayPickerSearchInput").value = "";
    renderDisplayPickerGrid();
    if ($("displayPickerModal")) $("displayPickerModal").classList.add("is-open");
  }

  /* ================= イベント結線（全Nullガード付き） ================= */
  function bindEvents() {
    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll(".nav-tab-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("is-active"));
        if ($(`view-${tab}`)) $(`view-${tab}`).classList.add("is-active");
        if (tab === "binder") { renderBinder(); renderStorageAndBackupStats(); }
        if (tab === "gallery") renderGalleryTab();
        if (tab === "decks") renderDecksTab();
        if (tab === "display") renderDisplayBoardTab();
        if (tab === "backup") { refreshGeminiUiStatus(); refreshPackPhotoSelect(); }
      });
    });

    on("closeDeckCoverPickerBtn", "click", () => { if ($("deckCoverPickerModal")) $("deckCoverPickerModal").classList.remove("is-open"); });
    on("resetDeckCoverAutoBtn", "click", () => {
      const deck = state.decks.find((d) => d.id === coverPickerDeckId);
      if (deck) {
        delete deck.coverCard;
        saveState();
        renderDecksTab();
      }
      if ($("deckCoverPickerModal")) $("deckCoverPickerModal").classList.remove("is-open");
      showToast("表紙を自動選択（先頭ポケモン）に戻しました");
    });

    document.querySelectorAll(".display-count-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.displayBoard = normalizeDisplayBoard(state.displayBoard);
        state.displayBoard.slotCount = Number(btn.dataset.slots) === 4 ? 4 : (Number(btn.dataset.slots) === 5 ? 5 : 3);
        saveState();
        renderDisplayBoardTab();
      });
    });
    document.querySelectorAll("#displayThemePills .display-theme-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.displayBoard = normalizeDisplayBoard(state.displayBoard);
        state.displayBoard.theme = btn.dataset.theme || "wood";
        saveState();
        renderDisplayBoardTab();
      });
    });
    on("closeDisplayPickerBtn", "click", () => { if ($("displayPickerModal")) $("displayPickerModal").classList.remove("is-open"); });
    on("displayPickerSearchInput", "input", renderDisplayPickerGrid);
    on("displayPickerScopeSelect", "change", renderDisplayPickerGrid);
    on("clearDisplaySlotBtn", "click", () => {
      if (displayPickerSlotIdx >= 0) {
        state.displayBoard = normalizeDisplayBoard(state.displayBoard);
        state.displayBoard.slots[displayPickerSlotIdx] = null;
        saveState();
        renderDisplayBoardTab();
      }
      if ($("displayPickerModal")) $("displayPickerModal").classList.remove("is-open");
    });
    on("viewerFlipBtn", "click", () => toggleViewerFlip());
    window.addEventListener("pokecaBattleMetaUpdated", () => renderDecksTab());
    window.addEventListener("pokecaDeckRecordsUpdated", () => renderDecksTab());

    // リマインダー・欲しい一括コピー・アイコン生成
    on("backupReminderGoBtn", "click", () => {
      const tabBtn = document.querySelector('[data-tab="backup"]');
      if (tabBtn) tabBtn.click();
    });
    on("copyWishListBtn", "click", copyWishListToClipboard);
    on("copyWishListFromBackupBtn", "click", copyWishListToClipboard);
    on("downloadAppIconBtn", "click", downloadAppIconPng);

    // Gemini API 設定
    on("toggleApiKeyVisBtn", "click", () => { const inp = $("geminiApiKeyInput"); if (inp) inp.type = inp.type === "password" ? "text" : "password"; });
    on("saveGeminiSettingsBtn", "click", () => {
      const key = $("geminiApiKeyInput") ? $("geminiApiKeyInput").value.trim() : "";
      const model = $("geminiModelSelect") ? $("geminiModelSelect").value : DEFAULT_GEMINI_MODEL;
      try {
        if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key);
        else localStorage.removeItem(GEMINI_KEY_STORAGE);
        localStorage.setItem(GEMINI_MODEL_STORAGE, model);
      } catch (_) {}
      refreshGeminiUiStatus();
      showToast(key ? `Gemini AI (${model}) を有効にしました` : "オフライン解析モードに設定しました");
    });
    on("clearGeminiApiBtn", "click", () => {
      try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch (_) {}
      if ($("geminiApiKeyInput")) $("geminiApiKeyInput").value = "";
      if ($("geminiTestResultBox")) $("geminiTestResultBox").style.display = "none";
      refreshGeminiUiStatus();
      showToast("APIキーを解除しました");
    });
    on("testGeminiApiBtn", "click", async () => {
      const key = $("geminiApiKeyInput") ? $("geminiApiKeyInput").value.trim() : "";
      const model = $("geminiModelSelect") ? $("geminiModelSelect").value : DEFAULT_GEMINI_MODEL;
      const resBox = $("geminiTestResultBox");
      if (!resBox) return;
      if (!key) {
        resBox.style.display = "block"; resBox.style.background = "#fee2e2"; resBox.style.color = "#b91c1c";
        resBox.textContent = "APIキーを入力してからテストしてください。";
        return;
      }
      resBox.style.display = "block"; resBox.style.background = "#f1f5f9"; resBox.style.color = "#334155";
      resBox.textContent = `📡 ${model} へ接続テスト中...`;
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: "OKとだけ返してください" }] }] })
        });
        if (!r.ok) {
          const ej = await r.json().catch(() => ({}));
          throw new Error((ej.error && ej.error.message) || `HTTP ${r.status}`);
        }
        localStorage.setItem(GEMINI_KEY_STORAGE, key);
        localStorage.setItem(GEMINI_MODEL_STORAGE, model);
        refreshGeminiUiStatus();
        resBox.style.background = "#d1fae5"; resBox.style.color = "#065f46";
        resBox.textContent = `✅ 接続成功！${model} で画像全体スキャンが利用可能です。`;
      } catch (err) {
        resBox.style.background = "#fee2e2"; resBox.style.color = "#b91c1c";
        resBox.textContent = `❌ 接続失敗: ${err.message}`;
      }
    });
    on("viewerAiSettingsLink", "click", async () => {
      await persistCurrentViewerSlot(true);
      const tabBtn = document.querySelector('[data-tab="backup"]');
      if (tabBtn) tabBtn.click();
    });

    // 図鑑・検索・レギュ管理・列数切替（5列/3列/2列＋ピンチ）
    on("viewModeSwitch", "click", () => { state.viewMode = state.viewMode === "grid" ? "list" : "grid"; saveState(); renderTopStats(); renderBinder(); });
    on("binderColsBtn", "click", () => {
      const order = [5, 3, 2];
      const cur = normalizeBinderCols(state.binderCols);
      state.binderCols = order[(order.indexOf(cur) + 1) % order.length];
      if (state.viewMode !== "grid") state.viewMode = "grid";
      saveState();
      renderTopStats();
      renderBinder();
      showToast(`表示列数：${state.binderCols}列`);
    });
    const packsWrapEl = $("packsContainer");
    if (packsWrapEl) {
      let bPinchStartDist = 0, bPinchLastSwitch = 0;
      packsWrapEl.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          bPinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
      }, { passive: true });
      packsWrapEl.addEventListener("touchmove", (e) => {
        if (e.touches.length !== 2 || bPinchStartDist <= 0 || state.viewMode !== "grid") return;
        const now = Date.now();
        if (now - bPinchLastSwitch < 450) return;
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        const ratio = dist / bPinchStartDist;
        const cur = normalizeBinderCols(state.binderCols);
        if (ratio > 1.28 && cur !== 2) {
          state.binderCols = cur === 5 ? 3 : 2;
          bPinchLastSwitch = now; bPinchStartDist = dist;
          saveState(); applyBinderGridCols();
          showToast(`表示列数：${state.binderCols}列`);
        } else if (ratio < 0.78 && cur !== 5) {
          state.binderCols = cur === 2 ? 3 : 5;
          bPinchLastSwitch = now; bPinchStartDist = dist;
          saveState(); applyBinderGridCols();
          showToast(`表示列数：${state.binderCols}列`);
        }
      }, { passive: true });
    }
    on("wishFilterQuickBtn", "click", () => {
      if (filterState.statuses.has("WISH")) filterState.statuses.delete("WISH"); else filterState.statuses.add("WISH");
      renderTopStats(); renderBinder(); renderGalleryTab();
    });
    on("packSortSelect", "change", (e) => { state.packSort = e.target.value; saveState(); renderBinder(); });
    on("toggleAllPacksBtn", "click", () => {
      const nextCollapsed = state.packs.some((p) => !p.collapsed);
      state.packs.forEach((p) => { p.collapsed = nextCollapsed; });
      saveState(); renderTopStats(); renderBinder();
      showToast(nextCollapsed ? "すべてのパックを閉じました" : "すべてのパックを開きました");
    });

    on("openRegManagerBtn", "click", () => { renderRegManagerModal(); if ($("regManagerModal")) $("regManagerModal").classList.add("is-open"); });
    on("closeRegManagerBtn", "click", () => { if ($("regManagerModal")) $("regManagerModal").classList.remove("is-open"); });
    on("addNewRegBtn", "click", () => {
      const raw = $("newRegNameInput") ? $("newRegNameInput").value.trim().toUpperCase() : "";
      if (!raw) return showToast("レギュレーション記号を入力してください");
      if (state.regulations.includes(raw)) return showToast(`「${raw}」は既に登録されています`);
      state.regulations.unshift(raw);
      if ($("newRegNameInput")) $("newRegNameInput").value = "";
      saveState(); refreshRegulationSelectOptions(); rebuildPocketRegPills(); renderRegManagerModal(); renderAll();
      showToast(`レギュレーション「${raw}」を追加しました`);
    });

    refreshRegulationSelectOptions();
    initPocketSearchPills();

    const openSearchModal = () => {
      if ($("pocketSearchInput")) $("pocketSearchInput").value = filterState.query;
      syncPocketSearchSheetUI();
      if ($("pocketSearchOverlay")) $("pocketSearchOverlay").classList.add("is-open");
    };
    on("openSearchSheetBtn", "click", openSearchModal);
    on("openGallerySearchBtn", "click", openSearchModal);
    on("pocketSearchOkBtn", "click", () => {
      filterState.query = $("pocketSearchInput") ? $("pocketSearchInput").value.trim() : "";
      if ($("pocketSearchOverlay")) $("pocketSearchOverlay").classList.remove("is-open");
      renderTopStats(); renderBinder(); renderGalleryTab();
    });
    on("pocketSearchCloseBtn", "click", () => { if ($("pocketSearchOverlay")) $("pocketSearchOverlay").classList.remove("is-open"); });
    on("pocketSearchClearBtn", "click", () => {
      filterState = { query: "", types: new Set(), trainers: new Set(), regulations: new Set(), statuses: new Set() };
      if ($("pocketSearchInput")) $("pocketSearchInput").value = "";
      if ($("galleryQuickSearchInput")) $("galleryQuickSearchInput").value = "";
      syncPocketSearchSheetUI(); renderTopStats(); renderBinder(); renderGalleryTab();
    });

    on("galleryQuickSearchInput", "input", renderGalleryTab);
    on("galleryColsSelect", "change", renderGalleryTab);
    on("galleryPackFilter", "change", renderGalleryTab);
    on("galleryPhotoOnlyChk", "change", renderGalleryTab);

    // 詳細ビューア・2本指ピンチズーム＋1本指スワイプ
    const stage = $("viewerCardStage");
    if (stage) {
      let touchStartX = 0, touchDeltaX = 0, swiping = false;
      let vPinchStartDist = 0, vPinchStartScale = 1, vPanStartX = 0, vPanStartY = 0, vPanning = false, lastTapTime = 0;

      stage.addEventListener("touchstart", (e) => {
        if (isNavigatingViewer) return;
        if (e.touches.length === 2) {
          swiping = false; vPanning = false;
          vPinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          vPinchStartScale = viewerZoomScale;
        } else if (e.touches.length === 1) {
          const now = Date.now();
          if (now - lastTapTime < 260) {
            if (viewerZoomScale > 1.05) { resetViewerZoom(); lastTapTime = 0; return; }
            else if (!e.target || !e.target.closest("button")) { toggleViewerFlip(); lastTapTime = 0; return; }
          }
          lastTapTime = now;
          if (viewerZoomScale > 1.05) {
            vPanning = true;
            vPanStartX = e.touches[0].clientX - viewerPanX;
            vPanStartY = e.touches[0].clientY - viewerPanY;
          } else {
            touchStartX = e.touches[0].clientX; touchDeltaX = 0; swiping = true;
            if ($("viewerCarouselTrack")) $("viewerCarouselTrack").style.transition = "none";
          }
        }
      }, { passive: true });

      stage.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2 && vPinchStartDist > 0) {
          const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          viewerZoomScale = Math.max(1, Math.min(4, vPinchStartScale * (dist / vPinchStartDist)));
          if (viewerZoomScale <= 1.02) { viewerPanX = 0; viewerPanY = 0; }
          applyViewerZoom();
        } else if (vPanning && e.touches.length === 1) {
          viewerPanX = e.touches[0].clientX - vPanStartX;
          viewerPanY = e.touches[0].clientY - vPanStartY;
          applyViewerZoom();
        } else if (swiping && e.touches.length === 1) {
          touchDeltaX = e.touches[0].clientX - touchStartX;
          if ($("viewerCarouselTrack")) $("viewerCarouselTrack").style.transform = `translate3d(calc(-33.333333% + ${touchDeltaX}px), 0, 0)`;
        }
      }, { passive: true });

      stage.addEventListener("touchend", () => {
        vPinchStartDist = 0; vPanning = false;
        if (!swiping) return; swiping = false;
        if (touchDeltaX < -50) slideViewerTo(1); else if (touchDeltaX > 50) slideViewerTo(-1); else resetCarouselTrack(true);
      });
    }
    on("viewerZoomResetBtn", "click", resetViewerZoom);

    // 下部スライドシートの上下ドラッグ＆左右スワイプ
    const dragHandle = $("sheetDragHandle"), scrollBody = $("sheetScrollBody");
    if (dragHandle && scrollBody) {
      let sheetStartY = 0, sheetStartX = 0, sheetStartProg = 0, isDraggingSheet = false, sheetMoved = false, sheetGestureAxis = null;
      const onSheetTouchStart = (cx, cy) => { sheetStartX = cx; sheetStartY = cy; sheetStartProg = sheetProgress; isDraggingSheet = true; sheetMoved = false; sheetGestureAxis = null; };
      const onSheetTouchMove = (cx, cy, e) => {
        if (!isDraggingSheet) return;
        const dx = cx - sheetStartX, dy = sheetStartY - cy;
        if (!sheetGestureAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) sheetGestureAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (sheetGestureAxis === "x") {
          sheetMoved = true;
          if ($("viewerCarouselTrack")) { $("viewerCarouselTrack").style.transition = "none"; $("viewerCarouselTrack").style.transform = `translate3d(calc(-33.333333% + ${dx}px), 0, 0)`; }
        } else if (sheetGestureAxis === "y") {
          sheetMoved = true; if (e && e.cancelable) e.preventDefault();
          setSheetProgress(sheetStartProg + (dy / Math.max(140, window.innerHeight * 0.42)), false);
        }
      };
      const onSheetTouchEnd = (cx) => {
        if (!isDraggingSheet) return; isDraggingSheet = false;
        if (sheetGestureAxis === "x") {
          const dx = (typeof cx === "number" ? cx : sheetStartX) - sheetStartX;
          if (dx < -55) slideViewerTo(1); else if (dx > 55) slideViewerTo(-1); else resetCarouselTrack(true);
        } else if (!sheetMoved) setSheetProgress(sheetProgress > 0.5 ? 0 : 1, true);
        else setSheetProgress(sheetProgress >= 0.35 ? 1 : 0, true);
      };
      dragHandle.addEventListener("touchstart", (e) => { if (e.touches.length === 1) onSheetTouchStart(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      dragHandle.addEventListener("touchmove", (e) => { if (isDraggingSheet && e.touches.length === 1) onSheetTouchMove(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
      dragHandle.addEventListener("touchend", (e) => onSheetTouchEnd(e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : sheetStartX));
      dragHandle.addEventListener("mousedown", (e) => {
        onSheetTouchStart(e.clientX, e.clientY);
        const mm = (ev) => onSheetTouchMove(ev.clientX, ev.clientY, null);
        const mu = (ev) => { onSheetTouchEnd(ev.clientX); window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); };
        window.addEventListener("mousemove", mm); window.addEventListener("mouseup", mu);
      });

      let bodyTouchY = 0, bodyTouchX = 0, bodySwipingCard = false;
      scrollBody.addEventListener("touchstart", (e) => { if (e.touches.length === 1) { bodyTouchY = e.touches[0].clientY; bodyTouchX = e.touches[0].clientX; bodySwipingCard = false; } }, { passive: true });
      scrollBody.addEventListener("touchmove", (e) => {
        if (e.touches.length !== 1) return;
        const dy = bodyTouchY - e.touches[0].clientY, dx = e.touches[0].clientX - bodyTouchX;
        if (!bodySwipingCard && Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy) * 1.4) bodySwipingCard = true;
        if (bodySwipingCard) {
          if ($("viewerCarouselTrack")) { $("viewerCarouselTrack").style.transition = "none"; $("viewerCarouselTrack").style.transform = `translate3d(calc(-33.333333% + ${dx}px), 0, 0)`; }
          return;
        }
        if (sheetProgress < 0.98 && dy > 6) setSheetProgress(1, true);
        else if (sheetProgress > 0.98 && scrollBody.scrollTop <= 0 && dy < -35) setSheetProgress(0, true);
      }, { passive: true });
      scrollBody.addEventListener("touchend", (e) => {
        if (!bodySwipingCard) return; bodySwipingCard = false;
        const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : bodyTouchX) - bodyTouchX;
        if (dx < -60) slideViewerTo(1); else if (dx > 60) slideViewerTo(-1); else resetCarouselTrack(true);
      });
    }

    on("viewerPrevBtn", "click", () => slideViewerTo(-1));
    on("viewerNextBtn", "click", () => slideViewerTo(1));
    on("closeDetailViewerBtn", "click", () => persistCurrentViewerSlot(true));
    on("saveSlotBtn", "click", () => { persistCurrentViewerSlot(true); showToast("保存しました"); });

    on("viewerWishToggleBtn", "click", () => {
      if (!viewingTarget) return;
      const pack = state.packs.find((p) => p.id === viewingTarget.packId); if (!pack) return;
      const c = pack.cards[viewingTarget.slotNum] || { name: "", type: "草", rarity: "C", regulation: pack.defaultReg || "I", qty: 0, inUse: 0 };
      c.wished = !c.wished; pack.cards[viewingTarget.slotNum] = c; saveState();
      viewerNeedsRenderOnClose = true;
      const wishBtn = $("viewerWishToggleBtn");
      if (wishBtn) { wishBtn.classList.toggle("is-wished", c.wished); wishBtn.textContent = c.wished ? "★ 欲しい登録済" : "☆ 欲しい"; }
      renderTopStats();
    });

    on("qtyMinusBtn", "click", () => { const el = $("editQtyValue"); if (el) { el.textContent = Math.max(0, (Number(el.textContent) || 0) - 1); viewerDirty = true; syncViewerSheetSummary(); } });
    on("qtyPlusBtn", "click", () => { const el = $("editQtyValue"); if (el) { el.textContent = (Number(el.textContent) || 0) + 1; viewerDirty = true; syncViewerSheetSummary(); } });
    on("inUseMinusBtn", "click", () => { const el = $("editInUseValue"); if (el) { el.textContent = Math.max(0, (Number(el.textContent) || 0) - 1); viewerDirty = true; syncViewerSheetSummary(); } });
    on("inUsePlusBtn", "click", () => { const el = $("editInUseValue"); if (el) { el.textContent = (Number(el.textContent) || 0) + 1; viewerDirty = true; syncViewerSheetSummary(); } });
    on("editNameInput", "input", () => { viewerDirty = true; syncViewerSheetSummary(); });
    on("editTypeSelect", "change", () => { viewerDirty = true; });
    on("editRaritySelect", "change", () => { viewerDirty = true; });
    on("editRegulationSelect", "change", () => { viewerDirty = true; });
    on("editMemoInput", "input", () => { viewerDirty = true; });

    on("clearSlotBtn", "click", () => {
      askConfirm("このカードの登録内容と写真を削除して空枠に戻しますか？", async () => {
        if (!viewingTarget) return;
        const pack = state.packs.find((p) => p.id === viewingTarget.packId);
        if (pack) delete pack.cards[viewingTarget.slotNum];
        await deletePhotoFromDB(getPhotoKey(viewingTarget.packId, viewingTarget.slotNum));
        saveState(); if ($("detailViewerOverlay")) $("detailViewerOverlay").classList.remove("is-open");
        viewingTarget = null; renderAll(); showToast("空枠に戻しました");
      });
    });
    on("removePhotoBtn", "click", () => {
      askConfirm("登録されている写真を削除しますか？", () => {
        tempPhotoDataUrl = null; tempHasPhoto = false;
        viewerDirty = true; viewerPhotoDirty = true;
        if ($("removePhotoBtn")) $("removePhotoBtn").style.display = "none";
        if (viewingTarget && $("viewerSlideCurr")) {
          const pack = state.packs.find((p) => p.id === viewingTarget.packId);
          $("viewerSlideCurr").innerHTML = renderShowcaseCardHtml(pack, viewingTarget.slotNum, true);
        }
      });
    });

    // 撮影・選択・一括登録・AI入力・クロッパー
    on("takePhotoBtn", "click", () => { const i = $("cameraInput"); if (i) { i.value = ""; i.click(); } });
    on("pickPhotoBtn", "click", () => { const i = $("albumInput"); if (i) { i.value = ""; i.click(); } });
    on("viewerBatchPickBtn", "click", () => {
      if (!viewingTarget) return;
      const pid = viewingTarget.packId, snum = viewingTarget.slotNum;
      triggerBatchPicker(pid, snum);
      persistCurrentViewerSlot(false);
    });
    on("viewerAiReadBtn", "click", () => runAiAnalysisOnCanvasOrDataUrl(null, tempPhotoDataUrl));
    on("cameraInput", "change", (e) => { if (e.target.files && e.target.files[0]) openCropperWithFile(e.target.files[0]); });
    on("albumInput", "change", (e) => { if (e.target.files && e.target.files[0]) openCropperWithFile(e.target.files[0]); });

    const cStage = $("cropperStage");
    if (cStage) {
      cStage.addEventListener("pointerdown", (e) => { isDraggingCrop = true; dragStartX = e.clientX - cropOffsetX; dragStartY = e.clientY - cropOffsetY; cStage.setPointerCapture(e.pointerId); });
      cStage.addEventListener("pointermove", (e) => { if (!isDraggingCrop) return; cropOffsetX = e.clientX - dragStartX; cropOffsetY = e.clientY - dragStartY; drawCropper(); });
      cStage.addEventListener("pointerup", () => { isDraggingCrop = false; });
    }
    on("cropZoomRange", "input", (e) => { cropScale = Number(e.target.value) || 1; drawCropper(); });
    on("cropRotateBtn", "click", () => { cropRotation = (cropRotation + 90) % 360; drawCropper(); });
    on("closeCropperBtn", "click", () => { if ($("cropperModal")) $("cropperModal").classList.remove("is-open"); });
    on("confirmCropBtn", "click", async () => {
      const hiResCanvas = $("cropperCanvas");
      if (!hiResCanvas) return;
      tempPhotoDataUrl = downscaleCanvasToSaveUrl(hiResCanvas);
      tempHasPhoto = true;
      viewerDirty = true;
      viewerPhotoDirty = true;
      if ($("removePhotoBtn")) $("removePhotoBtn").style.display = "inline-flex";
      if ($("cropperModal")) $("cropperModal").classList.remove("is-open");
      if ($("viewerSlideCurr")) $("viewerSlideCurr").innerHTML = `<div class="viewer-showcase-card"><img src="${tempPhotoDataUrl}" /></div>`;
      await runAiAnalysisOnCanvasOrDataUrl(hiResCanvas, tempPhotoDataUrl);
    });

    // 一括登録モーダル操作
    on("batchAlbumInput", "change", (e) => handleBatchFilesSelected(e.target.files));
    on("batchAssignModeSelect", "change", renderBatchModalList);
    on("batchStartNumInput", "input", renderBatchModalList);
    on("batchDefaultQtySelect", "change", (e) => { const v = Number(e.target.value); batchItems.forEach((it) => { it.qty = isNaN(v) ? 1 : v; }); renderBatchModalList(); });
    on("batchReverseBtn", "click", () => { batchItems.reverse(); renderBatchModalList(); });
    on("closeBatchModalBtn", "click", () => { if ($("batchPhotoModal")) $("batchPhotoModal").classList.remove("is-open"); });

    on("saveBatchBtn", "click", async () => {
      const pack = state.packs.find((p) => p.id === batchPackId); if (!pack) return;
      const conflictMode = $("batchConflictModeSelect") ? $("batchConflictModeSelect").value : "add";
      const regTotal = pack.regularTotal || pack.total;
      let savedCount = 0;

      for (let i = 0; i < batchItems.length; i++) {
        const it = batchItems[i];
        const slot = resolveBatchItemTargetSlot(it, i);
        if (slot < 1 || slot > pack.total) continue;

        const existing = pack.cards[slot] || pack.cards[String(slot)] || null;
        const existingPhoto = photoCache.get(getPhotoKey(pack.id, slot)) || "";
        const hasExistingData = Boolean(existing && ((Number(existing.qty) || 0) > 0 || existingPhoto || (existing.name && existing.name.trim())));

        if (hasExistingData && conflictMode === "skip") continue;

        if (hasExistingData && conflictMode === "add") {
          const addQty = Number(it.qty) || 0;
          existing.qty = (Number(existing.qty) || 0) + addQty;
          if (!existing.name && it.name.trim()) existing.name = it.name.trim();
          if (!existingPhoto && it.dataUrl) {
            await savePhotoToDB(getPhotoKey(pack.id, slot), it.dataUrl);
            existing.hasPhoto = true;
          }
          pack.cards[slot] = existing;
        } else {
          await savePhotoToDB(getPhotoKey(pack.id, slot), it.dataUrl);
          pack.cards[slot] = {
            name: it.name.trim(), type: it.type || "草", rarity: it.rarity || "C",
            regulation: it.regulation || pack.defaultReg || "I", qty: it.qty,
            inUse: existing ? Number(existing.inUse) || 0 : 0,
            manualInUseOffset: existing ? Number(existing.manualInUseOffset) || 0 : 0,
            usedInDecks: existing ? existing.usedInDecks || [] : [],
            memo: existing ? existing.memo || "" : "",
            wished: existing ? Boolean(existing.wished) : false,
            hasPhoto: true,
            isSecret: SECRET_RARITIES.has(it.rarity) || slot > regTotal
          };
        }
        savedCount++;
      }

      saveState(); if ($("batchPhotoModal")) $("batchPhotoModal").classList.remove("is-open"); renderAll();
      showToast(`${savedCount}枚のカードを一括登録しました`);
    });

    // パック追加・編集（テーマカラー選択含む）
    on("openAddPackBtn", "click", () => openPackModal(null));
    on("closePackModalBtn", "click", () => { if ($("packModal")) $("packModal").classList.remove("is-open"); });
    on("packNameInput", "input", syncPackColorPreview);
    document.querySelectorAll("#packThemeSwatches .pack-color-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        selectedPackTheme = sw.dataset.theme || "blue";
        if ($("packUseCustomColorChk")) $("packUseCustomColorChk").checked = false;
        syncPackColorPreview();
      });
    });
    on("packUseCustomColorChk", "change", syncPackColorPreview);
    on("packCustomColorInput", "input", () => {
      if ($("packUseCustomColorChk")) $("packUseCustomColorChk").checked = true;
      syncPackColorPreview();
    });
    on("packCustomTextColorInput", "input", () => {
      if ($("packUseCustomColorChk")) $("packUseCustomColorChk").checked = true;
      syncPackColorPreview();
    });
    on("savePackBtn", "click", () => {
      const name = $("packNameInput") ? $("packNameInput").value.trim() : "";
      if (!name) return showToast("パック名を入力してください");
      const code = $("packCodeInput") ? $("packCodeInput").value.trim().toUpperCase() : "";
      const releaseDate = $("packReleaseDateInput") ? $("packReleaseDateInput").value : todayIsoDate();
      const defaultReg = $("packDefaultRegSelect") ? $("packDefaultRegSelect").value : "I";
      const regularTotal = Math.max(1, Number($("packRegularTotalInput") ? $("packRegularTotalInput").value : 63) || 63);
      const total = Math.max(regularTotal, Number($("packTotalInput") ? $("packTotalInput").value : regularTotal) || regularTotal);
      const useCustom = Boolean($("packUseCustomColorChk") && $("packUseCustomColorChk").checked);
      const customColor = useCustom && $("packCustomColorInput") ? $("packCustomColorInput").value : "";
      const customTextColor = useCustom && $("packCustomTextColorInput") ? $("packCustomTextColorInput").value : "#ffffff";

      if (editingPackId) {
        const p = state.packs.find((x) => x.id === editingPackId);
        if (p) {
          Object.assign(p, { name, code, releaseDate, defaultReg, regularTotal, total, theme: selectedPackTheme, customColor, customTextColor });
          applyPackRegulationBulk(p.id, defaultReg);
        }
      } else {
        state.packs.unshift({
          id: "pack_" + Date.now(), name, code, releaseDate, defaultReg, regularTotal, total,
          theme: selectedPackTheme, customColor, customTextColor, collapsed: false, cards: {}
        });
      }
      mergeBundledPokekaCatalogIntoState();
      saveState(); if ($("packModal")) $("packModal").classList.remove("is-open"); renderAll();
      showToast(`パックを保存し、レギュレーション「${defaultReg}」と色を適用しました`);
    });
    on("deletePackBtn", "click", () => {
      askConfirm("このパックと登録カードをすべて削除しますか？", () => {
        state.packs = state.packs.filter((p) => p.id !== editingPackId);
        saveState(); if ($("packModal")) $("packModal").classList.remove("is-open"); renderAll(); showToast("パックを削除しました");
      });
    });

    // デッキ管理・公式順整列・詳細シート・初手7枚テスト
    on("openNewDeckBtn", "click", () => openDeckModal(null));
    on("deckSortSelect", "change", (e) => { state.deckSort = e.target.value; if (e.target.value !== "manual") state.deckPriorityManual = false; saveState(); renderDecksTab(); });
    on("deckCheckBasisSelect", "change", renderDecksTab);
    on("closeDeckModalBtn", "click", () => { if ($("deckModal")) $("deckModal").classList.remove("is-open"); });
    on("closePocketDeckSheetBtn", "click", () => { if ($("pocketDeckSheet")) $("pocketDeckSheet").classList.remove("is-open"); activeDetailDeckId = null; });
    on("pdsEditDeckBtn", "click", () => {
      if (!activeDetailDeckId) return;
      const targetId = activeDetailDeckId;
      if ($("pocketDeckSheet")) $("pocketDeckSheet").classList.remove("is-open");
      openDeckModal(targetId);
    });
    on("pdsDrawTestBtn", "click", () => { if (activeDetailDeckId) startDrawTestForDeck(activeDetailDeckId); });
    on("closeDrawTestBtn", "click", () => { if ($("drawTestModal")) $("drawTestModal").classList.remove("is-open"); });
    on("redrawSevenBtn", "click", () => { if (activeDetailDeckId) startDrawTestForDeck(activeDetailDeckId); });
    on("drawExtraOneBtn", "click", () => {
      if (drawTestDrawnCount < drawTestDeckPool.length) { drawTestDrawnCount++; renderDrawTestHand(); }
      else showToast("山札のカードをすべて引き切りました");
    });

    on("deckAutoSortBtn", "click", () => {
      tempDeckCards.sort((a, b) => getDeckCategoryOrder(a) - getDeckCategoryOrder(b));
      renderDeckCardsEditor();
      showToast("ポケモン → グッズ → どうぐ → サポート → スタジアム → エネ順に整列しました");
    });

    on("startBinderPickBtn", "click", () => {
      if ($("deckModal")) $("deckModal").classList.remove("is-open");
      isPickingForDeck = true;
      if ($("deckPickTray")) $("deckPickTray").classList.add("is-open");
      if ($("appShell")) $("appShell").classList.add("has-deck-tray");
      const tabBtn = document.querySelector('[data-tab="binder"]');
      if (tabBtn) tabBtn.click();
      renderDeckPickTray(); renderBinder();
    });
    on("finishDeckPickBtn", "click", () => {
      isPickingForDeck = false;
      if ($("deckPickTray")) $("deckPickTray").classList.remove("is-open");
      if ($("appShell")) $("appShell").classList.remove("has-deck-tray");
      const tabBtn = document.querySelector('[data-tab="decks"]');
      if (tabBtn) tabBtn.click();
      renderDeckCardsEditor();
      if ($("deckModal")) $("deckModal").classList.add("is-open");
      renderBinder();
    });
    on("deckBulkAddBtn", "click", () => {
      parseRecipeAndLinkBinder($("deckBulkPasteInput") ? $("deckBulkPasteInput").value : "");
      if ($("deckBulkPasteInput")) $("deckBulkPasteInput").value = "";
      renderDeckCardsEditor();
    });
    on("deckAddManualRowBtn", "click", () => { tempDeckCards.push({ name: "", count: 1, packId: null, slotNum: null }); renderDeckCardsEditor(); });

    on("saveDeckBtn", "click", () => {
      const name = ($("deckNameInput") ? $("deckNameInput").value.trim() : "") || "無題のデッキ";
      const createdDate = ($("deckCreatedDateInput") ? $("deckCreatedDateInput").value : "") || todayIsoDate();
      const cleaned = consolidateDeckCardsList(
        tempDeckCards.filter((c) => String(c.name || "").trim() !== "").map((c) => {
          if (!c.packId) { const linked = findCardInBinder(c); if (linked) { c.packId = linked.packId; c.slotNum = linked.slotNum; } }
          return c;
        }),
        false
      );
      if (editingDeckId) {
        const d = state.decks.find((x) => x.id === editingDeckId);
        if (d) { d.name = name; d.createdDate = createdDate; d.cards = cleaned; }
      } else state.decks.push({ id: "deck_" + Date.now(), name, createdDate, createdAt: Date.now(), cards: cleaned });
      syncAllDecksInUseCounts(); saveState();
      if ($("deckModal")) $("deckModal").classList.remove("is-open");
      renderAll();
      showToast("デッキを保存し、図鑑の使用中枚数を更新しました");
    });
    on("deleteDeckBtn", "click", () => {
      askConfirm("このデッキを削除してもよろしいですか？", () => {
        state.decks = state.decks.filter((d) => d.id !== editingDeckId);
        syncAllDecksInUseCounts(); saveState();
        if ($("deckModal")) $("deckModal").classList.remove("is-open");
        renderAll();
        showToast("デッキを削除し、使用中枚数を更新しました");
      });
    });

    // デッキ詳細・拡大ピンチズーム
    const dzStage = $("deckZoomStage");
    if (dzStage) {
      let dzStartX = 0, dzDeltaX = 0, dzSwiping = false, pinchStartDist = 0, pinchStartScale = 1;
      dzStage.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          dzSwiping = false;
          pinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          pinchStartScale = dzScale;
        } else if (e.touches.length === 1 && dzScale <= 1.05) {
          dzStartX = e.touches[0].clientX; dzDeltaX = 0; dzSwiping = true;
          if ($("deckZoomTrack")) $("deckZoomTrack").style.transition = "none";
        }
      }, { passive: true });
      dzStage.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2 && pinchStartDist > 0) {
          const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          dzScale = Math.max(1, Math.min(4, pinchStartScale * (dist / pinchStartDist)));
          applyDeckZoomTransform();
        } else if (dzSwiping && e.touches.length === 1) {
          dzDeltaX = e.touches[0].clientX - dzStartX;
          if ($("deckZoomTrack")) $("deckZoomTrack").style.transform = `translate3d(calc(-33.333333% + ${dzDeltaX}px), 0, 0)`;
        }
      }, { passive: true });
      dzStage.addEventListener("touchend", () => {
        pinchStartDist = 0; if (!dzSwiping) return; dzSwiping = false;
        const tr = $("deckZoomTrack");
        if (!tr) return;
        if (dzDeltaX < -55 && deckZoomIdx < deckZoomCards.length - 1) {
          tr.style.transition = "transform 0.13s ease"; tr.style.transform = "translate3d(-66.666666%, 0, 0)";
          setTimeout(() => openDeckZoomAt(deckZoomIdx + 1), 130);
        } else if (dzDeltaX > 55 && deckZoomIdx > 0) {
          tr.style.transition = "transform 0.13s ease"; tr.style.transform = "translate3d(0%, 0, 0)";
          setTimeout(() => openDeckZoomAt(deckZoomIdx - 1), 130);
        } else {
          tr.style.transition = "transform 0.13s ease"; tr.style.transform = "translate3d(-33.333333%, 0, 0)";
        }
      });
    }
    on("closeDeckZoomBtn", "click", () => { if ($("deckZoomOverlay")) $("deckZoomOverlay").classList.remove("is-open"); });
    on("resetDeckZoomBtn", "click", () => { dzScale = 1; dzPanX = 0; dzPanY = 0; applyDeckZoomTransform(); });

    // 軽量・完全バックアップ・復元（対戦用ワザ・HPデータ対応）
    on("exportLightJsonBtn", "click", () => {
      const battleCards = loadBattleCardsData();
      const deckRecords = loadDeckRecords();
      const blob = new Blob([JSON.stringify({ version: 21, light: true, state, photos: {}, battleCards, deckRecords })], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `pokeca_light_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}.json`;
      a.click();
      recordBackupTimestamp();
      showToast("軽量バックアップ（枚数・デッキ・対戦データ）を書き出しました");
    });

       const countStateOwnedTotal = (st) => {
      if (!st || !Array.isArray(st.packs)) return 0;
      let total = 0;
      st.packs.forEach((p) => {
        const raw = (p && (p.cards || p.slots)) || null;
        if (!raw) return;
        const list = Array.isArray(raw) ? raw : Object.values(raw);
        list.forEach((c) => {
          if (!c || typeof c !== "object") return;
          total += Number(c.qty ?? c.owned ?? c.count ?? 0) || 0;
        });
      });
      return total;
    };

    on("exportJsonBtn", "click", () => {
      const photos = {}; photoCache.forEach((v, k) => { photos[k] = v; });
      const battleCards = loadBattleCardsData();
      const deckRecords = loadDeckRecords();
      const totalOwned = countStateOwnedTotal(state);
      const blob = new Blob([JSON.stringify({ version: 21, state, photos, battleCards, deckRecords })], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `pokeca_full_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}.json`;
      a.click();
      recordBackupTimestamp();
      showToast(`完全バックアップ書き出し完了（枚数計${totalOwned}枚・写真${Object.keys(photos).length}枚・対戦データ込み）`);
    });

    on("importJsonBtn", "click", () => { const i = $("jsonImportInput"); if (i) { i.value = ""; i.click(); } });
    on("jsonImportInput", "change", (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = async (ev) => {
        try {
          const d = JSON.parse(ev.target.result);
          if (d && d.state && Array.isArray(d.state.packs)) {
            state = d.state;
            state.binderCols = normalizeBinderCols(state.binderCols);
            state.displayBoard = normalizeDisplayBoard(state.displayBoard);
            if (!Array.isArray(state.regulations) || state.regulations.length === 0) state.regulations = [...DEFAULT_REGULATIONS];
            mergeBundledPokekaCatalogIntoState();
            syncAllDecksInUseCounts(); refreshRegulationSelectOptions(); rebuildPocketRegPills(); saveState();

            let battleRestored = 0;
            if (d.battleCards && typeof d.battleCards === "object" && !Array.isArray(d.battleCards)) {
              saveBattleCardsData(d.battleCards);
              battleRestored = Object.keys(d.battleCards).length;
            }
            if (d.deckRecords && typeof d.deckRecords === "object" && !Array.isArray(d.deckRecords)) {
              saveDeckRecords(d.deckRecords);
            }

            // ★写真保存を待たずに先に枚数・デッキを画面へ反映
            renderAll();

            let photoRestored = 0;
            if (d.photos && Object.keys(d.photos).length > 0) {
              for (const [k, v] of Object.entries(d.photos)) {
                try {
                  await savePhotoToDB(k, v);
                  photoRestored++;
                } catch (_) {}
              }
              renderAll();
            }
            refreshPackPhotoSelect();

            const totalOwned = countStateOwnedTotal(state);
            const bMsg = battleRestored > 0 ? "・対戦データ" : "";
            const pMsg = photoRestored > 0 ? `・写真${photoRestored}枚` : "";
            showToast(d.light
              ? `軽量バックアップから復元しました（枚数計${totalOwned}枚${bMsg}）`
              : `完全バックアップから復元しました（枚数計${totalOwned}枚${pMsg}${bMsg}）`);
          } else {
            showToast("バックアップ形式が一致しません");
          }
        } catch (_) { showToast("読み込みに失敗しました"); }
      };
     r.readAsText(f);
    });

    // 選択した1パック分の写真だけJSON書き出し
    on("exportPackPhotosBtn", "click", async () => {
      const sel = $("packPhotoExportSelect");
      const packId = sel ? sel.value : "";
      const pack = (state.packs || []).find((p) => String(p.id) === String(packId));
      if (!pack) return showToast("書き出すパックを選択してください");

      showToast(`「${pack.name}」の写真を準備中...`);
      const photos = {};
      let count = 0;
      const maxSlot = Math.max(
        Number(pack.total) || 0,
        ...Object.keys(pack.cards || {}).map((k) => Number(k) || 0)
      );

      for (let s = 1; s <= maxSlot; s++) {
        const url = photoCache.get(getPhotoKey(pack.id, s));
        if (!url) continue;
        try {
          photos[String(s)] = await photoUrlToDataUrl(url);
          count++;
        } catch (err) {
          console.error(`slot ${s} 変換失敗:`, err);
        }
      }

      if (count === 0) {
        return showToast(`「${pack.name}」には保存された写真がありません`);
      }

      const payload = {
        type: "pokeca_pack_photos_v1",
        exportedAt: new Date().toISOString(),
        packId: pack.id,
        packName: pack.name,
        photos
      };

      const safeName = String(pack.name || pack.id).replace(/[\\/:*?"<>|\s]+/g, "_");
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `pokeca_photos_${safeName}_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);

      showToast(`「${pack.name}」の写真 ${count}枚を書き出しました`);
    });

    // パック写真JSONの復元ボタン
    on("importPackPhotosBtn", "click", () => {
      const inp = $("packPhotoImportInput");
      if (!inp) return;
      inp.value = "";
      inp.click();
    });

    // パック写真JSONの読み込みと保存
    on("packPhotoImportInput", "change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = async () => {
        try {
          const payload = JSON.parse(fr.result);
          if (!payload || payload.type !== "pokeca_pack_photos_v1" || !payload.photos) {
            throw new Error("パック写真バックアップの形式ではありません");
          }

          // ID一致を優先し、見つからなければパック名一致で紐づける
          const targetPack =
            (state.packs || []).find((p) => String(p.id) === String(payload.packId)) ||
            (state.packs || []).find((p) => p.name === payload.packName);

          if (!targetPack) {
            throw new Error(`対象パック「${payload.packName || payload.packId}」がありません。先に軽量バックアップを復元してください`);
          }

          const entries = Object.entries(payload.photos);
          let restored = 0;

          for (const [slotStr, dataUrl] of entries) {
            if (!dataUrl || typeof dataUrl !== "string") continue;
            const slotNum = Number(slotStr);
            const key = getPhotoKey(targetPack.id, slotNum);

            await savePhotoToDB(key, dataUrl);
            restored++;
          }

          refreshPackPhotoSelect();
          if (typeof renderAll === "function") renderAll();
          showToast(`「${targetPack.name}」の写真 ${restored}枚を復元しました`);
        } catch (err) {
          console.error(err);
          showToast(`写真復元失敗: ${(err && err.message) || "不明なエラー"}`);
        } finally {
          e.target.value = "";
        }
      };
      fr.readAsText(file);
    });

    // 初期表示時にプルダウンを埋める
    refreshPackPhotoSelect();

    on("resetAllBtn", "click", () => {
      askConfirm("すべての登録データとデッキを削除して初期状態に戻しますか？", () => {
        state = { viewMode: "grid", binderCols: 5, packSort: "manual", deckSort: "manual", deckPriorityManual: false, regulations: [...DEFAULT_REGULATIONS], packs: createEmptyNinePacks(), decks: [], displayBoard: createDefaultDisplayBoard() };
        mergeBundledPokekaCatalogIntoState();
        refreshRegulationSelectOptions(); rebuildPocketRegPills(); saveState(); renderAll();
        showToast("初期状態に戻しました");
      });
    });

    on("confirmCancelBtn", "click", () => { if ($("confirmModal")) $("confirmModal").classList.remove("is-open"); confirmCallback = null; });
    on("confirmOkBtn", "click", () => {
      if ($("confirmModal")) $("confirmModal").classList.remove("is-open");
      if (confirmCallback) confirmCallback(); confirmCallback = null;
    });

    if (missingIds.length > 0) {
      showDiagError(`index.htmlに不足IDあり(${missingIds.length}件): ${missingIds.slice(0, 5).join(", ")}`);
    }
  }

  patchFileInputsForIOS();
  loadState();
  bindEvents();
  renderAll();
  updateHostBannerOffset();
  window.addEventListener("resize", updateHostBannerOffset);
  initDB().then(() => loadAllPhotosFromDB()).then(() => { seedBundledPhotosIntoCache(); renderAll(); });
})();
