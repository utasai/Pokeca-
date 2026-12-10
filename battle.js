(function () {
  "use strict";

  const STATE_KEY = "pokeca_binder_clean_v20";
  const BATTLE_DATA_KEY = "pokeca_battle_cards_v1";
  const GEMINI_KEY_STORAGE = "pokeca_gemini_api_key";
  const GEMINI_MODEL_STORAGE = "pokeca_gemini_model";
  const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
  const DB_NAME = "PokecaPhotoDB";
  const DB_STORE = "photos";

  const POKEMON_TYPES = ["草", "炎", "水", "雷", "超", "闘", "悪", "鋼", "ドラゴン", "無色"];
  const TYPE_INFO = {
    "草": { icon: "🌿", color: "#22c55e", bg: "#dcfce7" },
    "炎": { icon: "🔥", color: "#ef4444", bg: "#fee2e2" },
    "水": { icon: "💧", color: "#3b82f6", bg: "#dbeafe" },
    "雷": { icon: "⚡", color: "#eab308", bg: "#fef9c3" },
    "超": { icon: "🔮", color: "#a855f7", bg: "#f3e8ff" },
    "闘": { icon: "✊", color: "#d97706", bg: "#fef3c7" },
    "悪": { icon: "🌑", color: "#334155", bg: "#e2e8f0" },
    "鋼": { icon: "⚙️", color: "#64748b", bg: "#f1f5f9" },
    "ドラゴン": { icon: "🐉", color: "#ca8a04", bg: "#fef9c3" },
    "無色": { icon: "⭐", color: "#94a3b8", bg: "#f1f5f9" },
    "グッズ": { icon: "🎒", color: "#0ea5e9", bg: "#e0f2fe" },
    "ポケモンのどうぐ": { icon: "🛠️", color: "#8b5cf6", bg: "#ede9fe" },
    "サポート": { icon: "🧑", color: "#f97316", bg: "#ffedd5" },
    "スタジアム": { icon: "🏟️", color: "#10b981", bg: "#d1fae5" },
    "エネルギー": { icon: "🔋", color: "#14b8a6", bg: "#ccfbf1" }
  };

  const STATUS_BADGE_META = {
    poison: { label: "☠️どく", bg: "#7e22ce" },
    burn: { label: "🔥やけど", bg: "#ea580c" },
    asleep: { label: "💤ねむり", bg: "#2563eb" },
    paralyzed: { label: "⚡マヒ", bg: "#ca8a04" },
    confused: { label: "💫こんらん", bg: "#db2777" }
  };

 const TRAINER_EFFECT_LABELS = {
    none: "汎用 / 手動処理",
    rare_candy: "ふしぎなアメ（たね→2進化へ直接進化）",
    arven: "ペパー（山札からグッズ1枚＋どうぐ1枚）",
    recover_discard: "夜のタンカ（トラッシュからポケモン/エネ1枚手札へ）",
    super_rod: "すごいつりざお（トラッシュから計3枚まで山札へ）",
    max_rod: "つりざおMAX（トラッシュからポケモン/基本エネ計5枚まで手札へ）",
    pokepad: "ポケパッド（山札から非ルールポケモン1枚手札へ）",
    fight_gong: "ファイトゴング（山札から闘たね/基本闘エネ1枚手札へ）",
   power_protein: "パワープロテイン（この番、闘ポケモンのワザダメージ+30）",
    energy_switch: "エネルギーつけかえ（場のエネ1個を別ポケモンへ）",
    energy_retrieval: "エネルギー回収（トラッシュからエネ2枚手札へ）",
    pal_pad: "ともだちてちょう（トラッシュからサポ2枚山札へ）",
    draw7_discard: "博士の研究（手札すべてトラッシュし7枚引く）",
    carmine: "ゼイユ（手札すべてトラッシュし5枚引く・先攻1ターン目可）",
    iono: "ナンジャモ（お互い山札下に戻しサイド枚数引く）",
    judge: "ジャッジマン（お互い手札を山札に戻し4枚引く）",
    lillie_det: "リーリエの決心（手札を山札に戻し6枚引く・残りサイド6枚なら8枚）",
    canari: "カナリィ（手札1枚トラッシュ→山札から雷ポケモン4枚まで手札へ）",
    lana_aid: "スイレンのお世話（トラッシュから非ルールポケモン/基本エネ計3枚手札へ）",
    wally_comp: "ミツルの思いやり（メガシンカexのHP全回復＋エネすべて手札へ）",
    draw3: "山札から3枚引く",
    search_basic: "ネストボール（山札からたね1枚ベンチへ）",
    search_poffin: "なかよしポフィン（HP70以下のたね2枚ベンチへ）",
    search_pokemon: "ハイパーボール（手札2枚トラッシュ→ポケモン1枚）",
    energy_search: "大地の器（手札1枚トラッシュ→エネ2枚手札へ）",
    boss: "ボスの指令（相手のベンチとバトル場を入替）",
    switch: "ポケモンいれかえ（自分のバトル場とベンチを入替）",
    heal30: "きずぐすり（自分のポケモンのHPを30回復）",
    tool_hp30: "どうぐ：つけたポケモンの最大HP+30",
    tool_dmg20: "どうぐ：つけたポケモンのワザのダメージ+20",
    tool_retreat2: "どうぐ：にげるエネ-2（ふうせん等）",
    tool_hp100: "どうぐ：最大HP+100（ヒーローマント）",
   tool_brave_bangle: "どうぐ：非ルールが相手exへ与えるダメージ+30（ブレイブバングル）",
    tool_max_belt: "どうぐ：相手バトル場のexへ与えるダメージ+50（マキシマムベルト）",
    stadium_prism_tower: "スタジアム：番に1回、手札のロケット団ポケモン1トラッシュ→2枚引く（プリズムタワー）",
    stadium_rocket_factory: "スタジアム：この番ロケット団サポ使用済みなら番に1回2枚引く（ファクトリー）",
    stadium_battle_colosseum: "スタジアム：お互いのベンチは相手ワザ・特性効果でダメカンがのらない",
    stadium_festival: "スタジアム：お互いのエネ付きポケモンは特殊状態にならず回復（お祭り会場）",
    rocket_receiver: "ロケット団のレシーバー（山札からロケット団サポ1枚手札へ）",
    bug_catching_set: "むしとりセット（山札上7枚から草ポケモン・基本草エネ計2枚まで）",
    secret_box: "シークレットボックス（手札3枚トラッシュ→グッズ・どうぐ・サポ・スタ各1枚）",
    tool_scrapper: "ツールスクラッパー（お互いの場のどうぐを2枚までトラッシュ）",
    sacred_ash: "せいなるはい（トラッシュからポケモン5枚まで山札へ戻す）",
    rocket_athena: "ロケット団のアテナ（手札5枚／全員ロケット団なら8枚まで引く）",
    rocket_apollo: "ロケット団のアポロ（お互い山札下に戻し自分5枚・相手3枚引く）",
    rocket_giovanni: "ロケット団のサカキ（自分ロケット団入替＋相手ベンチ呼び出し）",
    rocket_proton: "ロケット団のランス（山札からロケット団たね3枚までベンチへ）",
    tarragon: "タラゴン（手札1枚トラッシュ＋トラッシュからポケモン・基本エネ計2枚）",
    morty_conviction: "マツバの確信（手札1枚トラッシュ＋相手ベンチ数ぶん引く）",
    kieran: "スグリ（自分バトル場入替 または この番相手ex・Vへダメージ+30）",
    gladion_decisive: "グラジオの決戦（サイド1枚を手札に加えこのカードをサイドへ）",
    roseanne_backup_v: "ジプソ（トラッシュから基本はがねエネ2枚まで自分のはがねポケモン1匹につける）",
    stadium_lock_colorless: "スタジアム：お互いの無色ポケモンの特性を無効化（監視塔）",
    stadium_levincia: "スタジアム：番に1回、トラッシュから基本雷エネ2枚まで手札へ（ハッコウシティ）",
    stadium_search_basic: "スタジアム：番に1回、たね1枚ベンチへ（ボウルタウン等）",
    stadium_draw1: "スタジアム：番に1回、山札を1枚引く",
    stadium_heal30: "スタジアム：番に1回、バトル場HPを30回復",
    stadium_energy_hand: "スタジアム：番に1回、山札からエネ1枚手札へ",
    stadium_switch: "スタジアム：番に1回、自分のバトル場とベンチ入替",
    stadium_hp30: "スタジアム（常時）：お互いの最大HP+30",
    stadium_dmg20: "スタジアム（常時）：お互いのワザダメージ+20",
    stadium_retreat_minus1: "スタジアム（常時）：お互いのにげるエネ-1（ビーチコート等）"
  };

  /* ================= 60枚サンプルAIデッキ（3種） ================= */
  const SAMPLE_DECKS = [
    {
      id: "sample_fire",
      name: "🔥 炎リザードンex（AIサンプル・60枚）",
      cards: [
        { name: "ヒトカゲ", count: 4, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 70, type: "炎", weakness: "水", retreat: 1, prizeCount: 1, attacks: [{ name: "ひのこ", cost: 1, damage: 30, effect: "" }] } },
        { name: "リザード", count: 2, spec: { category: "pokemon", stage: "1進化", evolvesFrom: "ヒトカゲ", hp: 100, type: "炎", weakness: "水", retreat: 2, prizeCount: 1, attacks: [{ name: "かえん", cost: 2, damage: 70, effect: "" }] } },
        { name: "リザードンex", count: 3, spec: { category: "pokemon", stage: "2進化", evolvesFrom: "リザード", hp: 330, type: "悪", weakness: "草", retreat: 2, prizeCount: 2, attacks: [{ name: "バーニングダーク", cost: 2, damage: 180, effect: "相手がすでに取ったサイドの枚数×30追加" }] } },
        { name: "ポッポ", count: 2, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 60, type: "無色", weakness: "雷", retreat: 1, prizeCount: 1, attacks: [{ name: "かぜおこし", cost: 1, damage: 20, effect: "" }] } },
        { name: "ピジョットex", count: 2, spec: { category: "pokemon", stage: "1進化", evolvesFrom: "ポッポ", hp: 280, type: "無色", weakness: "雷", retreat: 0, prizeCount: 2, attacks: [{ name: "ふきすさぶ", cost: 2, damage: 120, effect: "" }] } },
        { name: "エンテイV", count: 3, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 230, type: "炎", weakness: "水", retreat: 2, prizeCount: 2, attacks: [{ name: "バーニングロンド", cost: 2, damage: 100, effect: "" }] } },
        { name: "ネストボール", count: 3, spec: { category: "goods", trainerEffect: "search_basic", effectText: "山札からたねポケモンを1枚ベンチに出す。" } },
        { name: "ハイパーボール", count: 3, spec: { category: "goods", trainerEffect: "search_pokemon", effectText: "手札を2枚トラッシュし、山札からポケモンを1枚手札に加える。" } },
        { name: "なかよしポフィン", count: 3, spec: { category: "goods", trainerEffect: "search_poffin", effectText: "HP70以下のたねポケモンを2枚までベンチに出す。" } },
        { name: "ふしぎなアメ", count: 3, spec: { category: "goods", trainerEffect: "rare_candy", effectText: "場のたねポケモンを、手札の2進化ポケモンへ直接進化させる。" } },
        { name: "ポケモンいれかえ", count: 2, spec: { category: "goods", trainerEffect: "switch", effectText: "バトルポケモンとベンチポケモンを入れ替える。" } },
        { name: "大地の器", count: 2, spec: { category: "goods", trainerEffect: "energy_search", effectText: "手札を1枚トラッシュし、基本エネルギーを2枚まで手札に加える。" } },
        { name: "すごいつりざお", count: 1, spec: { category: "goods", trainerEffect: "super_rod", effectText: "トラッシュからポケモンと基本エネを計3枚まで山札に戻す。" } },
        { name: "夜のタンカ", count: 1, spec: { category: "goods", trainerEffect: "recover_discard", effectText: "トラッシュからポケモンか基本エネを1枚手札に加える。" } },
        { name: "エネルギーつけかえ", count: 1, spec: { category: "goods", trainerEffect: "energy_switch", effectText: "自分の場の基本エネ1個を別の自分のポケモンへ付け替える。" } },
        { name: "勇気のおまもり", count: 1, spec: { category: "tool", trainerEffect: "tool_hp30", effectText: "つけたポケモンの最大HPを+30する。" } },
        { name: "ペパー", count: 4, spec: { category: "support", trainerEffect: "arven", effectText: "山札からグッズ1枚とポケモンのどうぐ1枚を手札に加える。" } },
        { name: "博士の研究", count: 3, spec: { category: "support", trainerEffect: "draw7_discard", effectText: "手札をすべてトラッシュし、山札を7枚引く。" } },
        { name: "ナンジャモ", count: 3, spec: { category: "support", trainerEffect: "iono", effectText: "お互い手札を山札下に戻し、自分の残りサイド枚数ぶん引く。" } },
        { name: "ボスの指令", count: 2, spec: { category: "support", trainerEffect: "boss", effectText: "相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。" } },
        { name: "基本炎エネルギー", count: 12, spec: { category: "energy", type: "炎" } }
      ]
    },
    {
      id: "sample_psychic",
      name: "🔮 超サーナイトex（AIサンプル・60枚）",
      cards: [
        { name: "ラルトス", count: 4, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 70, type: "超", weakness: "悪", retreat: 1, prizeCount: 1, attacks: [{ name: "ねんりき", cost: 1, damage: 20, effect: "" }] } },
        { name: "キルリア", count: 3, spec: { category: "pokemon", stage: "1進化", evolvesFrom: "ラルトス", hp: 90, type: "超", weakness: "悪", retreat: 1, prizeCount: 1, attacks: [{ name: "マジカルショット", cost: 2, damage: 50, effect: "" }] } },
        { name: "サーナイトex", count: 3, spec: { category: "pokemon", stage: "2進化", evolvesFrom: "キルリア", hp: 310, type: "超", weakness: "悪", retreat: 2, prizeCount: 2, attacks: [{ name: "ミラクルフォース", cost: 3, damage: 190, effect: "" }] } },
        { name: "サケブシッポ", count: 3, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 90, type: "超", weakness: "悪", retreat: 1, prizeCount: 1, attacks: [{ name: "ほえさけぶ", cost: 2, damage: 80, effect: "" }] } },
        { name: "ミュウex", count: 3, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 180, type: "超", weakness: "悪", retreat: 0, prizeCount: 2, attacks: [{ name: "ゲノムハック", cost: 3, damage: 130, effect: "" }] } },
        { name: "ネストボール", count: 3, spec: { category: "goods", trainerEffect: "search_basic", effectText: "山札からたねポケモンを1枚ベンチに出す。" } },
        { name: "ハイパーボール", count: 3, spec: { category: "goods", trainerEffect: "search_pokemon", effectText: "手札を2枚トラッシュし、山札からポケモンを1枚手札に加える。" } },
        { name: "なかよしポフィン", count: 3, spec: { category: "goods", trainerEffect: "search_poffin", effectText: "HP70以下のたねポケモンを2枚までベンチに出す。" } },
        { name: "ふしぎなアメ", count: 2, spec: { category: "goods", trainerEffect: "rare_candy", effectText: "場のたねポケモンを、手札の2進化ポケモンへ直接進化させる。" } },
        { name: "ポケモンいれかえ", count: 2, spec: { category: "goods", trainerEffect: "switch", effectText: "バトルポケモンとベンチポケモンを入れ替える。" } },
        { name: "大地の器", count: 2, spec: { category: "goods", trainerEffect: "energy_search", effectText: "手札を1枚トラッシュし、基本エネルギーを2枚まで手札に加える。" } },
        { name: "夜のタンカ", count: 2, spec: { category: "goods", trainerEffect: "recover_discard", effectText: "トラッシュからポケモンか基本エネを1枚手札に加える。" } },
        { name: "すごいつりざお", count: 1, spec: { category: "goods", trainerEffect: "super_rod", effectText: "トラッシュからポケモンと基本エネを計3枚まで山札に戻す。" } },
        { name: "エネルギーつけかえ", count: 1, spec: { category: "goods", trainerEffect: "energy_switch", effectText: "場の基本エネ1個を別の自分のポケモンへ付け替える。" } },
        { name: "勇気のおまもり", count: 2, spec: { category: "tool", trainerEffect: "tool_hp30", effectText: "つけたポケモンの最大HPを+30する。" } },
        { name: "ペパー", count: 3, spec: { category: "support", trainerEffect: "arven", effectText: "山札からグッズ1枚とポケモンのどうぐ1枚を手札に加える。" } },
        { name: "博士の研究", count: 3, spec: { category: "support", trainerEffect: "draw7_discard", effectText: "手札をすべてトラッシュし、山札を7枚引く。" } },
        { name: "ナンジャモ", count: 3, spec: { category: "support", trainerEffect: "iono", effectText: "お互い手札を山札下に戻し、残りサイド枚数ぶん引く。" } },
        { name: "ボスの指令", count: 2, spec: { category: "support", trainerEffect: "boss", effectText: "相手のベンチとバトル場を入れ替える。" } },
        { name: "基本超エネルギー", count: 12, spec: { category: "energy", type: "超" } }
      ]
    },
    {
      id: "sample_electric",
      name: "⚡ 雷ミライドン速攻（AIサンプル・60枚）",
      cards: [
        { name: "ミライドンex", count: 3, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 220, type: "雷", weakness: "闘", retreat: 1, prizeCount: 2, attacks: [{ name: "フォトンブラスター", cost: 3, damage: 220, effect: "" }] } },
        { name: "ライコウV", count: 3, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 200, type: "雷", weakness: "闘", retreat: 1, prizeCount: 2, attacks: [{ name: "ライトニングロンド", cost: 2, damage: 110, effect: "" }] } },
        { name: "テツノカイナex", count: 2, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 230, type: "雷", weakness: "闘", retreat: 4, prizeCount: 2, attacks: [{ name: "アームプレス", cost: 3, damage: 160, effect: "" }] } },
        { name: "ピカチュウ", count: 4, spec: { category: "pokemon", stage: "たね", evolvesFrom: "", hp: 70, type: "雷", weakness: "闘", retreat: 1, prizeCount: 1, attacks: [{ name: "エレキボール", cost: 1, damage: 30, effect: "" }] } },
        { name: "ライチュウ", count: 3, spec: { category: "pokemon", stage: "1進化", evolvesFrom: "ピカチュウ", hp: 120, type: "雷", weakness: "闘", retreat: 1, prizeCount: 1, attacks: [{ name: "10まんボルト", cost: 2, damage: 120, effect: "" }] } },
        { name: "ネストボール", count: 4, spec: { category: "goods", trainerEffect: "search_basic", effectText: "山札からたねポケモンを1枚ベンチに出す。" } },
        { name: "ハイパーボール", count: 3, spec: { category: "goods", trainerEffect: "search_pokemon", effectText: "手札を2枚トラッシュし、ポケモンを1枚手札へ。" } },
        { name: "ポケモンいれかえ", count: 3, spec: { category: "goods", trainerEffect: "switch", effectText: "バトル場とベンチを入れ替える。" } },
        { name: "大地の器", count: 3, spec: { category: "goods", trainerEffect: "energy_search", effectText: "手札を1枚トラッシュし、基本エネを2枚手札へ。" } },
        { name: "エネルギーつけかえ", count: 3, spec: { category: "goods", trainerEffect: "energy_switch", effectText: "場の基本エネ1個を別の自分のポケモンへ付け替える。" } },
        { name: "夜のタンカ", count: 2, spec: { category: "goods", trainerEffect: "recover_discard", effectText: "トラッシュからポケモンか基本エネを1枚手札に加える。" } },
        { name: "すごいつりざお", count: 1, spec: { category: "goods", trainerEffect: "super_rod", effectText: "トラッシュから計3枚まで山札に戻す。" } },
        { name: "まけんきハチマキ", count: 2, spec: { category: "tool", trainerEffect: "tool_dmg20", effectText: "つけたポケモンのワザのダメージ+20。" } },
        { name: "ペパー", count: 3, spec: { category: "support", trainerEffect: "arven", effectText: "山札からグッズ1枚とポケモンのどうぐ1枚を手札に加える。" } },
        { name: "博士の研究", count: 3, spec: { category: "support", trainerEffect: "draw7_discard", effectText: "手札をすべてトラッシュし、7枚引く。" } },
        { name: "ナンジャモ", count: 3, spec: { category: "support", trainerEffect: "iono", effectText: "お互い手札を戻し、残りサイド枚数ぶん引く。" } },
        { name: "ボスの指令", count: 3, spec: { category: "support", trainerEffect: "boss", effectText: "相手のベンチとバトル場を入れ替える。" } },
        { name: "基本雷エネルギー", count: 12, spec: { category: "energy", type: "雷" } }
      ]
    }
  ];

  /* ================= 状態管理 ================= */
  let battleMetaMap = {};
  const photoMap = new Map();
  let G = null;
  let uidCounter = 1;
  let aiBusy = false;
  let aiSpeedMode = "superslow";
  let matchSessionId = 0;
  let zoomState = { mode: "hand", idx: 0, owner: "player", list: [] };
  let cutinSkipResolver = null;
  let coinSkipResolver = null;
  let coinChoiceResolver = null;
let drawSkipResolver = null;
  const pendingHandUids = new Set();
  const justDrawnUids = new Set();
  let drawShowcaseQueue = [];
  let drawShowcaseRunning = false;
  
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function norm(s) {
    return String(s || "").replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\s+/g, "").toLowerCase();
  }
  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function pace(ms) {
    if (aiSpeedMode === "superslow") return Math.round(ms * 1.7);
    if (aiSpeedMode === "slow") return Math.round(ms * 1.25);
    return Math.round(ms * 0.7);
  }
  function isSessionAlive(sid) { return Boolean(G && sid === matchSessionId); }

  function loadAppState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { packs: [], decks: [] };
  }
  function loadBattleMeta() {
    try {
      const raw = localStorage.getItem(BATTLE_DATA_KEY);
      if (raw) battleMetaMap = JSON.parse(raw) || {};
    } catch (_) { battleMetaMap = {}; }
  }
  function saveBattleMeta() {
    try { localStorage.setItem(BATTLE_DATA_KEY, JSON.stringify(battleMetaMap)); } catch (_) {}
  }
  function loadPhotosFromDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) return resolve();
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onsuccess = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(DB_STORE)) return resolve();
          const tx = db.transaction(DB_STORE, "readonly");
          const cur = tx.objectStore(DB_STORE).openCursor();
          cur.onsuccess = (ev) => {
            const c = ev.target.result;
            if (c) { photoMap.set(c.key, c.value); c.continue(); }
            else resolve();
          };
          cur.onerror = () => resolve();
        };
        req.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }
  function getApiKey() { try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim(); } catch (_) { return ""; } }
  function getApiModel() { try { return localStorage.getItem(GEMINI_MODEL_STORAGE) || DEFAULT_GEMINI_MODEL; } catch (_) { return DEFAULT_GEMINI_MODEL; } }

  function toast(msg) {
    const el = document.getElementById("toastBanner");
    if (el) {
      el.textContent = msg;
      el.classList.add("is-show");
      clearTimeout(toast._t);
      toast._t = setTimeout(() => el.classList.remove("is-show"), 2600);
    }
  }

  function getCardTypeInfo(card) {
    if (!card) return TYPE_INFO["無色"];
    if (TYPE_INFO[card.type]) return TYPE_INFO[card.type];
    if (card.category === "energy") return TYPE_INFO["エネルギー"];
    if (card.category === "support") return TYPE_INFO["サポート"];
    if (card.category === "goods") return TYPE_INFO["グッズ"];
    if (card.category === "tool") return TYPE_INFO["ポケモンのどうぐ"];
    if (card.category === "stadium") return TYPE_INFO["スタジアム"];
    return TYPE_INFO["無色"];
  }

  /* ================= ポケポケ風 演出ユーティリティ ================= */
  function fairCoinFlip() {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return (buf[0] & 1) === 0;
    }
    return Math.random() < 0.5;
  }

  async function playCoinFlipAnimation(playerWonFlip, sid) {
    const ov = document.getElementById("btlCoinOverlay");
    const coin = document.getElementById("btlCoin3d");
    const title = document.getElementById("btlCoinTitle");
    const sub = document.getElementById("btlCoinSub");
    const frontTxt = document.getElementById("btlCoinFrontLabel");
    const backTxt = document.getElementById("btlCoinBackLabel");
    const choiceBox = document.getElementById("btlCoinChoiceBtns");
    const firstBtn = document.getElementById("btlChooseFirstBtn");
    const secondBtn = document.getElementById("btlChooseSecondBtn");
    if (!ov || !coin) return playerWonFlip ? "player" : "ai";

    if (choiceBox) choiceBox.style.display = "none";
    if (frontTxt) frontTxt.textContent = "表・勝ち";
    if (backTxt) backTxt.textContent = "裏・AI";
    title.textContent = "先攻・後攻を決めています...";
    sub.textContent = "表ならあなたの勝ち（先攻・後攻を選択） ／ 裏ならAIの勝ち";
    coin.className = "btl-coin-3d";
    ov.classList.add("is-open");

    await wait(140);
    if (!isSessionAlive(sid)) { ov.classList.remove("is-open"); return null; }

    void coin.offsetWidth;
    coin.classList.add(playerWonFlip ? "is-spin-heads" : "is-spin-tails");

    await wait(1650);
    if (!isSessionAlive(sid)) { ov.classList.remove("is-open"); return null; }

    if (playerWonFlip) {
      title.textContent = "✨ 表！あなたの勝ち！";
      sub.textContent = "先攻・後攻を選んでください（先攻1ターン目はサポート・ワザ不可／後攻は可）";
      if (choiceBox && firstBtn && secondBtn) {
        choiceBox.style.display = "flex";
        const chosenSide = await new Promise((resolve) => {
          const finish = (side) => {
            coinChoiceResolver = null;
            firstBtn.onclick = null;
            secondBtn.onclick = null;
            resolve(side);
          };
          coinChoiceResolver = finish;
          firstBtn.onclick = (e) => { e.stopPropagation(); finish("player"); };
          secondBtn.onclick = (e) => { e.stopPropagation(); finish("ai"); };
        });
        choiceBox.style.display = "none";
        ov.classList.remove("is-open");
        return chosenSide;
      }
      await wait(1200);
      ov.classList.remove("is-open");
      return "player";
    } else {
      title.textContent = "🤖 裏！AIの勝ち（AIが先攻）";
      sub.textContent = "手札からたねポケモンを選んでバトル開始（後攻は1ターン目からサポート・ワザ可）";
      await wait(1500);
      ov.classList.remove("is-open");
      return "ai";
    }
  }

  async function playUtilityCoinFlip(labelText = "コイントス") {
    const ov = document.getElementById("btlCoinOverlay");
    const coin = document.getElementById("btlCoin3d");
    const title = document.getElementById("btlCoinTitle");
    const sub = document.getElementById("btlCoinSub");
    const frontTxt = document.getElementById("btlCoinFrontLabel");
    const backTxt = document.getElementById("btlCoinBackLabel");
    const choiceBox = document.getElementById("btlCoinChoiceBtns");
    if (choiceBox) choiceBox.style.display = "none";
    if (!ov || !coin) return fairCoinFlip();

    const isHeads = fairCoinFlip();
    if (frontTxt) frontTxt.textContent = "表（オモテ）";
    if (backTxt) backTxt.textContent = "裏（ウラ）";
    title.textContent = `🪙 ${labelText}...`;
    sub.textContent = "コインを投げています";
    coin.className = "btl-coin-3d";
    ov.classList.add("is-open");

    await wait(100);
    void coin.offsetWidth;
    coin.classList.add(isHeads ? "is-spin-heads" : "is-spin-tails");
    await wait(1600);

    title.textContent = isHeads ? "✨ 表（オモテ）！" : "🔮 裏（ウラ）！";
    sub.textContent = "タップで閉じる";

    await new Promise((resolve) => {
      const t = setTimeout(() => { coinSkipResolver = null; resolve(); }, 1500);
      coinSkipResolver = () => { clearTimeout(t); coinSkipResolver = null; resolve(); };
    });
    ov.classList.remove("is-open");
    return isHeads;
  }

  async function playTurnTransition(endingSideKey, nextSideKey, nextTurnNum, sid) {
    const ov = document.getElementById("btlTurnBannerOverlay");
    const band = document.getElementById("btlTurnBannerBand");
    const mainTxt = document.getElementById("btlTurnBannerMain");
    const subTxt = document.getElementById("btlTurnBannerSub");
    if (!ov || !band) return;

    if (endingSideKey) {
      band.className = "btl-turn-band is-end";
      mainTxt.textContent = "TURN END";
      subTxt.textContent = endingSideKey === "player" ? "あなたの番を終了" : "AIの番が終了";
      ov.classList.add("is-open");
      await wait(pace(700));
      if (!isSessionAlive(sid)) { ov.classList.remove("is-open"); return; }
      ov.classList.remove("is-open");
      await wait(200);
      if (!isSessionAlive(sid)) return;
    }

    const isPl = nextSideKey === "player";
    band.className = `btl-turn-band ${isPl ? "is-your-turn" : "is-ai-turn"}`;
    mainTxt.textContent = isPl ? "YOUR TURN" : "AI'S TURN";
    subTxt.textContent = `TURN ${nextTurnNum} — ${isPl ? "あなたの番" : "相手の番"}`;
    ov.classList.add("is-open");
    await wait(pace(980));
    ov.classList.remove("is-open");
    await wait(180);
  }

  async function showActionCutin({ badge, title, detail, card, accent = "ai", duration = 1400 }, sid) {
    const ov = document.getElementById("btlCutinOverlay");
    const box = document.getElementById("btlCutinCard");
    if (!ov || !box) return;

    const ti = getCardTypeInfo(card);
    const visualHtml = card
      ? (card.photoUrl
          ? `<img src="${card.photoUrl}" class="btl-cutin-img" alt="${esc(card.name)}" />`
          : `<div class="btl-cutin-fb" style="background:${ti.bg};border-color:${ti.color};">
               <div style="font-size:10px;font-weight:900;color:#0f172a;">${esc(card.name)}</div>
               <div style="font-size:32px;margin:auto 0;">${ti.icon}</div>
               <div style="font-size:9px;font-weight:800;color:#475569;">${card.category === "pokemon" ? `HP ${card.hp}` : esc(card.category)}</div>
             </div>`)
      : "";

    box.className = `btl-cutin-box is-${accent}`;
    box.innerHTML = `
      <div class="btl-cutin-badge">${esc(badge)}</div>
      ${visualHtml ? `<div class="btl-cutin-visual">${visualHtml}</div>` : ""}
      <div class="btl-cutin-title">${esc(title)}</div>
      ${detail ? `<div class="btl-cutin-detail">${esc(detail)}</div>` : ""}
      <div class="btl-cutin-tap-hint">タップで次へ</div>
    `;
    ov.classList.add("is-open");

    const totalMs = pace(duration);
    await new Promise((resolve) => {
      const t = setTimeout(() => { cutinSkipResolver = null; resolve(); }, totalMs);
      cutinSkipResolver = () => { clearTimeout(t); cutinSkipResolver = null; resolve(); };
    });

    ov.classList.remove("is-open");
    if (!isSessionAlive(sid)) return;
    await wait(pace(280));
  }

  function flashBoardTarget(selector, className = "is-fx-pulse", ms = 1100) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), ms);
  }

  async function playDamageHitEffect(defKey, dmg, weakText, sid) {
    const sel = defKey === "ai" ? "#btlAiActive" : "#btlPlActive";
    const holder = document.querySelector(sel);
    if (holder) {
      holder.classList.remove("is-fx-shake");
      void holder.offsetWidth;
      holder.classList.add("is-fx-shake");

      const pop = document.createElement("div");
      pop.className = "btl-dmg-popup";
      pop.innerHTML = `-${dmg}${weakText ? `<div class="btl-dmg-weak">弱点×2!</div>` : ""}`;
      holder.appendChild(pop);
      setTimeout(() => {
        holder.classList.remove("is-fx-shake");
        pop.remove();
      }, 1250);
    }
    await wait(pace(950));
    if (!isSessionAlive(sid)) return;
  }

  /* ================= カード解決＆スマート初期値推定 ================= */
  function findBinderCard(appState, dc) {
    if (dc.packId && dc.slotNum) {
      const p = (appState.packs || []).find((x) => String(x.id) === String(dc.packId));
      if (p) {
        const c = (p.cards && (p.cards[dc.slotNum] || p.cards[String(dc.slotNum)])) || {};
        return { packId: p.id, slotNum: Number(dc.slotNum), name: c.name || dc.name, type: c.type || "無色", rarity: c.rarity || "C", photoKey: `${p.id}__${Number(dc.slotNum)}` };
      }
    }
    const target = norm(dc.name);
    for (const p of (appState.packs || [])) {
      for (const [sStr, c] of Object.entries(p.cards || {})) {
        if (c && c.name && norm(c.name) === target) {
          return { packId: p.id, slotNum: Number(sStr), name: c.name, type: c.type || "無色", rarity: c.rarity || "C", photoKey: `${p.id}__${Number(sStr)}` };
        }
      }
    }
    return { packId: null, slotNum: null, name: dc.name, type: /エネルギー/.test(dc.name || "") ? "エネルギー" : "無色", rarity: "C", photoKey: null };
  }

  function guessTrainerEffect(name, category) {
    const n = norm(name);
    if (category === "stadium") {
      if (n.includes("プリズムタワー")) return "stadium_prism_tower";
      if (n.includes("ロケット団のファクトリー") || n.includes("ファクトリー")) return "stadium_rocket_factory";
      if (n.includes("バトルコロシアム")) return "stadium_battle_colosseum";
      if (n.includes("お祭り会場")) return "stadium_festival";
      if (n.includes("ロケット団の監視塔") || n.includes("監視塔")) return "stadium_lock_colorless";
      if (n.includes("ハッコウシティ")) return "stadium_levincia";
      if (n.includes("ボウルタウン") || n.includes("テーブルシティ")) return "stadium_search_basic";
      if (n.includes("ビーチコート")) return "stadium_retreat_minus1";
      if (n.includes("エキサイトスタジアム") || n.includes("重力玉")) return "stadium_hp30";
      if (n.includes("ポケストップ") || n.includes("バトルコロシアム")) return "stadium_draw1";
      return "none";
    }
   if (category === "tool") {
     if (n.includes("ブレイブバングル")) return "tool_brave_bangle";
      if (n.includes("マキシマムベルト")) return "tool_max_belt";
      if (n.includes("ヒーローマント")) return "tool_hp100";
      if (n.includes("ふうせん")) return "tool_retreat2";
      if (n.includes("おまもり") || n.includes("マント")) return "tool_hp30";
      if (n.includes("ベルト") || n.includes("ハチマキ") || n.includes("バンド")) return "tool_dmg20";
      return "tool_hp30";
    }
    if (n.includes("つりざおmax") || n.includes("つりざおMAX")) return "max_rod";
    if (n.includes("ポケパッド")) return "pokepad";
    if (n.includes("ファイトゴング")) return "fight_gong";
    if (n.includes("パワープロテイン")) return "power_protein";
    if (n.includes("ロケット団のレシーバー")) return "rocket_receiver";
    if (n.includes("むしとりセット")) return "bug_catching_set";
    if (n.includes("シークレットボックス")) return "secret_box";
    if (n.includes("ツールスクラッパー")) return "tool_scrapper";
    if (n.includes("せいなるはい")) return "sacred_ash";
    if (n.includes("ロケット団のアテナ")) return "rocket_athena";
    if (n.includes("ロケット団のアポロ")) return "rocket_apollo";
    if (n.includes("ロケット団のサカキ")) return "rocket_giovanni";
    if (n.includes("ロケット団のランス")) return "rocket_proton";
    if (n.includes("タラゴン")) return "tarragon";
    if (n.includes("マツバの確信")) return "morty_conviction";
    if (n.includes("スグリ")) return "kieran";
    if (n.includes("グラジオ")) return "gladion_decisive";
    if (n.includes("ジプソ")) return "roseanne_backup_v";
    if (n.includes("ゼイユ")) return "carmine";
    if (n.includes("ジャッジマン")) return "judge";
    if (n.includes("リーリエの決心")) return "lillie_det";
    if (n.includes("カナリィ")) return "canari";
    if (n.includes("スイレンのお世話")) return "lana_aid";
    if (n.includes("ミツルの思いやり")) return "wally_comp";
    if (n.includes("ふしぎなアメ")) return "rare_candy";
    if (n.includes("ペパー")) return "arven";
    if (n.includes("夜のタンカ") || n.includes("タンカ")) return "recover_discard";
    if (n.includes("すごいつりざお") || n.includes("つりざお")) return "super_rod";
    if (n.includes("エネルギーつけかえ") || n.includes("つけかえ")) return "energy_switch";
    if (n.includes("エネルギー回収")) return "energy_retrieval";
    if (n.includes("ともだちてちょう")) return "pal_pad";
    if (n.includes("博士の研究")) return "draw7_discard";
    if (n.includes("ナンジャモ")) return "iono";
    if (n.includes("ネストボール")) return "search_basic";
    if (n.includes("ポフィン")) return "search_poffin";
    if (n.includes("ハイパーボール") || n.includes("スーパーボール") || n.includes("キャプチャー")) return "search_pokemon";
    if (n.includes("大地の器") || n.includes("エネルギー転送") || n.includes("アカマツ")) return "energy_search";
    if (n.includes("ボスの指令") || n.includes("カウンターキャッチャー")) return "boss";
    if (n.includes("いれかえ") || n.includes("プライムキャッチャー")) return "switch";
    if (n.includes("きずぐすり") || n.includes("ピクニック")) return "heal30";
    if (n.includes("リーリエ") || n.includes("ネモ") || n.includes("ジャッジマン") || n.includes("アクロマ") || n.includes("ゼイユ")) return "draw3";
    return "none";
  }

  function getDefaultSpec(name, rawType) {
    const n = String(name || "");
    const t = rawType || "無色";
    if (t === "エネルギー" || /エネルギー/.test(n)) {
      let eType = "無色";
      for (const pt of POKEMON_TYPES) { if (n.includes(pt)) { eType = pt; break; } }
      return { category: "energy", type: eType, aiScanned: false };
    }
    if (t === "グッズ") return { category: "goods", type: "グッズ", trainerEffect: guessTrainerEffect(n, "goods"), effectText: "", aiScanned: false };
    if (t === "ポケモンのどうぐ") return { category: "tool", type: "ポケモンのどうぐ", trainerEffect: guessTrainerEffect(n, "tool"), effectText: "", aiScanned: false };
    if (t === "サポート") return { category: "support", type: "サポート", trainerEffect: guessTrainerEffect(n, "support"), effectText: "", aiScanned: false };
    if (t === "スタジアム") return { category: "stadium", type: "スタジアム", trainerEffect: "none", effectText: "", aiScanned: false };

    const isMega = /メガ/.test(n) && /ex/i.test(n);
    const isEx = /ex|vstar|vmax|v$/i.test(n);
    const hp = isMega ? 320 : (isEx ? 220 : 80);
    const prizeCount = isMega ? 3 : (isEx ? 2 : 1);
    const dmg = isMega ? 210 : (isEx ? 140 : 40);
    const cost = isMega ? 3 : (isEx ? 2 : 1);
    return {
      category: "pokemon",
      stage: "たね",
      evolvesFrom: "",
      hp,
      type: POKEMON_TYPES.includes(t) ? t : "無色",
      weakness: "",
      retreat: isEx ? 2 : 1,
      prizeCount,
      attacks: [{ name: "たいあたり", cost, damage: dmg, effect: "" }],
      effectText: "",
      aiScanned: false
    };
  }

  function getCardSpec(binderCard) {
    const keySlot = binderCard.photoKey;
    const keyName = `name__${norm(binderCard.name)}`;
    let spec = null;
    if (keySlot && battleMetaMap[keySlot]) spec = { ...battleMetaMap[keySlot] };
    else if (battleMetaMap[keyName]) spec = { ...battleMetaMap[keyName] };
    else spec = getDefaultSpec(binderCard.name, binderCard.type);

    if (["goods", "support", "tool", "stadium"].includes(spec.category) && (!spec.trainerEffect || spec.trainerEffect === "none")) {
      const guessed = guessTrainerEffect(binderCard.name, spec.category);
      if (guessed !== "none") spec.trainerEffect = guessed;
    }
    return spec;
  }

  function setCardSpec(binderCard, spec) {
    const clean = { ...spec };
    if (binderCard.photoKey) battleMetaMap[binderCard.photoKey] = clean;
    if (binderCard.name) battleMetaMap[`name__${norm(binderCard.name)}`] = clean;
    saveBattleMeta();
  }

  /* ================= Gemini AI 対戦データ読取 ================= */
  async function scanBattleDataWithGemini(dataUrl, fallbackName, fallbackType) {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("Gemini APIキーが設定されていません");
    const base64 = String(dataUrl || "").split(",")[1];
    if (!base64) throw new Error("写真データがありません");

    const model = getApiModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = `日本語版ポケモンカードの画像から対戦用データを精細に読み取り、以下のJSON形式のみを出力してください（余計な文章やMarkdown不要）。

{
  "category": "pokemon | goods | tool | support | stadium | energy のいずれか1つ",
  "stage": "ポケモンの場合: たね | 1進化 | 2進化（ポケモン以外は空文字）",
  "evolvesFrom": "進化ポケモンの場合、左上に書かれた進化元のポケモン名（例：キルリア）。たね・ポケモン以外は空文字",
  "hp": 220,
  "type": "草 | 炎 | 水 | 雷 | 超 | 闘 | 悪 | 鋼 | ドラゴン | 無色 のいずれか（エネルギーの場合はそのタイプ、トレーナーズは空文字）",
  "weakness": "左下の弱点タイプ（草/炎/水/雷/超/闘/悪/鋼/ドラゴン/無色、なければ空文字）",
  "retreat": 1,
  "prizeCount": 1,
  "attacks": [
    { "name": "ワザ名", "cost": 2, "damage": 120, "effect": "短い効果説明" }
  ],
  "trainerEffect": "トレーナーズの場合、次から最も近いものを選択: none, rare_candy, arven, recover_discard, super_rod, energy_switch, energy_retrieval, pal_pad, draw7_discard, iono, draw3, search_basic, search_poffin, search_pokemon, energy_search, boss, switch, heal30, tool_hp30, tool_dmg20",
  "effectText": "トレーナーズや特性の要約（45文字以内）"
}
※ prizeCount は通常ポケモン=1、ex/V=2、メガ進化ex/VMAX=3。
※ attacks の cost は必要なエネルギーの合計個数（整数）、damage は数値部分のみ（整数、ダメージなしは0）。`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }],
        generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
      })
    });
    if (!res.ok) {
      const ej = await res.json().catch(() => ({}));
      throw new Error((ej.error && ej.error.message) || `HTTP ${res.status}`);
    }
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const parsed = JSON.parse(txt.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim());

    const def = getDefaultSpec(fallbackName, fallbackType);
    const cat = ["pokemon", "goods", "tool", "support", "stadium", "energy"].includes(parsed.category) ? parsed.category : def.category;
    const attacks = Array.isArray(parsed.attacks) && parsed.attacks.length > 0
      ? parsed.attacks.slice(0, 3).map((a) => ({
          name: String(a.name || "ワザ").trim(),
          cost: Math.max(0, Math.min(6, Number(a.cost) || 0)),
          damage: Math.max(0, Number(a.damage) || 0),
          effect: String(a.effect || "").trim()
        }))
      : (def.attacks || []);

    const guessedEff = guessTrainerEffect(fallbackName, cat);
    const parsedEff = TRAINER_EFFECT_LABELS[parsed.trainerEffect] ? parsed.trainerEffect : "none";

    return {
      category: cat,
      stage: ["たね", "1進化", "2進化"].includes(parsed.stage) ? parsed.stage : "たね",
      evolvesFrom: String(parsed.evolvesFrom || "").trim(),
      hp: Math.max(30, Number(parsed.hp) || def.hp || 80),
      type: POKEMON_TYPES.includes(parsed.type) ? parsed.type : def.type,
      weakness: POKEMON_TYPES.includes(parsed.weakness) ? parsed.weakness : "",
      retreat: Math.max(0, Math.min(5, Number(parsed.retreat) || 0)),
      prizeCount: [1, 2, 3].includes(Number(parsed.prizeCount)) ? Number(parsed.prizeCount) : (def.prizeCount || 1),
      attacks,
      trainerEffect: parsedEff !== "none" ? parsedEff : guessedEff,
      effectText: String(parsed.effectText || "").trim(),
      aiScanned: true
    };
  }

  /* ================= デッキ構築ヘルパー ================= */
  function getAllDeckChoices() {
    const appState = loadAppState();
    const userDecks = (appState.decks || []).map((d) => ({ id: `user:${d.id}`, label: `🃏 ${d.name}（マイデッキ）`, isUser: true, raw: d }));
    const samples = SAMPLE_DECKS.map((s) => ({ id: `sample:${s.id}`, label: s.name, isUser: false, raw: s }));
    return [...userDecks, ...samples];
  }

  function buildRuntimeDeck(choiceId) {
    const appState = loadAppState();
    const list = [];
    if (choiceId.startsWith("sample:")) {
      const sid = choiceId.slice(7);
      const sd = SAMPLE_DECKS.find((x) => x.id === sid) || SAMPLE_DECKS[0];
      sd.cards.forEach((c) => {
        for (let i = 0; i < c.count; i++) {
          list.push({
            uid: `c_${uidCounter++}`,
            name: c.name,
            photoUrl: "",
            ...JSON.parse(JSON.stringify(c.spec))
          });
        }
      });
      return { deckName: sd.name, cards: list };
    }
    const did = choiceId.slice(5);
    const ud = (appState.decks || []).find((x) => x.id === did);
    if (!ud) return null;
    (ud.cards || []).forEach((dc) => {
      const bInfo = findBinderCard(appState, dc);
      const spec = getCardSpec(bInfo);
      const photoUrl = bInfo.photoKey ? (photoMap.get(bInfo.photoKey) || "") : "";
      const cnt = Math.max(0, Number(dc.count) || 0);
      for (let i = 0; i < cnt; i++) {
        list.push({
          uid: `c_${uidCounter++}`,
          name: bInfo.name || dc.name,
          photoUrl,
          ...JSON.parse(JSON.stringify(spec))
        });
      }
    });
    return { deckName: ud.name, cards: list };
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ================= 対戦エンジン（本家60枚・サイド6枚・特殊状態対応） ================= */
  function createPokemonSlot(card, turnNum) {
    return {
      card,
      damage: 0,
      energies: [],
      tool: null,
      stack: [card],
      playedTurn: turnNum,
      status: { poison: false, burn: false, special: null }
    };
  }

 function clearSlotStatus(slot) {
    if (!slot) return;
    slot.status = { poison: false, burn: false, special: null };
    slot.cantAttackTurn = 0;
    slot.cantAttackName = "";
  }
  function getActiveStatusKeys(slot) {
    if (!slot || !slot.status) return [];
    const list = [];
    if (slot.status.poison) list.push("poison");
    if (slot.status.burn) list.push("burn");
    if (slot.status.special && STATUS_BADGE_META[slot.status.special]) list.push(slot.status.special);
    return list;
  }

 function getMaxHp(slot) {
    if (!slot || !slot.card) return 0;
    const base = Number(slot.card.hp) || 80;
    let bonus = 0;
    if (slot.tool) {
      if (slot.tool.trainerEffect === "tool_hp100" || String(slot.tool.name || "").includes("ヒーローマント")) bonus += 100;
      else if (slot.tool.trainerEffect === "tool_hp30") bonus += 30;
    }
   if (slot.card.type === "草" && (slot.energies || []).some((e) => String(e.name || "").includes("グロウくさ") || String(e.name || "").includes("グロウ草"))) {
      bonus += 20;
    }
    if (slot.card.abilityType === "adrena_power" || String(slot.card.abilityName || "").includes("アドレナパワー")) {
      const hasDark = (slot.energies || []).some((e) => e.type === "悪" || String(e.name || "").includes("悪") || String(e.name || "").includes("プリズム") || String(e.name || "").includes("レガシー"));
      if (hasDark) bonus += 100;
    }
    const stBonus = (G && G.stadium && G.stadium.trainerEffect === "stadium_hp30") ? 30 : 0;
    return base + bonus + stBonus;
  }
 function getRetreatCost(slot) {
    if (!slot || !slot.card) return 0;
    let cost = Number(slot.card.retreat ?? 1);
    if (G && G.stadium && G.stadium.trainerEffect === "stadium_retreat_minus1") cost -= 1;
    if (slot.tool && (slot.tool.trainerEffect === "tool_retreat2" || String(slot.tool.name || "").includes("ふうせん"))) {
      cost -= 2;
    }
    return Math.max(0, cost);
  }

function hasRockFightingProtection(slot) {
    if (!slot || !slot.card || slot.card.type !== "闘") return false;
    return (slot.energies || []).some((e) => {
      const n = String(e.name || "");
      return n.includes("ロック闘") || n.includes("ロックとう");
    });
  }

// 特殊エネルギー2個分を含めた実質エネルギー個数
  function getEffectiveEnergyCount(slot) {
    if (!slot || !slot.card) return 0;
    const isRocket = String(slot.card.name || "").includes("ロケット団");
    const isStage2Ex = getNormalizedStage(slot.card) === "2進化" && /(ex|EX)/.test(String(slot.card.name || ""));
    return (slot.energies || []).reduce((sum, e) => {
      const n = String(e.name || "");
      if (isRocket && n.includes("ロケット団エネルギー")) return sum + 2;
      if (n.includes("ダブルターボ")) return sum + 2;
      if (isStage2Ex && n.includes("ネオアッパー")) return sum + 2;
      return sum + 1;
    }, 0);
  }

  // 場にいる特定の特性・スタジアムが有効か判定（ロケット団の監視塔による無色無効化も考慮）
  function hasActiveFieldAbility(side, abilityKey, nameHint) {
    if (!side) return false;
    const lockColorless = !!(G && G.stadium && (G.stadium.trainerEffect === "stadium_lock_colorless" || String(G.stadium.name || "").includes("ロケット団の監視塔")));
    return [side.active, ...side.bench].some((sl) => {
      if (!sl || !sl.card) return false;
      if (lockColorless && (sl.card.type || "無色") === "無色") return false;
      const abType = sl.card.abilityType || "";
      const abName = String(sl.card.abilityName || "");
      return abType === abilityKey || (nameHint && abName.includes(nameHint));
    });
  }

  function isBattleColosseumActive() {
    return !!(G && G.stadium && (G.stadium.trainerEffect === "stadium_battle_colosseum" || String(G.stadium.name || "").includes("バトルコロシアム")));
  }

  function isFestivalStadiumActive() {
    return !!(G && G.stadium && (G.stadium.trainerEffect === "stadium_festival" || String(G.stadium.name || "").includes("お祭り会場")));
  }
  
  function canEvolveOnto(evoCard, targetSlot, currentTurn) {
    if (!evoCard || evoCard.category !== "pokemon" || !targetSlot) return false;
    if (currentTurn <= 2) return false;
    if (targetSlot.playedTurn >= currentTurn) return false;
    const targetStage = targetSlot.card.stage || "たね";
    const evoStage = evoCard.stage || "たね";
    if (evoStage === "たね") return false;

    const from = norm(evoCard.evolvesFrom || "");
    const tName = norm(targetSlot.card.name || "");
    if (from) {
      return tName === from || tName.includes(from) || from.includes(tName);
    }
    if (evoStage === "1進化" && targetStage === "たね") return true;
    if (evoStage === "2進化" && targetStage === "1進化") return true;
    return false;
  }

  function isLikelyRareCandyPair(basicCard, stage2Card, side) {
    const bName = norm(basicCard.name), s2Name = norm(stage2Card.name);
    if (bName.includes("ヒトカゲ") && s2Name.includes("リザードン")) return true;
    if (bName.includes("ラルトス") && s2Name.includes("サーナイト")) return true;
    if (bName.includes("ドラメシヤ") && s2Name.includes("ドラパルト")) return true;
    if (bName.includes("セビエ") && s2Name.includes("セグレイブ")) return true;
    if (bName.includes("ポッポ") && s2Name.includes("ピジョット")) return true;
    const s2From = norm(stage2Card.evolvesFrom || "");
    if (s2From && side) {
      const pool = [...side.deck, ...side.hand, ...side.discard];
      const mid = pool.find((c) => c.category === "pokemon" && norm(c.name) === s2From);
      if (mid && mid.evolvesFrom && norm(mid.evolvesFrom) === bName) return true;
    }
    return basicCard.type === stage2Card.type;
  }

  /* 引いたカードを中央に大きく表示してから手札へ送る演出（回転なし） */
  function enqueuePlayerHandShowcase(cards, badgeText = "🃏 ドロー！") {
    if (!G || !Array.isArray(cards) || cards.length === 0) return;
    cards.forEach((c) => {
      if (c && c.uid) pendingHandUids.add(c.uid);
    });
    drawShowcaseQueue.push({ cards: [...cards], badgeText, sid: matchSessionId });
    if (!drawShowcaseRunning) processDrawShowcaseQueue();
  }

/* 演出が終わるまで await で待てる版（サイド獲得などカットインと並べたい時用） */
  function playPlayerHandShowcaseNow(cards, badgeText = "🃏 手札へ！") {
    if (!G || !Array.isArray(cards) || cards.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      cards.forEach((c) => {
        if (c && c.uid) pendingHandUids.add(c.uid);
      });
      drawShowcaseQueue.push({ cards: [...cards], badgeText, sid: matchSessionId, onDone: resolve });
      if (!drawShowcaseRunning) processDrawShowcaseQueue();
    });
  }
  
 async function processDrawShowcaseQueue() {
    if (drawShowcaseRunning) return;
    drawShowcaseRunning = true;
    const ov = document.getElementById("btlDrawOverlay");
    const stage = document.getElementById("btlDrawStage");
    const badgeEl = document.getElementById("btlDrawBadge");
    const nameEl = document.getElementById("btlDrawName");

    try {
      while (drawShowcaseQueue.length > 0) {
        const item = drawShowcaseQueue.shift();
        if (!isSessionAlive(item.sid) || !ov || !stage) {
          item.cards.forEach((c) => c && pendingHandUids.delete(c.uid));
          if (item.onDone) item.onDone();
          continue;
        }

        const isMulti = item.cards.length > 1;
        badgeEl.textContent = item.badgeText;
        nameEl.textContent = isMulti
          ? `${item.cards.length}枚を手札に加えます`
          : item.cards[0].name;

        stage.className = `btl-draw-stage${isMulti ? " is-multi" : ""}`;
        stage.innerHTML = item.cards.map((card) => {
          const ti = getCardTypeInfo(card);
          return `
            <div class="btl-draw-card" style="border-color:${ti.color};">
              ${card.photoUrl
                ? `<img src="${card.photoUrl}" alt="${esc(card.name)}" />`
                : `<div class="btl-draw-fb" style="background:${ti.bg};">
                     <div style="font-size:${isMulti ? "9px" : "13px"};font-weight:900;color:#0f172a;">${esc(card.name)}</div>
                     <div style="font-size:${isMulti ? "24px" : "44px"};margin:auto 0;">${ti.icon}</div>
                     <div style="font-size:${isMulti ? "8px" : "11px"};font-weight:800;color:#475569;">${card.category === "pokemon" ? `HP ${card.hp}` : esc(card.category)}</div>
                   </div>`}
            </div>
          `;
        }).join("");

        ov.classList.remove("is-to-hand");
        ov.classList.add("is-open");

        const holdMs = pace(isMulti ? 1250 : 900);
        await new Promise((resolve) => {
          const t = setTimeout(() => { drawSkipResolver = null; resolve(); }, holdMs);
          drawSkipResolver = () => { clearTimeout(t); drawSkipResolver = null; resolve(); };
        });

        if (!isSessionAlive(item.sid)) {
          ov.classList.remove("is-open", "is-to-hand");
          item.cards.forEach((c) => c && pendingHandUids.delete(c.uid));
          if (item.onDone) item.onDone();
          break;
        }

        ov.classList.add("is-to-hand");
        await wait(360);
        ov.classList.remove("is-open", "is-to-hand");

        item.cards.forEach((c) => {
          if (!c || !c.uid) return;
          pendingHandUids.delete(c.uid);
          justDrawnUids.add(c.uid);
        });

        if (isSessionAlive(item.sid)) {
          renderBattleArena();
          const handEl = document.getElementById("btlHandStrip");
          if (handEl) handEl.scrollLeft = handEl.scrollWidth;
          setTimeout(() => {
            item.cards.forEach((c) => c && justDrawnUids.delete(c.uid));
            const strip = document.getElementById("btlHandStrip");
            if (strip) strip.querySelectorAll(".is-just-drawn").forEach((el) => el.classList.remove("is-just-drawn"));
          }, 650);
        }
        await wait(120);
        if (item.onDone) item.onDone();
      }
    } finally {
      drawShowcaseRunning = false;
    }
  }

  function drawCards(side, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (side.deck.length === 0) break;
      const c = side.deck.shift();
      side.hand.push(c);
      drawn.push(c);
    }
    if (G && G.phase === "play" && G.activeSide === "player" && side === G.player && drawn.length > 0) {
      enqueuePlayerHandShowcase(drawn, drawn.length > 1 ? `🃏 ${drawn.length}枚ドロー！` : "🃏 ドロー！");
    }
    return drawn;
  }

 function dealOpeningHandWithMulligan(side) {
    let mulligans = 0;
    while (mulligans < 20) {
      side.deck.push(...side.hand);
      side.hand = [];
      shuffle(side.deck);
      drawCards(side, 7);
      const hasBasic = side.hand.some((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
      if (hasBasic) break;
      mulligans++;
    }
    return mulligans;
  }

  function addLog(msg, kind = "normal") {
    if (!G) return;
    G.logs.unshift({ msg, kind, turn: G.turn });
    if (G.logs.length > 80) G.logs.pop();
  }

  async function startMatch(playerChoiceId, aiChoiceId) {
    const pBuilt = buildRuntimeDeck(playerChoiceId);
    const aBuilt = buildRuntimeDeck(aiChoiceId);
    if (!pBuilt || pBuilt.cards.length < 7) return toast("自分のデッキにカードが足りません（最低7枚以上）");
    if (!aBuilt || aBuilt.cards.length < 7) return toast("AIデッキの読み込みに失敗しました");

    const pHasBasic = pBuilt.cards.some((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
    const aHasBasic = aBuilt.cards.some((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
    if (!pHasBasic) return toast("自分のデッキに「たねポケモン」が1枚もありません。ワザ・HP編集で確認してください。");
    if (!aHasBasic) return toast("AIデッキに「たねポケモン」が1枚もありません。");

    matchSessionId++;
    const sid = matchSessionId;
    const playerWonFlip = fairCoinFlip();

    G = {
      phase: "setup",
      aiRevealed: false,
      aiRevealAnim: false,
      winner: null,
      winReason: "",
      turn: 1,
      activeSide: "player",
      firstSide: "player",
      stadium: null,
      logs: [],
      selectedHandUid: null,
      energyAttachedThisTurn: false,
      supporterUsedThisTurn: false,
      retreatedThisTurn: false,
      stadiumUsedThisTurn: false,
      player: { name: "あなた", deckName: pBuilt.deckName, deck: shuffle([...pBuilt.cards]), hand: [], active: null, bench: [], prizes: [], discard: [] },
      ai: { name: "AI", deckName: aBuilt.deckName, deck: shuffle([...aBuilt.cards]), hand: [], active: null, bench: [], prizes: [], discard: [] }
    };

    const pMul = dealOpeningHandWithMulligan(G.player);
    const aMul = dealOpeningHandWithMulligan(G.ai);

    const aiBasics = G.ai.hand.filter((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね")
      .sort((a, b) => (Number(b.hp) || 0) - (Number(a.hp) || 0));
    const aiFirst = aiBasics[0];
    G.ai.hand = G.ai.hand.filter((c) => c.uid !== aiFirst.uid);
    G.ai.active = createPokemonSlot(aiFirst, 0);
    aiBasics.slice(1, 5).forEach((b) => {
      G.ai.hand = G.ai.hand.filter((c) => c.uid !== b.uid);
      G.ai.bench.push(createPokemonSlot(b, 0));
    });

    if (pMul > 0) { drawCards(G.ai, Math.min(pMul, 3)); addLog(`あなたのマリガン(${pMul}回)によりAIが追加ドロー`, "info"); }
    if (aMul > 0) { drawCards(G.player, Math.min(aMul, 3)); addLog(`AIのマリガン(${aMul}回)によりあなたが${Math.min(aMul, 3)}枚追加ドロー！`, "info"); }

    closeLobbyModal();
    document.getElementById("btlArenaOverlay").classList.add("is-open");
    aiBusy = true;
    renderBattleArena();

    const chosenFirstSide = await playCoinFlipAnimation(playerWonFlip, sid);
    if (!isSessionAlive(sid) || !chosenFirstSide) return;

    G.firstSide = chosenFirstSide;
    G.activeSide = chosenFirstSide;
    if (playerWonFlip) {
      addLog(
        chosenFirstSide === "player"
          ? "🪙 コイントス結果：表（あなたの勝ち）→ あなたが先攻を選択！"
          : "🪙 コイントス結果：表（あなたの勝ち）→ あなたが後攻を選択（AIが先攻）！",
        "important"
      );
    } else {
      addLog("🪙 コイントス結果：裏（AIの勝ち）→ AIが先攻！", "important");
    }
    addLog("初期配置：相手のポケモンは裏向きです。手札からたねポケモンを並べて開始してください。", "info");

    aiBusy = false;
    renderBattleArena();
  }

  async function finishSetupAndBegin() {
    if (!G || G.phase !== "setup" || aiBusy) return;
    if (!G.player.active) return toast("バトル場にたねポケモンを1匹選んでください");

    const sid = matchSessionId;
    aiBusy = true;

    // 相手カード一斉オープン演出
    G.aiRevealed = true;
    G.aiRevealAnim = true;
    const aiBenchText = G.ai.bench.length > 0 ? `（ベンチ${G.ai.bench.length}匹）` : "";
    addLog(`✨ 一斉オープン！AIのバトル場は「${G.ai.active.card.name}」${aiBenchText}！`, "important");
    renderBattleArena();

    await wait(900);
    if (!isSessionAlive(sid)) return;
    G.aiRevealAnim = false;

    const pPrizeCnt = G.player.deck.length >= 10 ? 6 : Math.max(1, Math.floor(G.player.deck.length / 2));
    const aPrizeCnt = G.ai.deck.length >= 10 ? 6 : Math.max(1, Math.floor(G.ai.deck.length / 2));
    for (let i = 0; i < pPrizeCnt && G.player.deck.length > 0; i++) G.player.prizes.push(G.player.deck.shift());
    for (let i = 0; i < aPrizeCnt && G.ai.deck.length > 0; i++) G.ai.prizes.push(G.ai.deck.shift());

G.phase = "play";
    addLog(`サイドセット完了（あなた${G.player.prizes.length}枚 / AI${G.ai.prizes.length}枚）。バトル開始！`, "important");
    await beginTurn(G.activeSide, null, sid);
  }

  async function runPokemonCheckup(endingSideKey, sid) {
    if (!isSessionAlive(sid) || G.phase !== "play") return "continue";

    // お祭り会場：エネルギーがついているポケモンは特殊状態がすべて回復
    if (typeof isFestivalStadiumActive === "function" && isFestivalStadiumActive()) {
      for (const sideKey of ["player", "ai"]) {
        const sl = G[sideKey].active;
        if (sl && sl.status && (sl.energies || []).length > 0 && (sl.status.poison || sl.status.burn || sl.status.special)) {
          sl.status = { poison: false, burn: false, special: null };
          addLog(`🏮 お祭り会場の効果で${G[sideKey].name}の${sl.card.name}の特殊状態がすべて回復した！`, "info");
        }
      }
    }

    const endSide = G[endingSideKey];
    if (endSide.active && endSide.active.status && endSide.active.status.special === "paralyzed") {
      endSide.active.status.special = null;
      addLog(`⚡ ${endSide.name}の${endSide.active.card.name}のマヒが回復した！`, "info");
    }

    let needPlayerChoose = false;

    for (const sideKey of ["player", "ai"]) {
      if (!isSessionAlive(sid) || G.phase === "over") return "over";
      const side = G[sideKey];
      const oppKey = sideKey === "player" ? "ai" : "player";
      const opp = G[oppKey];
      const sl = side.active;
      if (!sl || !sl.status) continue;

      let checkDmg = 0;
      if (sl.status.poison) {
        checkDmg += 10;
        addLog(`☠️ ポケモンチェック：${side.name}の${sl.card.name}にどくで10ダメージ！`, "attack");
      }
      if (sl.status.burn) {
        checkDmg += 20;
        const cured = Math.random() < 0.5;
        if (cured) sl.status.burn = false;
        addLog(`🔥 ポケモンチェック：${side.name}の${sl.card.name}にやけどで20ダメージ（コイン：${cured ? "表・やけど回復！" : "裏・継続"}）`, "attack");
      }
      if (sl.status.special === "asleep") {
        const woke = Math.random() < 0.5;
        if (woke) sl.status.special = null;
        addLog(`💤 ポケモンチェック：${side.name}の${sl.card.name}のねむり判定（コイン：${woke ? "表・目が覚めた！" : "裏・眠ったまま"}）`, "info");
      }

      if (checkDmg > 0) {
        sl.damage += checkDmg;
        renderBattleArena();
        await playDamageHitEffect(sideKey, checkDmg, "", sid);
        if (!isSessionAlive(sid)) return "over";

        if (sl.damage >= getMaxHp(sl)) {
          let prizeTake = Number(sl.card.prizeCount) || 1;
          const hasLegacy = (sl.energies || []).some((e) => String(e.name || "").includes("レガシー"));
          const legacyFlag = sideKey === "player" ? "playerLegacyUsed" : "aiLegacyUsed";
          if (hasLegacy && !G[legacyFlag]) {
            prizeTake = Math.max(0, prizeTake - 1);
            G[legacyFlag] = true;
            addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
          }

          side.discard.push(...sl.stack, ...sl.energies);
          if (sl.tool) side.discard.push(sl.tool);
          side.active = null;

          const taken = [];
          for (let i = 0; i < prizeTake && opp.prizes.length > 0; i++) {
            const pr = opp.prizes.shift();
            opp.hand.push(pr);
            taken.push(pr);
          }
          addLog(`💀 ${side.name}の${sl.card.name}が特殊状態できぜつ！ ${opp.name}はサイドを${taken.length}枚取った！`, "ko");
          renderBattleArena();

          if (opp === G.player && taken.length > 0) {
            await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
            if (!isSessionAlive(sid)) return "over";
          }

          if (opp.prizes.length === 0) {
            endMatch(oppKey, `${opp.name}がサイドをすべて取り切った！`);
            return "over";
          }
          if (side.bench.length === 0) {
            endMatch(oppKey, `${side.name}の場にポケモンがいなくなった！`);
            return "over";
          }

          if (sideKey === "ai") {
            side.bench.sort((a, b) => (b.energies.length * 100 + (getMaxHp(b) - b.damage)) - (a.energies.length * 100 + (getMaxHp(a) - a.damage)));
            side.active = side.bench.shift();
            addLog(`AIはベンチから${side.active.card.name}をバトル場に出した。`, "info");
            renderBattleArena();
          } else {
            needPlayerChoose = true;
          }
        }
      }
    }

    // ユキメノコ「いてつくとばり」：ポケモンチェックごとに他の特性持ち全員へダメカン1個（10ダメ）
    const hasFroslass = typeof hasActiveFieldAbility === "function" && (
      hasActiveFieldAbility(G.player, "freezing_shroud", "いてつくとばり") ||
      hasActiveFieldAbility(G.ai, "freezing_shroud", "いてつくとばり")
    );
    if (hasFroslass && isSessionAlive(sid) && G.phase !== "over") {
      const lockColorless = !!(G.stadium && (G.stadium.trainerEffect === "stadium_lock_colorless" || String(G.stadium.name || "").includes("ロケット団の監視塔")));
      let shroudHitCount = 0;

      for (const sideKey of ["player", "ai"]) {
        const side = G[sideKey];
        const oppKey = sideKey === "player" ? "ai" : "player";
        const opp = G[oppKey];
        const targets = [side.active, ...side.bench].filter((targetSl) => {
          if (!targetSl || !targetSl.card) return false;
          if (String(targetSl.card.name || "").includes("ユキメノコ")) return false;
          if (lockColorless && (targetSl.card.type || "無色") === "無色") return false;
          return String(targetSl.card.abilityName || "").trim() !== "";
        });

        for (const targetSl of targets) {
          targetSl.damage += 10;
          shroudHitCount++;
          if (targetSl.damage >= getMaxHp(targetSl)) {
            let prizeTake = Number(targetSl.card.prizeCount) || 1;
            const hasLegacy = (targetSl.energies || []).some((e) => String(e.name || "").includes("レガシー"));
            const legacyFlag = sideKey === "player" ? "playerLegacyUsed" : "aiLegacyUsed";
            if (hasLegacy && !G[legacyFlag]) {
              prizeTake = Math.max(0, prizeTake - 1);
              G[legacyFlag] = true;
              addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
            }

            const wasActive = side.active === targetSl;
            if (wasActive) side.active = null;
            else side.bench = side.bench.filter((x) => x !== targetSl);

            side.discard.push(...targetSl.stack, ...targetSl.energies);
            if (targetSl.tool) side.discard.push(targetSl.tool);

            const taken = [];
            for (let i = 0; i < prizeTake && opp.prizes.length > 0; i++) {
              const pr = opp.prizes.shift();
              opp.hand.push(pr);
              taken.push(pr);
            }
            addLog(`❄️ いてつくとばりで${side.name}の${targetSl.card.name}がきぜつ！ ${opp.name}はサイドを${taken.length}枚取った！`, "ko");
            renderBattleArena();

            if (opp === G.player && taken.length > 0) {
              await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
              if (!isSessionAlive(sid)) return "over";
            }
            if (opp.prizes.length === 0) {
              endMatch(oppKey, `${opp.name}がサイドをすべて取り切った！`);
              return "over";
            }
            if (!side.active && side.bench.length === 0) {
              endMatch(oppKey, `${side.name}の場にポケモンがいなくなった！`);
              return "over";
            }
            if (wasActive) {
              if (sideKey === "ai") {
                side.bench.sort((a, b) => (b.energies.length * 100 + (getMaxHp(b) - b.damage)) - (a.energies.length * 100 + (getMaxHp(a) - a.damage)));
                side.active = side.bench.shift();
                addLog(`AIはベンチから${side.active.card.name}をバトル場に出した。`, "info");
                renderBattleArena();
              } else {
                needPlayerChoose = true;
              }
            }
          }
        }
      }

      if (shroudHitCount > 0) {
        addLog(`❄️ ユキメノコの特性「いてつくとばり」でおたがいの特性持ち（計${shroudHitCount}匹）に10ダメージ！`, "attack");
        renderBattleArena();
      }
    }

    renderBattleArena();
    return needPlayerChoose ? "choosePlayerActive" : "continue";
  }

function closeTrashModal() {
    const m = document.getElementById("btlTrashModal");
    if (m) m.classList.remove("is-open", "open", "show");
  }
  window.closeTrashModal = closeTrashModal;
  
  async function beginTurn(sideKey, endingSideKey, sid) {
    if (!isSessionAlive(sid) || G.phase === "over") return;
    aiBusy = true;
    G.activeSide = sideKey;
    G.energyAttachedThisTurn = false;
    G.supporterUsedThisTurn = false;
   G.retreatedThisTurn = false;
    G.stadiumUsedThisTurn = false;
    G.stadiumPlayedThisTurn = false;
    G.fightingBonusThisTurn = 0;
    G.kieranDmgBonusThisTurn = 0;
    G.rocketSupportUsedThisTurn = false;
    G.attacksUsedThisTurn = 0;
    G.selectedHandUid = null;
    closeCardZoom();
    closeTrashModal();
    renderBattleArena();

    await playTurnTransition(endingSideKey, sideKey, G.turn, sid);
    if (!isSessionAlive(sid) || G.phase === "over") return;

    const side = G[sideKey];
    if (side.deck.length === 0) {
      aiBusy = false;
      endMatch(sideKey === "player" ? "ai" : "player", `${side.name}の山札が0枚で引けなくなった！`);
      return;
    }
    const [drawn] = drawCards(side, 1);
    addLog(`━━ ターン${G.turn}：${side.name}の番（1枚ドロー${sideKey === "player" && drawn ? `：${drawn.name}` : ""}）`, "turn");
    renderBattleArena();

    if (sideKey === "ai") {
      aiBusy = false;
      window.runAiTurn(sid);
    } else {
      aiBusy = false;
      renderBattleArena();
    }
  }

  async function endTurn() {
    if (!G || G.phase !== "play") return;
    const sid = matchSessionId;
    const prevSide = G.activeSide;
    const nextSide = prevSide === "player" ? "ai" : "player";

    // 特性「お祭りおんど」：場にスタジアムがあり、1回目のワザ直後ならもう1回ワザが使える
    const curSideObj = G[prevSide];
    const actSlot = curSideObj ? curSideObj.active : null;
    const hasFestivalLead = actSlot && actSlot.card && (actSlot.card.abilityType === "festival_lead" || String(actSlot.card.abilityName || "").includes("お祭りおんど"));
    if (G.stadium && hasFestivalLead && (G.attacksUsedThisTurn || 0) === 1 && !(G.turn === 1 && prevSide === G.firstSide)) {
      addLog(`🏮 ${curSideObj.name}の${actSlot.card.name}は特性「お祭りおんど」の効果で、この番もう1回ワザが使える！`, "trainer");
      aiBusy = false;
      renderBattleArena();
      if (prevSide === "player") {
        toast(`🏮 お祭りおんど発動！もう1回ワザを使えます（使わない場合はもう一度「番を終わる」を押してください）`);
        return;
      } else {
        // AI側：もう1回ワザを実行
        const usable = (actSlot.card.attacks || []).filter((a) => getEffectiveEnergyCount(actSlot) >= (Number(a.cost) || 0));
        if (usable.length > 0 && typeof performAttack === "function") {
          let bestIdx = 0, bestDmg = -1;
          (actSlot.card.attacks || []).forEach((a, i) => {
            if (getEffectiveEnergyCount(actSlot) >= (Number(a.cost) || 0) && (Number(a.damage) || 0) >= bestDmg) {
              bestDmg = Number(a.damage) || 0;
              bestIdx = i;
            }
          });
          await wait(pace(550));
          if (isSessionAlive(sid) && G.phase === "play") await performAttack("ai", bestIdx, false);
          return;
        }
      }
    }

    aiBusy = true;
    renderBattleArena();

       const checkRes = await runPokemonCheckup(prevSide, sid);
    if (!isSessionAlive(sid) || checkRes === "over") return;

    if (checkRes === "choosePlayerActive") {
      G.phase = "chooseActive";
      aiBusy = false;
      renderBattleArena();
      openSelectModal("次のバトルポケモンを選択", "ベンチからバトル場に出すポケモンを選んでください", G.player.bench.map((sl, i) => ({
        label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
        photoUrl: sl.card.photoUrl,
        onPick: () => {
         G.player.active = G.player.bench.splice(i, 1)[0];
          G.phase = "play";
          addLog(`あなたは${G.player.active.card.name}をバトル場に出した。`, "info");
          G.turn += 1;
          beginTurn(nextSide, prevSide, sid);
        }
      })), false);
      return;
    }

    G.turn += 1;
    await beginTurn(nextSide, prevSide, sid);
  }
  function endMatch(winnerSide, reason) {
    if (!G) return;
    G.phase = "over";
    G.winner = winnerSide;
    G.winReason = reason;
    aiBusy = false;
    closeCardZoom();
    closeTrashModal();
    addLog(`🏆 決着！${winnerSide === "player" ? "あなたの勝利！" : "AIの勝利…"}（${reason}）`, "win");
    renderBattleArena();
  }
/* ワザの相手入れ替え効果を判定（自動テキスト判定＋手動設定の両対応） */
  function getAttackSwitchOpponentMode(atk) {
    if (!atk) return null;
    if (atk.effectType === "switch_opp_atk") return "attacker";
    if (atk.effectType === "switch_opp_def") return "defender";
    const txt = norm(atk.effect || "");
    if (!txt) return null;
    const mentionsOpp = txt.includes("相手");
    const mentionsBench = txt.includes("ベンチ");
    const mentionsSwap = txt.includes("入れ替") || txt.includes("いれかえ");
    if (mentionsOpp && mentionsBench && mentionsSwap) {
      // 「相手のベンチポケモンを1匹選び〜」など攻撃側が指定するタイプ
      if (/相手のベンチ.*?(選|えら)/.test(txt)) return "attacker";
      // 「相手のバトルポケモンをベンチポケモンと入れ替える」など相手が選ぶタイプ
      return "defender";
    }
    return null;
  }

  /* ワザ効果で相手のバトル場とベンチを入れ替える */
  async function applyAttackSwitchOpponent(attackerKey, defKey, atk, mode, sid) {
    const defSide = G[defKey];
    if (!defSide || !defSide.active || defSide.bench.length === 0) return;

    const chooserKey = mode === "attacker" ? attackerKey : defKey;

    const doSwap = (benchIdx) => {
      const prevName = defSide.active.card.name;
      const nextAct = defSide.bench.splice(benchIdx, 1)[0];
      clearSlotStatus(defSide.active); // ベンチに戻ると特殊状態は回復
      defSide.bench.push(defSide.active);
      defSide.active = nextAct;
      addLog(`🌪️ ワザ「${atk.name}」の効果！${defSide.name}の${prevName}とベンチの${nextAct.card.name}を入れ替えた！`, "trainer");
      renderBattleArena();
      flashBoardTarget(defKey === "ai" ? "#btlAiActive .btl-pkm-card" : "#btlPlActive .btl-pkm-card");
      return nextAct;
    };

    if (chooserKey === "ai") {
      let targetIdx = 0;
      if (attackerKey === "ai") {
        // AIが攻撃側として選ぶ場合：残りHPが一番少ないベンチを呼び出す
        let minRem = 9999;
        defSide.bench.forEach((sl, i) => {
          const rem = getMaxHp(sl) - sl.damage;
          if (rem < minRem) { minRem = rem; targetIdx = i; }
        });
      } else {
        // AIが防御側として選ぶ場合：エネやHPに余裕があるポケモンを出す
        let bestScore = -1;
        defSide.bench.forEach((sl, i) => {
          const sc = sl.energies.length * 100 + (getMaxHp(sl) - sl.damage);
          if (sc > bestScore) { bestScore = sc; targetIdx = i; }
        });
      }
      const nextAct = doSwap(targetIdx);
      await showActionCutin({
        badge: "🌪️ ワザ効果：入れ替え",
        title: `${nextAct.card.name} がバトル場へ！`,
        detail: `${defSide.name}のバトルポケモンとベンチを入れ替えた`,
        card: nextAct.card,
        accent: "trainer",
        duration: 1200
      }, sid);
      return;
    }

    // プレイヤーがベンチから選ぶ場合（選択が終わるまで待機）
    await new Promise((resolve) => {
      const title = mode === "attacker"
        ? `🌪️ ${atk.name}：呼び出す相手を選択`
        : `🌪️ ${atk.name}：バトル場に出すポケモンを選択`;
      const sub = mode === "attacker"
        ? "バトル場に呼び出す相手のベンチポケモンを選んでください"
        : "ワザの効果でバトル場と入れ替える自分のベンチポケモンを選んでください";

      openSelectModal(title, sub, defSide.bench.map((sl, i) => ({
        label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
        photoUrl: sl.card.photoUrl,
        onPick: () => {
          doSwap(i);
          resolve();
        }
      })), false);
    });
  }
  /* ワザのベンチ狙撃仕様を解析（効果テキスト＋ワザ名両対応） */
  function getBenchSnipeSpec(atk) {
    if (!atk) return null;
    const name = String(atk.name || "");
    const txt = String(atk.effect || "");
    const nTxt = norm(txt);

    // 効果テキストに「相手」「ベンチ」「ダメージ／ダメカン」が含まれる場合は自動解析
    if (nTxt.includes("相手") && nTxt.includes("ベンチ") && (nTxt.includes("ダメージ") || nTxt.includes("ダメカン"))) {
      const isAll = nTxt.includes("全員") || nTxt.includes("すべて");
      const isCounters = nTxt.includes("ダメカン");
      let amount = 0;
      if (isCounters) {
        const m = nTxt.match(/ダメカン.*?(\d+)個/);
        amount = m ? Number(m[1]) * 10 : 20;
      } else {
        const m = nTxt.match(/ベンチ.*?(\d+)ダメージ/) || nTxt.match(/(\d+)ダメージ/);
        amount = m ? Number(m[1]) : 10;
      }
      if (amount > 0) {
        return { target: isAll ? "all" : "one", kind: isCounters ? "counters" : "damage", amount };
      }
    }

    // 効果テキスト未入力時のワザ名フォールバック
    if (name.includes("こおりのつぶて")) {
      return { target: "one", kind: "damage", amount: 10 };
    }
    if (name.includes("ダークフロスト") && nTxt.includes("ベンチ")) {
      return { target: "one", kind: "counters", amount: 30 };
    }
    return null;
  }

  /* ベンチ狙撃ダメージ・ダメカンの適用（防御特性・スタジアム・きぜつサイド処理込み） */
  async function applyBenchSnipeEffect(attackerKey, defKey, atk, spec, sid) {
    const atkSide = G[attackerKey];
    const defSide = G[defKey];
    if (!spec || !defSide || defSide.bench.length === 0) return;

    const getBlockReason = (sl) => {
      if (!sl || !sl.card) return "対象なし";
      const isRocketSl = String(sl.card.name || "").includes("ロケット団");
      const isRuleBoxSl = (Number(sl.card.prizeCount) || 1) >= 2 || /(ex|EX|V|VMAX|VSTAR|GX|かがやく)/.test(String(sl.card.name || ""));
      if (isRocketSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(defSide, "resist_veil", "レジストヴェール")) {
        return "レジストヴェールで効果無効";
      }
      if (spec.kind === "damage" && !isRuleBoxSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(defSide, "flower_curtain", "はなのカーテン")) {
        return "はなのカーテンでダメージ無効";
      }
      if (spec.kind === "counters" && typeof isBattleColosseumActive === "function" && isBattleColosseumActive()) {
        return "バトルコロシアムでダメカン無効";
      }
      return null;
    };

    const validIndices = [];
    defSide.bench.forEach((sl, i) => {
      if (!getBlockReason(sl)) validIndices.push(i);
    });

    if (validIndices.length === 0) {
      addLog(`🛡️ ${defSide.name}のベンチポケモンは特性・スタジアムの効果で「${atk.name}」のベンチ効果を受けなかった！`, "info");
      if (attackerKey === "player") toast("相手のベンチポケモンは特性・スタジアムで効果を受けません");
      return;
    }

    const hitBenchSlots = async (targetSlots) => {
      const koList = [];
      for (const sl of targetSlots) {
        const bIdx = defSide.bench.indexOf(sl);
        if (bIdx < 0) continue;
        sl.damage += spec.amount;
        addLog(
          spec.kind === "counters"
            ? `🔮 「${atk.name}」の効果で${defSide.name}のベンチの${sl.card.name}にダメカン${spec.amount / 10}個（${spec.amount}ダメージ）をのせた！`
            : `🎯 「${atk.name}」の効果で${defSide.name}のベンチの${sl.card.name}に${spec.amount}ダメージ！`,
          "attack"
        );
        renderBattleArena();
        flashBoardTarget((defKey === "ai" ? '[data-ai-bench="' : '[data-pl-bench="') + bIdx + '"] .btl-pkm-card');
        if (sl.damage >= getMaxHp(sl)) koList.push(sl);
      }

      if (targetSlots.length > 0) {
        await wait(pace(550));
        if (!isSessionAlive(sid)) return;
      }

      for (const koSlot of koList) {
        const curIdx = defSide.bench.indexOf(koSlot);
        if (curIdx < 0) continue;
        let prizeTake = Number(koSlot.card.prizeCount) || 1;
        const hasLegacy = (koSlot.energies || []).some((e) => String(e.name || "").includes("レガシー"));
        const legacyFlag = defKey === "player" ? "playerLegacyUsed" : "aiLegacyUsed";
        if (hasLegacy && !G[legacyFlag]) {
          prizeTake = Math.max(0, prizeTake - 1);
          G[legacyFlag] = true;
          addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
        }

        defSide.bench.splice(curIdx, 1);
        defSide.discard.push(...koSlot.stack, ...koSlot.energies);
        if (koSlot.tool) defSide.discard.push(koSlot.tool);

        const taken = [];
        for (let i = 0; i < prizeTake && atkSide.prizes.length > 0; i++) {
          const pr = atkSide.prizes.shift();
          atkSide.hand.push(pr);
          if (atkSide === G.player) pendingHandUids.add(pr.uid);
          taken.push(pr);
        }
        addLog(`💀 ${defSide.name}のベンチの${koSlot.card.name}がきぜつ！ ${atkSide.name}はサイドを${taken.length}枚取った！（残り${atkSide.prizes.length}枚）`, "ko");
        renderBattleArena();

        if (atkSide === G.player && taken.length > 0) {
          await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
          if (!isSessionAlive(sid)) return;
        }
        if (atkSide.prizes.length === 0) {
          endMatch(attackerKey, `${atkSide.name}がサイドをすべて取り切った！`);
          return;
        }
      }
    };

    if (spec.target === "all") {
      const targets = validIndices.map((i) => defSide.bench[i]).filter(Boolean);
      await hitBenchSlots(targets);
      return;
    }

    if (attackerKey === "ai") {
      let bestIdx = validIndices[0];
      let bestScore = -9999;
      validIndices.forEach((i) => {
        const sl = defSide.bench[i];
        const rem = getMaxHp(sl) - sl.damage;
        const prize = Number(sl.card.prizeCount) || 1;
        const canKo = rem <= spec.amount ? 1000 : 0;
        const score = canKo + prize * 150 - rem;
        if (score > bestScore) { bestScore = score; bestIdx = i; }
      });
      const targetSlot = defSide.bench[bestIdx];
      if (targetSlot) {
        await showActionCutin({
          badge: "🎯 AI：ベンチ狙撃",
          title: `${targetSlot.card.name} に ${spec.amount}ダメージ`,
          detail: `ワザ「${atk.name}」の効果でベンチを狙撃！`,
          card: targetSlot.card,
          accent: "attack",
          duration: 1200
        }, sid);
        if (!isSessionAlive(sid)) return;
        await hitBenchSlots([targetSlot]);
      }
      return;
    }

    await new Promise((resolve) => {
      const unitLabel = spec.kind === "counters" ? `ダメカン${spec.amount / 10}個（${spec.amount}ダメージ）` : `${spec.amount}ダメージ`;
      openSelectModal(
        `🎯 ${atk.name}：ベンチ対象を選択`,
        `${unitLabel}を与える相手のベンチポケモンを1匹選んでください`,
        defSide.bench.map((sl, i) => {
          const blockReason = getBlockReason(sl);
          return {
            label: blockReason
              ? `🚫 ${sl.card.name}（${blockReason}）`
              : `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
            photoUrl: sl.card.photoUrl,
            card: sl.card,
            disabled: Boolean(blockReason),
            onPick: async () => {
              await hitBenchSlots([sl]);
              resolve();
            }
          };
        }),
        false
      );
    });
  }

 /* ワザ効果欄のコイントス仕様を解析 */
  function getCoinAttackSpec(atk) {
    if (!atk || !atk.effect) return null;
    const nTxt = norm(atk.effect);
    if (!nTxt.includes("コイン")) return null;

    // パターン1：コインをN回投げ、オモテの数×Mダメージ
    const mMulti = nTxt.match(/コインを(\d+)回投げ.*?オモテの数[×x*](\d+)ダメージ/);
    if (mMulti) {
      return { mode: "multi_mult", count: Math.max(1, Number(mMulti[1])), perHeads: Number(mMulti[2]) };
    }

    // パターン2：ウラが出るまでコインを投げ、オモテの数×Mダメージ
    const mUntil = nTxt.match(/ウラが出るまでコインを投げ.*?オモテの数[×x*](\d+)ダメージ/);
    if (mUntil) {
      return { mode: "until_tails", perHeads: Number(mUntil[1]) };
    }

    // パターン3：コインを1回投げオモテなら、+Mダメージ追加
    const mAdd = nTxt.match(/コインを1回投げ.*?オモテなら.*?(\d+)ダメージ追加/);
    if (mAdd) {
      return { mode: "once_add", bonus: Number(mAdd[1]) };
    }

    // パターン4：コインを1回投げウラなら、このワザは失敗
    if (/コインを1回投げ.*?ウラなら.*?(失敗|ダメージを与え)/.test(nTxt)) {
      return { mode: "once_fail" };
    }

    // パターン5：コインを1回投げオモテなら（特殊状態などの条件用）
    if (/コインを1回投げ.*?オモテなら/.test(nTxt)) {
      return { mode: "once_cond" };
    }

    return null;
  }

  /* ワザ効果欄の特殊状態付与を解析（「相手のバトルポケモンをどくにする」等） */
  function getStatusAttackSpec(atk) {
    if (!atk || !atk.effect) return null;
    const nTxt = norm(atk.effect);
    if (!nTxt.includes("相手")) return null;

    const statuses = [];
    if (nTxt.includes("どくに")) statuses.push("poison");
    if (nTxt.includes("やけどに")) statuses.push("burn");
    if (nTxt.includes("ねむりに")) statuses.push("asleep");
    if (nTxt.includes("マヒに")) statuses.push("paralyzed");
    if (nTxt.includes("こんらんに")) statuses.push("confused");

    if (statuses.length === 0) return null;
    return {
      statuses,
      needHeads: nTxt.includes("オモテなら")
    };
  }

  /* 自動処理済みのワザ効果かどうかを判定 */
  function isAutoHandledAttackEffect(atk) {
    if (!atk) return true;
    if (atk.name === "バーニングダーク") return true;
    if (typeof getAttackSwitchOpponentMode === "function" && getAttackSwitchOpponentMode(atk)) return true;
    if (typeof getBenchSnipeSpec === "function" && getBenchSnipeSpec(atk)) return true;
    if (typeof getCoinAttackSpec === "function" && getCoinAttackSpec(atk)) return true;
    if (typeof getStatusAttackSpec === "function" && getStatusAttackSpec(atk)) return true;
    return false;
  }

  /* ワザ使用時に手動効果メニューを開くか判定 */
  function needsManualAttackEffect(atk) {
    if (!atk) return false;
    if (atk.effectType === "manual") return true;
    if (isAutoHandledAttackEffect(atk)) return false;
    const txt = String(atk.effect || "").trim();
    return txt.length > 0 && txt !== "なし" && txt !== "-";
  }

  /* 未対応ワザ用の手動効果メニュー（複数回連続で適用可能） */
  async function openManualAttackEffectLoop(atk, sid) {
    const pick = (title, sub, options) => new Promise((resolve) => {
      openSelectModal(
        title,
        sub,
        options.map((o) => ({ ...o, onPick: () => resolve(o.value) })),
        true,
        () => resolve(null)
      );
    });

    while (isSessionAlive(sid) && G.phase === "play") {
      const oppAct = G.ai.active;
      const oppHpText = oppAct
        ? `相手バトル場「${oppAct.card.name}」残りHP ${Math.max(0, getMaxHp(oppAct) - oppAct.damage)}/${getMaxHp(oppAct)}`
        : "";
      const subText = `${atk.effect ? `効果：${atk.effect}\n` : ""}${oppHpText}\n必要な効果を選んでください（複数可・終わったら完了）`;

      const action = await pick(`✨ 「${atk.name}」の効果を手動適用`, subText, [
        { label: "✅ 効果の処理を完了して次へ", value: "done" },
        { label: "🪙 コイントスを投げる（表 / 裏）", value: "coin" },
        { label: "💥 相手バトル場のダメージを増減（追加ダメ・軽減）", value: "opp_dmg", disabled: !oppAct },
        { label: "🎯 相手のベンチポケモンにダメージ", value: "bench_dmg", disabled: G.ai.bench.length === 0 },
        { label: "⚡ 相手バトル場を特殊状態にする", value: "opp_status", disabled: !oppAct },
        { label: "🃏 自分の山札からカードを引く（1〜3枚）", value: "draw", disabled: G.player.deck.length === 0 },
        { label: "🔍 自分の山札から1枚選んで手札に加える", value: "search_deck", disabled: G.player.deck.length === 0 },
        { label: "💚 自分バトル場のHPを回復", value: "heal_self", disabled: !G.player.active || G.player.active.damage <= 0 },
        { label: "🔋 自分バトル場のエネルギーをトラッシュ", value: "discard_ene", disabled: !G.player.active || G.player.active.energies.length === 0 },
        { label: "🔄 自分のバトル場とベンチを入れ替える", value: "switch_self", disabled: G.player.bench.length === 0 },
        { label: "🌪️ 相手のバトル場とベンチを入れ替える", value: "switch_opp", disabled: G.ai.bench.length === 0 },
        { label: "💥 自分バトル場に反動ダメージ", value: "recoil", disabled: !G.player.active }
      ]);

      if (!action || action === "done") break;

      if (action === "coin") {
        const isHeads = await playUtilityCoinFlip(`${atk.name} コイン判定`);
        addLog(`🪙 ワザ効果コイン：${isHeads ? "✨ 表（オモテ）！" : "🔮 裏（ウラ）！"}`, "important");
        renderBattleArena();
      } else if (action === "opp_dmg" && G.ai.active) {
        const delta = await pick("💥 相手バトル場のダメージ調整", "追加または軽減するダメージ量を選択", [
          { label: "+10 ダメージ", value: 10 },
          { label: "+20 ダメージ", value: 20 },
          { label: "+30 ダメージ", value: 30 },
          { label: "+50 ダメージ", value: 50 },
          { label: "+60 ダメージ", value: 60 },
          { label: "+80 ダメージ", value: 80 },
          { label: "+100 ダメージ", value: 100 },
          { label: "-20 ダメージ軽減", value: -20 },
          { label: "-30 ダメージ軽減", value: -30 }
        ]);
        if (delta !== null) {
          G.ai.active.damage = Math.max(0, G.ai.active.damage + delta);
          addLog(`💥 ワザ効果：相手の${G.ai.active.card.name}に${delta > 0 ? `+${delta}追加ダメージ` : `${Math.abs(delta)}ダメージ軽減`}！`, "attack");
          renderBattleArena();
          if (delta > 0) await playDamageHitEffect("ai", delta, "", sid);
        }
      } else if (action === "bench_dmg" && G.ai.bench.length > 0) {
        const bIdx = await pick("🎯 相手のベンチを選択", "ダメージまたはダメカンを与える相手のベンチポケモンを選択", G.ai.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          value: i
        })));
        if (bIdx !== null && G.ai.bench[bIdx]) {
          const sl = G.ai.bench[bIdx];
          const isRocketSl = String(sl.card.name || "").includes("ロケット団");
          const isRuleBoxSl = (Number(sl.card.prizeCount) || 1) >= 2 || /(ex|EX|V|VMAX|VSTAR|GX|かがやく)/.test(String(sl.card.name || ""));

          const blockedByVeil = isRocketSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(G.ai, "resist_veil", "レジストヴェール");
          const blockedByShaymin = !isRuleBoxSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(G.ai, "flower_curtain", "はなのカーテン");
          const blockedByColosseum = typeof isBattleColosseumActive === "function" && isBattleColosseumActive();

          if (blockedByVeil) {
            toast(`❄️ 相手のベンチの${sl.card.name}は「レジストヴェール」で相手のワザの効果を受けません`);
            addLog(`❄️ 相手の${sl.card.name}はロケット団のフリーザーの特性「レジストヴェール」でワザの効果を受けなかった！`, "info");
          } else if (blockedByShaymin && blockedByColosseum) {
            toast(`🌸🏟️ 「はなのカーテン」と「バトルコロシアム」によりダメージもダメカンも無効です`);
            addLog(`🌸🏟️ 相手の${sl.card.name}は特性とスタジアムの効果でダメージ・ダメカンを受けなかった！`, "info");
          } else {
            const hitKind = await pick(
              `🎯 ${sl.card.name}への与え方`,
              "ワザの仕様に合わせて選択してください",
              [
                {
                  label: blockedByShaymin ? "🚫 ワザのダメージ（はなのカーテンで無効）" : "💥 ワザのダメージを与える",
                  value: "damage",
                  disabled: blockedByShaymin
                },
                {
                  label: blockedByColosseum ? "🚫 ダメカンをのせる効果（バトルコロシアムで無効）" : "🔮 ワザの効果でダメカンをのせる",
                  value: "counters",
                  disabled: blockedByColosseum
                }
              ]
            );

            if (hitKind) {
              const d = await pick("💥 ベンチへのダメージ量", `${sl.card.name}に与える量を選択`, [10, 20, 30, 50, 60, 80, 100, 120].map((v) => ({
                label: hitKind === "counters" ? `ダメカン ${v / 10}個（${v}ダメージ）` : `${v} ダメージ`,
                value: v
              })));
              if (d !== null) {
                sl.damage += d;
                addLog(
                  hitKind === "counters"
                    ? `🔮 ワザ効果：相手ベンチの${sl.card.name}にダメカン${d / 10}個（${d}ダメージ）をのせた！`
                    : `🎯 ワザ効果：相手ベンチの${sl.card.name}に${d}ダメージ！`,
                  "attack"
                );
                renderBattleArena();
                flashBoardTarget(`[data-ai-bench="${bIdx}"] .btl-pkm-card`);

                if (sl.damage >= getMaxHp(sl)) {
                  let prizeTake = Number(sl.card.prizeCount) || 1;
                  const hasLegacy = (sl.energies || []).some((e) => String(e.name || "").includes("レガシー"));
                  if (hasLegacy && !G.aiLegacyUsed) {
                    prizeTake = Math.max(0, prizeTake - 1);
                    G.aiLegacyUsed = true;
                    addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
                  }

                  G.ai.bench.splice(bIdx, 1);
                  G.ai.discard.push(...sl.stack, ...sl.energies);
                  if (sl.tool) G.ai.discard.push(sl.tool);
                  const taken = [];
                  for (let i = 0; i < prizeTake && G.player.prizes.length > 0; i++) {
                    const pr = G.player.prizes.shift();
                    G.player.hand.push(pr);
                    taken.push(pr);
                  }
                  addLog(`💀 相手ベンチの${sl.card.name}がきぜつ！サイドを${taken.length}枚取った！`, "ko");
                  renderBattleArena();
                  if (taken.length > 0) {
                    await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
                    if (!isSessionAlive(sid)) return;
                  }
                }
              }
            }
          }
        }
    } else if (action === "opp_status" && G.ai.active) {
        const sl = G.ai.active;
        if (!sl.status) clearSlotStatus(sl);
        const st = await pick(`⚡ 相手「${sl.card.name}」の特殊状態`, "与える特殊状態を選んでください", [
          { label: "☠️ どくにする", value: "poison" },
          { label: "🔥 やけどにする", value: "burn" },
          { label: "💤 ねむりにする", value: "asleep" },
          { label: "⚡ マヒにする", value: "paralyzed" },
          { label: "💫 こんらんにする", value: "confused" },
          { label: "✨ 特殊状態を全回復", value: "clear" }
        ]);
        if (st) {
          const blockedByRock = st !== "clear" && typeof hasRockFightingProtection === "function" && hasRockFightingProtection(sl);
          const blockedByFestival = st !== "clear" && typeof isFestivalStadiumActive === "function" && isFestivalStadiumActive() && (sl.energies || []).length > 0;
          if (blockedByRock) {
            toast(`🪨 ${sl.card.name}はロックとうエネルギーの効果で相手のワザの効果を受けません`);
            addLog(`🪨 相手の${sl.card.name}はロックとうエネルギーの効果で特殊状態にならなかった！`, "info");
          } else if (blockedByFestival) {
            toast(`🏮 お祭り会場の効果でエネルギーがついているポケモンは特殊状態になりません`);
            addLog(`🏮 お祭り会場の効果で相手の${sl.card.name}は特殊状態にならなかった！`, "info");
          } else {
            if (st === "poison") sl.status.poison = true;
            else if (st === "burn") sl.status.burn = true;
            else if (st === "clear") clearSlotStatus(sl);
            else sl.status.special = st;
            const label = st === "clear" ? "全回復" : STATUS_BADGE_META[st].label;
            addLog(`⚡ ワザ効果：相手の${sl.card.name}を「${label}」にした！`, "info");
            renderBattleArena();
          }
        }
      } else if (action === "search_deck") {
        const uMap = new Map();
        G.player.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        const pickedName = await pick("🔍 山札から1枚選択", "手札に加えるカードを選択（自動でシャッフルされます）", [...uMap.values()].map((c) => ({
          label: c.name,
          photoUrl: c.photoUrl,
          card: c,
          value: c.name
        })));
        if (pickedName) {
          const real = G.player.deck.find((x) => x.name === pickedName);
          if (real) {
            G.player.deck = G.player.deck.filter((x) => x.uid !== real.uid);
            G.player.hand.push(real);
            shuffle(G.player.deck);
            addLog(`🔍 ワザ効果：山札から「${real.name}」を手札に加えた！`, "info");
            enqueuePlayerHandShowcase([real], "🔍 山札から手札へ！");
            renderBattleArena();
          }
        }
      } else if (action === "heal_self" && G.player.active) {
        const amt = await pick("💚 自分バトル場のHP回復", "回復量を選択", [
          { label: "30 回復", value: 30 },
          { label: "50 回復", value: 50 },
          { label: "100 回復", value: 100 },
          { label: "全回復", value: 9999 }
        ]);
        if (amt) {
          G.player.active.damage = Math.max(0, G.player.active.damage - amt);
          addLog(`💚 ワザ効果：${G.player.active.card.name}のHPを回復した！`, "info");
          renderBattleArena();
        }
      } else if (action === "discard_ene" && G.player.active) {
        const sl = G.player.active;
        const eneOpts = sl.energies.map((e, i) => ({
          label: `🔋 ${e.name} を1個トラッシュ`,
          photoUrl: e.photoUrl,
          value: i
        }));
        eneOpts.push({ label: "🗑️ ついているエネルギーをすべてトラッシュ", value: "all" });
        const picked = await pick("🔋 エネルギーをトラッシュ", `${sl.card.name}から外すエネルギーを選択`, eneOpts);
        if (picked === "all") {
          const n = sl.energies.length;
          G.player.discard.push(...sl.energies);
          sl.energies = [];
          addLog(`🔋 ワザ効果：${sl.card.name}のエネルギーをすべて(${n}個)トラッシュした。`, "info");
          renderBattleArena();
        } else if (typeof picked === "number" && sl.energies[picked]) {
          const [removed] = sl.energies.splice(picked, 1);
          G.player.discard.push(removed);
          addLog(`🔋 ワザ効果：${sl.card.name}の${removed.name}をトラッシュした。`, "info");
          renderBattleArena();
        }
      } else if (action === "switch_self" && G.player.bench.length > 0) {
        const bIdx = await pick("🔄 自分のベンチと入れ替え", "バトル場に出すベンチポケモンを選択", G.player.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          value: i
        })));
        if (bIdx !== null && G.player.bench[bIdx]) {
          const nextAct = G.player.bench.splice(bIdx, 1)[0];
          if (G.player.active) { clearSlotStatus(G.player.active); G.player.bench.push(G.player.active); }
          G.player.active = nextAct;
          addLog(`🔄 ワザ効果：ベンチの${nextAct.card.name}と入れ替えた！`, "info");
          renderBattleArena();
        }
     } else if (action === "switch_opp" && G.ai.bench.length > 0) {
        if (G.ai.active && typeof hasRockFightingProtection === "function" && hasRockFightingProtection(G.ai.active)) {
          toast(`🪨 相手の${G.ai.active.card.name}はロックとうエネルギーの効果で入れ替えられません`);
          addLog(`🪨 相手の${G.ai.active.card.name}はロックとうエネルギーの効果でワザの効果を受けなかった！`, "info");
        } else {
          const hasVeil = typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(G.ai, "resist_veil", "レジストヴェール");
          const bIdx = await pick("🌪️ 相手のベンチを呼び出す", "バトル場に出す相手のベンチポケモンを選択", G.ai.bench.map((sl, i) => {
            const blocked = hasVeil && String(sl.card.name || "").includes("ロケット団");
            return {
              label: blocked ? `🚫 ${sl.card.name}（レジストヴェールで効果無効）` : `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
              photoUrl: sl.card.photoUrl,
              card: sl.card,
              value: i,
              disabled: blocked
            };
          }));
          if (bIdx !== null && G.ai.bench[bIdx]) {
            const nextAct = G.ai.bench.splice(bIdx, 1)[0];
            if (G.ai.active) {
              clearSlotStatus(G.ai.active);
              G.ai.bench.push(G.ai.active);
            }
            G.ai.active = nextAct;
            addLog(`🌪️ ワザ効果：相手のベンチから${nextAct.card.name}をバトル場に呼び出した！`, "info");
            renderBattleArena();
          }
        }
      } else if (action === "recoil" && G.player.active) {
        const rec = await pick("💥 自分への反動ダメージ", "受けるダメージを選択", [10, 20, 30, 50].map((v) => ({ label: `${v} ダメージ`, value: v })));
        if (rec) {
          G.player.active.damage += rec;
          addLog(`💥 ワザ効果：${G.player.active.card.name}も反動で${rec}ダメージ！`, "attack");
          renderBattleArena();
          await playDamageHitEffect("player", rec, "", sid);
        }
      }
    }
  }
  async function performAttack(attackerKey, attackIdx, forceManualEffect = false) {
    if (!G || G.phase !== "play") return;
    const sid = matchSessionId;
    if (G.turn === 1 && attackerKey === G.firstSide) {
      if (attackerKey === "player") toast("先攻1ターン目はワザを使えません");
      return;
    }
    const atkSide = G[attackerKey];
    const defKey = attackerKey === "player" ? "ai" : "player";
    const defSide = G[defKey];
    if (!atkSide.active || !defSide.active) return;

    if (atkSide.active.status && (atkSide.active.status.special === "asleep" || atkSide.active.status.special === "paralyzed")) {
      const stName = atkSide.active.status.special === "asleep" ? "ねむり" : "マヒ";
      if (attackerKey === "player") toast(`${stName}状態のためワザを使えません（🛠️手動で解除可）`);
      return;
    }

    const atk = (atkSide.active.card.attacks || [])[attackIdx];
    if (!atk) return;
    if (getEffectiveEnergyCount(atkSide.active) < atk.cost) {
      if (attackerKey === "player") toast(`エネルギーが足りません（必要 ${atk.cost}個）`);
      return;
    }

    aiBusy = true;
    closeCardZoom();
    renderBattleArena();

// ブレイブキャリバー・メガブレイブ等の連続使用制限チェック
    if (atkSide.active && atkSide.active.cantAttackTurn === G.turn && (!atkSide.active.cantAttackName || atkSide.active.cantAttackName === atk.name)) {
      if (attackerKey === "player") toast(`🚫 ${atkSide.active.card.name}は前の番のワザの効果で、この番「${atk.name}」を使えません`);
      aiBusy = false;
      renderBattleArena();
      return;
    }

    // ほうせきごっこ：相手の場のポケモンが持つワザを1つ選んでコピー実行
    let copiedAtk = null;
    if (String(atk.name || "").includes("ほうせきごっこ")) {
      const oppSlots = [defSide.active, ...defSide.bench].filter(Boolean);
      const copyList = [];
      oppSlots.forEach((sl) => {
        (sl.card.attacks || []).forEach((oa) => {
          if (oa && oa.name && !String(oa.name).includes("ほうせきごっこ")) {
            copyList.push({ pkmName: sl.card.name, atk: oa });
          }
        });
      });
      if (copyList.length === 0) {
        if (attackerKey === "player") toast("相手の場にコピーできるワザがありません");
        aiBusy = false;
        renderBattleArena();
        return;
      }
      if (attackerKey === "ai") {
        copyList.sort((a, b) => (Number(b.atk.damage) || 0) - (Number(a.atk.damage) || 0));
        copiedAtk = copyList[0].atk;
        addLog(`💎 AIは「ほうせきごっこ」で相手の${copyList[0].pkmName}の「${copiedAtk.name}」を選んだ！`, "trainer");
      } else {
        copiedAtk = await new Promise((resolve) => {
          openSelectModal("💎 ほうせきごっこ：ワザ選択", "相手のポケモンが持つワザを1つ選んで使います", copyList.map((it) => ({
            label: `⚔️ ${it.pkmName} の「${it.atk.name}」（${it.atk.damage}ダメ）${it.atk.effect ? ` — ${it.atk.effect}` : ""}`,
            onPick: () => resolve(it.atk)
          })), false);
        });
        if (!isSessionAlive(sid)) return;
      }
    }
    const activeAtk = copiedAtk || atk;
    
    if (atkSide.active.status && atkSide.active.status.special === "confused") {
      const ok = await playUtilityCoinFlip("こんらん判定");
      if (!isSessionAlive(sid)) return;
      if (!ok) {
        atkSide.active.damage += 30;
        addLog(`💫 ${atkSide.name}の${atkSide.active.card.name}はこんらんしていてワザ失敗！（自分に30ダメージ）`, "attack");
        renderBattleArena();
        await playDamageHitEffect(attackerKey, 30, "", sid);
        if (!isSessionAlive(sid)) return;
        await endTurn();
        return;
      }
      addLog(`💫 こんらん判定：表！ワザが成功！`, "info");
    }

// ロケット団のミュウツーex：パワーセーバー（場にロケット団が4匹以上いないとワザ不可）
    if (atkSide.active.card.abilityType === "power_saver" || String(atkSide.active.card.abilityName || "").includes("パワーセーバー")) {
      const rocketCnt = [atkSide.active, ...atkSide.bench].filter((sl) => sl && sl.card && String(sl.card.name || "").includes("ロケット団")).length;
      if (rocketCnt < 4) {
        if (attackerKey === "player") toast(`パワーセーバー：場にロケット団のポケモンが4匹以上いないためワザを使えません（現在${rocketCnt}匹）`);
        aiBusy = false;
        renderBattleArena();
        return;
      }
    }

    G.attacksUsedThisTurn = (G.attacksUsedThisTurn || 0) + 1;
    let dmg = Number(atk.damage) || 0;

    // 1. ロケット団のミュウツーex「イレイザーボール」（ベンチのエネルギーを2個までトラッシュ×60追加）
    if (String(atk.name || "").includes("イレイザーボール")) {
      const benchEnes = [];
      atkSide.bench.forEach((b) => {
        (b.energies || []).forEach((e) => {
          benchEnes.push({ slot: b, ene: e });
        });
      });

      if (benchEnes.length > 0) {
        if (attackerKey === "ai") {
          const oppRem = defSide.active ? (getMaxHp(defSide.active) - defSide.active.damage) : 999;
          const isHighValue = defSide.active && ((Number(defSide.active.card.prizeCount) || 1) >= 2 || oppRem > 160);
          let needTrash = 0;
          if (oppRem <= 160) needTrash = 0;
          else if (oppRem <= 220) needTrash = 1;
          else if (isHighValue) needTrash = 2;

          let trashedCnt = 0;
          for (let i = 0; i < needTrash; i++) {
            const pickItem = benchEnes.shift();
            if (!pickItem) break;
            pickItem.slot.energies = pickItem.slot.energies.filter((x) => x.uid !== pickItem.ene.uid);
            atkSide.discard.push(pickItem.ene);
            trashedCnt++;
          }
          if (trashedCnt > 0) {
            dmg += trashedCnt * 60;
            addLog(`💥 AIは「イレイザーボール」でベンチのエネルギーを${trashedCnt}個トラッシュし、+${trashedCnt * 60}ダメージ追加！`, "attack");
            renderBattleArena();
          }
        } else {
          const extraDmg = await new Promise((resolve) => {
            const pickBenchEne = (trashedCount) => {
              const curItems = [];
              atkSide.bench.forEach((b) => {
                (b.energies || []).forEach((e) => {
                  curItems.push({ slot: b, ene: e });
                });
              });

              if (trashedCount >= 2 || curItems.length === 0) {
                resolve(trashedCount * 60);
                return;
              }

              const opts = [
                {
                  label: trashedCount === 0
                    ? "⏭️ トラッシュせずに攻撃する（160ダメージ）"
                    : `✅ ${trashedCount}個トラッシュして確定（+${trashedCount * 60}ダメージ）`,
                  onPick: () => resolve(trashedCount * 60)
                },
                ...curItems.map((it) => ({
                  label: `🗑️ 【ベンチ】${it.slot.card.name} の「${it.ene.name}」をトラッシュ（+60）`,
                  photoUrl: it.ene.photoUrl || it.slot.card.photoUrl,
                  card: it.ene,
                  onPick: () => {
                    it.slot.energies = it.slot.energies.filter((x) => x.uid !== it.ene.uid);
                    atkSide.discard.push(it.ene);
                    addLog(`💥 「イレイザーボール」のコストで${it.slot.card.name}の${it.ene.name}をトラッシュした（${trashedCount + 1}/2）！`, "trainer");
                    renderBattleArena();
                    pickBenchEne(trashedCount + 1);
                  }
                }))
              ];

              openSelectModal(
                `💥 イレイザーボール（${trashedCount}/2個トラッシュ中）`,
                `ベンチのエネルギーを2個までトラッシュ（1個につき+60ダメージ／現在+${trashedCount * 60}）`,
                opts,
                false
              );
            };
            pickBenchEne(0);
          });
          if (!isSessionAlive(sid)) return;
          dmg += extraDmg;
        }
      }
    }

    // 2. リーリエのピッピex「フルムーンロンド」（おたがいのベンチポケモンの数×20追加）
    if (String(atk.name || "").includes("フルムーンロンド")) {
      const totalBench = atkSide.bench.length + defSide.bench.length;
      dmg += totalBench * 20;
    }

    // 3. ガチグマアカツキ「マッドバイト」（相手のバトルポケモンにのっているダメカンの数×30追加）
    if (String(atk.name || "").includes("マッドバイト") && defSide.active) {
      const oppCounters = Math.floor((defSide.active.damage || 0) / 10);
      dmg += oppCounters * 30;
    }

    const atkName = String(activeAtk.name || "");
    const atkEffStr = String(activeAtk.effect || "");
    const extractNum = (txt, fallback) => {
      const m = String(txt || "").match(/(\d+)/);
      return m ? Number(m[1]) : fallback;
    };

    if (copiedAtk) {
      dmg = Number(copiedAtk.damage) || 0;
    }

   // 4. カミッチュ「ともだちのわ」（自分のベンチポケモンの数×20追加）
    if (atkName.includes("ともだちのわ")) {
      dmg += atkSide.bench.length * 20;
    }

    // 効果欄のコイントスダメージ自動計算（「コインを2回投げ、オモテの数×30ダメージ」等）
    let coinHeadsCount = 0;
    let didFlipCoin = false;
    const coinSpec = typeof getCoinAttackSpec === "function" ? getCoinAttackSpec(activeAtk) : null;
    if (coinSpec) {
      didFlipCoin = true;
      if (coinSpec.mode === "multi_mult") {
        for (let ci = 0; ci < coinSpec.count; ci++) {
          const isH = await playUtilityCoinFlip(`${activeAtk.name}（${ci + 1}/${coinSpec.count}回目）`);
          if (!isSessionAlive(sid)) return;
          if (isH) coinHeadsCount++;
        }
        dmg = coinHeadsCount * coinSpec.perHeads;
        addLog(`🪙 コイン結果：${coinSpec.count}回中オモテ${coinHeadsCount}回！（${dmg}ダメージ）`, "important");
      } else if (coinSpec.mode === "until_tails") {
        let guard = 0;
        while (guard++ < 10) {
          const isH = await playUtilityCoinFlip(`${activeAtk.name}（${coinHeadsCount + 1}回目）`);
          if (!isSessionAlive(sid)) return;
          if (!isH) break;
          coinHeadsCount++;
        }
        dmg = coinHeadsCount * coinSpec.perHeads;
        addLog(`🪙 コイン結果：オモテ${coinHeadsCount}回連続！（${dmg}ダメージ）`, "important");
      } else if (coinSpec.mode === "once_add") {
        const isH = await playUtilityCoinFlip(`${activeAtk.name} コイン判定`);
        if (!isSessionAlive(sid)) return;
        if (isH) {
          coinHeadsCount = 1;
          dmg += coinSpec.bonus;
          addLog(`🪙 コイン表！+${coinSpec.bonus}ダメージ追加！`, "important");
        } else {
          addLog(`🪙 コイン裏！追加ダメージなし。`, "info");
        }
      } else if (coinSpec.mode === "once_fail") {
        const isH = await playUtilityCoinFlip(`${activeAtk.name} コイン判定`);
        if (!isSessionAlive(sid)) return;
        if (isH) {
          coinHeadsCount = 1;
          addLog(`🪙 コイン表！ワザが成功！`, "info");
        } else {
          dmg = 0;
          addLog(`🪙 コイン裏！ワザは失敗した…`, "info");
        }
      } else if (coinSpec.mode === "once_cond") {
        const isH = await playUtilityCoinFlip(`${activeAtk.name} コイン判定`);
        if (!isSessionAlive(sid)) return;
        if (isH) {
          coinHeadsCount = 1;
          addLog(`🪙 コイン表！追加効果が発動！`, "important");
        } else {
          addLog(`🪙 コイン裏！追加効果は発動しなかった。`, "info");
        }
      }
    }
    // ロケットラッシュ（自分の場のロケット団の数×30ダメージ）
    if (atkName.includes("ロケットラッシュ")) {
      const rCnt = [atkSide.active, ...atkSide.bench].filter((sl) => sl && sl.card && String(sl.card.name || "").includes("ロケット団")).length;
      dmg = rCnt * 30;
    }

    // コスモビーム（場にソルロックがいるなら成功・追加ダメージ、いなければ失敗）
    if (atkName.includes("コスモビーム")) {
      const hasSolrock = [atkSide.active, ...atkSide.bench].some((sl) => sl && sl.card && String(sl.card.name || "").includes("ソルロック"));
      if (!hasSolrock) {
        dmg = 0;
        addLog(`🌙 場にソルロックがいないため「コスモビーム」は失敗した！`, "info");
      } else if (atkEffStr.includes("追加")) {
        dmg += extractNum(atkEffStr, 70);
      }
    }

    // ダークフロスト（相手バトル場にダメカンがのっているならダメージ追加）
    if (atkName.includes("ダークフロスト") && defSide.active && defSide.active.damage > 0) {
      dmg += extractNum(atkEffStr, 60);
    }

    // ワイルドブレス（トラッシュに基本エネが3枚以上あるならダメージ追加）
    if (atkName.includes("ワイルドブレス")) {
      const basicEneCnt = atkSide.discard.filter((c) => c && c.category === "energy" && !/(特殊|ダブルターボ|ロケット団|ロック|レガシー|プリズム|ルミナス|グロウ|ネオアッパー)/.test(String(c.name || ""))).length;
      if (basicEneCnt >= 3) {
        dmg += extractNum(atkEffStr, 140);
      }
    }

    // ねくびをかく（相手バトル場がねむり状態ならダメージ追加）
    if (atkName.includes("ねくびをかく") && defSide.active && defSide.active.status && defSide.active.status.special === "asleep") {
      dmg += extractNum(atkEffStr, 100);
    }

    // でんこうせっか（効果欄にコイン記載があればコイントスで追加ダメージ）
    if (atkName.includes("でんこうせっか") && atkEffStr.includes("コイン")) {
      const heads = await playUtilityCoinFlip("でんこうせっか コイン判定");
      if (!isSessionAlive(sid)) return;
      if (heads) {
        const bonus = extractNum(atkEffStr, 20);
        dmg += bonus;
        addLog(`🪙 コイン表！「でんこうせっか」に+${bonus}ダメージ追加！`, "important");
      } else {
        addLog(`🪙 コイン裏！追加ダメージなし。`, "info");
      }
    }

    // ダブルターボエネルギーがついている場合はダメージ-20
    if (dmg > 0) {
      const dtCount = (atkSide.active.energies || []).filter((e) => String(e.name || "").includes("ダブルターボ")).length;
      if (dtCount > 0) dmg = Math.max(0, dmg - dtCount * 20);
    }

    if (atk.name === "バーニングダーク") {
      const oppTaken = Math.max(0, 6 - defSide.prizes.length);
      dmg += oppTaken * 30;
    }

    // チェインボルト：場の「ナンジャモのポケモン」全員の雷エネ数 × +20
    if (String(atk.name || "").includes("チェインボルト")) {
      const ionoSlots = [atkSide.active, ...atkSide.bench].filter((sl) => sl && sl.card && String(sl.card.name || "").includes("ナンジャモ"));
      const ionoLightCnt = ionoSlots.reduce((sum, sl) => {
        return sum + (sl.energies || []).filter((e) => e.type === "雷" || String(e.name || "").includes("雷") || String(e.name || "").includes("ボルト")).length;
      }, 0);
      dmg += ionoLightCnt * 20;
    }

    // パワープロテイン：この番の闘ポケモンのダメージ +30×使用枚数
    if (dmg > 0 && atkSide.active.card.type === "闘" && (G.fightingBonusThisTurn || 0) > 0) {
      dmg += G.fightingBonusThisTurn;
    }
if (dmg > 0 && defSide.active && defSide.active.card) {
      const defName = String(defSide.active.card.name || "");
      const defIsEx = /(ex|EX)/.test(defName);
      const defIsExOrV = /(ex|EX|V|VMAX|VSTAR)/.test(defName);
      const atkIsRuleBox = (Number(atkSide.active.card.prizeCount) || 1) >= 2 || /(ex|EX|V|VMAX|VSTAR|GX|かがやく)/.test(String(atkSide.active.card.name || ""));
      if (atkSide.active.tool) {
        const tEff = atkSide.active.tool.trainerEffect || "";
        const tName = String(atkSide.active.tool.name || "");
        if (defIsEx && !atkIsRuleBox && (tEff === "tool_brave_bangle" || tName.includes("ブレイブバングル"))) dmg += 30;
        if (defIsEx && (tEff === "tool_max_belt" || tName.includes("マキシマムベルト"))) dmg += 50;
      }
      if (defIsExOrV && (G.kieranDmgBonusThisTurn || 0) > 0) {
        dmg += G.kieranDmgBonusThisTurn;
      }
    }
// イイネイヌ：アドレナパワー（悪エネありでダメージ+100）
    if (dmg > 0 && (atkSide.active.card.abilityType === "adrena_power" || String(atkSide.active.card.abilityName || "").includes("アドレナパワー"))) {
      const hasDark = (atkSide.active.energies || []).some((e) => e.type === "悪" || String(e.name || "").includes("悪") || String(e.name || "").includes("プリズム") || String(e.name || "").includes("レガシー"));
      if (hasDark) dmg += 100;
    }

    let weakText = "";
    const fairyZoneActive = defSide.active.card.type === "ドラゴン" && (hasActiveFieldAbility(atkSide, "fairy_zone", "フェアリーゾーン") || hasActiveFieldAbility(defSide, "fairy_zone", "フェアリーゾーン"));
    const effectiveWeakness = fairyZoneActive ? "超" : defSide.active.card.weakness;
    if (dmg > 0 && effectiveWeakness && atkSide.active.card.type === effectiveWeakness) {
      dmg *= 2;
      weakText = fairyZoneActive ? "【弱点×2！（フェアリーゾーン）】" : "【弱点×2！】";
    }

    await showActionCutin({
      badge: attackerKey === "player" ? "⚔️ あなたのワザ" : "💥 AIのワザ",
      title: `${atkSide.active.card.name} の「${atk.name}」！`,
      detail: dmg > 0 ? `${dmg} ダメージ！${weakText}` : (atk.effect || "ワザを発動！"),
      card: atkSide.active.card,
      accent: "attack",
      duration: 1300
    }, sid);
    if (!isSessionAlive(sid)) return;

    defSide.active.damage += dmg;
    addLog(`💥 ${atkSide.name}の${atkSide.active.card.name}の「${atk.name}」！ ${dmg}ダメージ${weakText}`, "attack");
    renderBattleArena();

   if (dmg > 0) {
      await playDamageHitEffect(defKey, dmg, weakText, sid);
      if (!isSessionAlive(sid)) return;
    }

    // ロックとうエネルギー判定（ついている闘ポケモンは相手のワザの効果を受けない）
    const defRockProtected = typeof hasRockFightingProtection === "function" && hasRockFightingProtection(defSide.active);
    if (defRockProtected && (atk.effect || forceManualEffect)) {
      addLog(`🪨 ${defSide.name}の${defSide.active.card.name}はロックとうエネルギーの効果で相手のワザの効果を受けない！（ダメージは通る）`, "info");
      if (attackerKey === "player") {
        toast(`🪨 相手の${defSide.active.card.name}はロックとうエネルギーでワザ効果無効（自分の場への効果のみ適用可）`);
      }
    }

    // はどうづき：トラッシュの基本闘エネルギーを3枚までベンチポケモンにつける（自分の場への効果）
    if (String(atk.name || "").includes("はどうづき")) {
      const isBasicFight = (c) =>
        c && c.category === "energy" &&
        (c.type === "闘" || String(c.name || "").includes("闘")) &&
        !/(ロック|特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ)/.test(String(c.name || ""));
      if (atkSide.bench.length > 0 && atkSide.discard.some(isBasicFight)) {
        if (attackerKey === "ai") {
          let attached = 0;
          for (let i = 0; i < 3; i++) {
            const ene = atkSide.discard.find(isBasicFight);
            if (!ene) break;
            const target = [...atkSide.bench].sort((a, b) => (getMaxHp(b) - b.damage) - (getMaxHp(a) - a.damage))[0];
            if (!target) break;
            atkSide.discard = atkSide.discard.filter((x) => x.uid !== ene.uid);
            target.energies.push(ene);
            attached++;
          }
          if (attached > 0) {
            addLog(`✊ AIは「はどうづき」の効果でトラッシュの基本闘エネ${attached}枚をベンチにつけた！`, "trainer");
            renderBattleArena();
            await wait(pace(450));
          }
        } else {
          await new Promise((resolve) => {
            const attachNext = (count) => {
              const remain = atkSide.discard.filter(isBasicFight);
              if (count >= 3 || remain.length === 0) {
                resolve();
                return;
              }
              const opts = [
                {
                  label: count === 0 ? "⏭️ つけずに進む" : `✅ ${count}枚つけて完了`,
                  onPick: () => resolve()
                },
                ...atkSide.bench.map((b) => ({
                  label: `✊ ${b.card.name}につける（現在エネ${b.energies.length}）`,
                  photoUrl: b.card.photoUrl,
                  card: b.card,
                  onPick: () => {
                    const ene = atkSide.discard.find(isBasicFight);
                    if (ene) {
                      atkSide.discard = atkSide.discard.filter((x) => x.uid !== ene.uid);
                      b.energies.push(ene);
                      addLog(`✊ 「はどうづき」で${b.card.name}に${ene.name}をつけた（${count + 1}/3）！`, "trainer");
                      renderBattleArena();
                    }
                    attachNext(count + 1);
                  }
                }))
              ];
              openSelectModal(`✊ はどうづき（${count}/3枚・残り基本闘エネ${remain.length}枚）`, "基本闘エネルギーをつけるベンチポケモンを選択", opts, false);
            };
            attachNext(0);
          });
        }
        if (!isSessionAlive(sid)) return;
      }
    }

    // 4.5. ふとうのつるぎ（ワザ：山札上3枚を見て鋼エネルギーを好きなだけ自分につけ、残りは手札へ）
    if (atkName.includes("ふとうのつるぎ") && atkSide.active) {
      if (atkSide.deck.length > 0) {
        const top3 = atkSide.deck.slice(0, 3);
        atkSide.deck = atkSide.deck.slice(top3.length);
        const isSteelEne = (c) =>
          c && c.category === "energy" &&
          (c.type === "鋼" || String(c.name || "").includes("鋼") || String(c.name || "").includes("はがね") || String(c.name || "").includes("プリズム") || String(c.name || "").includes("レガシー"));
        const steelFound = top3.filter(isSteelEne);
        const nonSteel = top3.filter((c) => !isSteelEne(c));

        if (attackerKey === "ai" || steelFound.length === 0) {
          steelFound.forEach((e) => atkSide.active.energies.push(e));
          nonSteel.forEach((c) => atkSide.hand.push(c));
          if (attackerKey === "player" && nonSteel.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
            enqueuePlayerHandShowcase(nonSteel, `⚔️ ふとうのつるぎ（手札へ）`);
          }
          addLog(`⚔️ ${atkSide.active.card.name}の「ふとうのつるぎ」！山札上${top3.length}枚から鋼エネ${steelFound.length}枚を自身につけ、残り${nonSteel.length}枚を手札に加えた！`, "trainer");
          renderBattleArena();
        } else {
          await new Promise((resolve) => {
            const pickSteelToSelf = (remainSteel, attachedList, handList) => {
              if (remainSteel.length === 0) {
                const finalHand = [...nonSteel, ...handList];
                finalHand.forEach((c) => atkSide.hand.push(c));
                if (finalHand.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
                  enqueuePlayerHandShowcase(finalHand, `⚔️ ふとうのつるぎ（手札へ）`);
                }
                addLog(`⚔️ ${atkSide.active.card.name}の「ふとうのつるぎ」！鋼エネ${attachedList.length}枚を自身につけ、残り${finalHand.length}枚を手札に加えた！`, "trainer");
                renderBattleArena();
                resolve();
                return;
              }
              const opts = [
                {
                  label: `⚡ 残りの鋼エネ${remainSteel.length}枚をすべて自分（${atkSide.active.card.name}）につける`,
                  onPick: () => {
                    remainSteel.forEach((e) => atkSide.active.energies.push(e));
                    pickSteelToSelf([], [...attachedList, ...remainSteel], handList);
                  }
                },
                {
                  label: attachedList.length === 0
                    ? `⏭️ つけずにすべて手札に加える`
                    : `✅ ${attachedList.length}枚つけて残りを手札に加える`,
                  onPick: () => {
                    pickSteelToSelf([], attachedList, [...handList, ...remainSteel]);
                  }
                },
                ...remainSteel.map((e, ei) => ({
                  label: `⚙️ ${e.name} を自分（${atkSide.active.card.name}）につける`,
                  photoUrl: e.photoUrl,
                  card: e,
                  onPick: () => {
                    atkSide.active.energies.push(e);
                    const nextRemain = remainSteel.filter((_, idx) => idx !== ei);
                    renderBattleArena();
                    pickSteelToSelf(nextRemain, [...attachedList, e], handList);
                  }
                }))
              ];
              openSelectModal(
                `⚔️ ふとうのつるぎ（山札上${top3.length}枚）`,
                `自分（${atkSide.active.card.name}）につける鋼エネルギーを好きなだけ選んでください`,
                opts,
                false
              );
            };
            pickSteelToSelf(steelFound, [], []);
          });
          if (!isSessionAlive(sid)) return;
        }
      }
    }

   // 5. ザシアンV「ブレイブキャリバー」（次の自分の番、ワザが使えない）
    if (atkName.includes("ブレイブキャリバー") && atkSide.active) {
      atkSide.active.cantAttackName = "";
      atkSide.active.cantAttackTurn = G.turn + 2;
      addLog(`⚔️ ${atkSide.active.card.name}は「ブレイブキャリバー」の反動で、次の自分の番ワザが使えない！`, "info");
    }

    // 6. メガルカリオex「メガブレイブ」（次の自分の番、このポケモンは「メガブレイブ」が使えない）
    if (atkName.includes("メガブレイブ") && atkSide.active) {
      atkSide.active.cantAttackName = activeAtk.name;
      atkSide.active.cantAttackTurn = G.turn + 2;
      addLog(`✊ ${atkSide.active.card.name}は「メガブレイブ」の反動で、次の自分の番「メガブレイブ」が使えない！`, "info");
    }

    // 7. サイコトリップ（相手バトルポケモンをこんらんにする）
    if (atkName.includes("サイコトリップ") && defSide.active && defSide.active.damage < getMaxHp(defSide.active)) {
      const blockedByFestival = typeof isFestivalStadiumActive === "function" && isFestivalStadiumActive() && (defSide.active.energies || []).length > 0;
      if (!defRockProtected && !blockedByFestival) {
        if (!defSide.active.status) clearSlotStatus(defSide.active);
        defSide.active.status.special = "confused";
        addLog(`💫 「サイコトリップ」の効果で${defSide.name}の${defSide.active.card.name}をこんらんにした！`, "info");
        renderBattleArena();
      }
    }

    // 8. とっしん（自分バトル場にも反動ダメージ）
    if (atkName.includes("とっしん") && atkSide.active) {
      const recoil = extractNum(atkEffStr, 10);
      atkSide.active.damage += recoil;
      addLog(`💥 「とっしん」の反動で${atkSide.active.card.name}にも${recoil}ダメージ！`, "attack");
      renderBattleArena();
      await playDamageHitEffect(attackerKey, recoil, "", sid);
      if (!isSessionAlive(sid)) return;
    }

    // 9. かそくづき（山札から基本闘エネルギーを1枚自分のポケモンにつける）
    if (atkName.includes("かそくづき")) {
      const isBasicFight = (c) =>
        c && c.category === "energy" &&
        (c.type === "闘" || String(c.name || "").includes("闘")) &&
        !/(ロック|特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ)/.test(String(c.name || ""));
      const fightEne = atkSide.deck.find(isBasicFight);
      const mySlots = [atkSide.active, ...atkSide.bench].filter(Boolean);
      if (fightEne && mySlots.length > 0) {
        if (attackerKey === "ai") {
          atkSide.deck = atkSide.deck.filter((x) => x.uid !== fightEne.uid);
          const target = atkSide.bench[0] || atkSide.active;
          target.energies.push(fightEne);
          shuffle(atkSide.deck);
          addLog(`✊ AIは「かそくづき」で山札の${fightEne.name}を${target.card.name}につけた！`, "trainer");
          renderBattleArena();
        } else {
          await new Promise((resolve) => {
            openSelectModal("✊ かそくづき：エネルギー加速", `山札の「${fightEne.name}」をつける自分のポケモンを選択`, mySlots.map((sl) => ({
              label: `${sl === atkSide.active ? "【バトル場】" : "【ベンチ】"}${sl.card.name}（現在エネ${sl.energies.length}）`,
              photoUrl: sl.card.photoUrl,
              card: sl.card,
              onPick: () => {
                const real = atkSide.deck.find(isBasicFight);
                if (real) {
                  atkSide.deck = atkSide.deck.filter((x) => x.uid !== real.uid);
                  sl.energies.push(real);
                  shuffle(atkSide.deck);
                  addLog(`✊ 「かそくづき」で${sl.card.name}に${real.name}をつけた！`, "trainer");
                  renderBattleArena();
                }
                resolve();
              }
            })), true, () => resolve());
          });
          if (!isSessionAlive(sid)) return;
        }
      }
    }

   const targetAtkObj = typeof activeAtk !== "undefined" ? activeAtk : atk;

    // 効果欄の特殊状態付与（「相手のバトルポケモンをどくにする」等）の自動処理
    const statusSpec = typeof getStatusAttackSpec === "function" ? getStatusAttackSpec(targetAtkObj) : null;
    if (statusSpec && defSide.active && defSide.active.damage < getMaxHp(defSide.active)) {
      let condOk = true;
      if (statusSpec.needHeads) {
        if (!didFlipCoin) {
          const isH = await playUtilityCoinFlip(`${targetAtkObj.name} コイン判定`);
          if (!isSessionAlive(sid)) return;
          coinHeadsCount = isH ? 1 : 0;
          didFlipCoin = true;
        }
        condOk = coinHeadsCount > 0;
      }
      if (condOk) {
        const blockedByFestival = typeof isFestivalStadiumActive === "function" && isFestivalStadiumActive() && (defSide.active.energies || []).length > 0;
        if (defRockProtected) {
          addLog(`🪨 ${defSide.name}の${defSide.active.card.name}はロックとうエネルギーの効果で特殊状態にならなかった！`, "info");
        } else if (blockedByFestival) {
          addLog(`🏮 お祭り会場の効果で${defSide.name}の${defSide.active.card.name}は特殊状態にならなかった！`, "info");
        } else {
          if (!defSide.active.status) clearSlotStatus(defSide.active);
          const appliedLabels = [];
          statusSpec.statuses.forEach((st) => {
            if (st === "poison") defSide.active.status.poison = true;
            else if (st === "burn") defSide.active.status.burn = true;
            else defSide.active.status.special = st;
            if (STATUS_BADGE_META[st]) appliedLabels.push(STATUS_BADGE_META[st].label);
          });
          if (appliedLabels.length > 0) {
            addLog(`⚡ 「${targetAtkObj.name}」の効果で${defSide.name}の${defSide.active.card.name}を「${appliedLabels.join("・")}」にした！`, "info");
            renderBattleArena();
          }
        }
      }
    }

    // ベンチ狙撃ワザ（こおりのつぶて・ダークフロスト等）の自動処理
    const benchSnipeSpec = typeof getBenchSnipeSpec === "function" ? getBenchSnipeSpec(targetAtkObj) : null;
    if (benchSnipeSpec && defSide.bench.length > 0) {
      await applyBenchSnipeEffect(attackerKey, defKey, targetAtkObj, benchSnipeSpec, sid);
      if (!isSessionAlive(sid) || G.phase === "over") return;
    }

    // 自動対応// ワザ効果の「このポケモンについているエネルギーをN個（選び、）トラッシュ」を自動処理
    const atkEffNorm = norm((typeof targetAtkObj !== "undefined" ? targetAtkObj.effect : atk.effect) || "");
    const atkNameForTrash = String((typeof targetAtkObj !== "undefined" ? targetAtkObj.name : atk.name) || "");
    const isSelfEnergyTrashAtk =
      !atkNameForTrash.includes("はどうづき") &&
      !atkNameForTrash.includes("イレイザーボール") &&
      atkEffNorm.includes("エネルギー") &&
      atkEffNorm.includes("トラッシュ") &&
      !atkEffNorm.includes("相手") &&
      !atkEffNorm.includes("トラッシュから") &&
      !atkEffNorm.includes("ベンチ");
    if (atkSide.active && atkSide.active.energies.length > 0 && isSelfEnergyTrashAtk) {
      const sl = atkSide.active;
      const isAllTrash = atkEffNorm.includes("すべてトラッシュ");
      const mCnt = atkEffNorm.match(/エネルギーを(\d+)個/);
      const trashNeed = isAllTrash ? sl.energies.length : (mCnt ? Math.min(sl.energies.length, Number(mCnt[1])) : 1);

      if (isAllTrash || attackerKey === "ai") {
        for (let ti = 0; ti < trashNeed; ti++) {
          const popped = sl.energies.pop();
          if (popped) atkSide.discard.push(popped);
        }
        addLog(`🔋 ワザ効果で${sl.card.name}のエネルギーを${trashNeed}個トラッシュした。`, "info");
        renderBattleArena();
      } else {
        await new Promise((resolve) => {
          const pickTrashEne = (left) => {
            if (left <= 0 || sl.energies.length === 0) {
              resolve();
              return;
            }
            openSelectModal(`🔋 トラッシュするエネルギーを選択（残り${left}個）`, `${sl.card.name}からトラッシュするエネルギーを選んでください`, sl.energies.map((e, ei) => ({
              label: `${(TYPE_INFO[e.type] || TYPE_INFO["無色"]).icon} ${e.name}`,
              photoUrl: e.photoUrl,
              card: e,
              onPick: () => {
                const [removed] = sl.energies.splice(ei, 1);
                atkSide.discard.push(removed);
                addLog(`🔋 ワザ効果で${sl.card.name}の${removed.name}をトラッシュした。`, "info");
                renderBattleArena();
                pickTrashEne(left - 1);
              }
            })), false);
          };
          pickTrashEne(trashNeed);
        });
        if (!isSessionAlive(sid)) return;
      }
    }

    // 自動対応済みの専用ワザは、手動モードONでない限り手動メニューを重複表示しない済みの専用ワザは、手動モードONでない限り手動メニューを重複表示しない
    const autoAtkKeywords = [
      "はどうづき", "チェインボルト", "イレイザーボール", "フルムーンロンド",
      "マッドバイト", "ともだちのわ", "ブレイブキャリバー", "メガブレイブ",
      "ロケットラッシュ", "コスモビーム", "ダークフロスト", "ワイルドブレス",
      "ねくびをかく", "でんこうせっか", "サイコトリップ", "とっしん",
      "かそくづき", "ほうせきごっこ", "ふとうのつるぎ"
    ];
    const isAutoHandledAtk = Boolean(benchSnipeSpec) || Boolean(coinSpec) || Boolean(statusSpec) || autoAtkKeywords.some((kw) => String(targetAtkObj.name || "").includes(kw));
    if (attackerKey === "player" && (forceManualEffect || (!isAutoHandledAtk && needsManualAttackEffect(targetAtkObj)))) {
      await openManualAttackEffectLoop(targetAtkObj, sid);
      if (!isSessionAlive(sid) || G.phase === "over") return;
    }

    const maxHp = defSide.active ? getMaxHp(defSide.active) : 0;
    if (defSide.active && defSide.active.damage >= maxHp) {
      const koSlot = defSide.active;
     let prizeTake = Number(koSlot.card.prizeCount) || 1;
      const hasLegacy = (koSlot.energies || []).some((e) => String(e.name || "").includes("レガシー"));
      const legacyFlag = defKey === "player" ? "playerLegacyUsed" : "aiLegacyUsed";
      if (hasLegacy && !G[legacyFlag]) {
        prizeTake = Math.max(0, prizeTake - 1);
        G[legacyFlag] = true;
        addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
      }
      const taken = [];
      for (let i = 0; i < prizeTake && atkSide.prizes.length > 0; i++) {
        const pr = atkSide.prizes.shift();
        atkSide.hand.push(pr);
        if (atkSide === G.player) pendingHandUids.add(pr.uid);
        taken.push(pr);
      }
      addLog(`💀 ${defSide.name}の${koSlot.card.name}がきぜつ！ ${atkSide.name}はサイドを${taken.length}枚取った！（残り${atkSide.prizes.length}枚）`, "ko");
      renderBattleArena();

      await showActionCutin({
        badge: "💀 きぜつ！",
        title: `${koSlot.card.name} がきぜつ！`,
        detail: `${atkSide.name}がサイドを${taken.length}枚取った（残り${atkSide.prizes.length}枚）`,
        card: koSlot.card,
        accent: "ko",
        duration: 1450
      }, sid);
      if (!isSessionAlive(sid)) return;

      if (atkSide === G.player && taken.length > 0) {
        await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
        if (!isSessionAlive(sid)) return;
      }

      if (atkSide.prizes.length === 0) {
        endMatch(attackerKey, `${atkSide.name}がサイドをすべて取り切った！`);
        return;
      }
      if (defSide.bench.length === 0) {
        endMatch(attackerKey, `${defSide.name}の場にポケモンがいなくなった！`);
        return;
      }

      if (defKey === "ai") {
        defSide.bench.sort((a, b) => (b.energies.length * 100 + (getMaxHp(b) - b.damage)) - (a.energies.length * 100 + (getMaxHp(a) - a.damage)));
        defSide.active = defSide.bench.shift();
        addLog(`AIはベンチから${defSide.active.card.name}をバトル場に出した。`, "info");
        renderBattleArena();
        await showActionCutin({
          badge: "🤖 AIの交代",
          title: `${defSide.active.card.name} がバトル場へ！`,
          detail: "ベンチから新しいポケモンを出した",
          card: defSide.active.card,
          accent: "ai",
          duration: 1150
        }, sid);
        if (!isSessionAlive(sid)) return;
        await endTurn();
      } else {
        G.phase = "chooseActive";
        aiBusy = false;
        renderBattleArena();
        openSelectModal("次のバトルポケモンを選択", "ベンチからバトル場に出すポケモンを選んでください", defSide.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            defSide.active = defSide.bench.splice(i, 1)[0];
            G.phase = "play";
            addLog(`あなたは${defSide.active.card.name}をバトル場に出した。`, "info");
            endTurn();
          }
        })), false);
      }
      return;
    }
const swMode = getAttackSwitchOpponentMode(atk);
    if (swMode && defSide.active && defSide.bench.length > 0) {
      await applyAttackSwitchOpponent(attackerKey, defKey, atk, swMode, sid);
      if (!isSessionAlive(sid)) return;
    }
 await endTurn();
  }

  window.playTrainerCard = playTrainerCard;

  /* ================= トレーナーズ実行処理 ================= */
  function playTrainerCard(sideKey, card, onDone) {
    const side = G[sideKey];
    const opp = G[sideKey === "player" ? "ai" : "player"];

    if (card.category === "support") {
      if (G.supporterUsedThisTurn) { if (sideKey === "player") toast("サポートは1ターンに1枚までです"); return false; }
      if (G.turn === 1 && sideKey === G.firstSide && card.trainerEffect !== "carmine") { if (sideKey === "player") toast("先攻1ターン目はサポートを使えません"); return false; }
    }

   // playTrainerCard 内の consumeCard に追加
    const consumeCard = () => {
      if (card.category === "support") {
        G.supporterUsedThisTurn = true;
        if (String(card.name || "").includes("ロケット団")) G.rocketSupportUsedThisTurn = true;
      }
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      side.discard.push(card);
    };

    if (card.category === "stadium") {
      if (sideKey === "player" && G.stadiumPlayedThisTurn) {
        toast("スタジアムは1ターンに1枚までです");
        return false;
      }
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      if (G.stadium) side.discard.push(G.stadium);
      G.stadium = card;
      G.stadiumUsedThisTurn = false;
      if (sideKey === "player") G.stadiumPlayedThisTurn = true;
      addLog(`🏟️ ${side.name}がスタジアム「${card.name}」を${G.stadium ? "場に出した" : "出した"}（中央ボタンで拡大確認できます）。`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `スタジアム「${card.name}」を場に出した` };
    }

    const eff = card.trainerEffect || "none";

// （グッズ3種・サポート6種）の共通判定＆実行処理
    const isRuleBoxPokemon = (c) =>
      c && c.category === "pokemon" && ((Number(c.prizeCount) || 1) >= 2 || /(ex|EX|VMAX|VSTAR|GX|かがやく)/.test(String(c.name || "")));
    const isBasicEnergy = (c) =>
      c && c.category === "energy" && !/(ボルト|ロック|特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ)/.test(String(c.name || ""));
    const isMegaPokemon = (c) =>
      c && c.category === "pokemon" && (String(c.name || "").includes("メガ") || (Number(c.prizeCount) || 1) >= 3);

    // 1. ゼイユ（手札すべてトラッシュ→5枚引く・先攻1ターン目可）
    if (eff === "carmine") {
      if (side.deck.length === 0) { if (sideKey === "player") toast("山札が0枚です"); return false; }
      consumeCard();
      const trashed = side.hand.slice();
      side.hand = [];
      side.discard.push(...trashed);
      const drawn = drawCards(side, 5);
      addLog(`🧑 ${side.name}が「${card.name}」で手札${trashed.length}枚をトラッシュし${drawn.length}枚ドロー！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `手札をすべてトラッシュし${drawn.length}枚ドロー` };
    }

    // 2. ジャッジマン（お互い手札を山札に戻して切り、4枚引く）
    if (eff === "judge") {
      consumeCard();
      side.deck.push(...side.hand);
      side.hand = [];
      shuffle(side.deck);
      opp.deck.push(...opp.hand);
      opp.hand = [];
      shuffle(opp.deck);
      const dSelf = drawCards(side, 4);
      const dOpp = drawCards(opp, 4);
      addLog(`⚖️ ${side.name}が「${card.name}」を使用！お互い手札を山札に戻し、4枚ずつドロー（自${dSelf.length} / 相${dOpp.length}）！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `お互い手札を戻して4枚ずつドロー` };
    }

    // 3. リーリエの決心（手札を山札に戻して6枚引く・残りサイド6枚なら8枚）
    if (eff === "lillie_det") {
      consumeCard();
      side.deck.push(...side.hand);
      side.hand = [];
      shuffle(side.deck);
      const drawCnt = side.prizes.length === 6 ? 8 : 6;
      const drawn = drawCards(side, drawCnt);
      addLog(`🌟 ${side.name}が「${card.name}」で手札を山札に戻し${drawn.length}枚ドロー${drawCnt === 8 ? "（サイド6枚ボーナス！）" : ""}！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `手札を山札に戻し${drawn.length}枚ドロー` };
    }

    // 4. ポケパッド（山札からルールを持たないポケモン1枚を手札へ）
    if (eff === "pokepad") {
      const cands = side.deck.filter((c) => c.category === "pokemon" && !isRuleBoxPokemon(c));
      if (sideKey === "ai" && cands.length === 0) return false;
      if (sideKey === "ai") {
        const board = [side.active, ...side.bench].filter(Boolean);
        const chosen = cands.find((c) => board.some((sl) => canEvolveOnto(c, sl, G.turn))) || cands[0];
        consumeCard();
        side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
        side.hand.push(chosen);
        shuffle(side.deck);
        addLog(`📱 AIが「${card.name}」で${chosen.name}を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${chosen.name}を手札に加えた` };
      } else {
        const uMap = new Map();
        cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        openSelectModal(`📱 ${card.name}`, "山札から手札に加える非ルールポケモンを1枚選択", [
          {
            label: "⏭️ 対象なし（手札に加えず山札を切る）",
            onPick: () => {
              consumeCard();
              shuffle(side.deck);
              addLog(`📱 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
              if (onDone) onDone();
            }
          },
          ...[...uMap.values()].map((c) => ({
          label: `${c.name}（${c.stage || "たね"}・HP ${c.hp || 70}）`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name && x.category === "pokemon" && !isRuleBoxPokemon(x));
            if (real) {
              consumeCard();
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.hand.push(real);
              shuffle(side.deck);
              if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase([real], `📱 ${card.name}`);
              addLog(`📱 「${card.name}」で${real.name}を手札に加えた！`, "trainer");
              if (onDone) onDone();
            }
          }
        }))], true);
        return { ok: true, summary: "" };
      }
    }

    // 5. ファイトゴング（山札から闘たねポケモンまたは基本闘エネ1枚を手札へ）
    if (eff === "fight_gong") {
      const matchGong = (c) =>
        (c.category === "pokemon" && (c.stage || "たね") === "たね" && c.type === "闘") ||
        (isBasicEnergy(c) && (c.type === "闘" || String(c.name || "").includes("闘")));
      const cands = side.deck.filter(matchGong);
      if (sideKey === "ai" && cands.length === 0) return false;
      if (sideKey === "ai") {
        const hasEne = side.hand.some((c) => c.category === "energy");
        const chosen = (!hasEne ? cands.find((c) => c.category === "energy") : null) || cands.find((c) => c.category === "pokemon") || cands[0];
        consumeCard();
        side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
        side.hand.push(chosen);
        shuffle(side.deck);
        addLog(`🥊 AIが「${card.name}」で${chosen.name}を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${chosen.name}を手札に加えた` };
      } else {
        const uMap = new Map();
        cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
       openSelectModal(`🥊 ${card.name}`, "山札から闘たねポケモンまたは基本闘エネを1枚選択", [
          {
            label: "⏭️ 対象なし（手札に加えず山札を切る）",
            onPick: () => {
              consumeCard();
              shuffle(side.deck);
              addLog(`🥊 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
              if (onDone) onDone();
            }
          },
          ...[...uMap.values()].map((c) => ({
          label: c.category === "pokemon" ? `${c.name}（闘・たね・HP ${c.hp || 70}）` : `✊ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name && matchGong(x));
            if (real) {
              consumeCard();
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.hand.push(real);
              shuffle(side.deck);
              if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase([real], `🥊 ${card.name}`);
              addLog(`🥊 「${card.name}」で${real.name}を手札に加えた！`, "trainer");
              if (onDone) onDone();
            }
          }
      }))], true);
        return { ok: true, summary: "" };
      }
    }

    // 6・7. つりざおMAX（計5枚まで）＆ スイレンのお世話（非ルール・基本エネ計3枚まで）
    if (eff === "max_rod" || eff === "lana_aid") {
      const isMaxRod = eff === "max_rod";
      const maxPick = isMaxRod ? 5 : 3;
      const matchTarget = (c) => isBasicEnergy(c) || (c.category === "pokemon" && (isMaxRod || !isRuleBoxPokemon(c)));
      const cands = side.discard.filter(matchTarget);
      if (sideKey === "ai" && cands.length === 0) return false;

      if (sideKey === "ai") {
        const sorted = [...cands].sort((a, b) => (a.category === "pokemon" ? 0 : 1) - (b.category === "pokemon" ? 0 : 1));
        const picked = sorted.slice(0, maxPick);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
        side.hand.push(...picked);
        addLog(`🎣 AIが「${card.name}」でトラッシュから${picked.length}枚を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `トラッシュから${picked.length}枚を手札に加えた` };
      } else {
        const finishPick = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
          side.hand.push(...picked);
          if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase(picked, `🎣 ${card.name}（${picked.length}枚）`);
          addLog(
            picked.length > 0
              ? `🎣 「${card.name}」でトラッシュから${picked.map((x) => x.name).join("・")}を手札に加えた！`
              : `🎣 「${card.name}」を使用したが、該当なしとして手札に加えずに終了した。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickNext = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const remain = side.discard.filter((x) => matchTarget(x) && !pickedIds.has(x.uid));
          if (picked.length >= maxPick || (picked.length > 0 && remain.length === 0)) {
            finishPick(picked);
            return;
          }
          const opts = [];
          if (picked.length === 0) {
            opts.push({ label: "⏭️ 該当なし（回収せずに終了）", onPick: () => finishPick([]) });
          } else {
            opts.push({ label: `✅ 選んだ${picked.length}枚を手札に加えて確定`, onPick: () => finishPick(picked) });
          }
          remain.forEach((c) => {
            opts.push({
              label: c.category === "pokemon" ? `🐾 ${c.name}（${c.stage || "たね"}）` : `🔋 ${c.name}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => pickNext([...picked, c])
            });
          });
          openSelectModal(`🎣 ${card.name}（${picked.length}/${maxPick}枚選択中）`, `トラッシュから手札に戻すカードを選んでください（最大${maxPick}枚）`, opts, true);
        };
        pickNext([]);
        return { ok: true, summary: "" };
      }
    }

    // 8. カナリィ（手札1枚トラッシュ→山札から雷ポケモン4枚まで手札へ）
    if (eff === "canari") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (sideKey === "player") toast("トラッシュする手札が他に1枚必要です"); return false; }
      const lightPokes = side.deck.filter((c) => c.category === "pokemon" && c.type === "雷");
      if (sideKey === "ai" && lightPokes.length === 0) return false;

      if (sideKey === "ai") {
        const discardOne = others[0];
        const picked = lightPokes.slice(0, 4);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.hand = side.hand.filter((x) => x.uid !== discardOne.uid);
        side.discard.push(discardOne);
        side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
        side.hand.push(...picked);
        shuffle(side.deck);
        addLog(`⚡ AIが「${card.name}」で手札1枚をトラッシュし雷ポケモン${picked.length}枚を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `雷ポケモン${picked.length}枚を手札に加えた` };
      } else {
        const finishCanari = (discardTarget, picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.hand = side.hand.filter((x) => x.uid !== discardTarget.uid);
          side.discard.push(discardTarget);
          side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
          side.hand.push(...picked);
          shuffle(side.deck);
          if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
            enqueuePlayerHandShowcase(picked, `⚡ ${card.name}（${picked.length}枚）`);
          }
          addLog(
            picked.length > 0
              ? `⚡ 「${card.name}」で${discardTarget.name}をトラッシュし、${picked.map((x) => x.name).join("・")}を手札に加えた！`
              : `⚡ 「${card.name}」で${discardTarget.name}をトラッシュしたが、該当なしとして手札に加えずに山札を切った。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickLight = (discardTarget, picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const remain = side.deck.filter((x) => cMatchLight(x) && !pickedIds.has(x.uid));
          function cMatchLight(x) { return x && x.category === "pokemon" && x.type === "雷"; }
          if (picked.length >= 4 || (picked.length > 0 && remain.length === 0)) {
            finishCanari(discardTarget, picked);
            return;
          }
          const opts = [];
          if (picked.length === 0) {
            opts.push({
              label: "⏭️ 該当なし（手札に加えずに山札を切る）",
              onPick: () => finishCanari(discardTarget, [])
            });
          } else {
            opts.push({
              label: `✅ 選んだ${picked.length}枚を手札に加えて確定`,
              onPick: () => finishCanari(discardTarget, picked)
            });
          }
          remain.forEach((c) => {
            opts.push({
              label: `⚡ ${c.name}（${c.stage || "たね"}・HP ${c.hp || 70}）`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => pickLight(discardTarget, [...picked, c])
            });
          });
          openSelectModal(`⚡ ${card.name}（${picked.length}/4枚選択中）`, "山札から手札に加える雷ポケモンを選んでください（最大4枚）", opts, true);
        };
        openSelectModal(`⚡ ${card.name}（コスト選択）`, "最初にトラッシュする手札を1枚選んでください", others.map((c) => ({
          label: `🗑️ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => pickLight(c, [])
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 9. ミツルの思いやり（メガシンカexのHP全回復＋ついているエネすべて手札へ）
    if (eff === "wally_comp") {
      const targets = [side.active, ...side.bench].filter((sl) => sl && isMegaPokemon(sl.card) && sl.damage > 0);
      if (targets.length === 0) { if (sideKey === "player") toast("ダメージを受けているメガシンカポケモンが場にいません"); return false; }
      const applyWally = (sl) => {
        consumeCard();
        const healed = sl.damage;
        sl.damage = 0;
        const retEnes = sl.energies.slice();
        sl.energies = [];
        side.hand.push(...retEnes);
        if (sideKey === "player" && retEnes.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
          enqueuePlayerHandShowcase(retEnes, `💚 ${card.name}（エネ回収）`);
        }
        addLog(`💚 ${side.name}が「${card.name}」で${sl.card.name}のHPを全回復（-${healed}）し、エネ${retEnes.length}枚を手札に戻した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${sl.card.name}のHPを全回復（エネ${retEnes.length}枚手札へ）` };
      };
      if (sideKey === "ai") {
        targets.sort((a, b) => b.damage - a.damage);
        return applyWally(targets[0]);
      } else {
        openSelectModal(`💚 ${card.name}`, "HPを全回復するメガシンカポケモンを選択（エネはすべて手札へ戻ります）", targets.map((sl) => ({
          label: `${sl === side.active ? "【バトル場】" : "【ベンチ】"}${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          onPick: () => applyWally(sl)
        })), true);
        return { ok: true, summary: "" };
      }
    }

// 10. パワープロテイン（この番、闘ポケモンのワザダメージ+30・重複可）
    if (eff === "power_protein") {
      consumeCard();
      G.fightingBonusThisTurn = (G.fightingBonusThisTurn || 0) + 30;
      addLog(`💪 ${side.name}が「${card.name}」を使用！この番、闘ポケモンのワザダメージが+${G.fightingBonusThisTurn}される！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `この番、闘ポケモンのダメージ+${G.fightingBonusThisTurn}` };
    }

    // ★ここから追加：第3弾（グッズ5種・サポート9種）の共通判定＆実行処理
    const isBasicEne3 = (c) =>
      c && c.category === "energy" &&
      !/(ボルト|ロック|ロケット団エネルギー|グロウ|プリズム|レガシー|特殊|ジェット|ルミナス|ネオアッパー|ミスト|ダブルターボ)/.test(String(c.name || ""));
    const isRocketCard3 = (c) => c && String(c.name || "").includes("ロケット団");
    const isPokemonV3 = (c) => c && c.category === "pokemon" && /(VMAX|VSTAR|V-UNION|V\b|Ｖ)/.test(String(c.name || ""));

    // 1. ロケット団のレシーバー（山札からロケット団のサポート1枚を手札へ）
    if (eff === "rocket_receiver") {
      const cands = side.deck.filter((c) => c.category === "support" && isRocketCard3(c));
      if (cands.length === 0) { if (sideKey === "player") toast("山札にロケット団のサポートがありません"); return false; }
      if (sideKey === "ai") {
        const prio = ["rocket_athena", "rocket_proton", "rocket_giovanni", "rocket_apollo"];
        const chosen = prio.map((k) => cands.find((c) => c.trainerEffect === k)).find(Boolean) || cands[0];
        consumeCard();
        side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
        side.hand.push(chosen);
        shuffle(side.deck);
        addLog(`📡 AIが「${card.name}」で${chosen.name}を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${chosen.name}を手札に加えた` };
    } else {
        const uMap = new Map();
        cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        openSelectModal(`📡 ${card.name}`, "山札から手札に加えるロケット団のサポートを1枚選択", [
          {
            label: "⏭️ 対象なし（手札に加えず山札を切る）",
            onPick: () => {
              consumeCard();
              shuffle(side.deck);
              addLog(`📡 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
              if (onDone) onDone();
            }
          },
          ...[...uMap.values()].map((c) => ({
            label: `🧑 ${c.name}`,
            photoUrl: c.photoUrl,
            card: c,
            onPick: () => {
              const real = side.deck.find((x) => x.name === c.name && x.category === "support" && isRocketCard3(x));
              if (real) {
                consumeCard();
                side.deck = side.deck.filter((x) => x.uid !== real.uid);
                side.hand.push(real);
                shuffle(side.deck);
                if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase([real], `📡 ${card.name}`);
                addLog(`📡 「${card.name}」で${real.name}を手札に加えた！`, "trainer");
                if (onDone) onDone();
              }
            }
          }))
        ], true);
        return { ok: true, summary: "" };
      }
    }

    // 2. むしとりセット（山札の上7枚から草ポケモン・基本草エネ計2枚まで手札へ）
    if (eff === "bug_catching_set") {
      if (side.deck.length === 0) { if (sideKey === "player") toast("山札が0枚です"); return false; }
      const top7 = side.deck.slice(0, 7);
      const isBugTarget = (c) =>
        (c.category === "pokemon" && c.type === "草") ||
        (isBasicEne3(c) && (c.type === "草" || String(c.name || "").includes("草")));
      const hits = top7.filter(isBugTarget);

      if (sideKey === "ai") {
        const picked = hits.slice(0, 2);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
        side.hand.push(...picked);
        shuffle(side.deck);
        addLog(`🦋 AIが「${card.name}」で山札上7枚から${picked.length}枚を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `草カード${picked.length}枚を手札に加えた` };
      } else {
        const finishBug = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
          side.hand.push(...picked);
          shuffle(side.deck);
          if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
            enqueuePlayerHandShowcase(picked, `🦋 ${card.name}（${picked.length}枚）`);
          }
          addLog(
            picked.length > 0
              ? `🦋 「${card.name}」で山札上7枚から${picked.map((x) => x.name).join("・")}を手札に加えた！`
              : `🦋 「${card.name}」で山札上7枚を見たが、手札には加えず山札を切った。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickBug = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const remain = hits.filter((x) => !pickedIds.has(x.uid));
          if (picked.length >= 2 || remain.length === 0) {
            finishBug(picked);
            return;
          }
          const opts = [
            {
              label: picked.length === 0 ? "⏭️ 選ばずに山札へ戻して切る" : `✅ 選んだ${picked.length}枚を手札に加えて確定`,
              onPick: () => finishBug(picked)
            },
            ...remain.map((c) => ({
              label: c.category === "pokemon" ? `🌿 ${c.name}（${c.stage || "たね"}・HP ${c.hp || 70}）` : `🍃 ${c.name}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => pickBug([...picked, c])
            }))
          ];
          const previewNames = top7.map((c) => c.name).join(" / ");
          openSelectModal(`🦋 ${card.name}（${picked.length}/2枚選択中）`, `上7枚：${previewNames}\n手札に加える草ポケモン・基本草エネを選択（2枚まで）`, opts, true);
        };
        pickBug([]);
        return { ok: true, summary: "" };
      }
    }

    // 3. シークレットボックス（手札3枚トラッシュ→グッズ・どうぐ・サポート・スタジアム各1枚手札へ）
    if (eff === "secret_box") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length < 3) { if (sideKey === "player") toast("トラッシュする手札が他に3枚必要です"); return false; }
      const cats = ["goods", "tool", "support", "stadium"];
      if (!cats.some((cat) => side.deck.some((c) => c.category === cat))) {
        if (sideKey === "player") toast("山札にサーチ対象のトレーナーズがありません");
        return false;
      }

      if (sideKey === "ai") {
        const discard3 = others.slice(0, 3);
        const discardIds = new Set(discard3.map((x) => x.uid));
        const picked = [];
        cats.forEach((cat) => {
          const found = side.deck.find((c) => c.category === cat);
          if (found) picked.push(found);
        });
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.hand = side.hand.filter((x) => !discardIds.has(x.uid));
        side.discard.push(...discard3);
        side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
        side.hand.push(...picked);
        shuffle(side.deck);
        addLog(`📦 AIが「${card.name}」で手札3枚をトラッシュし、トレーナーズ${picked.length}枚を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `トレーナーズ${picked.length}枚を手札に加えた` };
      } else {
        const catLabels = { goods: "グッズ", tool: "ポケモンのどうぐ", support: "サポート", stadium: "スタジアム" };
        const finishBox = (discard3, picked) => {
          const discardIds = new Set(discard3.map((x) => x.uid));
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.hand = side.hand.filter((x) => !discardIds.has(x.uid));
          side.discard.push(...discard3);
          side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
          side.hand.push(...picked);
          shuffle(side.deck);
          if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
            enqueuePlayerHandShowcase(picked, `📦 ${card.name}（${picked.length}枚）`);
          }
          addLog(`📦 「${card.name}」で手札3枚をトラッシュし、${picked.map((x) => x.name).join("・") || "0枚"}を手札に加えた！`, "trainer");
          if (onDone) onDone();
        };
        const pickCatStep = (discard3, catIdx, picked) => {
          if (catIdx >= cats.length) {
            finishBox(discard3, picked);
            return;
          }
          const cat = cats[catIdx];
          const cands = side.deck.filter((c) => c.category === cat);
          if (cands.length === 0) {
            pickCatStep(discard3, catIdx + 1, picked);
            return;
          }
          const uMap = new Map();
          cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          const opts = [
            { label: `⏭️ 「${catLabels[cat]}」は選ばずに次へ`, onPick: () => pickCatStep(discard3, catIdx + 1, picked) },
            ...[...uMap.values()].map((c) => ({
              label: `${catLabels[cat]}：${c.name}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && x.category === cat);
                pickCatStep(discard3, catIdx + 1, real ? [...picked, real] : picked);
              }
            }))
          ];
          openSelectModal(`📦 ${card.name}（${catIdx + 1}/4：${catLabels[cat]}）`, `山札から手札に加える「${catLabels[cat]}」を1枚選択`, opts, true);
        };
        const pickDiscard3 = (chosen) => {
          if (chosen.length >= 3) {
            pickCatStep(chosen, 0, []);
            return;
          }
          const chosenIds = new Set(chosen.map((x) => x.uid));
          const remain = others.filter((x) => !chosenIds.has(x.uid));
          openSelectModal(`📦 ${card.name}（コスト ${chosen.length}/3枚）`, "トラッシュする手札を3枚選んでください", remain.map((c) => ({
            label: `🗑️ ${c.name}`,
            photoUrl: c.photoUrl,
            card: c,
            onPick: () => pickDiscard3([...chosen, c])
          })), true);
        };
        pickDiscard3([]);
        return { ok: true, summary: "" };
      }
    }

    // 4. ツールスクラッパー（お互いの場のポケモンのどうぐを2枚までトラッシュ）
    if (eff === "tool_scrapper") {
      const getAllToolSlots = () => {
        const list = [];
        [G.player.active, ...G.player.bench].forEach((sl) => { if (sl && sl.tool) list.push({ owner: G.player, ownerLabel: "自分", slot: sl }); });
        [G.ai.active, ...G.ai.bench].forEach((sl) => { if (sl && sl.tool) list.push({ owner: G.ai, ownerLabel: "相手", slot: sl }); });
        return list;
      };
      const allTools = getAllToolSlots();
      if (allTools.length === 0) { if (sideKey === "player") toast("お互いの場にポケモンのどうぐがついていません"); return false; }

      if (sideKey === "ai") {
        const oppTools = allTools.filter((x) => x.owner === G.player).slice(0, 2);
        if (oppTools.length === 0) return false;
        consumeCard();
        const names = [];
        oppTools.forEach((t) => {
          names.push(`${t.slot.card.name}の${t.slot.tool.name}`);
          t.owner.discard.push(t.slot.tool);
          t.slot.tool = null;
        });
        addLog(`🛠️ AIが「${card.name}」で${names.join("・")}をトラッシュした！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `どうぐ${oppTools.length}枚をトラッシュ` };
      } else {
        const finishScrap = (pickedItems) => {
          consumeCard();
          const names = [];
          pickedItems.forEach((it) => {
            if (it.slot && it.slot.tool) {
              names.push(`${it.ownerLabel}${it.slot.card.name}の${it.slot.tool.name}`);
              it.owner.discard.push(it.slot.tool);
              it.slot.tool = null;
            }
          });
          addLog(`🛠️ 「${card.name}」で${names.join("・")}をトラッシュした！`, "trainer");
          if (onDone) onDone();
        };
        const pickScrap = (pickedItems) => {
          const pickedSlots = new Set(pickedItems.map((x) => x.slot));
          const remain = getAllToolSlots().filter((x) => !pickedSlots.has(x.slot));
          if (pickedItems.length >= 2 || remain.length === 0) {
            finishScrap(pickedItems);
            return;
          }
          const opts = [];
          if (pickedItems.length > 0) {
            opts.push({ label: `✅ 選んだ${pickedItems.length}枚をトラッシュして確定`, onPick: () => finishScrap(pickedItems) });
          }
          remain.forEach((it) => {
            opts.push({
              label: `🛠️ 【${it.ownerLabel}】${it.slot.card.name} の「${it.slot.tool.name}」`,
              photoUrl: it.slot.tool.photoUrl || it.slot.card.photoUrl,
              card: it.slot.tool,
              onPick: () => pickScrap([...pickedItems, it])
            });
          });
          openSelectModal(`🛠️ ${card.name}（${pickedItems.length}/2枚選択中）`, "トラッシュするポケモンのどうぐを選択（2枚まで）", opts, true);
        };
        pickScrap([]);
        return { ok: true, summary: "" };
      }
    }

    // 5. せいなるはい（トラッシュからポケモン5枚まで山札に戻して切る）
    if (eff === "sacred_ash") {
      const cands = side.discard.filter((c) => c.category === "pokemon");
      if (sideKey === "ai" && cands.length === 0) return false;
      if (sideKey === "ai") {
        const picked = cands.slice(0, 5);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
        side.deck.push(...picked);
        shuffle(side.deck);
        addLog(`🕊️ AIが「${card.name}」でトラッシュのポケモン${picked.length}枚を山札に戻した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `ポケモン${picked.length}枚を山札に戻した` };
      } else {
        const finishAsh = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
          side.deck.push(...picked);
          shuffle(side.deck);
          addLog(
            picked.length > 0
              ? `🕊️ 「${card.name}」で${picked.map((x) => x.name).join("・")}を山札に戻して切った！`
              : `🕊️ 「${card.name}」を使用したが、該当なしとして山札に戻さずに終了した。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickAsh = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const remain = side.discard.filter((x) => x.category === "pokemon" && !pickedIds.has(x.uid));
          if (picked.length >= 5 || (picked.length > 0 && remain.length === 0)) {
            finishAsh(picked);
            return;
          }
          const opts = [];
          if (picked.length === 0) {
            opts.push({ label: "⏭️ 該当なし（戻さずに終了）", onPick: () => finishAsh([]) });
          } else {
            opts.push({ label: `✅ 選んだ${picked.length}枚を山札に戻して確定`, onPick: () => finishAsh(picked) });
          }
          remain.forEach((c) => {
            opts.push({
              label: `🐾 ${c.name}（${c.stage || "たね"}）`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => pickAsh([...picked, c])
            });
          });
          openSelectModal(`🕊️ ${card.name}（${picked.length}/5枚選択中）`, "山札に戻すポケモンを選択（最大5枚）", opts, true);
        };
        pickAsh([]);
        return { ok: true, summary: "" };
      }
    }

    // 6. ロケット団のアテナ（手札5枚／場の全員がロケット団なら8枚になるまで引く）
    if (eff === "rocket_athena") {
      const boardSlots = [side.active, ...side.bench].filter(Boolean);
      const allRocket = boardSlots.length > 0 && boardSlots.every((sl) => isRocketCard3(sl.card));
      const targetHand = allRocket ? 8 : 5;
      const handAfterPlay = side.hand.filter((c) => c.uid !== card.uid).length;
      if (handAfterPlay >= targetHand) {
        if (sideKey === "player") toast(`すでに手札が${targetHand}枚以上あります`);
        return false;
      }
      if (side.deck.length === 0) { if (sideKey === "player") toast("山札が0枚です"); return false; }
      consumeCard();
      const drawn = drawCards(side, targetHand - side.hand.length);
      addLog(`🕵️‍♀️ ${side.name}が「${card.name}」で手札が${targetHand}枚になるよう${drawn.length}枚ドロー${allRocket ? "（全員ロケット団ボーナス！）" : ""}！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `${drawn.length}枚ドロー（手札${side.hand.length}枚）` };
    }

    // 7. ロケット団のアポロ（お互い手札を山札下に戻し、自分5枚・相手3枚引く）
    if (eff === "rocket_apollo") {
      consumeCard();
      const selfBack = side.hand.slice();
      side.hand = [];
      shuffle(selfBack);
      side.deck.push(...selfBack);
      const oppBack = opp.hand.slice();
      opp.hand = [];
      shuffle(oppBack);
      opp.deck.push(...oppBack);
      const dSelf = drawCards(side, 5);
      const dOpp = drawCards(opp, 3);
      addLog(`🚀 ${side.name}が「${card.name}」を使用！お互い手札を山札の下に戻し、${side.name}は${dSelf.length}枚、${opp.name}は${dOpp.length}枚ドロー！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `自分5枚・相手3枚ドロー` };
    }

    // 8. ロケット団のサカキ（自分バトル場のロケット団を入替＋相手ベンチ1匹呼び出し）
    if (eff === "rocket_giovanni") {
      if (!side.active || !isRocketCard3(side.active.card)) {
        if (sideKey === "player") toast("バトルポケモンが「ロケット団のポケモン」ではありません");
        return false;
      }
      if (side.bench.length === 0) {
        if (sideKey === "player") toast("入れ替える自分のベンチポケモンがいません");
        return false;
      }
      if (sideKey === "ai") {
        let bestSelfIdx = 0;
        let bestSelfScore = -9999;
        side.bench.forEach((b, i) => {
          const sc = b.energies.length * 100 + (getMaxHp(b) - b.damage);
          if (sc > bestSelfScore) { bestSelfScore = sc; bestSelfIdx = i; }
        });
        consumeCard();
        const nextSelf = side.bench.splice(bestSelfIdx, 1)[0];
        clearSlotStatus(side.active);
        side.bench.push(side.active);
        side.active = nextSelf;

        let oppMsg = "";
        if (opp.bench.length > 0 && opp.active) {
          let bestOppIdx = 0;
          let bestOppScore = -9999;
          opp.bench.forEach((b, i) => {
            const sc = (Number(b.card.prizeCount) || 1) * 200 - (getMaxHp(b) - b.damage);
            if (sc > bestOppScore) { bestOppScore = sc; bestOppIdx = i; }
          });
          const nextOpp = opp.bench.splice(bestOppIdx, 1)[0];
          clearSlotStatus(opp.active);
          opp.bench.push(opp.active);
          opp.active = nextOpp;
          oppMsg = `、さらに相手の${nextOpp.card.name}を呼び出した`;
        }
        addLog(`🕶️ AIが「${card.name}」で${nextSelf.card.name}と入れ替え${oppMsg}！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${nextSelf.card.name}と入替${oppMsg}` };
      } else {
        const applyGiovanni = (selfIdx, oppIdx) => {
          consumeCard();
          const nextSelf = side.bench.splice(selfIdx, 1)[0];
          clearSlotStatus(side.active);
          side.bench.push(side.active);
          side.active = nextSelf;
          let oppMsg = "";
          if (oppIdx !== null && opp.bench[oppIdx]) {
            const nextOpp = opp.bench.splice(oppIdx, 1)[0];
            if (opp.active) {
              clearSlotStatus(opp.active);
              opp.bench.push(opp.active);
            }
            opp.active = nextOpp;
            oppMsg = `、相手の${nextOpp.card.name}をバトル場へ呼び出した`;
          }
          addLog(`🕶️ 「${card.name}」で自分の${nextSelf.card.name}と入れ替え${oppMsg}！`, "trainer");
          if (onDone) onDone();
        };
        openSelectModal(`🕶️ ${card.name}（1/2：自分入替）`, "バトル場と入れ替える自分のベンチポケモンを選択", side.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          onPick: () => {
            if (opp.bench.length === 0) {
              applyGiovanni(i, null);
              return;
            }
            openSelectModal(`🕶️ ${card.name}（2/2：相手呼び出し）`, "バトル場に呼び出す相手のベンチポケモンを選択", opp.bench.map((osl, oi) => ({
              label: `${osl.card.name}（HP ${getMaxHp(osl) - osl.damage}/${getMaxHp(osl)}・エネ${osl.energies.length}）`,
              photoUrl: osl.card.photoUrl,
              card: osl.card,
              onPick: () => applyGiovanni(i, oi)
            })), true);
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 9. ロケット団のランス（山札からロケット団のたねポケモン3枚までベンチへ）
    if (eff === "rocket_proton") {
      const space = 5 - side.bench.length;
      if (space <= 0) { if (sideKey === "player") toast("ベンチがいっぱいです"); return false; }
      const isRocketBasic = (c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && isRocketCard3(c);
      const cands = side.deck.filter(isRocketBasic);
      if (sideKey === "ai" && cands.length === 0) return false;
      const maxPut = Math.min(3, space);

      if (sideKey === "ai") {
        const picked = cands.slice(0, maxPut);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
        picked.forEach((p) => side.bench.push(createPokemonSlot(p, G.turn)));
        shuffle(side.deck);
        addLog(`🖤 AIが「${card.name}」で${picked.map((x) => x.name).join("・")}をベンチに出した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `ロケット団たね${picked.length}枚をベンチへ` };
      } else {
        const finishProton = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
          picked.forEach((p) => side.bench.push(createPokemonSlot(p, G.turn)));
          shuffle(side.deck);
          addLog(
            picked.length > 0
              ? `🖤 「${card.name}」で${picked.map((x) => x.name).join("・")}をベンチに出した！`
              : `🖤 「${card.name}」を使用したが、ベンチには出さず山札を切った。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickProton = (picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const remain = side.deck.filter((x) => isRocketBasic(x) && !pickedIds.has(x.uid));
          if (picked.length >= maxPut || (picked.length > 0 && remain.length === 0)) {
            finishProton(picked);
            return;
          }
          const uMap = new Map();
          remain.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          const opts = [
            {
              label: picked.length === 0
                ? "⏭️ 対象なし（ベンチに出さず山札を切る）"
                : `✅ 選んだ${picked.length}匹をベンチに出して確定`,
              onPick: () => finishProton(picked)
            }
          ];
          [...uMap.values()].forEach((c) => {
            opts.push({
              label: `🐾 ${c.name}（HP ${c.hp || 70}）`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && isRocketBasic(x) && !pickedIds.has(x.uid));
                if (real) pickProton([...picked, real]);
              }
            });
          });
          openSelectModal(`🖤 ${card.name}（${picked.length}/${maxPut}匹選択中）`, `山札からベンチに出すロケット団のたねポケモンを選択（最大${maxPut}匹）`, opts, true);
        };
        pickProton([]);
        return { ok: true, summary: "" };
      }
    }

    // 10. タラゴン（手札1枚トラッシュ→トラッシュからポケモン・基本エネ計2枚まで手札へ）
    if (eff === "tarragon") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (sideKey === "player") toast("トラッシュする手札が他に1枚必要です"); return false; }
      const isTarTarget = (c) => c.category === "pokemon" || isBasicEne3(c);
      if (!side.discard.some(isTarTarget) && !others.some(isTarTarget)) {
        if (sideKey === "player") toast("トラッシュから回収できるポケモン・基本エネルギーがありません");
        return false;
      }

      if (sideKey === "ai") {
        const discardOne = others.find((c) => !isTarTarget(c)) || others[0];
        const pool = [...side.discard, discardOne].filter(isTarTarget);
        const picked = pool.slice(0, 2);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.hand = side.hand.filter((x) => x.uid !== discardOne.uid);
        side.discard.push(discardOne);
        side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
        side.hand.push(...picked);
        addLog(`⛏️ AIが「${card.name}」で手札1枚をトラッシュし${picked.length}枚を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${picked.length}枚を手札に加えた` };
      } else {
        const finishTarragon = (discardTarget, picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          consumeCard();
          side.hand = side.hand.filter((x) => x.uid !== discardTarget.uid);
          side.discard.push(discardTarget);
          side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
          side.hand.push(...picked);
          if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
            enqueuePlayerHandShowcase(picked, `⛏️ ${card.name}（${picked.length}枚）`);
          }
          addLog(`⛏️ 「${card.name}」で${discardTarget.name}をトラッシュし、${picked.map((x) => x.name).join("・")}を手札に加えた！`, "trainer");
          if (onDone) onDone();
        };
        const pickTarRec = (discardTarget, picked) => {
          const pickedIds = new Set(picked.map((x) => x.uid));
          const pool = [...side.discard, discardTarget].filter((x) => isTarTarget(x) && !pickedIds.has(x.uid));
          if (picked.length >= 2 || pool.length === 0) {
            finishTarragon(discardTarget, picked);
            return;
          }
          const opts = [];
          if (picked.length > 0) {
            opts.push({ label: `✅ 選んだ${picked.length}枚を手札に加えて確定`, onPick: () => finishTarragon(discardTarget, picked) });
          }
          pool.forEach((c) => {
            opts.push({
              label: c.category === "pokemon" ? `🐾 ${c.name}（${c.stage || "たね"}）` : `🔋 ${c.name}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => pickTarRec(discardTarget, [...picked, c])
            });
          });
          openSelectModal(`⛏️ ${card.name}（${picked.length}/2枚選択中）`, "トラッシュから手札に加えるカードを選択（2枚まで）", opts, true);
        };
        openSelectModal(`⛏️ ${card.name}（コスト選択）`, "最初にトラッシュする手札を1枚選んでください", others.map((c) => ({
          label: `🗑️ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => pickTarRec(c, [])
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 11. マツバの確信（手札1枚トラッシュ→相手のベンチポケモンの数ぶん引く）
    if (eff === "morty_conviction") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (sideKey === "player") toast("トラッシュする手札が他に1枚必要です"); return false; }
      const drawCnt = opp.bench.length;
      if (drawCnt <= 0) { if (sideKey === "player") toast("相手のベンチポケモンが0匹のため引けません"); return false; }
      if (side.deck.length === 0) { if (sideKey === "player") toast("山札が0枚です"); return false; }

      if (sideKey === "ai") {
        const discardOne = others[0];
        consumeCard();
        side.hand = side.hand.filter((x) => x.uid !== discardOne.uid);
        side.discard.push(discardOne);
        const drawn = drawCards(side, drawCnt);
        addLog(`👻 AIが「${card.name}」で手札1枚をトラッシュし${drawn.length}枚ドロー！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${drawn.length}枚ドロー` };
      } else {
        openSelectModal(`👻 ${card.name}（相手ベンチ${drawCnt}匹＝${drawCnt}枚ドロー）`, "トラッシュする手札を1枚選んでください", others.map((c) => ({
          label: `🗑️ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            consumeCard();
            side.hand = side.hand.filter((x) => x.uid !== c.uid);
            side.discard.push(c);
            const drawn = drawCards(side, drawCnt);
            addLog(`👻 「${card.name}」で${c.name}をトラッシュし、相手ベンチ数ぶん${drawn.length}枚ドロー！`, "trainer");
            if (onDone) onDone();
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 12. スグリ（自分バトル場入替 または この番相手ex・Vへのダメージ+30）
    if (eff === "kieran") {
      if (sideKey === "ai") {
        const needSwitch = side.bench.length > 0 && (!side.active || (side.active.status && (side.active.status.special === "paralyzed" || side.active.status.special === "asleep")) || side.active.energies.length === 0);
        if (needSwitch) {
          let bestIdx = 0, bestSc = -9999;
          side.bench.forEach((b, i) => {
            const sc = b.energies.length * 100 + (getMaxHp(b) - b.damage);
            if (sc > bestSc) { bestSc = sc; bestIdx = i; }
          });
          consumeCard();
          const nextAct = side.bench.splice(bestIdx, 1)[0];
          clearSlotStatus(side.active);
          side.bench.push(side.active);
          side.active = nextAct;
          addLog(`🔥 AIが「${card.name}」で${nextAct.card.name}と入れ替えた！`, "trainer");
          if (onDone) onDone();
          return { ok: true, summary: `${nextAct.card.name}と入れ替えた` };
        } else {
          consumeCard();
          G.kieranDmgBonusThisTurn = (G.kieranDmgBonusThisTurn || 0) + 30;
          addLog(`🔥 AIが「${card.name}」を使用！この番、相手バトル場のex・Vへのダメージ+${G.kieranDmgBonusThisTurn}！`, "trainer");
          if (onDone) onDone();
          return { ok: true, summary: `相手ex・Vへのダメージ+${G.kieranDmgBonusThisTurn}` };
        }
      } else {
        openSelectModal(`🔥 ${card.name}`, "使う効果を選んでください", [
          {
            label: "🔄 自分のバトルポケモンをベンチポケモンと入れ替える",
            disabled: !side.active || side.bench.length === 0,
            onPick: () => {
              openSelectModal(`🔥 ${card.name}：入れ替え先選択`, "バトル場に出す自分のベンチポケモンを選択", side.bench.map((sl, i) => ({
                label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
                photoUrl: sl.card.photoUrl,
                card: sl.card,
                onPick: () => {
                  consumeCard();
                  const nextAct = side.bench.splice(i, 1)[0];
                  clearSlotStatus(side.active);
                  side.bench.push(side.active);
                  side.active = nextAct;
                  addLog(`🔥 「${card.name}」で${nextAct.card.name}と入れ替えた！`, "trainer");
                  if (onDone) onDone();
                }
              })), true);
            }
          },
          {
            label: "💥 この番、相手バトル場の「ex・V」へのダメージ+30",
            onPick: () => {
              consumeCard();
              G.kieranDmgBonusThisTurn = (G.kieranDmgBonusThisTurn || 0) + 30;
              addLog(`🔥 「${card.name}」を使用！この番、相手バトル場のポケモンex・Vへのダメージ+${G.kieranDmgBonusThisTurn}！`, "trainer");
              if (onDone) onDone();
            }
          }
        ], true);
        return { ok: true, summary: "" };
      }
    }

    // 13. グラジオの決戦（サイド1枚を手札に加え、このカードをサイドに置く）
    if (eff === "gladion_decisive") {
      if (side.prizes.length === 0) { if (sideKey === "player") toast("サイドが0枚です"); return false; }
      const swapPrize = (idx) => {
        G.supporterUsedThisTurn = true;
        side.hand = side.hand.filter((c) => c.uid !== card.uid);
        const [taken] = side.prizes.splice(idx, 1);
        side.hand.push(taken);
        side.prizes.push(card);
        if (sideKey === "player" && typeof enqueuePlayerHandShowcase === "function") {
          enqueuePlayerHandShowcase([taken], `🃏 ${card.name}で獲得`);
        }
        addLog(`🃏 ${side.name}が「${card.name}」でサイドから${sideKey === "player" ? taken.name : "1枚"}を手札に加え、このカードをサイドに置いた！`, "trainer");
        if (onDone) onDone();
      };
      if (sideKey === "ai") {
        let bestIdx = side.prizes.findIndex((c) => c.category === "pokemon" || c.category === "support");
        if (bestIdx < 0) bestIdx = 0;
        swapPrize(bestIdx);
        return { ok: true, summary: `サイド1枚と入れ替え` };
      } else {
        openSelectModal(`🃏 ${card.name}（サイド全確認）`, "手札に加えるサイドを1枚選択（代わりにこのカードをサイドに置きます）", side.prizes.map((p, i) => ({
          label: `🎁 サイド${i + 1}：${p.name}`,
          photoUrl: p.photoUrl,
          card: p,
          onPick: () => swapPrize(i)
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 14. ジプソ（トラッシュから基本はがねエネルギーを2枚まで選び、自分のはがねポケモン1匹につける）
    if (eff === "roseanne_backup_v") {
      const isBasicSteel = (c) =>
        c && c.category === "energy" &&
        (c.type === "鋼" || String(c.name || "").includes("鋼") || String(c.name || "").includes("はがね")) &&
        !/(特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ|プリズム|ロック)/.test(String(c.name || ""));
      const steelPokes = [side.active, ...side.bench].filter(
        (sl) => sl && sl.card && (sl.card.type === "鋼" || String(sl.card.name || "").includes("鋼"))
      );
      const steelEnes = side.discard.filter(isBasicSteel);

      if (sideKey === "ai") {
        if (steelPokes.length === 0 || steelEnes.length === 0) return false;
        const target =
          (side.active && steelPokes.includes(side.active) ? side.active : null) ||
          [...steelPokes].sort((a, b) => (getMaxHp(b) - b.damage) - (getMaxHp(a) - a.damage))[0];
        const picked = steelEnes.slice(0, 2);
        const pickedIds = new Set(picked.map((x) => x.uid));
        consumeCard();
        side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
        target.energies.push(...picked);
        addLog(`⚙️ AIが「${card.name}」でトラッシュから基本はがねエネ${picked.length}枚を${target.card.name}につけた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${target.card.name}に基本はがねエネ${picked.length}枚をつけた` };
      } else {
        const finishNoGypso = () => {
          consumeCard();
          addLog(`⚙️ 「${card.name}」を使用したが、該当なしのためエネルギーをつけずに終了した。`, "trainer");
          if (onDone) onDone();
        };
        if (steelPokes.length === 0 || steelEnes.length === 0) {
          const reason = steelPokes.length === 0
            ? "場に自分のはがねポケモンがいません"
            : "トラッシュに基本はがねエネルギーがありません";
          openSelectModal(`⚙️ ${card.name}`, `${reason}（該当なしで終了できます）`, [
            { label: "⏭️ 該当なし（つけずに終了）", onPick: finishNoGypso }
          ], true);
          return { ok: true, summary: "" };
        }
        const chooseCountForTarget = (targetSlot) => {
          const maxCnt = Math.min(2, steelEnes.length);
          const cntOpts = [];
          for (let cnt = maxCnt; cnt >= 1; cnt--) {
            cntOpts.push({
              label: `⚙️ 基本はがねエネルギーを ${cnt}枚 つける（${targetSlot.card.name}）`,
              photoUrl: steelEnes[0].photoUrl,
              card: steelEnes[0],
              onPick: () => {
                const picked = steelEnes.slice(0, cnt);
                const pickedIds = new Set(picked.map((x) => x.uid));
                consumeCard();
                side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
                targetSlot.energies.push(...picked);
                addLog(`⚙️ 「${card.name}」でトラッシュから基本はがねエネ${picked.length}枚を${targetSlot.card.name}につけた！`, "trainer");
                if (onDone) onDone();
              }
            });
          }
          cntOpts.push({ label: "⏭️ 該当なし（つけずに終了）", onPick: finishNoGypso });
          openSelectModal(
            `⚙️ ${card.name}（枚数選択）`,
            `${targetSlot.card.name}につける基本はがねエネルギーの枚数を選択（トラッシュに${steelEnes.length}枚）`,
            cntOpts,
            true
          );
        };
        openSelectModal(
          `⚙️ ${card.name}（対象選択）`,
          `トラッシュの基本はがねエネルギー（最大2枚）をつける自分のはがねポケモンを1匹選択`,
          [
            { label: "⏭️ 該当なし（つけずに終了）", onPick: finishNoGypso },
            ...steelPokes.map((sl) => ({
              label: `⚙️ ${sl.card.name}（${sl === side.active ? "バトル場" : "ベンチ"}・現在エネ${sl.energies.length}）`,
              photoUrl: sl.card.photoUrl,
              card: sl.card,
              onPick: () => chooseCountForTarget(sl)
            }))
          ],
          true
        );
        return { ok: true, summary: "" };
      }
    }
    // ★ここまで追加
   
    if (eff === "rare_candy") {
      if (G.turn <= 2) { if (sideKey === "player") toast("最初の自分の番はふしぎなアメを使えません"); return false; }
      const stage2Hand = side.hand.filter((c) => c.category === "pokemon" && c.stage === "2進化");
      const basicSlots = [side.active, ...side.bench].filter((sl) => sl && (sl.card.stage || "たね") === "たね" && sl.playedTurn < G.turn);
      if (stage2Hand.length === 0) { if (sideKey === "player") toast("手札に2進化ポケモンがありません"); return false; }
      if (basicSlots.length === 0) { if (sideKey === "player") toast("進化できるたねポケモンが場にいません（出した番は不可）"); return false; }

      if (sideKey === "ai") {
        let pair = null;
        for (const s2 of stage2Hand) {
          const matchSlot = basicSlots.find((sl) => isLikelyRareCandyPair(sl.card, s2, side));
          if (matchSlot) { pair = { s2, sl: matchSlot }; break; }
        }
        if (!pair) return false;
        consumeCard();
        side.hand = side.hand.filter((c) => c.uid !== pair.s2.uid);
        const prevName = pair.sl.card.name;
        pair.sl.stack.push(pair.s2);
        pair.sl.card = pair.s2;
        pair.sl.playedTurn = G.turn;
        clearSlotStatus(pair.sl);
        addLog(`🍬 AIが「${card.name}」で${prevName}を${pair.s2.name}へ直接進化させた！`, "important");
        if (onDone) onDone();
        return { ok: true, summary: `${prevName} → ${pair.s2.name} に直接進化！`, evolvedCard: pair.s2 };
      } else {
        openSelectModal(`🍬 ${card.name}：2進化ポケモン選択`, "手札から進化させる2進化ポケモンを選んでください", stage2Hand.map((s2) => ({
          label: `${s2.name}（HP ${s2.hp}）`,
          photoUrl: s2.photoUrl,
          onPick: () => {
            openSelectModal(`🍬 ${card.name}：進化元のたね選択`, `${s2.name}に進化させる自分のたねポケモンを選択`, basicSlots.map((sl) => ({
              label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
              photoUrl: sl.card.photoUrl,
              onPick: () => {
                consumeCard();
                side.hand = side.hand.filter((c) => c.uid !== s2.uid);
                const prevName = sl.card.name;
                sl.stack.push(s2);
                sl.card = s2;
                sl.playedTurn = G.turn;
                clearSlotStatus(sl);
                addLog(`🍬 「${card.name}」で${prevName}を${s2.name}へ直接進化させた！`, "important");
                if (onDone) onDone();
              }
            })), true);
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "arven") {
      const goodsList = side.deck.filter((c) => c.category === "goods");
      const toolsList = side.deck.filter((c) => c.category === "tool");
      if (goodsList.length === 0 && toolsList.length === 0) {
        if (sideKey === "player") toast("山札にグッズもポケモンのどうぐもありません");
        return false;
      }

      if (sideKey === "ai") {
        consumeCard();
        const pickedNames = [];
        if (goodsList.length > 0) {
          const priority = ["rare_candy", "search_poffin", "search_basic", "search_pokemon", "energy_search", "recover_discard", "energy_switch"];
          const chosenG = [...goodsList].sort((a, b) => {
            const ia = priority.indexOf(a.trainerEffect), ib = priority.indexOf(b.trainerEffect);
            return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
          })[0];
          side.deck = side.deck.filter((x) => x.uid !== chosenG.uid);
          side.hand.push(chosenG);
          pickedNames.push(chosenG.name);
        }
        if (toolsList.length > 0) {
          const chosenT = toolsList[0];
          side.deck = side.deck.filter((x) => x.uid !== chosenT.uid);
          side.hand.push(chosenT);
          pickedNames.push(chosenT.name);
        }
        shuffle(side.deck);
        addLog(`🧑 AIが「${card.name}」で ${pickedNames.join("・")} を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `山札から「${pickedNames.join("」「")}」を手札に加えた` };
    } else {
        consumeCard();
        const gotNames = [];
        const gotCards = [];
        const finishArven = () => {
          shuffle(side.deck);
          addLog(`🧑 「${card.name}」で ${gotNames.length > 0 ? gotNames.join("・") : "なし"} を手札に加えた！`, "trainer");
          if (gotCards.length > 0) enqueuePlayerHandShowcase(gotCards, "🔍 山札から手札へ！");
          if (onDone) onDone();
        };
     const stepTool = () => {
          const curTools = side.deck.filter((c) => c.category === "tool");
          if (curTools.length === 0) { finishArven(); return; }
          const uMap = new Map();
          curTools.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          openSelectModal(`${card.name}（2/2：ポケモンのどうぐ）`, "山札から手札に加えるどうぐを1枚選択", [
            { label: "⏭️ 対象なし（どうぐは選ばず山札を切る）", onPick: finishArven },
            ...[...uMap.values()].map((c) => ({
              label: `${c.name}${c.effectText ? ` — ${c.effectText}` : ""}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && x.category === "tool");
                if (real) {
                  side.deck = side.deck.filter((x) => x.uid !== real.uid);
                  side.hand.push(real);
                  pendingHandUids.add(real.uid);
                  gotNames.push(real.name);
                  gotCards.push(real);
                }
                finishArven();
              }
            }))
          ], true, finishArven);
        };

        if (goodsList.length > 0) {
          const uMap = new Map();
          goodsList.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          openSelectModal(`${card.name}（1/2：グッズ）`, "山札から手札に加えるグッズを1枚選択", [
            { label: "⏭️ 対象なし（グッズは選ばず次へ）", onPick: stepTool },
            ...[...uMap.values()].map((c) => ({
              label: `${c.name}${c.effectText ? ` — ${c.effectText}` : ""}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && x.category === "goods");
                if (real) {
                  side.deck = side.deck.filter((x) => x.uid !== real.uid);
                  side.hand.push(real);
                  pendingHandUids.add(real.uid);
                  gotNames.push(real.name);
                  gotCards.push(real);
                }
                stepTool();
              }
            }))
          ], true, stepTool);
        } else {
          stepTool();
        }
        return { ok: true, summary: "" };
      }
　　}

    if (eff === "super_rod") {
      const cands = side.discard.filter((c) => c.category === "pokemon" || c.category === "energy");
      if (sideKey === "ai" && cands.length === 0) return false;

      if (sideKey === "ai") {
        consumeCard();
        const sorted = [...cands].sort((a, b) => (a.category === "pokemon" ? 0 : 1) - (b.category === "pokemon" ? 0 : 1));
        const pick = sorted.slice(0, 3);
        pick.forEach((c) => {
          side.discard = side.discard.filter((x) => x.uid !== c.uid);
          side.deck.push(c);
        });
        shuffle(side.deck);
        const names = pick.map((x) => x.name).join("・");
        addLog(`🎣 AIが「${card.name}」で${names}を山札に戻した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `トラッシュから${pick.length}枚（${names}）を山札に戻した` };
      } else {
        consumeCard();
        const returned = [];
        const finishRod = () => {
          shuffle(side.deck);
          addLog(
            returned.length > 0
              ? `🎣 「${card.name}」で ${returned.join("・")} を山札に戻した！`
              : `🎣 「${card.name}」を使用したが、該当なしとして戻さずに終了した。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        const pickNext = (left) => {
          const curCands = side.discard.filter((c) => c.category === "pokemon" || c.category === "energy");
          if (left <= 0 || (returned.length > 0 && curCands.length === 0)) {
            finishRod();
            return;
          }
          const opts = curCands.map((c) => ({
            label: `${c.category === "pokemon" ? "👾" : "🔋"} ${c.name}`,
            photoUrl: c.photoUrl,
            card: c,
            onPick: () => {
              side.discard = side.discard.filter((x) => x.uid !== c.uid);
              side.deck.push(c);
              returned.push(c.name);
              pickNext(left - 1);
            }
          }));
          if (returned.length > 0) {
            opts.unshift({
              label: `✅ ここで決定（${returned.length}枚を山札に戻す）`,
              onPick: finishRod
            });
          } else {
            opts.unshift({
              label: "⏭️ 該当なし（戻さずに山札を切る）",
              onPick: finishRod
            });
          }
          openSelectModal(`🎣 ${card.name}（残り${left}枚まで）`, "トラッシュから山札に戻すカードを選んでください", opts, returned.length > 0, finishRod);
        };
        pickNext(3);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "energy_switch") {
      const allSlots = [side.active, ...side.bench].filter(Boolean);
      const donorSlots = allSlots.filter((sl) => sl.energies.length > 0);
      if (allSlots.length < 2 || donorSlots.length === 0) {
        if (sideKey === "player") toast("エネルギーを付け替えるポケモンが足りません");
        return false;
      }

      if (sideKey === "ai") {
        if (!side.active) return false;
        const maxCost = Math.max(1, ...(side.active.card.attacks || []).map((a) => a.cost));
        if (side.active.energies.length >= maxCost) return false;
        const donor = side.bench.find((b) => b.energies.length > 0);
        if (!donor) return false;
        consumeCard();
        const movedEne = donor.energies.pop();
        side.active.energies.push(movedEne);
        addLog(`⚡ AIが「${card.name}」で${donor.card.name}の${movedEne.name}を${side.active.card.name}へ付け替えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${donor.card.name} → ${side.active.card.name} へエネルギー移動！` };
  } else {
        const pickDestAndMove = (fromSl, eneIdx) => {
          const destSlots = allSlots.filter((sl) => sl !== fromSl);
          openSelectModal(`⚡ ${card.name}（移動先を選択）`, `${fromSl.energies[eneIdx].name}をつけるポケモンを選んでください`, destSlots.map((toSl) => ({
            label: `${toSl.card.name}（現在エネ ${toSl.energies.length}個）`,
            photoUrl: toSl.card.photoUrl,
            card: toSl.card,
            onPick: () => {
              consumeCard();
              const [moved] = fromSl.energies.splice(eneIdx, 1);
              toSl.energies.push(moved);
              addLog(`⚡ 「${card.name}」で${fromSl.card.name}の${moved.name}を${toSl.card.name}へ付け替えた！`, "trainer");
              if (onDone) onDone();
            }
          })), true);
        };

        openSelectModal(`⚡ ${card.name}（移動元を選択）`, "エネルギーを外すポケモンを選んでください", donorSlots.map((fromSl) => ({
          label: `${fromSl.card.name}（エネ ${fromSl.energies.length}個）`,
          photoUrl: fromSl.card.photoUrl,
          card: fromSl.card,
          onPick: () => {
            if (fromSl.energies.length === 1) {
              pickDestAndMove(fromSl, 0);
              return;
            }
            openSelectModal(`🔋 ${card.name}（エネルギー選択）`, `${fromSl.card.name}から移動するエネルギーを選んでください`, fromSl.energies.map((e, ei) => ({
              label: `${(TYPE_INFO[e.type] || TYPE_INFO["無色"]).icon} ${e.name}`,
              photoUrl: e.photoUrl,
              card: e,
              onPick: () => pickDestAndMove(fromSl, ei)
            })), true);
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "energy_retrieval") {
      const enes = side.discard.filter((c) => c.category === "energy");
      if (enes.length === 0) { if (sideKey === "player") toast("トラッシュにエネルギーがありません"); return false; }
      consumeCard();
      const take = enes.slice(0, 2);
      take.forEach((e) => { side.discard = side.discard.filter((x) => x.uid !== e.uid); side.hand.push(e); });
      addLog(`🔋 ${side.name}が「${card.name}」でエネルギーを${take.length}枚手札に回収した！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `トラッシュからエネルギーを${take.length}枚手札に加えた` };
    }

    if (eff === "pal_pad") {
      const sups = side.discard.filter((c) => c.category === "support");
      if (sups.length === 0) { if (sideKey === "player") toast("トラッシュにサポートがありません"); return false; }
      consumeCard();
      const take = sups.slice(0, 2);
      take.forEach((s) => { side.discard = side.discard.filter((x) => x.uid !== s.uid); side.deck.push(s); });
      shuffle(side.deck);
      addLog(`📒 ${side.name}が「${card.name}」でサポート${take.length}枚を山札に戻した！`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `トラッシュからサポート${take.length}枚を山札に戻した` };
    }

    if (eff === "draw7_discard") {
      consumeCard();
      side.discard.push(...side.hand);
      side.hand = [];
      const dr = drawCards(side, 7);
      addLog(`🧑 ${side.name}が「${card.name}」を使用！手札をトラッシュし${dr.length}枚引いた。`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `手札をすべてトラッシュし、山札を${dr.length}枚引いた` };
    }

    if (eff === "iono") {
      consumeCard();
      shuffle(side.hand); side.deck.push(...side.hand); side.hand = [];
      shuffle(opp.hand); opp.deck.push(...opp.hand); opp.hand = [];
      const d1 = drawCards(side, side.prizes.length);
      const d2 = drawCards(opp, opp.prizes.length);
      addLog(`🧑 ${side.name}が「${card.name}」を使用！（${side.name}${d1.length}枚 / ${opp.name}${d2.length}枚引き直し）`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `お互い手札を引き直し（${side.name}${d1.length}枚 / ${opp.name}${d2.length}枚）` };
    }

    if (eff === "draw3") {
      consumeCard();
      const dr = drawCards(side, 3);
      addLog(`🧑 ${side.name}が「${card.name}」を使用！${dr.length}枚引いた。`, "trainer");
      if (onDone) onDone();
      return { ok: true, summary: `山札から${dr.length}枚引いた` };
    }

    if (eff === "heal30") {
      const targets = [side.active, ...side.bench].filter((s) => s && s.damage > 0);
      if (targets.length === 0) { if (sideKey === "player") toast("ダメージを受けているポケモンがいません"); return false; }
      if (sideKey === "ai" || targets.length === 1) {
        consumeCard();
        targets[0].damage = Math.max(0, targets[0].damage - 30);
        addLog(`💚 ${side.name}が「${card.name}」で${targets[0].card.name}のHPを30回復！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${targets[0].card.name}のHPを30回復` };
      } else {
        openSelectModal(card.name, "HPを30回復するポケモンを選んでください", targets.map((sl) => ({
          label: `${sl.card.name}（残りHP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            consumeCard();
            sl.damage = Math.max(0, sl.damage - 30);
            addLog(`💚 ${side.name}が「${card.name}」で${sl.card.name}のHPを30回復！`, "trainer");
            if (onDone) onDone();
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "switch") {
      if (side.bench.length === 0) { if (sideKey === "player") toast("ベンチにポケモンがいません"); return false; }
      if (sideKey === "ai") {
        consumeCard();
        const nextAct = side.bench.splice(0, 1)[0];
        if (side.active) { clearSlotStatus(side.active); side.bench.push(side.active); }
        side.active = nextAct;
        addLog(`🔄 AIが「${card.name}」で${side.active.card.name}と入れ替えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `${side.active.card.name}とバトル場を入れ替えた` };
      } else {
        openSelectModal(card.name, "バトル場に出すベンチポケモンを選んでください", side.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            consumeCard();
            const nextAct = side.bench.splice(i, 1)[0];
            if (side.active) { clearSlotStatus(side.active); side.bench.push(side.active); }
            side.active = nextAct;
            addLog(`🔄 あなたが「${card.name}」で${side.active.card.name}と入れ替えた！`, "trainer");
            if (onDone) onDone();
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "boss") {
      if (opp.bench.length === 0) { if (sideKey === "player") toast("相手のベンチにポケモンがいません"); return false; }
      if (sideKey === "ai") {
        consumeCard();
        let targetIdx = 0, minRem = 9999;
        opp.bench.forEach((sl, i) => {
          const rem = getMaxHp(sl) - sl.damage;
          if (rem < minRem) { minRem = rem; targetIdx = i; }
        });
        const pulled = opp.bench.splice(targetIdx, 1)[0];
        if (opp.active) { clearSlotStatus(opp.active); opp.bench.push(opp.active); }
        opp.active = pulled;
        addLog(`🎯 AIが「${card.name}」であなたの${pulled.card.name}をバトル場に呼び出した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `あなたのベンチから「${pulled.card.name}」を呼び出した！` };
      } else {
        openSelectModal(card.name, "バトル場に呼び出す相手のベンチポケモンを選択", opp.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            consumeCard();
            const pulled = opp.bench.splice(i, 1)[0];
            if (opp.active) { clearSlotStatus(opp.active); opp.bench.push(opp.active); }
            opp.active = pulled;
            addLog(`🎯 あなたが「${card.name}」で相手の${pulled.card.name}を呼び出した！`, "trainer");
            if (onDone) onDone();
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "search_basic" || eff === "search_poffin") {
      if (side.bench.length >= 5) { if (sideKey === "player") toast("ベンチがいっぱいです（最大5匹）"); return false; }
      const cands = side.deck.filter((c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && (eff === "search_basic" || (Number(c.hp) || 999) <= 70));
      if (sideKey === "ai" && cands.length === 0) return false;
      consumeCard();

      if (sideKey === "ai") {
        const limit = eff === "search_poffin" ? Math.min(2, 5 - side.bench.length) : 1;
        const picked = cands.slice(0, limit);
        picked.forEach((p) => {
          side.deck = side.deck.filter((x) => x.uid !== p.uid);
          side.bench.push(createPokemonSlot(p, G.turn));
        });
        shuffle(side.deck);
        const names = picked.map((x) => x.name).join("・");
        addLog(`🎒 AIが「${card.name}」で${names}をベンチに出した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `山札から「${names}」をベンチに出した` };
      } else {
        const maxPick = eff === "search_poffin" ? Math.min(2, 5 - side.bench.length) : 1;
        const pickOne = (remaining, pickedAny = false) => {
          const curCands = side.deck.filter((c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && (eff === "search_basic" || (Number(c.hp) || 999) <= 70));
          if (remaining <= 0 || (pickedAny && curCands.length === 0) || side.bench.length >= 5) {
            shuffle(side.deck);
            if (onDone) onDone();
            return;
          }
          const uMap = new Map();
          curCands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          openSelectModal(`${card.name}（残り${remaining}匹）`, "ベンチに出すたねポケモンを選んでください", [
            {
              label: pickedAny ? "✅ ここで確定して山札を切る" : "⏭️ 該当なし（ベンチに出さず山札を切る）",
              onPick: () => {
                shuffle(side.deck);
                addLog(
                  pickedAny
                    ? `🎒 「${card.name}」の処理を完了し、山札を切った。`
                    : `🎒 「${card.name}」を使用したが、該当なしとしてベンチに出さず山札を切った。`,
                  "trainer"
                );
                if (onDone) onDone();
              }
            },
            ...[...uMap.values()].map((c) => ({
              label: `${c.name}（HP ${c.hp || 70}）`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && x.category === "pokemon");
                if (real) {
                  side.deck = side.deck.filter((x) => x.uid !== real.uid);
                  side.bench.push(createPokemonSlot(real, G.turn));
                  addLog(`🎒 「${card.name}」で${real.name}をベンチに出した！`, "trainer");
                }
                pickOne(remaining - 1, true);
              }
            }))
          ], true, () => { shuffle(side.deck); if (onDone) onDone(); });
        };
        pickOne(maxPick, false);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "search_pokemon") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length < 2) { if (sideKey === "player") toast("トラッシュする手札が2枚足りません"); return false; }
      const pokes = side.deck.filter((c) => c.category === "pokemon");
      if (sideKey === "ai" && pokes.length === 0) return false;
      consumeCard();

      if (sideKey === "ai") {
        const trash = others.slice(0, 2);
        trash.forEach((t) => { side.hand = side.hand.filter((x) => x.uid !== t.uid); side.discard.push(t); });
        const best = pokes.sort((a, b) => (Number(b.hp) || 0) - (Number(a.hp) || 0))[0];
        side.deck = side.deck.filter((x) => x.uid !== best.uid);
        side.hand.push(best);
        shuffle(side.deck);
        addLog(`🎒 AIが「${card.name}」で${best.name}を手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `山札から「${best.name}」を手札に加えた` };
      } else {
        const pickTrash = (left) => {
          if (left <= 0) {
            const uMap = new Map();
            side.deck.filter((c) => c.category === "pokemon").forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
           openSelectModal(`${card.name}：ポケモン選択`, "山札から手札に加えるポケモンを選択", [
              {
                label: "⏭️ 対象なし（手札に加えず山札を切る）",
                onPick: () => {
                  shuffle(side.deck);
                  addLog(`🎒 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
                  if (onDone) onDone();
                }
              },
              ...[...uMap.values()].map((c) => ({
                label: `${c.name}（${c.stage || "たね"}・HP ${c.hp || 80}）`,
                photoUrl: c.photoUrl,
                card: c,
                onPick: () => {
                  const real = side.deck.find((x) => x.name === c.name && x.category === "pokemon");
                  if (real) {
                    side.deck = side.deck.filter((x) => x.uid !== real.uid);
                    side.hand.push(real);
                    enqueuePlayerHandShowcase([real], "🔍 山札から手札へ！");
                    addLog(`🎒 「${card.name}」で${real.name}を手札に加えた！`, "trainer");
                  }
                  shuffle(side.deck);
                  if (onDone) onDone();
                }
              }))
            ], true, () => { shuffle(side.deck); if (onDone) onDone(); });
            return;
          }
          openSelectModal(`${card.name}：トラッシュ（残り${left}枚）`, "手札からトラッシュするカードを選んでください", side.hand.map((h) => ({
            label: `${h.name}`,
            photoUrl: h.photoUrl,
            card: h,
            onPick: () => {
              side.hand = side.hand.filter((x) => x.uid !== h.uid);
              side.discard.push(h);
              pickTrash(left - 1);
            }
          })), false);
        };
        pickTrash(2);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "energy_search") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      const enes = side.deck.filter((c) => c.category === "energy");
      if (enes.length === 0) { if (sideKey === "player") toast("山札にエネルギーがありません"); return false; }
      if (others.length < 1) { if (sideKey === "player") toast("トラッシュする手札が1枚足りません"); return false; }
      consumeCard();

      if (sideKey === "ai") {
        const t = others[0];
        side.hand = side.hand.filter((x) => x.uid !== t.uid);
        side.discard.push(t);
        const take = side.deck.filter((c) => c.category === "energy").slice(0, 2);
        take.forEach((e) => { side.deck = side.deck.filter((x) => x.uid !== e.uid); side.hand.push(e); });
        shuffle(side.deck);
        addLog(`🔋 AIが「${card.name}」でエネルギーを${take.length}枚手札に加えた！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `山札からエネルギーを${take.length}枚手札に加えた` };
      } else {
        const pickEnergyFromDeck = (picked) => {
          const curEnes = side.deck.filter((c) => c.category === "energy");
          if (picked.length >= 2 || curEnes.length === 0) {
            shuffle(side.deck);
            if (picked.length > 0) {
              enqueuePlayerHandShowcase(picked, `🔋 ${card.name}（${picked.length}枚）`);
              addLog(`🔋 「${card.name}」で${picked.map((x) => x.name).join("・")}を手札に加えた！`, "trainer");
            } else {
              addLog(`🔋 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
            }
            if (onDone) onDone();
            return;
          }
          const uMap = new Map();
          curEnes.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
          const opts = [
            {
              label: picked.length === 0 ? "⏭️ 対象なし（手札に加えず山札を切る）" : `✅ 選んだ${picked.length}枚を手札に加えて確定`,
              onPick: () => {
                shuffle(side.deck);
                if (picked.length > 0) {
                  enqueuePlayerHandShowcase(picked, `🔋 ${card.name}（${picked.length}枚）`);
                  addLog(`🔋 「${card.name}」で${picked.map((x) => x.name).join("・")}を手札に加えた！`, "trainer");
                } else {
                  addLog(`🔋 「${card.name}」を使用したが、手札には加えず山札を切った。`, "trainer");
                }
                if (onDone) onDone();
              }
            },
            ...[...uMap.values()].map((c) => ({
              label: `🔋 ${c.name}`,
              photoUrl: c.photoUrl,
              card: c,
              onPick: () => {
                const real = side.deck.find((x) => x.name === c.name && x.category === "energy");
                if (real) {
                  side.deck = side.deck.filter((x) => x.uid !== real.uid);
                  side.hand.push(real);
                  pickEnergyFromDeck([...picked, real]);
                } else {
                  pickEnergyFromDeck(picked);
                }
              }
            }))
          ];
          openSelectModal(`🔋 ${card.name}（${picked.length}/2枚選択中）`, "山札から手札に加えるエネルギーを選択（2枚まで）", opts, false);
        };

        openSelectModal(`${card.name}：1枚トラッシュ`, "手札からトラッシュするカードを1枚選んでください", side.hand.map((h) => ({
          label: h.name,
          photoUrl: h.photoUrl,
          card: h,
          onPick: () => {
            side.hand = side.hand.filter((x) => x.uid !== h.uid);
            side.discard.push(h);
            pickEnergyFromDeck([]);
          }
        })), false);
        return { ok: true, summary: "" };
      }
    }
    if (eff === "recover_discard") {
      const cands = side.discard.filter((c) => c.category === "pokemon" || c.category === "energy");
      if (sideKey === "ai" && cands.length === 0) return false;
      if (sideKey === "ai") {
        consumeCard();
        const pick = cands.find((c) => c.category === "pokemon") || cands[0];
        side.discard = side.discard.filter((x) => x.uid !== pick.uid);
        side.hand.push(pick);
        addLog(`♻️ AIが「${card.name}」で${pick.name}を回収した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `トラッシュから「${pick.name}」を手札に回収` };
      } else {
        openSelectModal(card.name, "トラッシュから手札に戻すカードを選択", [
          {
            label: "⏭️ 該当なし（回収せずに終了）",
            onPick: () => {
              consumeCard();
              addLog(`♻️ 「${card.name}」を使用したが、該当なしとして回収せずに終了した。`, "trainer");
              if (onDone) onDone();
            }
          },
          ...cands.map((c) => ({
            label: `${c.category === "pokemon" ? "👾" : "🔋"} ${c.name}`,
            photoUrl: c.photoUrl,
            card: c,
            onPick: () => {
              consumeCard();
              side.discard = side.discard.filter((x) => x.uid !== c.uid);
              side.hand.push(c);
              addLog(`♻️ 「${card.name}」で${c.name}を回収した！`, "trainer");
              if (onDone) onDone();
            }
          }))
        ], true);
        return { ok: true, summary: "" };
      }
    }

    consumeCard();
    addLog(`🃏 ${side.name}が「${card.name}」を使用${card.effectText ? `（${card.effectText}）` : "（特殊効果は🛠️手動メニューで反映できます）"}`, "trainer");
    if (onDone) onDone();
    return { ok: true, summary: card.effectText || "カードを使用" };
  }

window.runAiTurn = runAiTurn;

  /* ================= オフラインAI思考ルーチン ================= */
  async function runAiTurn(sid) {
    if (!isSessionAlive(sid) || G.phase !== "play" || G.activeSide !== "ai" || aiBusy) return;
    aiBusy = true;
    try {
      await wait(pace(700));
      if (!isSessionAlive(sid)) return;
      const ai = G.ai;

      // 1. たねポケモン展開
      for (let guard = 0; guard < 5; guard++) {
        if (!isSessionAlive(sid) || ai.bench.length >= 5) break;
        const basic = ai.hand.find((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
        if (!basic) break;
        ai.hand = ai.hand.filter((c) => c.uid !== basic.uid);
        ai.bench.push(createPokemonSlot(basic, G.turn));
        const bIdx = ai.bench.length - 1;
        addLog(`AIがベンチに${basic.name}を出した。`, "info");
        renderBattleArena();
        flashBoardTarget(`[data-ai-bench="${bIdx}"] .btl-pkm-card`);
        await showActionCutin({
          badge: "🤖 AI：ベンチに展開",
          title: basic.name,
          detail: `HP ${basic.hp || 70} のたねポケモンをベンチに出した`,
          card: basic,
          accent: "ai",
          duration: 1300
        }, sid);
      }

      // ★1.5 特性発動①（サポート・グッズ前にドロー／サーチ系を発動）
      await runAiAbilities(sid);
      if (!isSessionAlive(sid) || !G || G.phase !== "play" || G.activeSide !== "ai") return;

      // 2. サポート使用
      if (isSessionAlive(sid) && G.phase === "play" && G.activeSide === "ai" && !G.supporterUsedThisTurn) {
        const isAiFirstT1 = G.turn === 1 && G.firstSide === "ai";
        let chosenSup = null;

        if (isAiFirstT1) {
          const carmine = ai.hand.find((c) => c.category === "support" && c.trainerEffect === "carmine");
          if (carmine && ai.deck.length >= 5) chosenSup = carmine;
        } else {
          const findSup = (effKey) => ai.hand.find((c) => c.category === "support" && c.trainerEffect === effKey);
          const proton = findSup("rocket_proton");
          const athena = findSup("rocket_athena");
          const apollo = findSup("rocket_apollo");
          const giovanni = findSup("rocket_giovanni");
          const gypso = findSup("roseanne_backup_v");
          const tarragon = findSup("tarragon");
          const morty = findSup("morty_conviction");
          const kieran = findSup("kieran");
          const gladion = findSup("gladion_decisive");
          const arven = findSup("arven");
          const boss = findSup("boss");
          const wally = findSup("wally_comp");
          const canari = findSup("canari");
          const lana = findSup("lana_aid");
          const drawSup = ai.hand.find((c) => c.category === "support" && ["lillie_det", "draw7_discard", "iono", "judge", "carmine", "draw3"].includes(c.trainerEffect));

          const hurtMega = [ai.active, ...ai.bench].some((sl) => sl && sl.damage >= 80 && String(sl.card.name || "").includes("メガ"));
          const aiBoard = [ai.active, ...ai.bench].filter(Boolean);
          const allRocket = aiBoard.length > 0 && aiBoard.every((sl) => String(sl.card.name || "").includes("ロケット団"));
          const athenaTarget = allRocket ? 8 : 5;

          if (wally && hurtMega) chosenSup = wally;
          else if (proton && ai.bench.length <= 3 && ai.deck.some((c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && String(c.name || "").includes("ロケット団"))) chosenSup = proton;
          else if (athena && (ai.hand.length - 1) <= athenaTarget - 2 && ai.deck.length > 0) chosenSup = athena;
          else if (gypso && ai.deck.some((c) => c.category === "pokemon" && /(VMAX|VSTAR|V\b|Ｖ)/.test(String(c.name || "")))) chosenSup = gypso;
          else if (arven && ai.deck.some((c) => c.category === "goods" || c.category === "tool")) chosenSup = arven;
          else if (canari && ai.hand.length >= 2 && ai.deck.some((c) => c.category === "pokemon" && c.type === "雷")) chosenSup = canari;
          else if (tarragon && ai.hand.length >= 2 && ai.discard.some((c) => c.category === "pokemon" || c.category === "energy")) chosenSup = tarragon;
          else if (morty && ai.hand.length >= 2 && G.player.bench.length >= 3 && ai.deck.length >= 3) chosenSup = morty;
          else if (apollo && G.player.hand.length >= 5 && ai.hand.length <= 4) chosenSup = apollo;
          else if (lana && ai.discard.some((c) => c.category === "energy" || (c.category === "pokemon" && (Number(c.prizeCount) || 1) === 1))) chosenSup = lana;
          else if (drawSup && ai.hand.length <= 4) chosenSup = drawSup;
          else if (giovanni && ai.active && String(ai.active.card.name || "").includes("ロケット団") && ai.bench.length > 0 && G.player.bench.length > 0) chosenSup = giovanni;
          else if (boss && G.player.bench.length > 0 && ai.active && getEffectiveEnergyCount(ai.active) >= 1) chosenSup = boss;
          else if (kieran && ai.active) chosenSup = kieran;
          else if (gladion && ai.prizes.length > 0 && ai.hand.length <= 3) chosenSup = gladion;
          else if (drawSup && ai.hand.length <= 6 && !ai.hand.some((c) => c.category === "energy")) chosenSup = drawSup;
        }

        if (chosenSup) {
          const res = playTrainerCard("ai", chosenSup);
          if (res && res.ok) {
            renderBattleArena();
            await showActionCutin({
              badge: "🧑 AI：サポート使用",
              title: chosenSup.name,
              detail: res.summary || chosenSup.effectText || "",
              card: chosenSup,
              accent: "trainer",
              duration: 1550
            }, sid);
          }
        }
      }

      // 3. グッズ・どうぐ使用（★ふうせん優先装着に対応）
      const aiGoodsEffects = ["rare_candy", "search_basic", "search_poffin", "energy_search", "recover_discard", "super_rod", "energy_retrieval", "pal_pad", "energy_switch", "heal30", "search_pokemon"];
      for (let g = 0; g < 5; g++) {
        if (!isSessionAlive(sid) || !G || G.phase !== "play") return;

        const aiBoardSlots = [
          ai.active ? { sl: ai.active, sel: "#btlAiActive .btl-pkm-card", isAct: true } : null,
          ...ai.bench.map((b, i) => ({ sl: b, sel: `[data-ai-bench="${i}"] .btl-pkm-card`, isAct: false }))
        ].filter(Boolean);

        let pickedTool = null;
        let pickedTarget = null;
        for (const t of ai.hand.filter((c) => c.category === "tool")) {
          const freeSlots = aiBoardSlots.filter((x) => !x.sl.tool);
          if (freeSlots.length === 0) break;
          const isBalloon = t.trainerEffect === "tool_retreat2" || String(t.name || "").includes("ふうせん");
          if (isBalloon) {
            const cands = freeSlots.filter((x) => getRetreatCost(x.sl) >= 1);
            if (cands.length > 0) {
              cands.sort((a, b) => {
                if (a.isAct !== b.isAct) return a.isAct ? -1 : 1;
                return getRetreatCost(b.sl) - getRetreatCost(a.sl);
              });
              pickedTool = t;
              pickedTarget = cands[0];
              break;
            }
          } else {
            const actFree = freeSlots.find((x) => x.isAct);
            if (actFree) {
              pickedTool = t;
              pickedTarget = actFree;
              break;
            }
            freeSlots.sort((a, b) => (b.sl.energies.length - a.sl.energies.length) || ((Number(b.sl.card.hp) || 0) - (Number(a.sl.card.hp) || 0)));
            pickedTool = t;
            pickedTarget = freeSlots[0];
            break;
          }
        }

        if (pickedTool && pickedTarget) {
          ai.hand = ai.hand.filter((c) => c.uid !== pickedTool.uid);
          pickedTarget.sl.tool = pickedTool;
          addLog(`🛠️ AIが${pickedTarget.sl.card.name}に「${pickedTool.name}」をつけた。`, "trainer");
          renderBattleArena();
          flashBoardTarget(pickedTarget.sel);
          await showActionCutin({
            badge: "🛠️ AI：ポケモンのどうぐ",
            title: pickedTool.name,
            detail: `${pickedTarget.sl.card.name} につけた`,
            card: pickedTool,
            accent: "trainer",
            duration: 1350
          }, sid);
          continue;
        }

        let usedThisLoop = false;
        for (const effName of aiGoodsEffects) {
          const goods = ai.hand.find((c) => c.category === "goods" && c.trainerEffect === effName);
          if (!goods) continue;
          const res = playTrainerCard("ai", goods);
          if (res && res.ok) {
            renderBattleArena();
            await showActionCutin({
              badge: effName === "rare_candy" ? "🍬 AI：ふしぎなアメ！" : "🎒 AI：グッズ使用",
              title: goods.name,
              detail: res.summary || goods.effectText || "",
              card: res.evolvedCard || goods,
              accent: effName === "rare_candy" ? "evolve" : "trainer",
              duration: 1450
            }, sid);
            usedThisLoop = true;
            break;
          }
        }
        if (!usedThisLoop) break;
      }

      // ★3.5 新グッズ（ポケパッド・ファイトゴング・つりざおMAX）＆スタジアム
      if (typeof runAiExtraGoods === "function") {
        await runAiExtraGoods(sid);
        if (!isSessionAlive(sid) || !G || G.phase !== "play") return;
      }
      if (typeof runAiStadium === "function") {
        await runAiStadium(sid);
        if (!isSessionAlive(sid) || !G || G.phase !== "play") return;
      }

      // 4. 通常進化
      const allSlots = [{ sl: ai.active, sel: "#btlAiActive .btl-pkm-card" }, ...ai.bench.map((b, i) => ({ sl: b, sel: `[data-ai-bench="${i}"] .btl-pkm-card` }))].filter((x) => x.sl);
      for (const item of allSlots) {
        if (!isSessionAlive(sid)) return;
        const evo = ai.hand.find((c) => canEvolveOnto(c, item.sl, G.turn));
        if (evo) {
          ai.hand = ai.hand.filter((c) => c.uid !== evo.uid);
          const prevName = item.sl.card.name;
          item.sl.stack.push(evo);
          item.sl.card = evo;
          item.sl.playedTurn = G.turn;
          clearSlotStatus(item.sl);
          addLog(`✨ AIの${prevName}が${evo.name}に進化した！`, "important");
          renderBattleArena();
          flashBoardTarget(item.sel);
          await showActionCutin({
            badge: "✨ AI：進化！",
            title: `${prevName} → ${evo.name}`,
            detail: `HP ${evo.hp} にパワーアップ！`,
            card: evo,
            accent: "evolve",
            duration: 1450
          }, sid);
        }
      }

      // ★4.5 特性発動②（新しく進化したポケモンの特性を発動）
      await runAiAbilities(sid);
      if (!isSessionAlive(sid) || !G || G.phase !== "play" || G.activeSide !== "ai") return;

      // 5. エネルギー付与
      const ene = ai.hand.find((c) => c.category === "energy");
      if (isSessionAlive(sid) && ene && !G.energyAttachedThisTurn) {
        let target = ai.active;
        let targetSel = "#btlAiActive .btl-pkm-card";
        if (ai.active) {
          const maxCost = Math.max(0, ...(ai.active.card.attacks || []).map((a) => a.cost));
          if (getEffectiveEnergyCount(ai.active) >= maxCost && ai.bench.length > 0) {
            const bIdx = ai.bench.findIndex((b) => getEffectiveEnergyCount(b) < Math.max(1, ...(b.card.attacks || []).map((a) => a.cost)));
            if (bIdx >= 0) { target = ai.bench[bIdx]; targetSel = `[data-ai-bench="${bIdx}"] .btl-pkm-card`; }
          }
        } else if (ai.bench.length > 0) {
          target = ai.bench[0];
          targetSel = `[data-ai-bench="0"] .btl-pkm-card`;
        }
        if (target) {
          ai.hand = ai.hand.filter((c) => c.uid !== ene.uid);
          target.energies.push(ene);
          G.energyAttachedThisTurn = true;
          addLog(`🔋 AIが${target.card.name}に${ene.name}をつけた。`, "info");
          renderBattleArena();
          flashBoardTarget(targetSel);
          await showActionCutin({
            badge: "🔋 AI：エネルギー付与",
            title: `${target.card.name} にエネルギー`,
            detail: `${ene.name} をつけた（計${target.energies.length}個）`,
            card: ene,
            accent: "energy",
            duration: 1350
          }, sid);
        }
      }

      // ★5.5 にげる判断（ふうせん・スタジアム込みで交代を検討）
      if (typeof tryAiRetreat === "function") {
        await tryAiRetreat(sid);
        if (!isSessionAlive(sid) || !G || G.phase !== "play") return;
      }

      // 闘ポケモンが攻撃する直前にパワープロテインを使用
      if (typeof runAiPowerProtein === "function") {
        await runAiPowerProtein(sid);
        if (!isSessionAlive(sid) || !G || G.phase !== "play") return;
      }

      // 6. ワザ実行（ねむり・マヒ時はスキップ）
      const aiCanAttackState = !(ai.active && ai.active.status && (ai.active.status.special === "asleep" || ai.active.status.special === "paralyzed"));
      if (isSessionAlive(sid) && G.phase === "play" && ai.active && ai.active.cantAttackTurn !== G.turn && aiCanAttackState && !(G.turn === 1 && G.firstSide === "ai")) {
        const attacks = ai.active.card.attacks || [];
        let bestIdx = -1, bestDmg = -1;
        attacks.forEach((a, i) => {
          if (getEffectiveEnergyCount(ai.active) >= a.cost && (Number(a.damage) || 0) >= bestDmg) {
            bestDmg = Number(a.damage) || 0;
            bestIdx = i;
          }
        });
        if (bestIdx >= 0) {
          aiBusy = false;
          await performAttack("ai", bestIdx);
          return;
        }
      }

      if (isSessionAlive(sid) && G.phase === "play" && G.activeSide === "ai") {
        addLog("AIはワザを使わず番を終了した。", "info");
        await wait(pace(650));
        if (!isSessionAlive(sid)) return;
        aiBusy = false;
        await endTurn();
      }
    } finally {
      aiBusy = false;
    }
  }

  /* ================= トラッシュ一覧モーダル（画像付き・タップで拡大） ================= */
  function openTrashModal(ownerKey) {
    if (!G) return;
    const side = G[ownerKey];
    if (!side) return;
    const reversed = [...side.discard].reverse();
    document.getElementById("btlTrashTitle").textContent = `🗑️ ${side.name}のトラッシュ（${reversed.length}枚）`;
    const grid = document.getElementById("btlTrashGrid");

    if (reversed.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:24px 8px;font-size:12.5px;font-weight:700;">トラッシュにカードはありません。</div>`;
    } else {
      grid.innerHTML = reversed.map((c, idx) => {
        const ti = getCardTypeInfo(c);
        return `
          <div class="btl-trash-tile" data-tidx="${idx}" style="border-color:${ti.color};">
            ${c.photoUrl
              ? `<img src="${c.photoUrl}" alt="${esc(c.name)}" />`
              : `<div class="btl-hand-fb" style="background:${ti.bg};">
                   <div class="btl-hand-nm">${esc(c.name)}</div>
                   <div style="font-size:18px;margin:auto 0;">${ti.icon}</div>
                   <div class="btl-hand-sub">${c.category === "pokemon" ? `HP${c.hp}` : esc(c.category)}</div>
                 </div>`}
            <div class="btl-hand-cap">${esc(c.name)}</div>
          </div>
        `;
      }).join("");

      grid.querySelectorAll(".btl-trash-tile").forEach((el) => {
        el.addEventListener("click", () => {
          openTrashZoom(reversed, Number(el.dataset.tidx), ownerKey);
        });
      });
    }
    document.getElementById("btlTrashModal").classList.add("is-open");
  }

  function openTrashZoom(cardsList, idx, ownerKey) {
    if (!cardsList || cardsList.length === 0) return;
    zoomState = {
      mode: "trash",
      idx: Math.max(0, Math.min(cardsList.length - 1, Number(idx) || 0)),
      owner: ownerKey,
      list: cardsList
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  }

  function closeTrashModal() {
    const el = document.getElementById("btlTrashModal");
    if (el) el.classList.remove("is-open");
  }
  /* ================= 手札・場のポケモン・トラッシュ・スタジアム 共通拡大ビューア ================= */
  function getHandActionMeta(card) {
    if (!G || !card) return { label: "使えません", disabled: true };
    if (G.phase === "over") return { label: "対戦終了", disabled: true };

    if (G.phase === "setup") {
      if (card.category === "pokemon" && (card.stage || "たね") === "たね") {
        if (!G.player.active) return { label: "⚔️ バトル場に出す", disabled: false };
        if (G.player.bench.length < 5) return { label: "🪑 ベンチに出す", disabled: false };
        return { label: "ベンチがいっぱいです", disabled: true };
      }
      return { label: "初期配置はたねポケモンのみ", disabled: true };
    }

    if (G.phase !== "play" || G.activeSide !== "player" || aiBusy) {
      return { label: "相手の番です（確認のみ）", disabled: true };
    }

    if (card.category === "pokemon") {
      if ((card.stage || "たね") === "たね") {
        if (G.player.bench.length >= 5) return { label: "ベンチがいっぱいです", disabled: true };
        return { label: "🪑 ベンチに出す", disabled: false };
      }
      if (G.turn <= 2) return { label: "お互いの最初の番は進化不可", disabled: true };
      const allSlots = [G.player.active, ...G.player.bench].filter(Boolean);
      const hasTarget = allSlots.some((sl) => canEvolveOnto(card, sl, G.turn));
      if (!hasTarget) return { label: "進化できるポケモンがいません", disabled: true };
      return { label: "✨ 進化先を選ぶ", disabled: false };
    }
    if (card.category === "energy") {
      if (G.energyAttachedThisTurn) return { label: "この番はエネルギー付与済み", disabled: true };
      return { label: "🔋 つけるポケモンを選ぶ", disabled: false };
    }
    if (card.category === "tool") return { label: "🛠️ つけるポケモンを選ぶ", disabled: false };
    if (card.category === "support") {
      if (G.supporterUsedThisTurn) return { label: "この番はサポート使用済み", disabled: true };
      if (G.turn === 1 && G.firstSide === "player") return { label: "先攻1ターン目はサポート不可", disabled: true };
      return { label: "🧑 このサポートを使う", disabled: false };
    }
    if (card.category === "stadium") return { label: "🏟️ スタジアムを出す", disabled: false };
    if (card.trainerEffect === "rare_candy" && G.turn <= 2) {
      return { label: "お互いの最初の番は使用不可", disabled: true };
    }
    return { label: "🎒 このグッズを使う", disabled: false };
  }

   function openHandZoom(idx) {
    if (!G || !G.player || !G.player.hand || G.player.hand.length === 0) return;
    zoomState = {
      mode: "hand",
      idx: Math.max(0, Math.min(G.player.hand.length - 1, Number(idx) || 0)),
      owner: "player",
      list: G.player.hand
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };

  window.openFieldZoom = function openFieldZoom(arg1, arg2, arg3) {
    if (!G) return;
    let owner = "player";
    let targetSlot = null;

    if (arg1 === "player" || arg1 === "ai") {
      owner = arg1;
      const side = G[owner];
      if (!side) return;
      if (typeof arg2 === "boolean") {
        targetSlot = arg2 ? side.active : side.bench[Number(arg3) || 0];
      } else if (typeof arg2 === "number") {
        const flat = [side.active, ...side.bench].filter(Boolean);
        targetSlot = flat[arg2] || null;
      } else if (arg2 && typeof arg2 === "object") {
        targetSlot = arg2;
      }
    } else if (arg1 && typeof arg1 === "object") {
      targetSlot = arg1;
      if (G.ai && (G.ai.active === targetSlot || (G.ai.bench || []).includes(targetSlot))) {
        owner = "ai";
      } else {
        owner = "player";
      }
    }

    const side = G[owner];
    if (!side) return;
    const list = [];
    if (side.active) list.push({ isActive: true, benchIdx: -1, slot: side.active });
    (side.bench || []).forEach((sl, bi) => {
      if (sl) list.push({ isActive: false, benchIdx: bi, slot: sl });
    });
    if (list.length === 0) return;

    let idx = targetSlot ? list.findIndex((e) => e.slot === targetSlot) : 0;
    if (idx < 0) idx = 0;

    zoomState = {
      mode: "field",
      idx,
      owner,
      list
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };

  window.openStadiumZoom = function openStadiumZoom() {
    if (!G || !G.stadium) return;
    zoomState = {
      mode: "stadium",
      idx: 0,
      owner: "stadium",
      list: [G.stadium]
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };

  function openSelectZoom(items, idx) {
    if (!items || items.length === 0) return;
    if (ownerKey === "ai" && G.phase === "setup" && !G.aiRevealed) return;
    const side = G[ownerKey];
    if (!side) return;
    const list = [];
    if (side.active) list.push({ slot: side.active, isActive: true, benchIdx: -1, spotLabel: "バトル場" });
    side.bench.forEach((sl, i) => {
      if (sl) list.push({ slot: sl, isActive: false, benchIdx: i, spotLabel: `ベンチ${i + 1}` });
    });
    if (list.length === 0) return;

    const foundIdx = list.findIndex((item) => item.slot === targetSlot);
    zoomState = {
      mode: "field",
      idx: foundIdx >= 0 ? foundIdx : 0,
      owner: ownerKey,
      list
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };

 window.getHandActionMeta = function getHandActionMeta(card) {
    if (!G || !card) return { disabled: true, label: "使用不可" };

    const boardSlots = [G.player.active, ...G.player.bench].filter(Boolean);

    if (G.phase === "setup") {
      if (card.category === "pokemon" && getNormalizedStage(card) === "たね") {
        if (!G.player.active) return { disabled: false, label: "⚔️ バトル場に出す" };
        if (G.player.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
        return { disabled: true, label: "ベンチがいっぱいです" };
      }
      return { disabled: true, label: "初期配置はたねポケモンのみ" };
    }

    if (G.phase !== "play" || G.activeSide !== "player" || aiBusy) {
      return { disabled: true, label: "相手の番・処理中は使用不可" };
    }

    if (card.category === "pokemon") {
      const stg = getNormalizedStage(card);
      if (stg === "たね") {
        if (!G.player.active) return { disabled: false, label: "⚔️ バトル場に出す" };
        if (G.player.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
        return { disabled: true, label: "ベンチがいっぱいです" };
      }
      if (G.turn <= 2) return { disabled: true, label: "最初のターンは進化できません" };
      if (!boardSlots.some((sl) => canEvolveOnto(card, sl, G.turn))) {
        return { disabled: true, label: "進化できるポケモンがいません" };
      }
      return { disabled: false, label: `✨ ${stg}に進化させる` };
    }

    if (card.category === "energy") {
      if (G.energyAttachedThisTurn) return { disabled: true, label: "この番はすでにエネルギーをつけました" };
      if (boardSlots.length === 0) return { disabled: true, label: "場にポケモンがいません" };
      return { disabled: false, label: "⚡ ポケモンにつける" };
    }

    if (card.category === "support") {
      if (G.turn === 1 && G.firstSide === "player") return { disabled: true, label: "先攻1ターン目はサポート不可" };
      if (G.supporterUsedThisTurn) return { disabled: true, label: "この番はすでにサポートを使いました" };
      return { disabled: false, label: "🧑 サポートを使う" };
    }

    if (card.category === "goods") {
      return { disabled: false, label: "🎒 グッズを使う" };
    }

    if (card.category === "tool") {
      if (!boardSlots.some((sl) => !sl.tool)) return { disabled: true, label: "どうぐをつけられるポケモンがいません" };
      return { disabled: false, label: "🛠️ ポケモンにつける" };
    }

    if (card.category === "stadium") {
      if (G.stadiumPlayedThisTurn) return { disabled: true, label: "この番はすでにスタジアムを出しました" };
      return { disabled: false, label: G.stadium ? "🏟️ スタジアムを貼り替える" : "🏟️ スタジアムを場に出す" };
    }

    return { disabled: false, label: "カードを使う" };
  };

  function openSelectZoom(items, idx) {
    if (!items || items.length === 0) return;
    zoomState = {
      mode: "trash",
      idx: Math.max(0, Math.min(cardsList.length - 1, idx)),
      owner: ownerKey,
      list: cardsList
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  }
function useStadiumEffect(sideKey) {
    if (!G || !G.stadium || G.phase !== "play" || G.activeSide !== sideKey || aiBusy) return;
    if (G.stadiumUsedThisTurn) {
      if (sideKey === "player") toast("スタジアムの効果は1ターンに1回までです");
      return;
    }

    const st = G.stadium;
    const eff = st.trainerEffect || "none";
    const side = G[sideKey];

 if (eff === "stadium_search_basic") {
      if (side.bench.length >= 5) return toast("ベンチがいっぱいです（最大5匹）");
      const cands = side.deck.filter((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
      if (cands.length === 0) return toast("山札にたねポケモンがいません");
      const uMap = new Map();
      cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      const opts = [
        {
          label: "⏭️ 対象なし（ベンチに出さず山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            G.stadiumUsedThisTurn = true;
            addLog(`🏟️ スタジアム「${st.name}」の効果を使用したが、ベンチには出さず山札を切った。`, "trainer");
            renderBattleArena();
          }
        }
      ];
      [...uMap.values()].forEach((c) => {
        opts.push({
          label: `${c.name}（HP ${c.hp || 70}）`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name && x.category === "pokemon" && getNormalizedStage(x) === "たね");
            if (real) {
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.bench.push(createPokemonSlot(real, G.turn));
              shuffle(side.deck);
              G.stadiumUsedThisTurn = true;
              addLog(`🏟️ スタジアム「${st.name}」の効果で${real.name}をベンチに出した！`, "trainer");
              renderBattleArena();
            }
          }
        });
      });
      openSelectModal(`🏟️ ${st.name}`, "ベンチに出すたねポケモンを1枚選んでください", opts, true);
      return;
    }

    if (eff === "stadium_draw1") {
      if (side.deck.length === 0) return toast("山札が0枚です");
      const [drawn] = drawCards(side, 1);
      G.stadiumUsedThisTurn = true;
      addLog(`🏟️ スタジアム「${st.name}」の効果で1枚ドロー（${drawn ? drawn.name : ""}）！`, "trainer");
      renderBattleArena();
      return;
    }

    if (eff === "stadium_heal30") {
      if (!side.active || side.active.damage <= 0) return toast("バトル場にダメージを受けているポケモンがいません");
      side.active.damage = Math.max(0, side.active.damage - 30);
      G.stadiumUsedThisTurn = true;
      addLog(`🏟️ スタジアム「${st.name}」の効果で${side.active.card.name}のHPを30回復！`, "trainer");
      renderBattleArena();
      return;
    }

   if (eff === "stadium_energy_hand") {
      const enes = side.deck.filter((c) => c.category === "energy");
      if (enes.length === 0) return toast("山札にエネルギーがありません");
      const uMap = new Map();
      enes.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      const opts = [
        {
          label: "⏭️ 対象なし（手札に加えず山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            G.stadiumUsedThisTurn = true;
            addLog(`🏟️ スタジアム「${st.name}」の効果を使用したが、手札には加えず山札を切った。`, "trainer");
            renderBattleArena();
          }
        }
      ];
      [...uMap.values()].forEach((c) => {
        opts.push({
          label: c.name,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name && x.category === "energy");
            if (real) {
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.hand.push(real);
              shuffle(side.deck);
              G.stadiumUsedThisTurn = true;
              if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase([real], "🏟️ スタジアムで手札へ！");
              addLog(`🏟️ スタジアム「${st.name}」の効果で${real.name}を手札に加えた！`, "trainer");
              renderBattleArena();
            }
          }
        });
      });
      openSelectModal(`🏟️ ${st.name}`, "手札に加えるエネルギーを1枚選んでください", opts, true);
      return;
    }

    if (eff === "stadium_switch") {
      if (!side.active || side.bench.length === 0) return toast("入れ替えるベンチポケモンがいません");
      openSelectModal(`🏟️ ${st.name}`, "バトル場と入れ替えるベンチポケモンを選んでください", side.bench.map((sl, i) => ({
        label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
        photoUrl: sl.card.photoUrl,
        card: sl.card,
        onPick: () => {
          const nextAct = side.bench.splice(i, 1)[0];
          clearSlotStatus(side.active);
          side.bench.push(side.active);
          side.active = nextAct;
          G.stadiumUsedThisTurn = true;
          addLog(`🏟️ スタジアム「${st.name}」の効果で${nextAct.card.name}と入れ替えた！`, "trainer");
          renderBattleArena();
        }
      })), true);
      return;
    }

    if (eff === "stadium_levincia") {

      
      const enes = side.discard.filter((c) => c.category === "energy" && (c.type === "雷" || String(c.name || "").includes("雷")) && !String(c.name || "").includes("ボルト"));
      if (enes.length === 0) return toast("トラッシュに基本雷エネルギーがありません");
      const maxTake = Math.min(2, enes.length);
      const takeEnes = (cnt) => {
        const picked = [];
        for (let i = 0; i < cnt; i++) {
          const real = side.discard.find((c) => c.category === "energy" && (c.type === "雷" || String(c.name || "").includes("雷")) && !String(c.name || "").includes("ボルト"));
          if (!real) break;
          side.discard = side.discard.filter((x) => x.uid !== real.uid);
          side.hand.push(real);
          picked.push(real);
        }
        if (picked.length > 0) {
          G.stadiumUsedThisTurn = true;
          if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase(picked, `🏟️ ${st.name}（${picked.length}枚）`);
          addLog(`🏟️ スタジアム「${st.name}」の効果で基本雷エネルギーを${picked.length}枚手札に加えた！`, "trainer");
          renderBattleArena();
        }
      };
      const opts = [];
      if (maxTake >= 2) {
        opts.push({ label: "⚡ 基本雷エネルギーを2枚手札に加える", photoUrl: enes[0].photoUrl, card: enes[0], onPick: () => takeEnes(2) });
      }
      opts.push({ label: "⚡ 基本雷エネルギーを1枚手札に加える", photoUrl: enes[0].photoUrl, card: enes[0], onPick: () => takeEnes(1) });
      openSelectModal(`🏟️ ${st.name}`, `トラッシュの基本雷エネ：${enes.length}枚（最大2枚まで手札へ）`, opts, true);
      return;
    }

if (eff === "stadium_prism_tower") {
      const rocketPokes = side.hand.filter((c) => c.category === "pokemon" && String(c.name || "").includes("ロケット団"));
      if (rocketPokes.length === 0) return toast("手札に「ロケット団のポケモン」がありません");
      if (side.deck.length === 0) return toast("山札が0枚です");
      openSelectModal(`🗼 ${st.name}`, "トラッシュする「ロケット団のポケモン」を1枚選択（その後2枚ドロー）", rocketPokes.map((c) => ({
        label: `🗑️ ${c.name}`,
        photoUrl: c.photoUrl,
        card: c,
        onPick: () => {
          const real = side.hand.find((x) => x.uid === c.uid);
          if (real) {
            side.hand = side.hand.filter((x) => x.uid !== real.uid);
            side.discard.push(real);
            const drawn = drawCards(side, 2);
            G.stadiumUsedThisTurn = true;
            addLog(`🗼 スタジアム「${st.name}」の効果で${real.name}をトラッシュし${drawn.length}枚ドロー！`, "trainer");
            renderBattleArena();
          }
        }
      })), true);
      return;
    }

    if (eff === "stadium_rocket_factory") {
      if (!G.rocketSupportUsedThisTurn) return toast("この番に「ロケット団のサポート」を使っていないため発動できません");
      if (side.deck.length === 0) return toast("山札が0枚です");
      const drawn = drawCards(side, 2);
      G.stadiumUsedThisTurn = true;
      addLog(`🏭 スタジアム「${st.name}」の効果で山札を${drawn.length}枚引いた！`, "trainer");
      renderBattleArena();
      return;
    }
  
    // 未対応の特殊スタジアムは使用ログを残して手動補助メニューを開く
    G.stadiumUsedThisTurn = true;
    addLog(`🏟️ スタジアム「${st.name}」の効果を使用（手動メニューで反映）`, "trainer");
    renderBattleArena();
    openManualAssistMenu();
  }
  /* 拡大表示中のカードから盤面スロットを特定 */
  function findBoardSlotByCard(card) {
    if (!G || !card) return null;
    const allSlots = [
      G.player.active, ...G.player.bench,
      G.ai.active, ...G.ai.bench
    ].filter(Boolean);
    return allSlots.find((sl) => sl.card && (sl.card.uid === card.uid || sl.card === card)) || null;
  }

  /* どうぐ（グッズ）の効果テキストをまとめて取得 */
  function getToolEffectSummary(tool) {
    if (!tool) return "";
    const parts = [];
    if (tool.trainerEffect && tool.trainerEffect !== "none" && TRAINER_EFFECT_LABELS[tool.trainerEffect]) {
      parts.push(TRAINER_EFFECT_LABELS[tool.trainerEffect].replace(/^どうぐ：/, ""));
    }
    if (tool.effectText && String(tool.effectText).trim()) {
      const txt = String(tool.effectText).trim();
      if (!parts.includes(txt)) parts.push(txt);
    }
    return parts.length > 0 ? parts.join(" ／ ") : "効果テキスト未登録（🔍拡大で画像を確認）";
  }

  /* ついているどうぐ自体を拡大表示 */
  function openToolZoom(tool) {
    if (!tool) return;
    zoomState = {
      mode: "tool",
      idx: 0,
      owner: "tool",
      list: [tool]
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  }
  /* 特性の自動効果一覧 */
  const ABILITY_EFFECT_LABELS = {
    none: "特性効果：手動で反映（手動メニューを開く）",
    draw1: "番に1回：山札を1枚引く",
    draw2: "番に1回：山札を2枚引く（とりひき等）",
    draw_to_5: "番に1回：手札が5枚になるまで引く（はたらくまえば等）",
    search_any: "番に1回：山札から好きなカード1枚を手札へ（マッハサーチ等）",
    search_basic_bench: "番に1回：山札からたねポケモン1枚をベンチへ",
    attach_ene_deck: "番に1回：山札からエネ1枚を自分のポケモンにつける",
    attach_ene_discard: "番に1回：トラッシュからエネ1枚を自分のポケモンにつける",
    heal30: "番に1回：自分のポケモン1匹のHPを30回復",
   dmg_opp20: "番に1回：相手のポケモン1匹にダメカンを2個（20ダメ）のせる",
    iono_attach_hand_lightning: "番に何回でも：手札の基本雷エネをナンジャモのポケモンにつける（エレキストリーマー）",
    flash_draw6: "番に1回：自身の基本雷エネ1トラッシュ→手札6枚まで引く（フラッシュドロー）",
    luna_cycle: "番に1回：場にソルロックがいれば手札の基本闘エネ1トラッシュ→3枚引く（ルナサイクル）",
   boss_switch: "進化時に1回：相手ベンチ1匹をバトル場へ呼び出す（どすこいキャッチャー）",
    charge_up_self: "番に1回：トラッシュの基本エネ1枚を自身につける（チャージアップ）",
    rookie_exp: "ベンチ出し時：手札の基本闘エネ2枚まで自身につける（けいけんそく）",
    adrena_brain: "番に1回：悪エネありで自分場のダメカン3個まで相手へ移動（アドレナブレイン）",
    boom_drum: "番に1回：バトル場がお祭りおんどなら好きなカード1枚サーチ（どんどんたいこ）",
    intrepid_sword: "番に1回：山札上3枚見て鋼エネを自身につけ残りを手札へ＋番終了（ふとうのつるぎ）",
    adrena_power: "常時：悪エネありで最大HP+100＆ダメージ+100（アドレナパワー）",
    power_saver: "常時：場にロケット団が4匹以上いないとワザ不可（パワーセーバー）",
    fairy_zone: "常時：相手のドラゴンポケモン全員の弱点が超になる（フェアリーゾーン）",
    resist_veil: "常時：自分のベンチのロケット団全員は相手ワザ効果無効（レジストヴェール）",
    flower_curtain: "常時：自分の非ルールベンチは相手ワザダメージ無効（はなのカーテン）",
    freezing_shroud: "常時：ポケモンチェックごとに他の特性持ち全員に10ダメ（いてつくとばり）",
    festival_lead: "常時：場にスタジアムがあれば1ターンに2回ワザが使える（お祭りおんど）",
    damp_lock: "常時：お互いの自爆系特性（カースドボム等）を無効化（しめりけ）"
  };

  /* 盤面の自分のポケモンの特性を使う（1匹につき1ターン1回・進化すると再使用可） */
 function usePokemonAbility(slot) {
    if (!G || !slot || !slot.card || G.phase !== "play" || G.activeSide !== "player" || aiBusy) return;
    const card = slot.card;
    const abName = String(card.abilityName || "").trim();
    if (!abName) return;

    const eff = card.abilityType || "none";
    if (G.stadium && (G.stadium.trainerEffect === "stadium_lock_colorless" || String(G.stadium.name || "").includes("ロケット団の監視塔")) && (card.type || "無色") === "無色") {
      toast("ロケット団の監視塔の効果で無色ポケモンの特性は使えません");
      return;
    }

    const usedKey = `${G.turn}:${card.uid}`;
    if (eff !== "iono_attach_hand_lightning" && slot.abilityUsedKey === usedKey) {
      toast(`「${abName}」はこの番すでに使用済みです`);
      return;
    }

    const side = G.player;
    const markUsed = () => { slot.abilityUsedKey = usedKey; };
    const showHandAnim = (cards, badge) => {
      if (typeof enqueuePlayerHandShowcase === "function" && cards.length > 0) {
        enqueuePlayerHandShowcase(cards, badge);
      }
    };

    if (eff === "iono_attach_hand_lightning") {
      const enes = side.hand.filter((c) => c.category === "energy" && (c.type === "雷" || String(c.name || "").includes("雷")) && !String(c.name || "").includes("ボルト"));
      if (enes.length === 0) return toast("手札に基本雷エネルギーがありません");
      const targets = [side.active, ...side.bench].filter((sl) => sl && sl.card && String(sl.card.name || "").includes("ナンジャモ"));
      if (targets.length === 0) return toast("場にナンジャモのポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "基本雷エネルギーをつける「ナンジャモのポケモン」を選択（何度でも使用可）", targets.map((sl) => ({
        label: `${sl === side.active ? "【バトル場】" : "【ベンチ】"}${sl.card.name}（エネ${sl.energies.length}）`,
        photoUrl: sl.card.photoUrl,
        card: sl.card,
        onPick: () => {
          const real = side.hand.find((c) => c.uid === enes[0].uid);
          if (real) {
            side.hand = side.hand.filter((x) => x.uid !== real.uid);
            sl.energies.push(real);
            addLog(`✨ ${card.name}の特性「${abName}」で${sl.card.name}に${real.name}をつけた！`, "trainer");
            renderBattleArena();
          }
        }
      })), true);
      return;
    }

    if (eff === "flash_draw6") {
      const need = 6 - side.hand.length;
      if (need <= 0) return toast("手札がすでに6枚以上あります");
      if (side.deck.length === 0) return toast("山札が0枚です");
      const eIdx = slot.energies.findIndex((e) => (e.type === "雷" || String(e.name || "").includes("雷")) && !String(e.name || "").includes("ボルト"));
      if (eIdx < 0) return toast("このポケモンに基本雷エネルギーがついていません");
      const [trashed] = slot.energies.splice(eIdx, 1);
      side.discard.push(trashed);
      const drawn = drawCards(side, need);
      markUsed();
      addLog(`✨ ${card.name}の特性「${abName}」で基本雷エネをトラッシュし${drawn.length}枚ドロー！`, "trainer");
      renderBattleArena();
      return;
    }

    if (eff === "luna_cycle") {
      const hasSolrock = [side.active, ...side.bench].some((sl) => sl && sl.card && String(sl.card.name || "").includes("ソルロック"));
      if (!hasSolrock) return toast("自分の場にソルロックがいないため使えません");
      if (side.deck.length === 0) return toast("山札が0枚です");
      const ene = side.hand.find((c) => c.category === "energy" && (c.type === "闘" || String(c.name || "").includes("闘")) && !String(c.name || "").includes("ロック"));
      if (!ene) return toast("手札に基本闘エネルギーがありません");
      side.hand = side.hand.filter((x) => x.uid !== ene.uid);
      side.discard.push(ene);
      const drawn = drawCards(side, 3);
      markUsed();
      addLog(`✨ ${card.name}の特性「${abName}」で基本闘エネをトラッシュし${drawn.length}枚ドロー！`, "trainer");
      renderBattleArena();
      return;
    }

    if (eff === "boss_switch") {
      if (G.ai.bench.length === 0) return toast("相手のベンチにポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "バトル場に呼び出す相手のベンチポケモンを選択", G.ai.bench.map((b, idx) => ({
        label: `${b.card.name}（HP ${getMaxHp(b) - b.damage}/${getMaxHp(b)}・エネ${b.energies.length}）`,
        photoUrl: b.card.photoUrl,
        card: b.card,
        onPick: () => {
          const oldAct = G.ai.active;
          if (oldAct) clearSlotStatus(oldAct);
          const [picked] = G.ai.bench.splice(idx, 1);
          if (oldAct) G.ai.bench.push(oldAct);
          G.ai.active = picked;
          markUsed();
          addLog(`✨ ${card.name}の特性「${abName}」で相手の${picked.card.name}をバトル場へ呼び出した！`, "trainer");
          renderBattleArena();
        }
      })), true);
      return;
    }

// ロケット団のワナイダー：チャージアップ（トラッシュの基本エネ1枚を自身へ）
    if (eff === "charge_up_self") {
      const isBasicEne = (c) => c && c.category === "energy" && !/(ボルト|ロック|ロケット団エネルギー|グロウ|プリズム|レガシー|特殊|ジェット|ルミナス|ネオアッパー|ミスト|ダブルターボ)/.test(String(c.name || ""));
      const enes = side.discard.filter(isBasicEne);
      if (enes.length === 0) return toast("トラッシュに基本エネルギーがありません");
      const uMap = new Map();
      enes.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      openSelectModal(`✨ 特性「${abName}」`, `${card.name}につけるトラッシュの基本エネルギーを選択`, [...uMap.values()].map((c) => ({
        label: `🔋 ${c.name}`,
        photoUrl: c.photoUrl,
        card: c,
        onPick: () => {
          const real = side.discard.find((x) => x.name === c.name && isBasicEne(x));
          if (real) {
            side.discard = side.discard.filter((x) => x.uid !== real.uid);
            slot.energies.push(real);
            markUsed();
            addLog(`✨ ${card.name}の特性「${abName}」でトラッシュから${real.name}をつけた！`, "trainer");
            renderBattleArena();
          }
        }
      })), true);
      return;
    }

    // ガチグマアカツキ：けいけんそく（手札から基本闘エネ2枚まで自身へ）
    if (eff === "rookie_exp") {
      const isBasicFight = (c) => c && c.category === "energy" && (c.type === "闘" || String(c.name || "").includes("闘")) && !/(ロック|特殊)/.test(String(c.name || ""));
      const enes = side.hand.filter(isBasicFight);
      if (enes.length === 0) return toast("手札に基本闘エネルギーがありません");
      const attachFight = (cnt) => {
        let attached = 0;
        for (let i = 0; i < cnt; i++) {
          const real = side.hand.find(isBasicFight);
          if (!real) break;
          side.hand = side.hand.filter((x) => x.uid !== real.uid);
          slot.energies.push(real);
          attached++;
        }
        if (attached > 0) {
          markUsed();
          addLog(`✨ ${card.name}の特性「${abName}」で手札の基本闘エネ${attached}枚をつけた！`, "trainer");
          renderBattleArena();
        }
      };
      const opts = [];
      if (enes.length >= 2) opts.push({ label: "✊ 基本闘エネルギーを2枚つける", photoUrl: enes[0].photoUrl, card: enes[0], onPick: () => attachFight(2) });
      opts.push({ label: "✊ 基本闘エネルギーを1枚つける", photoUrl: enes[0].photoUrl, card: enes[0], onPick: () => attachFight(1) });
      openSelectModal(`✨ 特性「${abName}」`, `${card.name}につける基本闘エネルギーの枚数を選択`, opts, true);
      return;
    }

    // マシマシラ：アドレナブレイン（悪エネありで自分場のダメカン3個まで相手へ移動）
    if (eff === "adrena_brain") {
      const hasDark = (slot.energies || []).some((e) => e.type === "悪" || String(e.name || "").includes("悪") || String(e.name || "").includes("プリズム") || String(e.name || "").includes("レガシー"));
      if (!hasDark) return toast("このポケモンに悪エネルギーがついていません");
      const hurtSelf = [side.active, ...side.bench].filter((sl) => sl && sl.damage > 0);
      if (hurtSelf.length === 0) return toast("自分の場にダメージを受けているポケモンがいません");
      const oppTargets = [G.ai.active, ...G.ai.bench].filter(Boolean);
      if (oppTargets.length === 0) return toast("相手の場にポケモンがいません");

      const pickOppTarget = (fromSlot, moveDmg) => {
        openSelectModal(`✨ アドレナブレイン（${moveDmg}ダメージ移動）`, "ダメカンをのせ替える相手のポケモンを選択", oppTargets.map((toSlot) => ({
          label: `${toSlot === G.ai.active ? "【相手バトル】" : "【相手ベンチ】"}${toSlot.card.name}（HP ${getMaxHp(toSlot) - toSlot.damage}/${getMaxHp(toSlot)}）`,
          photoUrl: toSlot.card.photoUrl,
          card: toSlot.card,
          onPick: () => {
            if (toSlot !== G.ai.active && isBattleColosseumActive()) {
              return toast("バトルコロシアムの効果で相手のベンチポケモンにはダメカンをのせられません");
            }
            fromSlot.damage = Math.max(0, fromSlot.damage - moveDmg);
            toSlot.damage += moveDmg;
            markUsed();
            addLog(`✨ ${card.name}の特性「${abName}」で${fromSlot.card.name}から相手の${toSlot.card.name}へダメカン${moveDmg / 10}個（${moveDmg}ダメ）をのせ替えた！`, "attack");
            if (toSlot.damage >= getMaxHp(toSlot)) {
              const prizeTake = Number(toSlot.card.prizeCount) || 1;
              const isAiAct = toSlot === G.ai.active;
              if (isAiAct) G.ai.active = null;
              else G.ai.bench = G.ai.bench.filter((x) => x !== toSlot);
              G.ai.discard.push(...toSlot.stack, ...toSlot.energies);
              if (toSlot.tool) G.ai.discard.push(toSlot.tool);
              const taken = [];
              for (let i = 0; i < prizeTake && side.prizes.length > 0; i++) {
                const pr = side.prizes.shift();
                side.hand.push(pr);
                taken.push(pr);
              }
              if (taken.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
                enqueuePlayerHandShowcase(taken, `🏆 サイド獲得（${taken.length}枚）`);
              }
              addLog(`💀 相手の${toSlot.card.name}がきぜつ！サイドを${taken.length}枚取った！`, "ko");
              if (side.prizes.length === 0) { renderBattleArena(); endMatch("player", "サイドをすべて取り切った！"); return; }
              if (isAiAct) {
                if (G.ai.bench.length === 0) { renderBattleArena(); endMatch("player", "相手の場にポケモンがいなくなった！"); return; }
                G.ai.active = G.ai.bench.shift();
                addLog(`相手は${G.ai.active.card.name}をバトル場に出した。`, "info");
              }
            }
            renderBattleArena();
          }
        })), true);
      };

      openSelectModal(`✨ 特性「${abName}」`, "ダメカンを取り除く自分のポケモンを選択", hurtSelf.map((fromSlot) => ({
        label: `${fromSlot === side.active ? "【バトル場】" : "【ベンチ】"}${fromSlot.card.name}（-${fromSlot.damage}ダメ）`,
        photoUrl: fromSlot.card.photoUrl,
        card: fromSlot.card,
        onPick: () => {
          const maxCnt = Math.min(3, Math.floor(fromSlot.damage / 10));
          if (maxCnt <= 1) { pickOppTarget(fromSlot, 10); return; }
          const cntOpts = [];
          for (let c = maxCnt; c >= 1; c--) {
            cntOpts.push({ label: `🔮 ダメカン ${c}個（${c * 10}ダメージ）移動`, onPick: () => pickOppTarget(fromSlot, c * 10) });
          }
          openSelectModal(`✨ アドレナブレイン（${fromSlot.card.name}）`, "移動するダメカンの個数を選択", cntOpts, true);
        }
      })), true);
      return;
    }

    // パチンキー：どんどんたいこ（バトル場がお祭りおんどなら好きなカード1枚サーチ）
    if (eff === "boom_drum") {
      const act = side.active;
      const hasFestivalLead = act && act.card && (act.card.abilityType === "festival_lead" || String(act.card.abilityName || "").includes("お祭りおんど"));
      if (!hasFestivalLead) return toast("バトルポケモンが特性「お祭りおんど」を持っていないため使えません");
      if (side.deck.length === 0) return toast("山札が0枚です");
     const uMap = new Map();
      side.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      openSelectModal(`🥁 特性「${abName}」`, "山札から手札に加えるカードを1枚選択", [
        {
          label: "⏭️ 対象なし（手札に加えず山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            markUsed();
            addLog(`🥁 ${card.name}の特性「${abName}」を使用したが、手札には加えず山札を切った。`, "trainer");
            renderBattleArena();
          }
        },
        ...[...uMap.values()].map((c) => ({
          label: c.name,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name);
            if (real) {
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.hand.push(real);
              shuffle(side.deck);
              markUsed();
              if (typeof enqueuePlayerHandShowcase === "function") enqueuePlayerHandShowcase([real], `🥁 ${abName}`);
              addLog(`🥁 ${card.name}の特性「${abName}」で${real.name}を手札に加えた！`, "trainer");
              renderBattleArena();
            }
          }
        }))
      ], true);
      return;
    }

    // ザシアンV：ふとうのつるぎ（山札上3枚見て鋼エネ加速＋残り手札＋番終了）
    if (eff === "intrepid_sword") {
      if (side.deck.length === 0) return toast("山札が0枚です");
      const top3 = side.deck.slice(0, 3);
      side.deck = side.deck.slice(top3.length);
      const isSteel = (c) => c && c.category === "energy" && (c.type === "鋼" || String(c.name || "").includes("鋼") || String(c.name || "").includes("プリズム") || String(c.name || "").includes("レガシー"));
      const attached = [];
      const toHand = [];
      top3.forEach((c) => {
        if (isSteel(c)) { slot.energies.push(c); attached.push(c); }
        else { side.hand.push(c); toHand.push(c); }
      });
      markUsed();
      if (toHand.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
        enqueuePlayerHandShowcase(toHand, `⚔️ ${abName}（手札へ）`);
      }
      addLog(`⚔️ ${card.name}の特性「${abName}」発動！鋼エネ${attached.length}枚をつけ、${toHand.length}枚を手札に加えて番を終了！`, "trainer");
      renderBattleArena();
      setTimeout(() => { if (typeof endTurn === "function") endTurn(); }, 650);
      return;
    }
   
    if (eff === "draw1" || eff === "draw2") {
      if (side.deck.length === 0) return toast("山札が0枚です");
      const cnt = eff === "draw2" ? 2 : 1;
      const drawn = drawCards(side, cnt);
      markUsed();
      addLog(`✨ ${card.name}の特性「${abName}」で${drawn.length}枚ドロー！`, "trainer");
      renderBattleArena();
      return;
    }

    if (eff === "draw_to_5") {
      const need = 5 - side.hand.length;
      if (need <= 0) return toast("手札がすでに5枚以上あります");
      if (side.deck.length === 0) return toast("山札が0枚です");
      const drawn = drawCards(side, need);
      markUsed();
      addLog(`✨ ${card.name}の特性「${abName}」で${drawn.length}枚ドロー！`, "trainer");
      renderBattleArena();
      return;
    }

  if (eff === "search_any") {
      if (side.deck.length === 0) return toast("山札が0枚です");
      const uMap = new Map();
      side.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      const opts = [
        {
          label: "⏭️ 対象なし（手札に加えず山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            markUsed();
            addLog(`✨ ${card.name}の特性「${abName}」を使用したが、手札には加えず山札を切った。`, "trainer");
            renderBattleArena();
          }
        }
      ];
      [...uMap.values()].forEach((c) => {
        opts.push({
          label: c.name,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name);
            if (real) {
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.hand.push(real);
              shuffle(side.deck);
              markUsed();
              addLog(`✨ ${card.name}の特性「${abName}」で「${real.name}」を手札に加えた！`, "trainer");
              showHandAnim([real], `✨ ${abName}`);
              renderBattleArena();
            }
          }
        });
      });
      openSelectModal(`✨ 特性「${abName}」`, "山札から手札に加えるカードを1枚選んでください", opts, true);
      return;
    }

    if (eff === "search_basic_bench") {
      if (side.bench.length >= 5) return toast("ベンチがいっぱいです（最大5匹）");
      const cands = side.deck.filter((c) => c.category === "pokemon" && getNormalizedStage(c) === "たね");
      if (cands.length === 0) return toast("山札にたねポケモンがいません");
      const uMap = new Map();
      cands.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      const opts = [
        {
          label: "⏭️ 対象なし（ベンチに出さず山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            markUsed();
            addLog(`✨ ${card.name}の特性「${abName}」を使用したが、ベンチには出さず山札を切った。`, "trainer");
            renderBattleArena();
          }
        }
      ];
      [...uMap.values()].forEach((c) => {
        opts.push({
          label: `${c.name}（HP ${c.hp || 70}）`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const real = side.deck.find((x) => x.name === c.name && x.category === "pokemon" && getNormalizedStage(x) === "たね");
            if (real) {
              side.deck = side.deck.filter((x) => x.uid !== real.uid);
              side.bench.push(createPokemonSlot(real, G.turn));
              shuffle(side.deck);
              markUsed();
              addLog(`✨ ${card.name}の特性「${abName}」で${real.name}をベンチに出した！`, "trainer");
              renderBattleArena();
            }
          }
        });
      });
      openSelectModal(`✨ 特性「${abName}」`, "ベンチに出すたねポケモンを1枚選んでください", opts, true);
      return;
    }

    if (eff === "attach_ene_deck" || eff === "attach_ene_discard") {
      const fromDeck = eff === "attach_ene_deck";
      const srcArr = fromDeck ? side.deck : side.discard;
      const enes = srcArr.filter((c) => c.category === "energy");
      if (enes.length === 0) return toast(`${fromDeck ? "山札" : "トラッシュ"}にエネルギーがありません`);
      const targets = [side.active, ...side.bench].filter(Boolean);
      const uMap = new Map();
      enes.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
      const eneOpts = [];
      if (fromDeck) {
        eneOpts.push({
          label: "⏭️ 対象なし（つけずに山札を切る）",
          onPick: () => {
            shuffle(side.deck);
            markUsed();
            addLog(`✨ ${card.name}の特性「${abName}」を使用したが、エネルギーはつけずに山札を切った。`, "trainer");
            renderBattleArena();
          }
        });
      }
      [...uMap.values()].forEach((e) => {
        eneOpts.push({
          label: e.name,
          photoUrl: e.photoUrl,
          card: e,
          onPick: () => {
            openSelectModal(`✨ 特性「${abName}」（2/2：つける先）`, `${e.name}をつける自分のポケモンを選択`, targets.map((sl) => ({
              label: `${sl === side.active ? "【バトル場】" : "【ベンチ】"}${sl.card.name}（エネ${sl.energies.length}）`,
              photoUrl: sl.card.photoUrl,
              card: sl.card,
              onPick: () => {
                const real = srcArr.find((x) => x.name === e.name && x.category === "energy");
                if (real) {
                  if (fromDeck) {
                    side.deck = side.deck.filter((x) => x.uid !== real.uid);
                    shuffle(side.deck);
                  } else {
                    side.discard = side.discard.filter((x) => x.uid !== real.uid);
                  }
                  sl.energies.push(real);
                  markUsed();
                  addLog(`✨ ${card.name}の特性「${abName}」で${sl.card.name}に${real.name}をつけた！`, "trainer");
                  renderBattleArena();
                }
              }
            })), true);
          }
        });
      });
    openSelectModal(`✨ 特性「${abName}」（1/2：エネ選択）`, `${fromDeck ? "山札" : "トラッシュ"}からつけるエネルギーを選択`, eneOpts, true);
      return;
    }

    if (eff === "heal30") {
      const hurt = [side.active, ...side.bench].filter((sl) => sl && sl.damage > 0);
      if (hurt.length === 0) return toast("ダメージを受けている自分のポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "HPを30回復するポケモンを選んでください", hurt.map((sl) => ({
        label: `${sl === side.active ? "【バトル場】" : "【ベンチ】"}${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
        photoUrl: sl.card.photoUrl,
        card: sl.card,
        onPick: () => {
          sl.damage = Math.max(0, sl.damage - 30);
          markUsed();
          addLog(`✨ ${card.name}の特性「${abName}」で${sl.card.name}のHPを30回復！`, "trainer");
          renderBattleArena();
        }
      })), true);
      return;
    }

    if (eff === "dmg_opp20") {
      const oppTargets = [G.ai.active, ...G.ai.bench].filter(Boolean);
      if (oppTargets.length === 0) return toast("相手の場にポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "ダメカンを2個（20ダメージ）のせる相手のポケモンを選択", oppTargets.map((sl) => ({
        label: `${sl === G.ai.active ? "【相手バトル場】" : "【相手ベンチ】"}${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
        photoUrl: sl.card.photoUrl,
        card: sl.card,
        onPick: () => {
          sl.damage += 20;
          markUsed();
          addLog(`✨ ${card.name}の特性「${abName}」で相手の${sl.card.name}に20ダメージ！`, "attack");
          if (sl.damage >= getMaxHp(sl)) {
            const prizeTake = Number(sl.card.prizeCount) || 1;
            const isOppAct = sl === G.ai.active;
            if (isOppAct) {
              G.ai.active = null;
            } else {
              G.ai.bench = G.ai.bench.filter((x) => x !== sl);
            }
            G.ai.discard.push(...sl.stack, ...sl.energies);
            if (sl.tool) G.ai.discard.push(sl.tool);
            const taken = [];
            for (let i = 0; i < prizeTake && side.prizes.length > 0; i++) {
              const pr = side.prizes.shift();
              side.hand.push(pr);
              taken.push(pr);
            }
            addLog(`💀 相手の${sl.card.name}がきぜつ！サイドを${taken.length}枚取った！`, "ko");
            showHandAnim(taken, `🎁 サイド獲得！（${taken.length}枚）`);
            if (side.prizes.length === 0) {
              renderBattleArena();
              endMatch("player", "あなたがサイドをすべて取り切った！");
              return;
            }
            if (isOppAct) {
              if (G.ai.bench.length === 0) {
                renderBattleArena();
                endMatch("player", "相手の場にポケモンがいなくなった！");
                return;
              }
              G.ai.active = G.ai.bench.shift();
              addLog(`相手は${G.ai.active.card.name}をバトル場に出した。`, "info");
            }
          }
          renderBattleArena();
        }
      })), true);
      return;
    }

    // 未対応の特殊特性は使用済みにして手動補助メニューを開く
    markUsed();
    addLog(`✨ ${card.name}の特性「${abName}」を使用（手動メニューで反映）`, "trainer");
    renderBattleArena();
    openManualAssistMenu();
  }
 /* AI側：盤面のポケモンの特性を自動発動する（1匹につき1ターン1回・カットイン演出つき） */
  async function runAiAbilities(sid) {
    if (!G || G.phase !== "play" || G.activeSide !== "ai") return;
    const alive = () => (sid == null || typeof isSessionAlive !== "function" || isSessionAlive(sid)) && G && G.phase === "play";
    const side = G.ai;
    const lockColorless = !!(G.stadium && (G.stadium.trainerEffect === "stadium_lock_colorless" || String(G.stadium.name || "").includes("ロケット団の監視塔")));
   const abPrio = (sl) => {
      const t = sl && sl.card ? sl.card.abilityType : "";
      if (t === "iono_attach_hand_lightning" || t === "charge_up_self" || t === "rookie_exp") return 0;
      if (t === "boom_drum" || t === "luna_cycle" || t === "flash_draw6") return 1;
      if (t === "intrepid_sword") return 3; // 番が終了するため必ず最後
      return 2;
    };
    const slots = [side.active, ...side.bench].filter(Boolean).sort((a, b) => abPrio(a) - abPrio(b));

    for (const slot of slots) {
      if (!alive() || G.phase !== "play" || G.activeSide !== "ai") return;
      if (!alive()) return;
      const card = slot.card;
      if (!card) continue;
      const abName = String(card.abilityName || "").trim();
      const eff = card.abilityType || "none";
      if (!abName || eff === "none") continue;
      if (lockColorless && (card.type || "無色") === "無色") continue;

      const usedKey = `${G.turn}:${card.uid}`;
      if (eff !== "iono_attach_hand_lightning" && slot.abilityUsedKey === usedKey) continue;

      const slotBenchIdx = side.bench.indexOf(slot);
      const baseSel = slot === side.active
        ? "#btlAiActive .btl-pkm-card"
        : (slotBenchIdx >= 0 ? `[data-ai-bench="${slotBenchIdx}"] .btl-pkm-card` : "#btlAiActive .btl-pkm-card");
      let cutin = null;
      let flashSel = baseSel;
      let acted = false;

if (eff === "iono_attach_hand_lightning") {
        const isBasicLight = (c) =>
          c && c.category === "energy" &&
          (c.type === "雷" || String(c.name || "").includes("雷")) &&
          !String(c.name || "").includes("ボルト");
        const ionoTargets = [side.active, ...side.bench].filter((sl) => sl && sl.card && String(sl.card.name || "").includes("ナンジャモ"));
        if (ionoTargets.length > 0 && side.hand.some(isBasicLight)) {
          let attached = 0;
          let guard = 0;
          while (guard++ < 20) {
            const ene = side.hand.find(isBasicLight);
            if (!ene) break;
            // 優先順：①フラッシュドロー用のタイカイデン（雷エネ0） ②ワザのエネ不足 ③バトル場
            const target =
              ionoTargets.find((sl) => sl.card.abilityType === "flash_draw6" && !sl.energies.some(isBasicLight)) ||
              ionoTargets.find((sl) => {
                const maxCost = Math.max(0, ...(sl.card.attacks || []).map((a) => Number(a.cost) || 0));
                return sl.energies.length < maxCost;
              }) ||
              (side.active && String(side.active.card.name || "").includes("ナンジャモ") ? side.active : null) ||
              ionoTargets[0];
            side.hand = side.hand.filter((x) => x.uid !== ene.uid);
            target.energies.push(ene);
            attached++;
          }
          if (attached > 0) {
            addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で手札の基本雷エネ${attached}枚をナンジャモのポケモンにつけた！`, "trainer");
            acted = true;
          }
        }
      } else if (eff === "flash_draw6") {
        const isBasicLight = (e) => (e.type === "雷" || String(e.name || "").includes("雷")) && !String(e.name || "").includes("ボルト");
        const need = 6 - side.hand.length;
        const eIdx = slot.energies.findIndex(isBasicLight);
        const maxCost = Math.max(0, ...(card.attacks || []).map((a) => Number(a.cost) || 0));
        // バトル場にいる場合は攻撃不能になるのを避け、ベンチ時または手札3枚以下・余剰エネ時のみ使用
        const safeToDiscard = slot !== side.active || slot.energies.length > maxCost || side.hand.length <= 3;
        if (need > 0 && side.deck.length > 0 && eIdx >= 0 && safeToDiscard) {
          const [trashed] = slot.energies.splice(eIdx, 1);
          side.discard.push(trashed);
          const drawn = drawCards(side, need);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で基本雷エネをトラッシュし${drawn.length}枚ドロー！`, "trainer");
          acted = true;
        }
      } else if (eff === "luna_cycle") {
        const hasSolrock = [side.active, ...side.bench].some((sl) => sl && sl.card && String(sl.card.name || "").includes("ソルロック"));
        const isBasicFight = (c) =>
          c && c.category === "energy" &&
          (c.type === "闘" || String(c.name || "").includes("闘")) &&
          !/(ロック|特殊)/.test(String(c.name || ""));
        const ene = side.hand.find(isBasicFight);
        if (hasSolrock && ene && side.deck.length > 0) {
          side.hand = side.hand.filter((x) => x.uid !== ene.uid);
          side.discard.push(ene);
          const drawn = drawCards(side, 3);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で基本闘エネをトラッシュし${drawn.length}枚ドロー！`, "trainer");
          acted = true;
        }
      } else if (eff === "boss_switch") {
        // 進化した番のみ発動（毎ターン発動を防ぐ）
        if (slot.playedTurn === G.turn && G.player.bench.length > 0 && G.player.active) {
          const aiAct = side.active;
          const aiUsable = aiAct ? (aiAct.card.attacks || []).filter((a) => aiAct.energies.length >= (Number(a.cost) || 0)) : [];
          const aiBestDmg = aiUsable.length > 0 ? Math.max(...aiUsable.map((a) => Number(a.damage) || 0)) : 0;
          const scoreTarget = (sl) => {
            const rem = getMaxHp(sl) - sl.damage;
            const prize = Number(sl.card.prizeCount) || 1;
            return (aiBestDmg > 0 && rem <= aiBestDmg ? 1000 : 0) + prize * 180 - rem;
          };
          let bestIdx = -1;
          let bestScore = scoreTarget(G.player.active);
          G.player.bench.forEach((b, idx) => {
            const sc = scoreTarget(b);
            if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
          });
          if (bestIdx >= 0) {
            const oldAct = G.player.active;
            clearSlotStatus(oldAct);
            const [picked] = G.player.bench.splice(bestIdx, 1);
            G.player.bench.push(oldAct);
            G.player.active = picked;
            slot.abilityUsedKey = usedKey;
            addLog(`🤖✨ 相手の${card.name}が特性「${abName}」であなたの${picked.card.name}をバトル場へ呼び出した！`, "trainer");
            acted = true;
          }
        }
　　　　} else if (eff === "charge_up_self") {
        // ロケット団のワナイダー：チャージアップ（トラッシュの基本エネ1枚を自身へ）
        const isBasicEne = (c) =>
          c && c.category === "energy" &&
          !/(ボルト|ロック|ロケット団エネルギー|グロウ|プリズム|レガシー|特殊|ジェット|ルミナス|ネオアッパー|ミスト|ダブルターボ)/.test(String(c.name || ""));
        const ene = side.discard.find(isBasicEne);
        if (ene) {
          side.discard = side.discard.filter((x) => x.uid !== ene.uid);
          slot.energies.push(ene);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」でトラッシュから${ene.name}をつけた！`, "trainer");
          acted = true;
        }
      } else if (eff === "rookie_exp") {
        // ガチグマアカツキ：けいけんそく（ベンチに出した番に手札の基本闘エネ2枚まで自身へ）
        if (slot !== side.active && slot.playedTurn === G.turn) {
          const isBasicFight = (c) =>
            c && c.category === "energy" &&
            (c.type === "闘" || String(c.name || "").includes("闘")) &&
            !/(ロック|特殊)/.test(String(c.name || ""));
          let attached = 0;
          for (let i = 0; i < 2; i++) {
            const ene = side.hand.find(isBasicFight);
            if (!ene) break;
            side.hand = side.hand.filter((x) => x.uid !== ene.uid);
            slot.energies.push(ene);
            attached++;
          }
          if (attached > 0) {
            slot.abilityUsedKey = usedKey;
            addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で手札の基本闘エネ${attached}枚をつけた！`, "trainer");
            acted = true;
          }
        }
      } else if (eff === "adrena_brain") {
        // マシマシラ：アドレナブレイン（悪エネありで自分場のダメカン3個まで相手へ移動）
        const hasDark = (slot.energies || []).some((e) => e.type === "悪" || String(e.name || "").includes("悪") || String(e.name || "").includes("プリズム") || String(e.name || "").includes("レガシー"));
        const hurtSelf = [side.active, ...side.bench].filter((sl) => sl && sl.damage >= 10).sort((a, b) => b.damage - a.damage);
        const colosseumOn = typeof isBattleColosseumActive === "function" && isBattleColosseumActive();
        const oppTargets = [G.player.active, ...(colosseumOn ? [] : G.player.bench)].filter(Boolean);

        if (hasDark && hurtSelf.length > 0 && oppTargets.length > 0) {
          const fromSlot = hurtSelf[0];
          const moveDmg = Math.min(30, Math.floor(fromSlot.damage / 10) * 10);
          // 倒しきれる相手、またはバトル場を優先
          oppTargets.sort((a, b) => {
            const aKill = (getMaxHp(a) - a.damage) <= moveDmg ? 1000 : 0;
            const bKill = (getMaxHp(b) - b.damage) <= moveDmg ? 1000 : 0;
            return (bKill + (b === G.player.active ? 50 : 0)) - (aKill + (a === G.player.active ? 50 : 0));
          });
          const toSlot = oppTargets[0];
          fromSlot.damage = Math.max(0, fromSlot.damage - moveDmg);
          toSlot.damage += moveDmg;
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${fromSlot.card.name}からあなたの${toSlot.card.name}へダメカン${moveDmg / 10}個（${moveDmg}ダメ）をのせ替えた！`, "attack");
          acted = true;

          if (toSlot.damage >= getMaxHp(toSlot)) {
            let prizeTake = Number(toSlot.card.prizeCount) || 1;
            const hasLegacy = (toSlot.energies || []).some((e) => String(e.name || "").includes("レガシー"));
            if (hasLegacy && !G.playerLegacyUsed) {
              prizeTake = Math.max(0, prizeTake - 1);
              G.playerLegacyUsed = true;
              addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
            }
            const wasPlayerAct = toSlot === G.player.active;
            if (wasPlayerAct) G.player.active = null;
            else G.player.bench = G.player.bench.filter((x) => x !== toSlot);
            G.player.discard.push(...toSlot.stack, ...toSlot.energies);
            if (toSlot.tool) G.player.discard.push(toSlot.tool);

            for (let i = 0; i < prizeTake && side.prizes.length > 0; i++) {
              side.hand.push(side.prizes.shift());
            }
            addLog(`💀 あなたの${toSlot.card.name}がきぜつ！AIはサイドを${prizeTake}枚取った！`, "ko");
            renderBattleArena();

            if (side.prizes.length === 0) { endMatch("ai", "AIがサイドをすべて取り切った！"); return; }
            if (!G.player.active && G.player.bench.length === 0) { endMatch("ai", "あなたの場にポケモンがいなくなった！"); return; }
            if (wasPlayerAct) {
              G.phase = "chooseActive";
              aiBusy = false;
              renderBattleArena();
              openSelectModal("次のバトルポケモンを選択", "ベンチからバトル場に出すポケモンを選んでください", G.player.bench.map((sl, i) => ({
                label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
                photoUrl: sl.card.photoUrl,
                onPick: () => {
                  G.player.active = G.player.bench.splice(i, 1)[0];
                  G.phase = "play";
                  addLog(`あなたは${G.player.active.card.name}をバトル場に出した。`, "info");
                  renderBattleArena();
                  if (G.activeSide === "ai" && isSessionAlive(sid)) runAiTurn(sid);
                }
              })), false);
              return;
            }
          }
        }
      } else if (eff === "boom_drum") {
        // パチンキー：どんどんたいこ（バトル場がお祭りおんどなら好きなカード1枚サーチ）
        const act = side.active;
        const hasFestivalLead = act && act.card && (act.card.abilityType === "festival_lead" || String(act.card.abilityName || "").includes("お祭りおんど"));
        if (hasFestivalLead && side.deck.length > 0) {
          const hasEne = side.hand.some((c) => c.category === "energy");
          const chosen =
            (!G.stadium ? side.deck.find((c) => c.category === "stadium") : null) ||
            (!hasEne ? side.deck.find((c) => c.category === "energy") : null) ||
            side.deck.find((c) => c.category === "support") ||
            side.deck[0];
          if (chosen) {
            side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
            side.hand.push(chosen);
            shuffle(side.deck);
            slot.abilityUsedKey = usedKey;
            addLog(`🤖🥁 相手の${card.name}が特性「${abName}」で山札からカードを1枚手札に加えた！`, "trainer");
            acted = true;
          }
        }
      } else if (eff === "intrepid_sword") {
        // ザシアンV：ふとうのつるぎ（この番ワザを使えないときのみ発動し、鋼エネ加速＋手札補充して番終了）
        const act = side.active;
        const canAttackNow = !(G.turn === 1 && G.firstSide === "ai") && act && act.cantAttackTurn !== G.turn &&
          (act.card.attacks || []).some((a) => getEffectiveEnergyCount(act) >= (Number(a.cost) || 0));
        if (!canAttackNow && side.deck.length > 0) {
          const top3 = side.deck.slice(0, 3);
          side.deck = side.deck.slice(top3.length);
          const isSteel = (c) => c && c.category === "energy" && (c.type === "鋼" || String(c.name || "").includes("鋼") || String(c.name || "").includes("プリズム") || String(c.name || "").includes("レガシー"));
          let attCnt = 0;
          top3.forEach((c) => {
            if (isSteel(c)) { slot.energies.push(c); attCnt++; }
            else side.hand.push(c);
          });
          slot.abilityUsedKey = usedKey;
          G.aiEndedBySword = true;
          addLog(`🤖⚔️ 相手の${card.name}が特性「${abName}」発動！鋼エネ${attCnt}枚をつけ、残りを手札に加えて番を終了した！`, "trainer");
          renderBattleArena();
          await wait(pace(550));
          if (isSessionAlive(sid) && G.phase === "play") await endTurn();
          return;
        }
      } else if (eff === "draw1" || eff === "draw2") {
        if (side.deck.length > 0) {
          const cnt = eff === "draw2" ? 2 : 1;
          const drawn = drawCards(side, cnt);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${drawn.length}枚ドロー！`, "trainer");
          cutin = {
            badge: "✨ AI：特性発動",
            title: `${card.name}「${abName}」`,
            detail: `山札を${drawn.length}枚引いた`,
            card: card,
            accent: "trainer",
            duration: 1400
          };
        }
      } else if (eff === "draw_to_5") {
        const need = 5 - side.hand.length;
        if (need > 0 && side.deck.length > 0) {
          const drawn = drawCards(side, need);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${drawn.length}枚ドロー！`, "trainer");
          cutin = {
            badge: "✨ AI：特性発動",
            title: `${card.name}「${abName}」`,
            detail: `手札が5枚になるまで${drawn.length}枚引いた`,
            card: card,
            accent: "trainer",
            duration: 1400
          };
        }
      } else if (eff === "search_any") {
        if (side.deck.length > 0) {
          const hasEne = side.hand.some((c) => c.category === "energy");
          const board = [side.active, ...side.bench].filter(Boolean);
          // 進化できるポケモン → 不足エネルギー → サポート → たねポケモン の優先順で選ぶ
          const chosen =
            side.deck.find((c) => c.category === "pokemon" && board.some((sl) => canEvolveOnto(c, sl, G.turn))) ||
            (!hasEne ? side.deck.find((c) => c.category === "energy") : null) ||
            side.deck.find((c) => c.category === "support") ||
            side.deck.find((c) => c.category === "goods" || c.category === "tool") ||
            side.deck.find((c) => c.category === "pokemon" && (c.stage || "たね") === "たね") ||
            side.deck[0];
          if (chosen) {
            side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
            side.hand.push(chosen);
            shuffle(side.deck);
            slot.abilityUsedKey = usedKey;
            addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で山札から1枚手札に加えた！`, "trainer");
            cutin = {
              badge: "✨ AI：特性発動",
              title: `${card.name}「${abName}」`,
              detail: "山札から好きなカードを1枚手札に加えた",
              card: card,
              accent: "trainer",
              duration: 1400
            };
          }
        }
      } else if (eff === "search_basic_bench") {
        if (side.bench.length < 5) {
          const basics = side.deck.filter((c) => c.category === "pokemon" && (c.stage || "たね") === "たね");
          if (basics.length > 0) {
            basics.sort((a, b) => (Number(b.hp) || 0) - (Number(a.hp) || 0));
            const chosen = basics[0];
            side.deck = side.deck.filter((x) => x.uid !== chosen.uid);
            side.bench.push(createPokemonSlot(chosen, G.turn));
            const newBenchIdx = side.bench.length - 1;
            shuffle(side.deck);
            slot.abilityUsedKey = usedKey;
            addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${chosen.name}をベンチに出した！`, "trainer");
            flashSel = `[data-ai-bench="${newBenchIdx}"] .btl-pkm-card`;
            cutin = {
              badge: "✨ AI：特性発動",
              title: `${card.name}「${abName}」`,
              detail: `山札から${chosen.name}をベンチに出した`,
              card: chosen,
              accent: "ai",
              duration: 1450
            };
          }
        }
      } else if (eff === "attach_ene_deck" || eff === "attach_ene_discard") {
        const fromDeck = eff === "attach_ene_deck";
        const srcArr = fromDeck ? side.deck : side.discard;
        const ene = srcArr.find((c) => c.category === "energy");
        const targets = [side.active, ...side.bench].filter(Boolean);
        if (ene && targets.length > 0) {
          // バトル場、またはワザに必要なエネが足りていないポケモンを優先
          const target = targets.find((sl) => {
            const maxCost = Math.max(0, ...(sl.card.attacks || []).map((a) => Number(a.cost) || 0));
            return sl.energies.length < maxCost;
          }) || side.active || targets[0];
          if (fromDeck) {
            side.deck = side.deck.filter((x) => x.uid !== ene.uid);
            shuffle(side.deck);
          } else {
            side.discard = side.discard.filter((x) => x.uid !== ene.uid);
          }
          target.energies.push(ene);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${target.card.name}に${ene.name}をつけた！`, "trainer");
          const tIdx = side.bench.indexOf(target);
          flashSel = target === side.active ? "#btlAiActive .btl-pkm-card" : (tIdx >= 0 ? '[data-ai-bench="' + tIdx + '"] .btl-pkm-card' : baseSel);
          cutin = {
            badge: "✨ AI：特性発動",
            title: `${card.name}「${abName}」`,
            detail: `${fromDeck ? "山札" : "トラッシュ"}から${target.card.name}に${ene.name}をつけた`,
            card: card,
            accent: "energy",
            duration: 1450
          };
        }
      } else if (eff === "heal30") {
        const hurt = [side.active, ...side.bench].filter((sl) => sl && sl.damage > 0);
        if (hurt.length > 0) {
          hurt.sort((a, b) => b.damage - a.damage);
          const target = hurt[0];
          target.damage = Math.max(0, target.damage - 30);
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」で${target.card.name}のHPを30回復！`, "trainer");
          const tIdx = side.bench.indexOf(target);
          flashSel = target === side.active ? "#btlAiActive .btl-pkm-card" : (tIdx >= 0 ? '[data-ai-bench="' + tIdx + '"] .btl-pkm-card' : baseSel);
          cutin = {
            badge: "✨ AI：特性発動",
            title: `${card.name}「${abName}」`,
            detail: `${target.card.name}のHPを30回復した`,
            card: card,
            accent: "trainer",
            duration: 1400
          };
        }
      } else if (eff === "dmg_opp20") {
        const oppTargets = [G.player.active, ...G.player.bench].filter(Boolean);
        if (oppTargets.length > 0) {
          // きぜつさせられる相手を最優先、なければバトル場
          const target =
            oppTargets.find((sl) => getMaxHp(sl) - sl.damage <= 20) ||
            G.player.active ||
            oppTargets[0];
          target.damage += 20;
          slot.abilityUsedKey = usedKey;
          addLog(`🤖✨ 相手の${card.name}が特性「${abName}」であなたの${target.card.name}に20ダメージ！`, "attack");
          renderBattleArena();
          flashBoardTarget(baseSel);
          await showActionCutin({
            badge: "✨ AI：特性発動",
            title: `${card.name}「${abName}」`,
            detail: `あなたの${target.card.name}に20ダメージ！`,
            card: card,
            accent: "ai",
            duration: 1450
          }, sid);
          if (!alive()) return;

          if (target.damage >= getMaxHp(target)) {
            const prizeTake = Number(target.card.prizeCount) || 1;
            const isPlAct = target === G.player.active;
            if (isPlAct) G.player.active = null;
            else G.player.bench = G.player.bench.filter((x) => x !== target);
            G.player.discard.push(...target.stack, ...target.energies);
            if (target.tool) G.player.discard.push(target.tool);

            let takenCount = 0;
            for (let i = 0; i < prizeTake && side.prizes.length > 0; i++) {
              side.hand.push(side.prizes.shift());
              takenCount++;
            }
            addLog(`💀 あなたの${target.card.name}がきぜつ！相手がサイドを${takenCount}枚取った！`, "ko");
            if (side.prizes.length === 0) {
              renderBattleArena();
              endMatch("ai", "相手がサイドをすべて取り切った…");
              return;
            }
            if (isPlAct) {
              if (G.player.bench.length === 0) {
                renderBattleArena();
                endMatch("ai", "あなたの場にポケモンがいなくなった…");
                return;
              }
              if (G.player.bench.length === 1) {
                G.player.active = G.player.bench.shift();
                addLog(`あなたは${G.player.active.card.name}をバトル場に出した。`, "info");
              } else {
                renderBattleArena();
                await new Promise((resolve) => {
                  openSelectModal("🔄 バトル場に出すポケモンを選択", "特性のダメージできぜつしました。次に出すポケモンを選んでください", G.player.bench.map((b, idx) => ({
                    label: `${b.card.name}（HP ${getMaxHp(b) - b.damage}/${getMaxHp(b)}・エネ${b.energies.length}）`,
                    photoUrl: b.card.photoUrl,
                    card: b.card,
                    onPick: () => {
                      const [picked] = G.player.bench.splice(idx, 1);
                      G.player.active = picked;
                      addLog(`あなたは${picked.card.name}をバトル場に出した。`, "info");
                      resolve();
                    }
                  })), false);
                });
              }
            }
            renderBattleArena();
          }
          continue;
        }
      }

      if (cutin) {
        renderBattleArena();
        flashBoardTarget(flashSel);
        await showActionCutin(cutin, sid);
      }
    }
  }

  /* AI側：ふうせん(-2)・スタジアム(-1)を計算してベンチへにげる判断（カットイン演出つき） */
  async function tryAiRetreat(sid) {
    if (!G || G.phase !== "play" || G.activeSide !== "ai" || G.retreatedThisTurn) return;
    const alive = () => (sid == null || typeof isSessionAlive !== "function" || isSessionAlive(sid)) && G && G.phase === "play";
    const act = G.ai.active;
    if (!act || G.ai.bench.length === 0) return;
    if (act.status && (act.status.special === "asleep" || act.status.special === "paralyzed")) return;

    const cost = getRetreatCost(act);
    if (act.energies.length < cost) return;

    const getBestDmg = (sl) => {
      const usable = (sl.card.attacks || []).filter((a) => getEffectiveEnergyCount(sl) >= (Number(a.cost) || 0));
      return usable.length > 0 ? Math.max(...usable.map((a) => Number(a.damage) || 0)) : -1;
    };

    const actBest = getBestDmg(act);
    const actRemHp = getMaxHp(act) - act.damage;
    const actLowHp = actRemHp <= Math.min(50, Math.floor(getMaxHp(act) * 0.35));

    // ベンチから最も優秀な交代先を探す
    let bestIdx = -1;
    let bestScore = -9999;
    G.ai.bench.forEach((b, idx) => {
      const bBest = getBestDmg(b);
      const bRemHp = getMaxHp(b) - b.damage;
      const score = (bBest >= 0 ? 500 + bBest * 3 : 0) + bRemHp + b.energies.length * 25;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    if (bestIdx < 0) return;

    const cand = G.ai.bench[bestIdx];
    const candBest = getBestDmg(cand);
    const candRemHp = getMaxHp(cand) - cand.damage;

    // にげる条件：①バトル場がワザを打てずベンチが打てる ②HPピンチで0エネ(ふうせん等)または低コストで元気なベンチへ交代できる
    const shouldRetreat =
      (actBest < 0 && candBest >= 0) ||
      (actBest >= 0 && candBest >= actBest + 40 && cost === 0) ||
      (actLowHp && candRemHp >= actRemHp + 40 && (cost === 0 || (cost <= 1 && candBest >= 0)));

    if (!shouldRetreat || !alive()) return;

    const baseRet = Number(act.card.retreat ?? 1);
    for (let i = 0; i < cost; i++) {
      const popped = act.energies.pop();
      if (popped) G.ai.discard.push(popped);
    }
    clearSlotStatus(act);
    const [nextAct] = G.ai.bench.splice(bestIdx, 1);
    G.ai.bench.push(act);
    G.ai.active = nextAct;
    G.retreatedThisTurn = true;

    const reason = cost === 0 ? "（必要エネ0）" : `（エネ${cost}トラッシュ）`;
    const cutinDetail = cost === 0
      ? (baseRet > 0 ? `ふうせん等の効果で必要エネ0（元${baseRet}）になり交代！` : "必要エネ0でベンチと交代！")
      : `エネルギーを${cost}個トラッシュしてバトル場へ交代`;

    addLog(`🤖🏃 相手の${act.card.name}がベンチへ逃げ、${nextAct.card.name}がバトル場に出た！${reason}`, "info");
    renderBattleArena();
    flashBoardTarget("#btlAiActive .btl-pkm-card");
    await showActionCutin({
      badge: "🏃 AI：にげる",
      title: `${act.card.name} → ${nextAct.card.name}`,
      detail: cutinDetail,
      card: nextAct.card,
      accent: "ai",
      duration: 1450
    }, sid);
  }
  /* AI側：新グッズ3種（ポケパッド・ファイトゴング・つりざおMAX）の自動使用 */
  async function runAiExtraGoods(sid) {
    if (!G || G.phase !== "play" || G.activeSide !== "ai") return;
    const alive = () => (sid == null || typeof isSessionAlive !== "function" || isSessionAlive(sid)) && G && G.phase === "play";
    const ai = G.ai;
    const isBasicEne = (c) =>
      c && c.category === "energy" && !/(ボルト|ロック|特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ)/.test(String(c.name || ""));

    let guard = 0;
    while (alive() && guard++ < 8) {
      const card = ai.hand.find((c) => {
        if (c.category !== "goods") return false;
        if (["pokepad", "fight_gong", "rocket_receiver", "bug_catching_set"].includes(c.trainerEffect)) return true;
        if (c.trainerEffect === "max_rod") {
          const recCnt = ai.discard.filter((d) => d.category === "pokemon" || isBasicEne(d)).length;
          const handDry = !ai.hand.some((h) => h.category === "pokemon" || h.category === "energy");
          return recCnt >= 2 || (recCnt >= 1 && handDry);
        }
        if (c.trainerEffect === "secret_box") {
          return ai.hand.length >= 4 && ai.deck.some((d) => ["goods", "tool", "support", "stadium"].includes(d.category));
        }
        if (c.trainerEffect === "tool_scrapper") {
          return [G.player.active, ...G.player.bench].some((sl) => sl && sl.tool);
        }
        if (c.trainerEffect === "sacred_ash") {
          return ai.discard.filter((d) => d.category === "pokemon").length >= 3;
        }
        return false;
      });
      if (!card) break;

      const res = playTrainerCard("ai", card);
      if (!res || !res.ok) break;
      renderBattleArena();
      if (typeof showActionCutin === "function") {
        await showActionCutin({
          badge: "🎒 AI：グッズ使用",
          title: card.name,
          detail: res.summary || card.effectText || "",
          card: card,
          accent: "trainer",
          duration: 1350
        }, sid);
      } else {
        await wait(pace(450));
      }
    }
  }

  /* AI側：ワザ直前のパワープロテイン自動使用（必要な枚数だけ消費・過剰なら温存） */
  async function runAiPowerProtein(sid) {
    if (!G || G.phase !== "play" || G.activeSide !== "ai") return;
    const alive = () => (sid == null || typeof isSessionAlive !== "function" || isSessionAlive(sid)) && G && G.phase === "play";
    const act = G.ai.active;
    const oppAct = G.player.active;
    if (!act || !oppAct || act.card.type !== "闘") return;

    const usable = (act.card.attacks || []).filter((a) => act.energies.length >= (Number(a.cost) || 0) && (Number(a.damage) || 0) > 0);
    if (usable.length === 0) return;

    const bestBase = Math.max(...usable.map((a) => Number(a.damage) || 0));
    const toolDmg = (act.tool && act.tool.trainerEffect === "tool_dmg20") ? 20 : 0;
    const weakMult = (oppAct.card.weakness && oppAct.card.weakness === "闘") ? 2 : 1;
    const oppRemHp = getMaxHp(oppAct) - oppAct.damage;

    let guard = 0;
    while (alive() && guard++ < 4) {
      const curEst = (bestBase + toolDmg + (G.fightingBonusThisTurn || 0)) * weakMult;
      if (curEst >= oppRemHp) break;
      const prot = G.ai.hand.find((c) => c.category === "goods" && c.trainerEffect === "power_protein");
      if (!prot) break;

      const res = playTrainerCard("ai", prot);
      if (!res || !res.ok) break;
      renderBattleArena();
      if (typeof showActionCutin === "function") {
        await showActionCutin({
          badge: "💪 AI：グッズ使用",
          title: prot.name,
          detail: res.summary || prot.effectText || "",
          card: prot,
          accent: "trainer",
          duration: 1350
        }, sid);
      } else {
        await wait(pace(450));
      }
    }
  }
  /* AI側：スタジアムを場に出す判断（1ターン1枚）＆場のスタジアム効果発動（1ターン1回） */
  async function runAiStadium(sid) {
    if (!G || G.phase !== "play" || G.activeSide !== "ai") return;
    const alive = () => (sid == null || typeof isSessionAlive !== "function" || isSessionAlive(sid)) && G && G.phase === "play";
    const ai = G.ai;
    const isBasicLight = (c) =>
      c && c.category === "energy" &&
      (c.type === "雷" || String(c.name || "").includes("雷")) &&
      !String(c.name || "").includes("ボルト");

    // 1. 手札からスタジアムを場に出す（1ターン1枚・場と同名は不可）
    if (G.aiStadiumPlayedTurn !== G.turn) {
      const handSts = ai.hand.filter((c) => c.category === "stadium" && (!G.stadium || G.stadium.name !== c.name));
      if (handSts.length > 0) {
        const aiBoard = [ai.active, ...ai.bench].filter(Boolean);
        const plBoard = [G.player.active, ...G.player.bench].filter(Boolean);
        const discardLightCnt = ai.discard.filter(isBasicLight).length;
        const hasLightPoke = aiBoard.some((sl) => sl.card && sl.card.type === "雷");
        const aiHasColorlessAb = aiBoard.some((sl) => sl.card && (sl.card.type || "無色") === "無色" && String(sl.card.abilityName || "").trim());
        const plHasColorless = plBoard.some((sl) => sl.card && (sl.card.type || "無色") === "無色");
        const plHasColorlessAb = plBoard.some((sl) => sl.card && (sl.card.type || "無色") === "無色" && String(sl.card.abilityName || "").trim());

        let bestSt = null;
        let bestScore = 0;
        for (const st of handSts) {
          const eff = st.trainerEffect || "none";
          let score = 0;
          if (eff === "stadium_levincia" || String(st.name || "").includes("ハッコウシティ")) {
            if (discardLightCnt >= 1) score = 100 + discardLightCnt * 20;
            else if (!G.stadium && hasLightPoke) score = 40;
          } else if (eff === "stadium_lock_colorless" || String(st.name || "").includes("監視塔")) {
            if (!aiHasColorlessAb) {
              if (plHasColorlessAb) score = 95;
              else if (plHasColorless) score = 60;
              else if (G.stadium && G.stadium.trainerEffect !== "stadium_lock_colorless") score = 35;
              else if (!G.stadium) score = 20;
            }
          } else if (eff === "stadium_search_basic") {
            if (ai.bench.length < 5 && ai.deck.some((c) => c.category === "pokemon" && (c.stage || "たね") === "たね")) score = 75;
          } else if (eff === "stadium_draw1") {
            if (ai.deck.length > 0) score = 65;
          } else if (eff === "stadium_heal30") {
            if (ai.active && ai.active.damage > 0) score = 55;
          } else if (eff === "stadium_energy_hand") {
            if (ai.deck.some((c) => c.category === "energy")) score = 70;
            } else if (eff === "stadium_prism_tower" || String(st.name || "").includes("プリズムタワー")) {
            const rocketHandCnt = ai.hand.filter((c) => c.category === "pokemon" && String(c.name || "").includes("ロケット団")).length;
            if (rocketHandCnt >= 2 && ai.deck.length >= 2) score = 85;
            else if (rocketHandCnt >= 1 && ai.hand.length <= 3 && ai.deck.length >= 2) score = 65;
          } else if (eff === "stadium_rocket_factory" || String(st.name || "").includes("ファクトリー")) {
            if (G.rocketSupportUsedThisTurn && ai.deck.length >= 2) score = 95;
            else if (ai.hand.some((c) => c.category === "support" && String(c.name || "").includes("ロケット団"))) score = 75;
          } else if (eff === "stadium_battle_colosseum" || String(st.name || "").includes("バトルコロシアム")) {
            const oppHasMunki = [G.player.active, ...G.player.bench].some((sl) => sl && sl.card && (sl.card.abilityType === "adrena_brain" || String(sl.card.name || "").includes("マシマシラ")));
            if (oppHasMunki) score = 90;
            else if (G.stadium && G.stadium.trainerEffect !== "stadium_battle_colosseum") score = 40;
          } else if (eff === "stadium_festival" || String(st.name || "").includes("お祭り会場")) {
            const hasFestLead = aiBoard.some((sl) => sl.card && (sl.card.abilityType === "festival_lead" || String(sl.card.abilityName || "").includes("お祭りおんど")));
            const actStatus = ai.active && ai.active.status && (ai.active.status.poison || ai.active.status.burn || ai.active.status.special);
            if (hasFestLead || actStatus) score = 90;
          } else if (!G.stadium) {
          } else if (!G.stadium) {
            score = 25;
          }

          // すでにハッコウシティが出ていて今から雷エネ回収できる場合は、別スタジアムで上書きしない
          if (G.stadium && (G.stadium.trainerEffect === "stadium_levincia" || String(G.stadium.name || "").includes("ハッコウシティ")) && !G.stadiumUsedThisTurn && discardLightCnt >= 1) {
            score = 0;
          }

          if (score > bestScore) {
            bestScore = score;
            bestSt = st;
          }
        }

        if (bestSt && alive()) {
          const res = playTrainerCard("ai", bestSt);
          if (res && res.ok) {
            G.aiStadiumPlayedTurn = G.turn;
            renderBattleArena();
            if (typeof showActionCutin === "function") {
              await showActionCutin({
                badge: "🏟️ AI：スタジアム",
                title: bestSt.name,
                detail: res.summary || bestSt.effectText || "スタジアムを場に出した",
                card: bestSt,
                accent: "trainer",
                duration: 1350
              }, sid);
            } else {
              await wait(pace(450));
            }
          }
        }
      }
    }

    if (!alive() || !G.stadium || G.stadiumUsedThisTurn) return;

    // 2. 場に出ているスタジアムの効果を発動（1ターン1回）
    const st = G.stadium;
    const eff = st.trainerEffect || "none";
    let usedDetail = "";

    if (eff === "stadium_levincia" || String(st.name || "").includes("ハッコウシティ")) {
      const picked = [];
      for (let i = 0; i < 2; i++) {
        const ene = ai.discard.find(isBasicLight);
        if (!ene) break;
        ai.discard = ai.discard.filter((x) => x.uid !== ene.uid);
        ai.hand.push(ene);
        picked.push(ene);
      }
      if (picked.length > 0) {
        G.stadiumUsedThisTurn = true;
        usedDetail = `トラッシュから基本雷エネルギーを${picked.length}枚手札に加えた`;
        addLog(`🤖🏟️ 相手がスタジアム「${st.name}」の効果で基本雷エネルギーを${picked.length}枚手札に加えた！`, "trainer");
      }
    } else if (eff === "stadium_draw1") {
      if (ai.deck.length > 0) {
        drawCards(ai, 1);
        G.stadiumUsedThisTurn = true;
        usedDetail = "山札から1枚ドロー";
        addLog(`🤖🏟️ 相手がスタジアム「${st.name}」の効果で1枚ドロー！`, "trainer");
      }
    } else if (eff === "stadium_heal30") {
      if (ai.active && ai.active.damage > 0) {
        ai.active.damage = Math.max(0, ai.active.damage - 30);
        G.stadiumUsedThisTurn = true;
        usedDetail = `${ai.active.card.name}のHPを30回復`;
        addLog(`🤖🏟️ 相手がスタジアム「${st.name}」の効果で${ai.active.card.name}のHPを30回復！`, "trainer");
      }
    } else if (eff === "stadium_search_basic") {
      if (ai.bench.length < 5) {
        const basics = ai.deck.filter((c) => c.category === "pokemon" && (c.stage || "たね") === "たね");
        if (basics.length > 0) {
          basics.sort((a, b) => (Number(b.hp) || 0) - (Number(a.hp) || 0));
          const chosen = basics[0];
          ai.deck = ai.deck.filter((x) => x.uid !== chosen.uid);
          ai.bench.push(createPokemonSlot(chosen, G.turn));
          shuffle(ai.deck);
          G.stadiumUsedThisTurn = true;
          usedDetail = `${chosen.name}をベンチに出した`;
          addLog(`🤖🏟️ 相手がスタジアム「${st.name}」の効果で${chosen.name}をベンチに出した！`, "trainer");
        }
      }
    } else if (eff === "stadium_prism_tower" || String(st.name || "").includes("プリズムタワー")) {
      const rocketPokes = ai.hand.filter((c) => c.category === "pokemon" && String(c.name || "").includes("ロケット団"));
      if (rocketPokes.length > 0 && ai.deck.length > 0) {
        const trashOne = rocketPokes[0];
        ai.hand = ai.hand.filter((x) => x.uid !== trashOne.uid);
        ai.discard.push(trashOne);
        const drawn = drawCards(ai, 2);
        G.stadiumUsedThisTurn = true;
        usedDetail = `${trashOne.name}をトラッシュし${drawn.length}枚ドロー`;
        addLog(`🤖🗼 相手がスタジアム「${st.name}」の効果で${trashOne.name}をトラッシュし${drawn.length}枚ドロー！`, "trainer");
      }
    } else if (eff === "stadium_rocket_factory" || String(st.name || "").includes("ファクトリー")) {
      if (G.rocketSupportUsedThisTurn && ai.deck.length > 0) {
        const drawn = drawCards(ai, 2);
        G.stadiumUsedThisTurn = true;
        usedDetail = `山札から${drawn.length}枚ドロー`;
        addLog(`🤖🏭 相手がスタジアム「${st.name}」の効果で${drawn.length}枚ドロー！`, "trainer");
      }
    } else if (eff === "stadium_energy_hand") {
      const ene = ai.deck.find((c) => c.category === "energy");
      if (ene) {
        ai.deck = ai.deck.filter((x) => x.uid !== ene.uid);
        ai.hand.push(ene);
        shuffle(ai.deck);
        G.stadiumUsedThisTurn = true;
        usedDetail = `${ene.name}を手札に加えた`;
        addLog(`🤖🏟️ 相手がスタジアム「${st.name}」の効果で${ene.name}を手札に加えた！`, "trainer");
      }
    }

    if (usedDetail && alive()) {
      renderBattleArena();
      if (typeof showActionCutin === "function") {
        await showActionCutin({
          badge: "🏟️ AI：スタジアム効果",
          title: st.name,
          detail: usedDetail,
          card: st,
          accent: "trainer",
          duration: 1350
        }, sid);
     } else {
        await wait(pace(450));
      }
    }
  }

  window.openHandZoom = function openHandZoom(idx) {
    if (!G || !G.player || !G.player.hand || G.player.hand.length === 0) return;
    zoomState = {
      mode: "hand",
      idx: Math.max(0, Math.min(G.player.hand.length - 1, Number(idx) || 0)),
      owner: "player",
      list: G.player.hand
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };

  function openSelectZoom(items, idx) {
    if (!items || items.length === 0) return;
    zoomState = {
      mode: "select",
      idx: Math.max(0, Math.min(items.length - 1, idx)),
      owner: "select",
      list: items
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  }
  function closeCardZoom() {
    const el = document.getElementById("btlHandZoomOverlay");
    if (el) el.classList.remove("is-open");
  }

  function stepCardZoom(delta) {
    const len = zoomState.mode === "hand" ? (G?.player?.hand?.length || 0) : zoomState.list.length;
    if (len <= 0) return;
    const next = zoomState.idx + delta;
    if (next < 0 || next >= len) return;
    zoomState.idx = next;
    renderCardZoom();
  }

  function renderCardZoom() {
    if (!G) { closeCardZoom(); return; }

    let card = null;
    let slot = null;
    let fieldEntry = null;
    let totalLen = 0;

    if (zoomState.mode === "hand") {
      totalLen = G.player.hand.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      card = G.player.hand[zoomState.idx];
      document.getElementById("btlHzPos").textContent = `手札 ${zoomState.idx + 1} / ${totalLen}（左右スワイプで切替）`;
    } else if (zoomState.mode === "trash") {
      totalLen = zoomState.list.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      card = zoomState.list[zoomState.idx];
      const ownerLabel = zoomState.owner === "player" ? "あなた" : "AI";
      document.getElementById("btlHzPos").textContent = `🗑️ ${ownerLabel}のトラッシュ（${zoomState.idx + 1} / ${totalLen}）`;
   } else if (zoomState.mode === "stadium") {
      totalLen = 1;
      card = G.stadium;
      if (!card) { closeCardZoom(); return; }
      document.getElementById("btlHzPos").textContent = "🏟️ 場に出ているスタジアム";
    } else if (zoomState.mode === "tool") {
      totalLen = 1;
      card = zoomState.list[0];
      if (!card) { closeCardZoom(); return; }
      document.getElementById("btlHzPos").textContent = "🛠️ ついているどうぐ（グッズ）";
   } else if (zoomState.mode === "select") {
      totalLen = zoomState.list.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      card = zoomState.list[zoomState.idx].card;
      document.getElementById("btlHzPos").textContent = `🔍 カード確認（${zoomState.idx + 1} / ${totalLen}・左右スワイプ可）`;
    } else if (zoomState.mode === "spec") {
      totalLen = zoomState.list.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      const it = zoomState.list[zoomState.idx];
      card = {
        name: it.binder.name,
        photoUrl: it.photoUrl,
        ...it.spec
      };
      document.getElementById("btlHzPos").textContent = `📝 設定カード確認（${zoomState.idx + 1} / ${totalLen}・左右スワイプ可）`;
    } else {
      totalLen = zoomState.list.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      fieldEntry = zoomState.list[zoomState.idx];
      slot = fieldEntry.slot;
      card = slot.card;
      const ownerLabel = zoomState.owner === "player" ? "あなた" : "AI";
      document.getElementById("btlHzPos").textContent = `${ownerLabel}・${fieldEntry.spotLabel}（${zoomState.idx + 1} / ${totalLen}）`;
    }

    document.getElementById("btlHzPrevBtn").style.visibility = zoomState.idx > 0 ? "visible" : "hidden";
    document.getElementById("btlHzNextBtn").style.visibility = zoomState.idx < totalLen - 1 ? "visible" : "hidden";

    const ti = getCardTypeInfo(card);
    const box = document.getElementById("btlHzCardBox");
    box.style.borderColor = ti.color;
    box.innerHTML = card.photoUrl
      ? `<img src="${card.photoUrl}" alt="${esc(card.name)}" />`
      : `<div style="width:100%;height:100%;background:${ti.bg};color:#0f172a;padding:14px;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
           <div style="font-weight:900;font-size:15px;">${esc(card.name)}</div>
           <div style="font-size:52px;margin:auto 0;">${ti.icon}</div>
           <div style="font-weight:800;font-size:12px;color:#475569;">${card.category === "pokemon" ? `${card.stage || "たね"} / HP ${slot ? getMaxHp(slot) : card.hp}` : card.category === "stadium" ? "スタジアム" : esc(card.category)}</div>
         </div>`;

    let infoHtml = `<div style="font-weight:900;font-size:14px;margin-bottom:4px;">${esc(card.name)}</div>`;
    if (slot) {
      const maxHp = getMaxHp(slot);
      const remHp = Math.max(0, maxHp - slot.damage);
      const eneText = slot.energies.length > 0
        ? slot.energies.map((e) => (TYPE_INFO[e.type] || TYPE_INFO["無色"]).icon).join("") + `（${slot.energies.length}個）`
        : "なし";
      const stKeys = getActiveStatusKeys(slot);
      const stHtml = stKeys.length > 0
        ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:5px;">${stKeys.map((k) => `<span style="background:${STATUS_BADGE_META[k].bg};color:#fff;padding:1px 7px;border-radius:99px;font-size:10px;font-weight:900;">${STATUS_BADGE_META[k].label}</span>`).join("")}</div>`
        : "";
      infoHtml += stHtml;
      infoHtml += `<div style="color:#cbd5e1;margin-bottom:4px;">${esc(card.stage || "たね")}・${ti.icon}${esc(card.type || "無色")} ／ 残りHP <b>${remHp}/${maxHp}</b>${slot.damage > 0 ? `（-${slot.damage}）` : ""}</div>`;
      const baseRet = Number(card.retreat ?? 1);
      const curRet = getRetreatCost(slot);
      const retDisp = curRet < baseRet ? `<b style="color:#38bdf8;">${curRet}</b>（元${baseRet}）` : `${curRet}`;
      infoHtml += `<div style="color:#cbd5e1;margin-bottom:4px;">弱点:${esc(card.weakness || "なし")} ／ にげる:${card.retreat ?? 1} ／ サイド:${card.prizeCount || 1}枚</div>`;
      infoHtml += `<div style="color:#e2e8f0;margin-bottom:4px;">🔋 エネ: ${eneText}${slot.tool ? ` ／ 🛠️ ${esc(slot.tool.name)}` : ""}</div>`;
      const atks = card.attacks || [];
      if (atks.length > 0) {
        infoHtml += atks.map((a) => {
          const ready = getEffectiveEnergyCount(slot) >= a.cost;
          return `<div style="background:rgba(255,255,255,0.08);border-radius:8px;padding:4px 7px;margin-top:4px;"><b>${ready ? "✅" : "🔒"} ${esc(a.name)}</b>（エネ${a.cost} ／ <b>${a.damage}</b>ダメ）${a.effect ? `<div style="font-size:10.5px;color:#cbd5e1;">${esc(a.effect)}</div>` : ""}</div>`;
        }).join("");
      }
    } else if (card.category === "pokemon") {
      infoHtml += `<div style="color:#cbd5e1;margin-bottom:4px;">${esc(card.stage || "たね")}・${ti.icon}${esc(card.type || "無色")} ／ HP <b>${card.hp}</b> ／ 弱点:${esc(card.weakness || "なし")} ／ にげる:${card.retreat ?? 1}</div>`;
      const atks = card.attacks || [];
      if (atks.length > 0) {
        infoHtml += atks.map((a) => `<div style="background:rgba(255,255,255,0.08);border-radius:8px;padding:4px 7px;margin-top:4px;"><b>⚔️ ${esc(a.name)}</b>（エネ${a.cost} ／ <b>${a.damage}</b>ダメ）${a.effect ? `<div style="font-size:10.5px;color:#cbd5e1;">${esc(a.effect)}</div>` : ""}</div>`).join("");
      }
    } else if (card.category === "energy") {
      infoHtml += `<div style="color:#cbd5e1;">${ti.icon} エネルギーカード（1ターンに1枚、自分のポケモンにつけられます）</div>`;
    } else if (card.category === "stadium") {
      const effDesc = card.effectText || "場に出ているスタジアムカード（効果は🛠️手動メニュー等で反映できます）";
      infoHtml += `<div style="color:#a7f3d0;margin-bottom:4px;">🏟️ スタジアム</div>`;
      infoHtml += `<div style="color:#e2e8f0;">${esc(effDesc)}</div>`;
    } else {
      const effDesc = card.effectText || TRAINER_EFFECT_LABELS[card.trainerEffect] || "トレーナーズカード";
      infoHtml += `<div style="color:#e2e8f0;">${esc(effDesc)}</div>`;
    }
    document.getElementById("btlHzInfo").innerHTML = infoHtml;

   const actionsEl = document.getElementById("btlHzActions");
    if (zoomState.mode === "hand") {
      const getHandActionMeta = window.getHandActionMeta || function (c) {
        if (!G || !c) return { disabled: true, label: "使用不可" };
        const boardSlots = [G.player.active, ...G.player.bench].filter(Boolean);

        if (G.phase === "setup") {
          if (c.category === "pokemon" && getNormalizedStage(c) === "たね") {
            if (!G.player.active) return { disabled: false, label: "⚔️ バトル場に出す" };
            if (G.player.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
            return { disabled: true, label: "ベンチがいっぱいです" };
          }
          return { disabled: true, label: "初期配置はたねポケモンのみ" };
        }

        if (G.phase !== "play" || G.activeSide !== "player" || aiBusy) {
          return { disabled: true, label: "相手の番・処理中は使用不可" };
        }

       if (c.category === "pokemon") {
          const stg = getNormalizedStage(c);
          if (stg === "たね") {
            if (!G.player.active) return { disabled: false, label: "⚔️ バトル場に出す" };
            if (G.player.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
            return { disabled: true, label: "ベンチがいっぱいです" };
          }
          if (G.turn <= 2) return { disabled: true, label: "最初のターンは進化できません" };
          if (!boardSlots.some((sl) => canEvolveOnto(c, sl, G.turn))) {
            return { disabled: true, label: "進化できるポケモンがいません" };
          }
          return { disabled: false, label: `✨ ${stg}に進化させる` };
        }

        if (c.category === "energy") {
          if (G.energyAttachedThisTurn) return { disabled: true, label: "この番はすでにエネルギーをつけました" };
          if (boardSlots.length === 0) return { disabled: true, label: "場にポケモンがいません" };
          return { disabled: false, label: "⚡ ポケモンにつける" };
        }

        if (c.category === "support") {
          if (G.turn === 1 && G.firstSide === "player") return { disabled: true, label: "先攻1ターン目はサポート不可" };
          if (G.supporterUsedThisTurn) return { disabled: true, label: "この番はすでにサポートを使いました" };
          return { disabled: false, label: "🧑 サポートを使う" };
        }

        if (c.category === "goods") {
          return { disabled: false, label: "🎒 グッズを使う" };
        }

        if (c.category === "tool") {
          if (!boardSlots.some((sl) => !sl.tool)) return { disabled: true, label: "どうぐをつけられるポケモンがいません" };
          return { disabled: false, label: "🛠️ ポケモンにつける" };
        }

       if (c.category === "stadium") {
          if (G.stadiumPlayedThisTurn) return { disabled: true, label: "この番はすでにスタジアムを出しました" };
          return { disabled: false, label: G.stadium ? "🏟️ スタジアムを貼り替える" : "🏟️ スタジアムを場に出す" };
        }
        return { disabled: false, label: "カードを使う" };
      };

      const act = getHandActionMeta(card);
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzUseBtn" class="btl-act-btn is-primary" style="flex:2;" type="button" ${act.disabled ? "disabled" : ""}>${esc(act.label)}</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzUseBtn").onclick = () => {
        closeCardZoom();
        executePlayerHandCard(card.uid);
      };
    } else if (zoomState.mode === "field" && zoomState.owner === "player" && G.phase === "setup") {
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzReturnBtn" class="btl-act-btn is-end" style="flex:1.6;" type="button">↩️ 手札に戻す</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzReturnBtn").onclick = () => {
        if (fieldEntry.isActive) { G.player.hand.push(slot.card); G.player.active = null; }
        else { G.player.hand.push(slot.card); G.player.bench.splice(fieldEntry.benchIdx, 1); }
        closeCardZoom();
        renderBattleArena();
      };
    } else if (zoomState.mode === "field" && zoomState.owner === "player" && fieldEntry.isActive && G.phase === "play" && G.activeSide === "player" && !aiBusy) {
      const canAtk = !(G.turn === 1 && G.firstSide === "player");
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzRetreatBtn" class="btl-act-btn" type="button" ${G.player.bench.length === 0 || G.retreatedThisTurn ? "disabled" : ""}>🏃 にげる</button>
        <button id="btlHzAttackBtn" class="btl-act-btn is-attack" style="flex:1.4;" type="button" ${canAtk ? "" : "disabled"}>⚔️ ワザ</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzRetreatBtn").onclick = () => { closeCardZoom(); openRetreatPicker(); };
      document.getElementById("btlHzAttackBtn").onclick = () => { closeCardZoom(); openAttackPicker(); };
    } else if (zoomState.mode === "select") {
      const selEntry = zoomState.list[zoomState.idx];
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">一覧に戻る</button>
        <button id="btlHzPickBtn" class="btl-act-btn is-primary" style="flex:1.8;" type="button" ${selEntry && !selEntry.disabled ? "" : "disabled"}>✅ このカードを選ぶ</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzPickBtn").onclick = () => {
        closeCardZoom();
        const selOv = document.getElementById("btlSelectModal");
        if (selOv) selOv.classList.remove("is-open");
        if (selEntry && selEntry.onPick) selEntry.onPick();
      };
   } else if (zoomState.mode === "stadium") {
      const stEff = card.trainerEffect || "none";
     const isPassive = ["stadium_hp30", "stadium_dmg20", "stadium_retreat_minus1", "stadium_battle_colosseum", "stadium_festival"].includes(stEff);
      const canUseNow = G.phase === "play" && G.activeSide === "player" && !aiBusy && !G.stadiumUsedThisTurn;
      if (isPassive) {
        actionsEl.innerHTML = `
          <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
          <button class="btl-act-btn" style="flex:1.8;" type="button" disabled>✨ 場にある間ずっと自動適用中</button>
        `;
        document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      } else {
        const btnLabel = G.stadiumUsedThisTurn
          ? "この番は使用済み"
          : (canUseNow ? "🏟️ この効果を使う" : "自分の番に使用できます");
        actionsEl.innerHTML = `
          <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
          <button id="btlHzUseStadiumBtn" class="btl-act-btn is-primary" style="flex:1.8;" type="button" ${canUseNow ? "" : "disabled"}>${btnLabel}</button>
        `;
        document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
        document.getElementById("btlHzUseStadiumBtn").onclick = () => {
          closeCardZoom();
          useStadiumEffect("player");
        };
      }
    } else {
      actionsEl.innerHTML = `<button id="btlHzCloseBtn" class="btl-act-btn" type="button" style="flex:1;">閉じる</button>`;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
    }
    let toolBox = document.getElementById("btlHzToolBox");
    if (!toolBox && actionsEl && actionsEl.parentNode) {
      toolBox = document.createElement("div");
      toolBox.id = "btlHzToolBox";
      toolBox.className = "btl-hz-tool-box";
      actionsEl.parentNode.insertBefore(toolBox, actionsEl);
    }
   const findBoardSlotByCard = window.findBoardSlotByCard || function (targetCard) {
      if (!G || !targetCard) return null;
      const allSlots = [
        G.player && G.player.active,
        ...(G.player && G.player.bench ? G.player.bench : []),
        G.ai && G.ai.active,
        ...(G.ai && G.ai.bench ? G.ai.bench : [])
      ].filter(Boolean);
      return allSlots.find((sl) => sl.card && (sl.card.uid === targetCard.uid || sl.card === targetCard)) || null;
    };

    if (toolBox) {
      const boardSlot = (zoomState.mode !== "hand" && zoomState.mode !== "stadium" && zoomState.mode !== "select" && zoomState.mode !== "tool")
        ? findBoardSlotByCard(card)
        : null;
      if (boardSlot && boardSlot.tool) {
        const tl = boardSlot.tool;
        toolBox.style.display = "flex";
        toolBox.innerHTML = `
          ${tl.photoUrl ? `<img src="${tl.photoUrl}" class="btl-hz-tool-thumb" alt="" />` : `<div class="btl-hz-tool-icon">🛠️</div>`}
          <div class="btl-hz-tool-info">
            <div class="btl-hz-tool-name">🛠️ ${esc(tl.name)}</div>
            <div class="btl-hz-tool-eff">${esc(getToolEffectSummary(tl))}</div>
          </div>
          <button type="button" id="btlHzOpenToolBtn" class="btl-hz-tool-btn">🔍 拡大</button>
        `;
        document.getElementById("btlHzOpenToolBtn").onclick = () => openToolZoom(tl);
      } else if (zoomState.mode === "tool" && card) {
        toolBox.style.display = "flex";
        toolBox.innerHTML = `
          <div class="btl-hz-tool-info">
            <div class="btl-hz-tool-name">🛠️ ${esc(card.name)} の効果</div>
            <div class="btl-hz-tool-eff">${esc(getToolEffectSummary(card))}</div>
          </div>
        `;
      } else {
        toolBox.style.display = "none";
        toolBox.innerHTML = "";
      }
    }
    let abBox = document.getElementById("btlHzAbilityBox");
    if (!abBox && actionsEl && actionsEl.parentNode) {
      abBox = document.createElement("div");
      abBox.id = "btlHzAbilityBox";
      abBox.className = "btl-hz-ab-box";
      actionsEl.parentNode.insertBefore(abBox, actionsEl);
    }
    if (abBox) {
      const abSlot = (zoomState.mode !== "hand" && zoomState.mode !== "stadium" && zoomState.mode !== "select" && zoomState.mode !== "tool")
        ? findBoardSlotByCard(card)
        : null;
      const abName = card ? String(card.abilityName || "").trim() : "";
      if (abSlot && abName) {
        const isMine = G.player.active === abSlot || G.player.bench.includes(abSlot);
        const usedKey = `${G.turn}:${card.uid}`;
        const alreadyUsed = abSlot.abilityUsedKey === usedKey;
        const canUseNow = isMine && G.phase === "play" && G.activeSide === "player" && !aiBusy && !alreadyUsed;
        const abDesc = String(card.abilityText || "").trim()
          || (card.abilityType && ABILITY_EFFECT_LABELS[card.abilityType])
          || "特性テキスト未登録";

        abBox.style.display = "flex";
        abBox.innerHTML = `
          <div class="btl-hz-ab-info">
            <div class="btl-hz-ab-name">✨ 特性：${esc(abName)}</div>
            <div class="btl-hz-ab-eff">${esc(abDesc)}</div>
          </div>
          ${isMine ? `<button type="button" id="btlHzUseAbBtn" class="btl-hz-ab-btn" ${canUseNow ? "" : "disabled"}>${alreadyUsed ? "使用済み" : "✨ 使う"}</button>` : ""}
        `;
        if (isMine) {
          document.getElementById("btlHzUseAbBtn").onclick = () => {
            closeCardZoom();
            usePokemonAbility(abSlot);
          };
        }
      } else {
        abBox.style.display = "none";
        abBox.innerHTML = "";
      }
    }
  }

 /* カードの進化段階を正規化（stage未入力でもevolvesFromがあれば進化扱い） */
  function getNormalizedStage(card) {
    if (!card || card.category !== "pokemon") return "";
    const raw = String(card.stage || card.evoStage || "").trim();
    if (/2進化|２進化/.test(raw)) return "2進化";
    if (/1進化|１進化|VMAX|VSTAR|M進化|メガ進化|BREAK|復元/i.test(raw)) return "1進化";
    if (raw === "たね" || raw === "たねポケモン") return "たね";
    if (String(card.evolvesFrom || "").trim()) return "1進化";
    if (/(VMAX|VSTAR)/i.test(String(card.name || ""))) return "1進化";
    return raw || "たね";
  }

  /* ================= プレイヤー操作ハンドラ ================= */
  function executePlayerHandCard(cardUid) {
    if (!G || aiBusy) return;
    const card = G.player.hand.find((c) => c.uid === cardUid);
    if (!card) return;

    const stage = getNormalizedStage(card);

    if (G.phase === "setup") {
      if (card.category !== "pokemon" || stage !== "たね") {
        return toast("初期配置では「たねポケモン」だけを出せます");
      }
      if (!G.player.active) {
        G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
        G.player.active = createPokemonSlot(card, 0);
        addLog(`バトル場に${card.name}を配置した。`, "info");
      } else if (G.player.bench.length < 5) {
        G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
        G.player.bench.push(createPokemonSlot(card, 0));
        addLog(`ベンチに${card.name}を配置した。`, "info");
      } else {
        toast("ベンチがいっぱいです（最大5匹）");
      }
      renderBattleArena();
      return;
    }

    if (G.phase !== "play" || G.activeSide !== "player") return toast("相手の番です");

    if (card.category === "pokemon" && stage === "たね") {
      if (G.player.bench.length >= 5) return toast("ベンチがいっぱいです（最大5匹）");
      G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
      G.player.bench.push(createPokemonSlot(card, G.turn));
      addLog(`あなたがベンチに${card.name}を出した。`, "info");
      G.selectedHandUid = null;
      renderBattleArena();
      return;
    }

   if (card.category === "goods" || card.category === "support" || card.category === "stadium") {
      window.playTrainerCard("player", card, () => renderBattleArena());
      renderBattleArena();
      return;
    }

    if (card.category === "pokemon" && stage !== "たね") {
      if (G.turn <= 2) {
        return toast("お互いの最初のターンは進化できません");
      }
      const boardSlots = [G.player.active, ...G.player.bench].filter(Boolean);
      const canEvolveAny = boardSlots.some((sl) => canEvolveOnto(card, sl, G.turn));
      if (!canEvolveAny) {
        const fromText = card.evolvesFrom ? `（${card.evolvesFrom}）` : "";
        return toast(`進化できるポケモン${fromText}が場にいません`);
      }
    }

    if (card.category === "energy" && G.energyAttachedThisTurn) {
      return toast("エネルギーは1ターンに1枚までです");
    }
    G.selectedHandUid = card.uid;
    const msg = card.category === "energy"
      ? `🔋 「${card.name}」をつける自分のポケモンをタップしてください`
      : card.category === "tool"
        ? `🛠️ 「${card.name}」をつける自分のポケモンをタップしてください`
        : `✨ 「${card.name}」に進化させる自分のポケモンをタップしてください`;
    toast(msg);
    renderBattleArena();
  }

  function canEvolveOnto(evoCard, targetSlot, currentTurn) {
    if (!evoCard || evoCard.category !== "pokemon" || !targetSlot || !targetSlot.card) return false;
    if (currentTurn <= 2) return false;
    if (targetSlot.playedTurn >= currentTurn) return false;
    const targetStage = getNormalizedStage(targetSlot.card);
    const evoStage = getNormalizedStage(evoCard);
    if (evoStage === "たね") return false;

    const from = norm(evoCard.evolvesFrom || "");
    const tName = norm(targetSlot.card.name || "");
    if (from) {
      return tName === from || tName.includes(from) || from.includes(tName);
    }
    if (evoStage === "1進化" && targetStage === "たね") return true;
    if (evoStage === "2進化" && targetStage === "1進化") return true;
    return false;
  }

  var openFieldZoom = typeof openFieldZoom === "function" ? openFieldZoom : function openFieldZoom(arg1, arg2, arg3) {
    if (!G) return;
    let owner = "player";
    let targetSlot = null;

    if (arg1 === "player" || arg1 === "ai") {
      owner = arg1;
      const side = G[owner];
      if (!side) return;
      if (typeof arg2 === "boolean") {
        targetSlot = arg2 ? side.active : side.bench[Number(arg3) || 0];
      } else if (typeof arg2 === "number") {
        const flat = [side.active, ...side.bench].filter(Boolean);
        targetSlot = flat[arg2] || null;
      } else if (arg2 && typeof arg2 === "object") {
        targetSlot = arg2;
      }
    } else if (arg1 && typeof arg1 === "object") {
      targetSlot = arg1;
      owner = (G.ai && (G.ai.active === targetSlot || (G.ai.bench || []).includes(targetSlot))) ? "ai" : "player";
    }

    const side = G[owner];
    if (!side) return;
    const list = [];
    if (side.active) list.push({ isActive: true, benchIdx: -1, slot: side.active });
    (side.bench || []).forEach((sl, bi) => {
      if (sl) list.push({ isActive: false, benchIdx: bi, slot: sl });
    });
    if (list.length === 0) return;

    let idx = targetSlot ? list.findIndex((e) => e.slot === targetSlot) : 0;
    if (idx < 0) idx = 0;

    zoomState = {
      mode: "field",
      idx,
      owner,
      list
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };
  window.openFieldZoom = openFieldZoom;

  var openStadiumZoom = typeof openStadiumZoom === "function" ? openStadiumZoom : function openStadiumZoom() {
    if (!G || !G.stadium) return;
    zoomState = {
      mode: "stadium",
      idx: 0,
      owner: "stadium",
      list: [G.stadium]
    };
    renderCardZoom();
    document.getElementById("btlHandZoomOverlay").classList.add("is-open");
  };
 window.openStadiumZoom = openStadiumZoom;

  function onPlayerSlotTap(isActive, benchIdx) {
    if (!G) return;
    const slot = isActive ? G.player.active : G.player.bench[benchIdx];
    if (!slot) return;

    if (!aiBusy && G.phase === "play" && G.activeSide === "player" && G.selectedHandUid) {
      const card = G.player.hand.find((c) => c.uid === G.selectedHandUid);
      if (card) {
        if (card.category === "energy") {
          if (G.energyAttachedThisTurn) return toast("エネルギーは1ターンに1枚までです");
          G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
          slot.energies.push(card);
          G.energyAttachedThisTurn = true;
          G.selectedHandUid = null;
          addLog(`🔋 ${slot.card.name}に${card.name}をつけた。`, "info");
          renderBattleArena();
          flashBoardTarget(isActive ? "#btlPlActive .btl-pkm-card" : `[data-pl-bench="${benchIdx}"] .btl-pkm-card`);
          return;
        }
        if (card.category === "tool") {
          if (slot.tool) return toast("すでにポケモンのどうぐが付いています");
          G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
          slot.tool = card;
          G.selectedHandUid = null;
          addLog(`🛠️ ${slot.card.name}に「${card.name}」をつけた！`, "trainer");
          renderBattleArena();
          flashBoardTarget(isActive ? "#btlPlActive .btl-pkm-card" : `[data-pl-bench="${benchIdx}"] .btl-pkm-card`);
          return;
        }
        if (card.category === "pokemon") {
          if (!canEvolveOnto(card, slot, G.turn)) {
            return toast(`このポケモンには進化できません（必要進化元: ${card.evolvesFrom || "前の段階"}／出した番・1ターン目は進化不可）`);
          }
          G.player.hand = G.player.hand.filter((c) => c.uid !== card.uid);
          const prevName = slot.card.name;
          slot.stack.push(card);
          slot.card = card;
          slot.playedTurn = G.turn;
          clearSlotStatus(slot);
          G.selectedHandUid = null;
          addLog(`✨ ${prevName}が${card.name}に進化した！`, "important");
          renderBattleArena();
          flashBoardTarget(isActive ? "#btlPlActive .btl-pkm-card" : `[data-pl-bench="${benchIdx}"] .btl-pkm-card`);
          return;
        }
      }
    }

    openFieldZoom(slot, "player");
  }

  function openAttackPicker(forceManual = false) {
    if (!G || G.phase !== "play" || G.activeSide !== "player" || aiBusy) return;
    if (!G.player.active) return;
    if (G.turn === 1 && G.firstSide === "player") return toast("先攻1ターン目はワザを使えません");
    if (G.player.active.status && (G.player.active.status.special === "asleep" || G.player.active.status.special === "paralyzed")) {
      const stName = G.player.active.status.special === "asleep" ? "ねむり" : "マヒ";
      return toast(`${stName}状態のためワザを使えません（🛠️手動メニューから解除できます）`);
    }

    const sl = G.player.active;
    const atks = sl.card.attacks || [];
    if (atks.length === 0) return toast("このポケモンにワザが登録されていません");

   const opts = atks.map((a, idx) => {
      const lockedByRecoil = sl.cantAttackTurn === G.turn && (!sl.cantAttackName || sl.cantAttackName === a.name);
      const ok = !lockedByRecoil && getEffectiveEnergyCount(sl) >= a.cost;
      const isManual = forceManual || needsManualAttackEffect(a);
      return {
        label: `${ok ? "✅" : "🔒"} ${a.name}（必要エネ${a.cost} ／ ${a.damage}ダメ）${lockedByRecoil ? "【🚫この番使用不可】" : (isManual ? "【🛠️効果手動】" : "")}${a.effect ? ` — ${a.effect}` : ""}`,
        disabled: !ok,
        onPick: () => performAttack("player", idx, forceManual)
      };
    });

    opts.push({
      label: forceManual
        ? "🛠️ 効果を手動で選ぶモード：ON（タップでOFF）"
        : "🛠️ 効果を手動で選ぶモード：OFF（未登録ワザはタップでON）",
      onPick: () => openAttackPicker(!forceManual)
    });

    openSelectModal(`⚔️ ${sl.card.name}のワザ`, `ついているエネルギー：${sl.energies.length}個`, opts, true);
  }

  function openRetreatPicker() {
    if (!G || G.phase !== "play" || G.activeSide !== "player" || aiBusy) return;
    if (G.retreatedThisTurn) return toast("にげるは1ターンに1回までです");
    if (!G.player.active || G.player.bench.length === 0) return toast("入れ替えるベンチポケモンがいません");
    if (G.player.active.status && (G.player.active.status.special === "asleep" || G.player.active.status.special === "paralyzed")) {
      const stName = G.player.active.status.special === "asleep" ? "ねむり" : "マヒ";
      return toast(`${stName}状態のため逃げられません（いれかえ系グッズか🛠️手動で対応）`);
    }

    const activeSlot = G.player.active;
    const cost = getRetreatCost(activeSlot);
    if (activeSlot.energies.length < cost) return toast(`にげるエネルギーが足りません（必要 ${cost}個）`);
    const executeRetreat = (benchIndex, chosenEnergyUids) => {
      chosenEnergyUids.forEach((uid) => {
        const eIdx = activeSlot.energies.findIndex((e) => e.uid === uid);
        if (eIdx >= 0) G.player.discard.push(activeSlot.energies.splice(eIdx, 1)[0]);
      });
      clearSlotStatus(activeSlot);
      const nextAct = G.player.bench.splice(benchIndex, 1)[0];
      G.player.bench.push(activeSlot);
      G.player.active = nextAct;
      G.retreatedThisTurn = true;
      addLog(`🏃 にげる！${nextAct.card.name}をバトル場に出した。`, "info");
      renderBattleArena();
    };

    const pickRetreatEnergies = (benchIndex, pickedUids) => {
      const left = cost - pickedUids.length;
      if (left <= 0) {
        executeRetreat(benchIndex, pickedUids);
        return;
      }
      const remainingEnergies = activeSlot.energies.filter((e) => !pickedUids.includes(e.uid));
      openSelectModal(`🔋 トラッシュするエネを選択（残り${left}個）`, `${activeSlot.card.name}から外すエネルギーを選んでください`, remainingEnergies.map((e) => {
        const ti = TYPE_INFO[e.type] || TYPE_INFO["無色"];
        return {
          label: `${ti.icon} ${e.name}`,
          photoUrl: e.photoUrl,
          onPick: () => pickRetreatEnergies(benchIndex, [...pickedUids, e.uid])
        };
      }), true);
    };

    openSelectModal("🏃 にげる（ベンチ選択）", `エネルギーを${cost}個トラッシュして交代します`, G.player.bench.map((sl, i) => ({
      label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
      photoUrl: sl.card.photoUrl,
      onPick: () => {
        if (cost === 0) {
          executeRetreat(i, []);
          return;
        }
        if (activeSlot.energies.length === cost) {
          const autoUids = activeSlot.energies.map((e) => e.uid);
          executeRetreat(i, autoUids);
        } else {
          pickRetreatEnergies(i, []);
        }
      }
    })), true);
  }

  function openStatusToggleMenu(targetSideKey) {
    const side = G[targetSideKey];
    if (!side || !side.active) return toast("バトル場にポケモンがいません");
    const sl = side.active;
    if (!sl.status) clearSlotStatus(sl);
    const s = sl.status;

    const togglePoison = () => {
      s.poison = !s.poison;
      addLog(`☠️ 手動：${side.name}の${sl.card.name}を${s.poison ? "どく状態にした" : "どく解除"}`, "info");
      renderBattleArena();
    };
    const toggleBurn = () => {
      s.burn = !s.burn;
      addLog(`🔥 手動：${side.name}の${sl.card.name}を${s.burn ? "やけど状態にした" : "やけど解除"}`, "info");
      renderBattleArena();
    };
    const toggleSpecial = (key, nameJp) => {
      s.special = s.special === key ? null : key;
      addLog(`✨ 手動：${side.name}の${sl.card.name}を${s.special === key ? `${nameJp}状態にした` : `${nameJp}解除`}`, "info");
      renderBattleArena();
    };

    openSelectModal(`⚡ 特殊状態（${side.name}・${sl.card.name}）`, "タップでON/OFFを切り替えられます（ねむり/マヒ/こんらんは1つのみ有効）", [
      { label: `${s.poison ? "✅" : "⬜"} ☠️ どく（番の終わりに10ダメ）`, onPick: togglePoison },
      { label: `${s.burn ? "✅" : "⬜"} 🔥 やけど（番の終わりに20ダメ＋コイン）`, onPick: toggleBurn },
      { label: `${s.special === "asleep" ? "✅" : "⬜"} 💤 ねむり（ワザ・にげる不可）`, onPick: () => toggleSpecial("asleep", "ねむり") },
      { label: `${s.special === "paralyzed" ? "✅" : "⬜"} ⚡ マヒ（ワザ・にげる不可・次番終了で回復）`, onPick: () => toggleSpecial("paralyzed", "マヒ") },
      { label: `${s.special === "confused" ? "✅" : "⬜"} 💫 こんらん（ワザ時にコイン判定）`, onPick: () => toggleSpecial("confused", "こんらん") },
      { label: "✨ 特殊状態をすべて回復", onPick: () => { clearSlotStatus(sl); addLog(`✨ 手動：${side.name}の${sl.card.name}の特殊状態を全回復`, "info"); renderBattleArena(); } }
    ], true);
  }

  function openManualAssistMenu() {
    if (!G || G.phase !== "play" || aiBusy) return;
    openSelectModal("🛠️ 手動補助（コイン・特殊状態・特性用）", "未自動化のワザ判定や特性を手動で反映できます", [
      {
        label: "🪙 コイントスを投げる（表 / 裏）",
        onPick: async () => {
          const isHeads = await playUtilityCoinFlip("コイントス");
          addLog(`🪙 コイントス結果：${isHeads ? "✨ 表（オモテ）！" : "🔮 裏（ウラ）！"}`, "important");
          renderBattleArena();
        }
      },
      { label: "⚡ 相手バトル場の特殊状態（どく・やけど・マヒ等）", onPick: () => openStatusToggleMenu("ai") },
      { label: "⚡ 自分バトル場の特殊状態（どく・やけど・マヒ等）", onPick: () => openStatusToggleMenu("player") },
      { label: "💥 相手バトル場に +10 ダメカン", onPick: () => { if (G.ai.active) { G.ai.active.damage += 10; addLog("🛠️ 手動：相手バトル場に10ダメージ", "info"); renderBattleArena(); } } },
      { label: "💚 相手バトル場のダメカン -10", onPick: () => { if (G.ai.active) { G.ai.active.damage = Math.max(0, G.ai.active.damage - 10); renderBattleArena(); } } },
      { label: "💚 自分バトル場のHPを +30 回復", onPick: () => { if (G.player.active) { G.player.active.damage = Math.max(0, G.player.active.damage - 30); addLog("🛠️ 手動：自分バトル場を30回復", "info"); renderBattleArena(); } } },
      { label: "🃏 自分の山札から1枚ドロー", onPick: () => { const [d] = drawCards(G.player, 1); if (d) addLog(`🛠️ 手動ドロー：${d.name}`, "info"); renderBattleArena(); } },
      { label: "🔍 自分の山札を見て1枚手札に加える", onPick: () => {
        const uMap = new Map();
        G.player.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        openSelectModal("山札から1枚選択", "手札に加えるカードを選択（自動でシャッフルされます）", [...uMap.values()].map((c) => ({
          label: c.name,
          photoUrl: c.photoUrl,
          onPick: () => {
            const real = G.player.deck.find((x) => x.name === c.name);
            if (real) { G.player.deck = G.player.deck.filter((x) => x.uid !== real.uid); G.player.hand.push(real); shuffle(G.player.deck); addLog(`🛠️ 手動サーチ：${real.name}`, "info"); renderBattleArena(); }
         enqueuePlayerHandShowcase([real], "🔍 山札から手札へ！");
          }
        })), true);
      } }
    ], true);
  }

  /* ================= UI描画：バトル盤面 ================= */
  function renderEnergyOrbs(energies) {
    if (!energies || energies.length === 0) return "";
    return `<div class="btl-orbs">${energies.slice(0, 6).map((e) => {
      const ti = TYPE_INFO[e.type] || TYPE_INFO["無色"];
      return `<span class="btl-orb" style="background:${ti.color};" title="${esc(e.name)}">${ti.icon}</span>`;
    }).join("")}${energies.length > 6 ? `<span class="btl-orb-more">+${energies.length - 6}</span>` : ""}</div>`;
  }

  function renderStatusBadgesHtml(slot, isBench) {
    if (isBench) return "";
    const keys = getActiveStatusKeys(slot);
    if (keys.length === 0) return "";
    return `<div class="btl-status-stack">${keys.map((k) => `<span class="btl-status-pill" style="background:${STATUS_BADGE_META[k].bg};">${STATUS_BADGE_META[k].label}</span>`).join("")}</div>`;
  }

  function renderFieldCardHtml(slot, isBench, isHighlight, isFaceDown = false, isRevealAnim = false) {
    if (!slot) return `<div class="btl-slot-empty">${isBench ? "ベンチ" : "バトル場"}</div>`;
    if (isFaceDown) {
      return `
        <div class="btl-pkm-card${isBench ? " is-bench" : " is-active-spot"} is-face-down">
          <div class="btl-card-back-inner">
            <div class="btl-card-back-ball"></div>
            ${isBench ? "" : `<div class="btl-card-back-txt">SET</div>`}
          </div>
        </div>
      `;
    }
    const c = slot.card;
    const maxHp = getMaxHp(slot);
    const remHp = Math.max(0, maxHp - slot.damage);
    const pct = Math.max(0, Math.min(100, Math.round((remHp / maxHp) * 100)));
    const hpColor = pct > 50 ? "#22c55e" : pct > 25 ? "#f59e0b" : "#ef4444";
    const ti = TYPE_INFO[c.type] || TYPE_INFO["無色"];

    return `
      <div class="btl-pkm-card${isBench ? " is-bench" : " is-active-spot"}${isHighlight ? " is-target-glow" : ""}${isRevealAnim ? " is-fx-reveal" : ""}" style="border-color:${ti.color};">
        ${c.photoUrl
          ? `<img class="btl-pkm-img" src="${c.photoUrl}" alt="${esc(c.name)}" />`
          : `<div class="btl-pkm-fallback" style="background:${ti.bg};">
               <div class="btl-fb-name">${esc(c.name)}</div>
               <div class="btl-fb-icon">${ti.icon}</div>
             </div>`}
        <div class="btl-hp-badge">
          <div class="btl-hp-text">${remHp}/${maxHp}</div>
          <div class="btl-hp-bar"><div class="btl-hp-fill" style="width:${pct}%;background:${hpColor};"></div></div>
        </div>
        ${slot.damage > 0 ? `<div class="btl-dmg-chip">-${slot.damage}</div>` : ""}
        ${slot.tool ? `<div class="btl-tool-chip">🛠️</div>` : ""}
        ${renderStatusBadgesHtml(slot, isBench)}
        ${renderEnergyOrbs(slot.energies)}
      </div>
    `;
  }

  function renderBattleArena() {
    if (!G) return;
    const turnBadge = document.getElementById("btlTurnBadge");
    if (turnBadge) {
      turnBadge.textContent = G.phase === "setup"
        ? `初期配置（${G.firstSide === "player" ? "先攻" : "後攻"}）`
        : G.phase === "over"
          ? (G.winner === "player" ? "🏆 WIN!" : "💀 LOSE")
          : `T${G.turn} ${G.activeSide === "player" ? "あなたの番" : "AIの番..."}`;
      turnBadge.className = `btl-turn-pill ${G.activeSide === "player" ? "is-player" : "is-ai"}`;
    }

    const spdBtn = document.getElementById("btlSpeedBtn");
    if (spdBtn) {
      spdBtn.textContent = aiSpeedMode === "superslow" ? "🐌 超ゆっくり" : aiSpeedMode === "slow" ? "🐢 ゆっくり" : "🐇 標準";
    }

    const aiStatsEl = document.getElementById("btlAiStats");
    aiStatsEl.innerHTML = `
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🤖 ${esc(G.ai.deckName.slice(0, 11))}</span>
      <span style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
        <span>サイド<b>${G.ai.prizes.length}</b> 手<b>${G.ai.hand.length}</b> 山<b>${G.ai.deck.length}</b></span>
        <button id="btlAiTrashBtn" class="btl-trash-mini-btn" type="button">🗑️${G.ai.discard.length}</button>
      </span>
    `;
    aiStatsEl.querySelector("#btlAiTrashBtn").addEventListener("click", () => openTrashModal("ai"));

    const hideAiField = G.phase === "setup" && !G.aiRevealed;
    const revealAiAnim = Boolean(G.aiRevealAnim);

    const aiBenchEl = document.getElementById("btlAiBench");
    aiBenchEl.innerHTML = Array.from({ length: 5 }).map((_, i) => `<div class="btl-bench-cell" data-ai-bench="${i}">${renderFieldCardHtml(G.ai.bench[i] || null, true, false, hideAiField, revealAiAnim)}</div>`).join("");
    aiBenchEl.querySelectorAll("[data-ai-bench]").forEach((el) => {
      const idx = Number(el.dataset.aiBench);
      if (G.ai.bench[idx]) {
        el.addEventListener("click", () => {
          if (hideAiField) return toast("対戦スタート後に相手カードが公開されます");
          openFieldZoom(G.ai.bench[idx], "ai");
        });
      }
    });

    const aiActEl = document.getElementById("btlAiActive");
    aiActEl.innerHTML = renderFieldCardHtml(G.ai.active, false, false, hideAiField, revealAiAnim);
    aiActEl.onclick = () => {
      if (!G.ai.active) return;
      if (hideAiField) return toast("対戦スタート後に相手カードが公開されます");
      openFieldZoom(G.ai.active, "ai");
    };

    const latest = G.logs[0];
    document.getElementById("btlLogTicker").textContent = latest ? latest.msg : "バトル開始";

    // スタジアム表示（タップで拡大確認できる写真付きボタン）
    const stEl = document.getElementById("btlStadiumChip");
    if (stEl) {
      if (G.stadium) {
        const thumb = G.stadium.photoUrl
          ? `<img src="${G.stadium.photoUrl}" class="btl-stadium-mini-img" alt="" />`
          : `<span>🏟️</span>`;
        stEl.innerHTML = `<button type="button" class="btl-stadium-btn" title="タップでスタジアムを拡大">${thumb}<span>${esc(G.stadium.name)}</span></button>`;
        const stBtn = stEl.querySelector("button");
        if (stBtn) stBtn.onclick = openStadiumZoom;
      } else {
        stEl.innerHTML = "";
      }
    }

    const selCard = G.selectedHandUid ? G.player.hand.find((c) => c.uid === G.selectedHandUid) : null;
    const isTargetable = (sl) => {
      if (!selCard || !sl) return false;
      if (selCard.category === "energy" && !G.energyAttachedThisTurn) return true;
      if (selCard.category === "tool" && !sl.tool) return true;
      if (selCard.category === "pokemon") return canEvolveOnto(selCard, sl, G.turn);
      return false;
    };

    const plActEl = document.getElementById("btlPlActive");
    plActEl.innerHTML = renderFieldCardHtml(G.player.active, false, isTargetable(G.player.active));
    plActEl.onclick = () => onPlayerSlotTap(true, -1);

    const plBenchEl = document.getElementById("btlPlBench");
    plBenchEl.innerHTML = Array.from({ length: 5 }).map((_, i) => `<div class="btl-bench-cell" data-pl-bench="${i}">${renderFieldCardHtml(G.player.bench[i] || null, true, isTargetable(G.player.bench[i]))}</div>`).join("");
    plBenchEl.querySelectorAll("[data-pl-bench]").forEach((el) => {
      const idx = Number(el.dataset.plBench);
      el.addEventListener("click", () => onPlayerSlotTap(false, idx));
    });

    const plStatsEl = document.getElementById("btlPlStats");
    plStatsEl.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:5px;">
        <span>サイド<b>${G.player.prizes.length}</b> 山<b>${G.player.deck.length}</b></span>
        <button id="btlPlTrashBtn" class="btl-trash-mini-btn" type="button">🗑️ トラッシュ(${G.player.discard.length})</button>
      </span>
      <span>${G.energyAttachedThisTurn ? "🔋済" : "🔋可"} / ${G.supporterUsedThisTurn ? "🧑済" : "🧑可"}</span>
    `;
    plStatsEl.querySelector("#btlPlTrashBtn").addEventListener("click", () => openTrashModal("player"));

    const handEl = document.getElementById("btlHandStrip");
    handEl.innerHTML = G.player.hand.map((c, idx) => {
      if (pendingHandUids.has(c.uid)) return "";
      const ti = getCardTypeInfo(c);
      const isSel = G.selectedHandUid === c.uid;
      const isJustDrawn = justDrawnUids.has(c.uid);
      const isSetupBasic = G.phase === "setup" && c.category === "pokemon" && getNormalizedStage(c) === "たね";
      return `
        <div class="btl-hand-card${isSel ? " is-selected" : ""}${isSetupBasic ? " is-setup-glow" : ""}${isJustDrawn ? " is-just-drawn" : ""}" data-hidx="${idx}" data-uid="${c.uid}" style="border-color:${ti.color};">
          ${c.photoUrl
            ? `<img src="${c.photoUrl}" alt="${esc(c.name)}" />`
            : `<div class="btl-hand-fb" style="background:${ti.bg};">
                 <div class="btl-hand-nm">${esc(c.name)}</div>
                 <div style="font-size:18px;margin:auto 0;">${ti.icon}</div>
                 <div class="btl-hand-sub">${c.category === "pokemon" ? `HP${c.hp}` : c.category === "energy" ? "エネ" : c.category === "support" ? "サポ" : c.category === "tool" ? "どうぐ" : c.category === "stadium" ? "スタジ" : "グッズ"}</div>
               </div>`}
          <div class="btl-hand-cap">${esc(c.name)}</div>
        </div>
      `;
    }).join("");
    handEl.querySelectorAll(".btl-hand-card").forEach((el) => {
      el.addEventListener("click", () => {
        if (G.selectedHandUid && G.selectedHandUid === el.dataset.uid) {
          G.selectedHandUid = null;
          renderBattleArena();
          return;
        }
        openHandZoom(Number(el.dataset.hidx));
      });
    });

    const actBar = document.getElementById("btlActionBar");
    if (G.phase === "setup") {
      actBar.innerHTML = `<button id="btlConfirmSetupBtn" class="btl-act-btn is-primary" style="flex:1;" type="button" ${G.player.active && !aiBusy ? "" : "disabled"}>⚔️ 対戦スタート！（一斉オープン）</button>`;
      document.getElementById("btlConfirmSetupBtn").addEventListener("click", finishSetupAndBegin);
    } else if (G.phase === "over") {
      actBar.innerHTML = `
        <div style="flex:1;text-align:center;font-weight:900;color:#fff;font-size:13px;">${G.winner === "player" ? "🏆 あなたの勝利！" : "💀 AIの勝利…"}（${esc(G.winReason)}）</div>
        <button id="btlExitAfterWinBtn" class="btl-act-btn is-primary" type="button">ロビーへ戻る</button>
      `;
      document.getElementById("btlExitAfterWinBtn").addEventListener("click", () => {
        document.getElementById("btlArenaOverlay").classList.remove("is-open");
        openLobbyModal();
      });
    } else {
      const myTurn = G.activeSide === "player" && G.phase === "play" && !aiBusy;
      const canAtk = myTurn && G.player.active && !(G.turn === 1 && G.firstSide === "player");
      actBar.innerHTML = `
        <button id="btlBtnAttack" class="btl-act-btn is-attack" type="button" ${canAtk ? "" : "disabled"}>⚔️ ワザ</button>
        <button id="btlBtnRetreat" class="btl-act-btn" type="button" ${myTurn ? "" : "disabled"}>🏃 にげる</button>
        <button id="btlBtnManual" class="btl-act-btn" type="button" ${myTurn ? "" : "disabled"}>🛠️ 手動</button>
        <button id="btlBtnEndTurn" class="btl-act-btn is-end" type="button" ${myTurn ? "" : "disabled"}>⏭️ 番終了</button>
      `;
      document.getElementById("btlBtnAttack").addEventListener("click", openAttackPicker);
      document.getElementById("btlBtnRetreat").addEventListener("click", openRetreatPicker);
      document.getElementById("btlBtnManual").addEventListener("click", openManualAssistMenu);
      document.getElementById("btlBtnEndTurn").addEventListener("click", () => { addLog("あなたは番を終了した。", "info"); endTurn(); });
    }
  }

  /* ================= 汎用選択モーダル（カード拡大対応） ================= */
  function findCardForSelectOption(opt) {
    if (!opt) return null;
    if (opt.card) return opt.card;
    if (!G) return null;
    const pool = [
      ...G.player.deck, ...G.player.hand, ...G.player.discard,
      ...(G.player.active ? [G.player.active.card] : []),
      ...G.player.bench.map((s) => s.card),
      ...(G.ai.active ? [G.ai.active.card] : []),
      ...G.ai.bench.map((s) => s.card)
    ].filter(Boolean);
    if (opt.photoUrl) {
      const byPhoto = pool.find((c) => c.photoUrl === opt.photoUrl);
      if (byPhoto) return byPhoto;
    }
    const lbl = String(opt.label || "");
    const byName = pool.find((c) =>
      c.name && (
        lbl === c.name ||
        lbl.startsWith(`${c.name}（`) ||
        lbl.startsWith(`${c.name} —`) ||
        lbl === `👾 ${c.name}` ||
        lbl === `🔋 ${c.name}`
      )
    );
    if (byName) return byName;
    if (opt.photoUrl) return { name: lbl, photoUrl: opt.photoUrl, category: "goods", effectText: lbl };
    return null;
  }

  function getSelectCardKindLabel(card) {
    if (!card) return "トレーナーズ";
    if (card.category === "pokemon") return "ポケモン";
    if (card.category === "energy") return "エネルギー";
    if (card.category === "goods") return "グッズ";
    if (card.category === "tool") return "ポケモンのどうぐ";
    if (card.category === "support") return "サポート";
    if (card.category === "stadium") return "スタジアム";
    return "トレーナーズ";
  }

  function openSelectModal(title, sub, options, allowCancel = true, onCancel = null) {
    const ov = document.getElementById("btlSelectModal");
    document.getElementById("btlSelectTitle").textContent = title;
    document.getElementById("btlSelectSub").textContent = sub || "";
    const list = document.getElementById("btlSelectList");

    const zoomList = [];
    const zoomIndexByOptIdx = new Map();
    const resolvedCardsByIdx = new Map();
    options.forEach((opt, idx) => {
      const resolvedCard = findCardForSelectOption(opt);
      if (resolvedCard) {
        resolvedCardsByIdx.set(idx, resolvedCard);
        zoomIndexByOptIdx.set(idx, zoomList.length);
        zoomList.push({
          card: resolvedCard,
          disabled: Boolean(opt.disabled),
          onPick: opt.onPick
        });
      }
    });

    const playerDeck = (G && G.player && Array.isArray(G.player.deck)) ? G.player.deck : [];
    const playerDeckUidSet = new Set(playerDeck.map((d) => d && d.uid).filter(Boolean));
    const titleSub = `${title || ""} ${sub || ""}`;
    const isNonDeckAction = /(トラッシュ|外す|手札から|コスト|山札に戻す|にげる|ベンチポケモンを選択|相手のベンチ|自分のポケモンを選択|バトル場|サイド)/.test(titleSub);
    const hasDeckCardOption = !isNonDeckAction && [...resolvedCardsByIdx.values()].some((rc) => rc && rc.uid && playerDeckUidSet.has(rc.uid));
    const isDeckSearchByText = !isNonDeckAction && (
      titleSub.includes("山札から") ||
      titleSub.includes("ベンチに出すたねポケモン") ||
      titleSub.includes("手札に加えるエネルギーを1枚") ||
      titleSub.includes("手札に加えるカードを選択") ||
      titleSub.includes("手札に加えるポケモンを選択")
    );
    const isDeckSearch = hasDeckCardOption || isDeckSearchByText;

    const summaryEl = document.getElementById("btlSelectDeckSummary");
    if (summaryEl) {
      if (isDeckSearch) {
        const catDefs = [
          { key: "pokemon", icon: "👾", label: "ポケモン", bg: "#f1f5f9", border: "#cbd5e1", color: "#1e293b" },
          { key: "goods", icon: "🎒", label: "グッズ", bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8" },
          { key: "tool", icon: "🛠️", label: "どうぐ", bg: "#f5f3ff", border: "#ddd6fe", color: "#6d28d9" },
          { key: "support", icon: "🧑", label: "サポート", bg: "#fff7ed", border: "#fed7aa", color: "#c2410c" },
          { key: "stadium", icon: "🏟️", label: "スタジアム", bg: "#ecfdf5", border: "#a7f3d0", color: "#047857" },
          { key: "energy", icon: "🔋", label: "エネルギー", bg: "#f0fdfa", border: "#99f6e4", color: "#0f766e" }
        ];
        const catCounts = { pokemon: 0, goods: 0, tool: 0, support: 0, stadium: 0, energy: 0 };
        const catNameMaps = {
          pokemon: new Map(), goods: new Map(), tool: new Map(),
          support: new Map(), stadium: new Map(), energy: new Map()
        };
        playerDeck.forEach((d) => {
          if (!d) return;
          const k = catCounts.hasOwnProperty(d.category) ? d.category : "goods";
          catCounts[k] += 1;
          const nm = String(d.name || "名称未設定");
          catNameMaps[k].set(nm, (catNameMaps[k].get(nm) || 0) + 1);
        });
        const chipsHtml = catDefs.map((cd) => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 7px;border-radius:8px;border:1px solid ${cd.border};background:${cd.bg};color:${cd.color};font-size:10.5px;font-weight:800;opacity:${catCounts[cd.key] === 0 ? "0.48" : "1"};">
            <span>${cd.icon} ${cd.label}</span>
            <span style="font-weight:900;">${catCounts[cd.key]}枚</span>
          </div>
        `).join("");
        const detailLinesHtml = catDefs.map((cd) => {
          const entries = [...catNameMaps[cd.key].entries()];
          if (entries.length === 0) return "";
          const listStr = entries.map(([nm, cnt]) => `${esc(nm)}×${cnt}`).join("、");
          return `<div style="margin-top:4px;"><span style="font-weight:900;color:${cd.color};">${cd.icon} ${cd.label}（${catCounts[cd.key]}枚）：</span><span style="color:#334155;">${listStr}</span></div>`;
        }).filter(Boolean).join("") || `<div style="color:#64748b;">山札に残っているカードはありません</div>`;

        summaryEl.style.display = "block";
        summaryEl.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:8px 10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
              <span style="font-size:11.5px;font-weight:900;color:#0f172a;">📚 山札の残り内訳（計${playerDeck.length}枚）</span>
              <button id="btlDeckBreakdownToggleBtn" type="button" style="background:#fff;border:1px solid #cbd5e1;border-radius:9999px;padding:2px 9px;font-size:10.5px;font-weight:800;color:#334155;cursor:pointer;">内訳一覧を見る</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;">${chipsHtml}</div>
            <div id="btlDeckBreakdownDetail" style="display:none;margin-top:7px;padding-top:6px;border-top:1px dashed #cbd5e1;font-size:11px;line-height:1.5;max-height:110px;overflow-y:auto;">${detailLinesHtml}</div>
          </div>
        `;
        const toggleBtn = document.getElementById("btlDeckBreakdownToggleBtn");
        const detailEl = document.getElementById("btlDeckBreakdownDetail");
        if (toggleBtn && detailEl) {
          toggleBtn.addEventListener("click", () => {
            const isOpen = detailEl.style.display !== "none";
            detailEl.style.display = isOpen ? "none" : "block";
            toggleBtn.textContent = isOpen ? "内訳一覧を見る" : "閉じる";
          });
        }
      } else {
        summaryEl.style.display = "none";
        summaryEl.innerHTML = "";
      }
    }

    list.innerHTML = options.map((opt, idx) => {
      const hasZoom = zoomIndexByOptIdx.has(idx);
      const zIdx = hasZoom ? zoomIndexByOptIdx.get(idx) : -1;
      const rc = resolvedCardsByIdx.get(idx);
      let metaBadgesHtml = "";
      if (isDeckSearch && rc && rc.uid && playerDeckUidSet.has(rc.uid) && rc.name) {
        const kindLabel = getSelectCardKindLabel(rc);
        const remCnt = playerDeck.filter((d) => d && d.name === rc.name).length;
        if (remCnt > 0) {
          metaBadgesHtml = `<span style="display:inline-flex;align-items:center;gap:4px;margin-left:6px;flex-wrap:wrap;vertical-align:middle;"><span style="background:#e2e8f0;color:#334155;font-size:10px;font-weight:800;padding:1px 6px;border-radius:9999px;">${esc(kindLabel)}</span><span style="background:#dbeafe;color:#1d4ed8;font-size:10px;font-weight:900;padding:1px 6px;border-radius:9999px;">残り${remCnt}枚</span></span>`;
        }
      }
      return `
        <div class="btl-opt-wrap">
          ${opt.photoUrl
            ? (hasZoom
                ? `<button type="button" class="btl-opt-thumb-btn" data-zidx="${zIdx}" title="タップで拡大"><img src="${opt.photoUrl}" class="btl-opt-thumb" alt="" /></button>`
                : `<img src="${opt.photoUrl}" class="btl-opt-thumb" alt="" />`)
            : ""}
          <button type="button" class="btl-opt-row" data-idx="${idx}" ${opt.disabled ? "disabled" : ""}>
            <span style="flex:1;text-align:left;">${esc(opt.label)}${metaBadgesHtml}</span>
          </button>
          ${hasZoom ? `<button type="button" class="btl-opt-zoom-btn" data-zidx="${zIdx}" title="拡大して確認">🔍</button>` : ""}
        </div>
      `;
    }).join("");

    list.querySelectorAll(".btl-opt-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = options[Number(btn.dataset.idx)];
        ov.classList.remove("is-open");
        if (opt && opt.onPick) opt.onPick();
      });
    });

    list.querySelectorAll("[data-zidx]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openSelectZoom(zoomList, Number(btn.dataset.zidx));
      });
    });

    const closeBtn = document.getElementById("btlSelectCancelBtn");
    closeBtn.style.display = allowCancel ? "inline-flex" : "none";
    closeBtn.onclick = () => { ov.classList.remove("is-open"); if (onCancel) onCancel(); };
    ov.classList.add("is-open");
  }

  /* ================= 対戦ロビー＆対戦データ管理モーダル ================= */
  function getUniqueDeckCardsInfo(choiceId) {
    if (!choiceId || !choiceId.startsWith("user:")) return [];
    const appState = loadAppState();
    const did = choiceId.slice(5);
    const ud = (appState.decks || []).find((x) => x.id === did);
    if (!ud) return [];
    const seen = new Set();
    const res = [];
    (ud.cards || []).forEach((dc) => {
      const bInfo = findBinderCard(appState, dc);
      const k = bInfo.photoKey || `name__${norm(bInfo.name)}`;
      if (seen.has(k)) return;
      seen.add(k);
      res.push({
        binder: bInfo,
        photoUrl: bInfo.photoKey ? (photoMap.get(bInfo.photoKey) || "") : "",
        spec: getCardSpec(bInfo)
      });
    });
    return res;
  }

  function refreshLobbyDeckStats() {
    const selVal = document.getElementById("btlPlayerDeckSelect").value;
    const statusBox = document.getElementById("btlDeckDataStatus");
    const scanBtn = document.getElementById("btlAiScanDeckBtn");
    const editBtn = document.getElementById("btlEditDeckSpecsBtn");
    if (!selVal.startsWith("user:")) {
      statusBox.textContent = "サンプルデッキは全60枚のワザ・HP・特殊グッズ（ふしぎなアメ・ペパー等）が設定済みです！";
      scanBtn.style.display = "none";
      editBtn.style.display = "none";
      return;
    }
    const items = getUniqueDeckCardsInfo(selVal);
    const scanned = items.filter((x) => x.spec.aiScanned).length;
    const withPhoto = items.filter((x) => Boolean(x.photoUrl) && !x.spec.aiScanned).length;
    const appState = loadAppState();
    const ud = (appState.decks || []).find((x) => x.id === selVal.slice(5));
    const totalCards = (ud?.cards || []).reduce((s, c) => s + (Number(c.count) || 0), 0);
    statusBox.innerHTML = `デッキ枚数：<b>${totalCards} / 60枚</b> ／ 対戦データ登録済：<b>${scanned} / ${items.length}種</b>` + (totalCards !== 60 ? ` <span style="color:#d97706;">（※60枚未満でもテスト対戦可）</span>` : "");
    scanBtn.style.display = "block";
    scanBtn.textContent = withPhoto > 0 ? `✨ 未読取の写真カード(${withPhoto}種)をGemini AIで一括読取` : `✨ デッキ内カードをGemini AIで再スキャン`;
    editBtn.style.display = "block";
  }

  async function runBulkScanDeckSpecs() {
    const selVal = document.getElementById("btlPlayerDeckSelect").value;
    if (!selVal.startsWith("user:")) return;
    if (!getApiKey()) return toast("先に「⚙️ 設定・保存」タブでGemini APIキーを登録してください");

    const items = getUniqueDeckCardsInfo(selVal);
    const targets = items.filter((x) => Boolean(x.photoUrl) && !x.spec.aiScanned);
    const listToScan = targets.length > 0 ? targets : items.filter((x) => Boolean(x.photoUrl));
    if (listToScan.length === 0) return toast("写真付きのカードがありません。下の「ワザ・HPを手動編集」から入力できます。");

    const btn = document.getElementById("btlAiScanDeckBtn");
    btn.disabled = true;
    let okCount = 0;
    try {
      for (let i = 0; i < listToScan.length; i++) {
        const it = listToScan[i];
        btn.textContent = `✨ AI読取中... (${i + 1}/${listToScan.length}) ${it.binder.name}`;
        try {
          const scanned = await scanBattleDataWithGemini(it.photoUrl, it.binder.name, it.binder.type);
          setCardSpec(it.binder, scanned);
          okCount++;
        } catch (err) {
          console.warn(err);
        }
        await wait(250);
      }
      toast(`${okCount}種のワザ・HPデータを読み取りました！`);
    } finally {
      btn.disabled = false;
      refreshLobbyDeckStats();
    }
  }

  function renderSpecRowFieldsHtml(cat, s) {
    const typeOpts = POKEMON_TYPES.map((t) => `<option value="${t}" ${(s.type || "無色") === t ? "selected" : ""}>${TYPE_INFO[t].icon} ${t}</option>`).join("");
    const weakOpts = `<option value="">弱点:なし</option>` + POKEMON_TYPES.map((t) => `<option value="${t}" ${s.weakness === t ? "selected" : ""}>弱点:${TYPE_INFO[t].icon}${t}</option>`).join("");
    const effOpts = Object.entries(TRAINER_EFFECT_LABELS).map(([k, v]) => `<option value="${k}" ${(s.trainerEffect || "none") === k ? "selected" : ""}>${esc(v)}</option>`).join("");

    if (cat === "pokemon") {
      const a0 = (s.attacks && s.attacks[0]) || { name: "たいあたり", cost: 1, damage: 40, effect: "" };
      const a1 = (s.attacks && s.attacks[1]) || { name: "", cost: 2, damage: 0, effect: "" };
      return `
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:4px;">
          <select class="form-control sp-stage" style="padding:4px;font-size:11px;">
            <option value="たね" ${(s.stage || "たね") === "たね" ? "selected" : ""}>たね</option>
            <option value="1進化" ${s.stage === "1進化" ? "selected" : ""}>1進化</option>
            <option value="2進化" ${s.stage === "2進化" ? "selected" : ""}>2進化</option>
          </select>
          <input type="number" class="form-control sp-hp" value="${s.hp || 80}" placeholder="HP" style="padding:4px;font-size:11px;" />
          <select class="form-control sp-prize" style="padding:4px;font-size:11px;">
            <option value="1" ${(s.prizeCount || 1) === 1 ? "selected" : ""}>サイド1</option>
            <option value="2" ${s.prizeCount === 2 ? "selected" : ""}>サイド2(ex)</option>
            <option value="3" ${s.prizeCount === 3 ? "selected" : ""}>サイド3(メガ)</option>
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:4px;">
          <select class="form-control sp-type" style="padding:4px;font-size:11px;">${typeOpts}</select>
          <select class="form-control sp-weak" style="padding:4px;font-size:11px;">${weakOpts}</select>
        </div>
        <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:4px;margin-bottom:5px;">
          <input type="text" class="form-control sp-from" value="${esc(s.evolvesFrom || "")}" placeholder="進化元(例:ラルトス)" style="padding:4px 6px;font-size:11px;" />
          <input type="number" class="form-control sp-ret" value="${s.retreat ?? 1}" min="0" max="5" placeholder="にげる" style="padding:4px 6px;font-size:11px;" />
        </div>
<div style="font-size:10px;font-weight:800;color:#64748b;margin-bottom:2px;">ワザ1（ワザ名 / エネ数 / ダメージ）</div>
        <div style="display:grid;grid-template-columns:2fr 0.8fr 1fr;gap:4px;margin-bottom:4px;">
          <input type="text" class="form-control sp-a0-name" value="${esc(a0.name)}" placeholder="ワザ1名" style="padding:4px 6px;font-size:11px;" />
          <input type="number" class="form-control sp-a0-cost" value="${a0.cost}" min="0" max="6" placeholder="エネ" style="padding:4px;font-size:11px;" />
          <input type="number" class="form-control sp-a0-dmg" value="${a0.damage}" min="0" step="10" placeholder="ダメ" style="padding:4px;font-size:11px;" />
        </div>
        <input type="text" class="form-control sp-a0-effect" value="${esc(a0.effect || "")}" placeholder="ワザ1効果テキスト（例：相手のバトルポケモンをどくにする）" style="padding:4px 6px;font-size:11px;margin-bottom:4px;" />
        <select class="form-control sp-a0-efftype" style="padding:4px 6px;font-size:11px;margin-bottom:5px;">
          <option value="none" ${(a0.effectType || "none") === "none" ? "selected" : ""}>ワザ1効果：なし（テキスト自動判定）</option>
          <option value="switch_opp_def" ${a0.effectType === "switch_opp_def" ? "selected" : ""}>ワザ1効果：相手バトル場とベンチ入替（相手が選ぶ）</option>
          <option value="switch_opp_atk" ${a0.effectType === "switch_opp_atk" ? "selected" : ""}>ワザ1効果：相手バトル場とベンチ入替（自分が選ぶ）</option>
        </select>
        <div style="font-size:10px;font-weight:800;color:#64748b;margin-bottom:2px;">ワザ2（任意・空欄ならワザ1のみ）</div>
        <div style="display:grid;grid-template-columns:2fr 0.8fr 1fr;gap:4px;margin-bottom:4px;">
          <input type="text" class="form-control sp-a1-name" value="${esc(a1.name || "")}" placeholder="ワザ2名（任意）" style="padding:4px 6px;font-size:11px;" />
          <input type="number" class="form-control sp-a1-cost" value="${a1.cost ?? 2}" min="0" max="6" placeholder="エネ" style="padding:4px;font-size:11px;" />
          <input type="number" class="form-control sp-a1-dmg" value="${a1.damage ?? 0}" min="0" step="10" placeholder="ダメ" style="padding:4px;font-size:11px;" />
        </div>
        <input type="text" class="form-control sp-a1-effect" value="${esc(a1.effect || "")}" placeholder="ワザ2効果テキスト（例：コインを2回投げ、オモテの数×30ダメージ）" style="padding:4px 6px;font-size:11px;margin-bottom:4px;" />
        <select class="form-control sp-a1-efftype" style="padding:4px 6px;font-size:11px;">
          <option value="none" ${(a1.effectType || "none") === "none" ? "selected" : ""}>ワザ2効果：なし（テキスト自動判定）</option>
          <option value="switch_opp_def" ${a1.effectType === "switch_opp_def" ? "selected" : ""}>ワザ2効果：相手バトル場とベンチ入替（相手が選ぶ）</option>
          <option value="switch_opp_atk" ${a1.effectType === "switch_opp_atk" ? "selected" : ""}>ワザ2効果：相手バトル場とベンチ入替（自分が選ぶ）</option>
        </select>
        <div style="font-size:10px;font-weight:800;color:#7c3aed;margin:6px 0 2px;">✨ 特性（任意・空欄なら特性なし）</div>
        <input type="text" class="form-control sp-ab-name" value="${esc(s.abilityName || "")}" placeholder="特性名（例：マッハサーチ / はたらくまえば）" style="padding:4px 6px;font-size:11px;margin-bottom:4px;" />
        <select class="form-control sp-ab-type" style="padding:4px 6px;font-size:11px;margin-bottom:4px;">
          ${Object.entries(ABILITY_EFFECT_LABELS).map(([k, v]) => `<option value="${k}" ${(s.abilityType || "none") === k ? "selected" : ""}>${esc(v)}</option>`).join("")}
        </select>
        <input type="text" class="form-control sp-ab-text" value="${esc(s.abilityText || "")}" placeholder="特性の説明メモ（任意）" style="padding:4px 6px;font-size:11px;" />
      `;
    }
    if (cat === "energy") {
      return `
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="font-size:11px;font-weight:800;color:#64748b;">エネタイプ:</span>
          <select class="form-control sp-type" style="padding:4px;font-size:11px;flex:1;">${typeOpts}</select>
        </div>
      `;
    }
    return `
      <select class="form-control sp-eff" style="padding:4px 6px;font-size:11px;margin-bottom:4px;">${effOpts}</select>
      <input type="text" class="form-control sp-efftxt" value="${esc(s.effectText || "")}" placeholder="効果メモ（任意）" style="padding:4px 6px;font-size:11px;" />
    `;
  }

  function openDeckSpecsEditor() {
    const selVal = document.getElementById("btlPlayerDeckSelect").value;
    if (!selVal.startsWith("user:")) return;
    const items = getUniqueDeckCardsInfo(selVal);
    const body = document.getElementById("btlSpecsList");
    const catFilterEl = document.getElementById("btlSpecsCatFilter");
    const cardSelectEl = document.getElementById("btlSpecsCardSelect");

   body.innerHTML = items.map((it, idx) => {
      const s = it.spec;
      return `
        <div class="btl-spec-row" data-idx="${idx}">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
            <button type="button" class="sp-zoom-thumb" data-idx="${idx}" title="タップでカード拡大" style="padding:0;border:0;background:transparent;cursor:pointer;flex-shrink:0;position:relative;">
              ${it.photoUrl
                ? `<img src="${it.photoUrl}" style="width:42px;aspect-ratio:63/88;object-fit:cover;border-radius:5px;display:block;border:1.5px solid #cbd5e1;" />`
                : `<div style="width:42px;aspect-ratio:63/88;background:#e2e8f0;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:15px;">🃏</div>`}
              <span style="position:absolute;right:1px;bottom:1px;background:rgba(15,23,42,0.75);color:#fff;font-size:8px;padding:0 3px;border-radius:3px;">🔍</span>
            </button>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:900;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.binder.name)}</div>
              <select class="form-control sp-cat" style="padding:3px 6px;font-size:11px;margin-top:3px;">
                <option value="pokemon" ${s.category === "pokemon" ? "selected" : ""}>ポケモン</option>
                <option value="goods" ${s.category === "goods" ? "selected" : ""}>グッズ</option>
                <option value="tool" ${s.category === "tool" ? "selected" : ""}>ポケモンのどうぐ</option>
                <option value="support" ${s.category === "support" ? "selected" : ""}>サポート</option>
                <option value="stadium" ${s.category === "stadium" ? "selected" : ""}>スタジアム</option>
                <option value="energy" ${s.category === "energy" ? "selected" : ""}>エネルギー</option>
              </select>
            </div>
          </div>
          <div class="sp-fields">${renderSpecRowFieldsHtml(s.category, s)}</div>
        </div>
      `;
    }).join("");

    body.querySelectorAll(".sp-zoom-thumb").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        zoomState = {
          mode: "spec",
          idx: Number(btn.dataset.idx) || 0,
          owner: "spec",
          list: items
        };
        renderCardZoom();
        document.getElementById("btlHandZoomOverlay").classList.add("is-open");
      });
    });

    const applySpecsFilter = (rebuildCardOptions = false) => {
      const catVal = catFilterEl ? catFilterEl.value : "all";
      const rows = [...body.querySelectorAll(".btl-spec-row")];

      if (rebuildCardOptions && cardSelectEl) {
        const matched = rows.filter((row) => {
          const rowCat = row.querySelector(".sp-cat")?.value || "pokemon";
          return catVal === "all" || rowCat === catVal;
        });
        cardSelectEl.innerHTML =
          `<option value="all">該当カードすべて（${matched.length}種）</option>` +
          matched.map((row) => {
            const idx = Number(row.dataset.idx);
            const name = items[idx]?.binder?.name || "";
            return `<option value="${idx}">${esc(name)}</option>`;
          }).join("");
        cardSelectEl.value = "all";
      }

      const selectedIdx = cardSelectEl ? cardSelectEl.value : "all";
      rows.forEach((row) => {
        const rowCat = row.querySelector(".sp-cat")?.value || "pokemon";
        const catMatch = catVal === "all" || rowCat === catVal;
        const cardMatch = selectedIdx === "all" || row.dataset.idx === selectedIdx;
        row.style.display = (catMatch && cardMatch) ? "" : "none";
      });
      body.scrollTop = 0;
    };

    if (catFilterEl) {
      catFilterEl.value = "all";
      catFilterEl.onchange = () => applySpecsFilter(true);
    }
    if (cardSelectEl) {
      cardSelectEl.onchange = () => applySpecsFilter(false);
    }
    applySpecsFilter(true);

    body.querySelectorAll(".sp-cat").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const row = e.target.closest(".btl-spec-row");
        const it = items[Number(row.dataset.idx)];
        const newCat = e.target.value;
        const fieldsBox = row.querySelector(".sp-fields");
        if (fieldsBox) fieldsBox.innerHTML = renderSpecRowFieldsHtml(newCat, { ...it.spec, category: newCat });
        applySpecsFilter(true);
      });
    });

    document.getElementById("btlSaveSpecsBtn").onclick = () => {
      body.querySelectorAll(".btl-spec-row").forEach((row) => {
        const it = items[Number(row.dataset.idx)];
        const cat = row.querySelector(".sp-cat").value;
        const nextSpec = { ...it.spec, category: cat, aiScanned: true };
        if (cat === "pokemon") {
          if (row.querySelector(".sp-stage")) nextSpec.stage = row.querySelector(".sp-stage").value;
          if (row.querySelector(".sp-hp")) nextSpec.hp = Math.max(30, Number(row.querySelector(".sp-hp").value) || 80);
          if (row.querySelector(".sp-prize")) nextSpec.prizeCount = Number(row.querySelector(".sp-prize").value) || 1;
          if (row.querySelector(".sp-type")) nextSpec.type = row.querySelector(".sp-type").value;
          if (row.querySelector(".sp-weak")) nextSpec.weakness = row.querySelector(".sp-weak").value;
          if (row.querySelector(".sp-from")) nextSpec.evolvesFrom = row.querySelector(".sp-from").value.trim();
          if (row.querySelector(".sp-ret")) nextSpec.retreat = Math.max(0, Number(row.querySelector(".sp-ret").value) || 0);

        const a0Name = row.querySelector(".sp-a0-name") ? row.querySelector(".sp-a0-name").value.trim() : "たいあたり";
          const a0Cost = row.querySelector(".sp-a0-cost") ? Math.max(0, Number(row.querySelector(".sp-a0-cost").value) || 0) : 1;
          const a0Dmg = row.querySelector(".sp-a0-dmg") ? Math.max(0, Number(row.querySelector(".sp-a0-dmg").value) || 0) : 40;
          const a0Effect = row.querySelector(".sp-a0-effect") ? row.querySelector(".sp-a0-effect").value.trim() : "";
          const a0EffType = row.querySelector(".sp-a0-efftype") ? row.querySelector(".sp-a0-efftype").value : "none";
          const attacks = [{ name: a0Name || "ワザ1", cost: a0Cost, damage: a0Dmg, effect: a0Effect, effectType: a0EffType }];

          const a1Name = row.querySelector(".sp-a1-name") ? row.querySelector(".sp-a1-name").value.trim() : "";
          if (a1Name) {
            const a1Cost = row.querySelector(".sp-a1-cost") ? Math.max(0, Number(row.querySelector(".sp-a1-cost").value) || 0) : 2;
            const a1Dmg = row.querySelector(".sp-a1-dmg") ? Math.max(0, Number(row.querySelector(".sp-a1-dmg").value) || 0) : 0;
            const a1Effect = row.querySelector(".sp-a1-effect") ? row.querySelector(".sp-a1-effect").value.trim() : "";
            const a1EffType = row.querySelector(".sp-a1-efftype") ? row.querySelector(".sp-a1-efftype").value : "none";
            attacks.push({ name: a1Name, cost: a1Cost, damage: a1Dmg, effect: a1Effect, effectType: a1EffType });
          }
          const abilityName = row.querySelector(".sp-ab-name") ? row.querySelector(".sp-ab-name").value.trim() : "";
          const abilityType = row.querySelector(".sp-ab-type") ? row.querySelector(".sp-ab-type").value : "none";
          const abilityText = row.querySelector(".sp-ab-text") ? row.querySelector(".sp-ab-text").value.trim() : "";
          nextSpec.attacks = attacks;
          nextSpec.abilityName = abilityName;
          nextSpec.abilityType = abilityType;
          nextSpec.abilityText = abilityText;
        } else if (cat === "energy") {
          if (row.querySelector(".sp-type")) nextSpec.type = row.querySelector(".sp-type").value;
        } else {
          if (row.querySelector(".sp-eff")) nextSpec.trainerEffect = row.querySelector(".sp-eff").value;
          if (row.querySelector(".sp-efftxt")) nextSpec.effectText = row.querySelector(".sp-efftxt").value.trim();
        }
        setCardSpec(it.binder, nextSpec);
      });
      document.getElementById("btlSpecsModal").classList.remove("is-open");
      refreshLobbyDeckStats();
      toast("ワザ・HP・弱点データを保存しました");
    };

    document.getElementById("btlSpecsModal").classList.add("is-open");
  }

  async function openLobbyModal(preselectUserDeckName = null) {
    loadBattleMeta();
    await loadPhotosFromDB();
    const choices = getAllDeckChoices();
    const pSel = document.getElementById("btlPlayerDeckSelect");
    const aSel = document.getElementById("btlAiDeckSelect");

    pSel.innerHTML = choices.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("");
    aSel.innerHTML = choices.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("");

    if (preselectUserDeckName) {
      const found = choices.find((c) => c.isUser && c.raw.name === preselectUserDeckName);
      if (found) pSel.value = found.id;
    }
    const defaultAi = choices.find((c) => !c.isUser);
    if (defaultAi) aSel.value = defaultAi.id;

    refreshLobbyDeckStats();
    document.getElementById("btlLobbyModal").classList.add("is-open");
  }
  function closeLobbyModal() { document.getElementById("btlLobbyModal").classList.remove("is-open"); }

  /* ================= CSS＆DOM自動注入 ================= */
  function injectStylesAndDom() {
    const style = document.createElement("style");
    style.textContent = `
      .btl-launch-card {
        background: linear-gradient(135deg, #1e293b 0%, #312e81 60%, #4338ca 100%);
        color: #fff; border-radius: 18px; padding: 13px 14px; margin-bottom: 12px;
        box-shadow: 0 8px 22px rgba(49, 46, 129, 0.25);
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .btl-launch-btn {
        background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
        color: #fff; font-weight: 900; font-size: 12.5px; padding: 8px 14px;
        border-radius: 9999px; white-space: nowrap; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);
      }
      .btl-arena-overlay {
        position: fixed; inset: 0; bottom: var(--host-bottom-offset, 0px); z-index: 210;
        background: radial-gradient(circle at 50% 45%, #1e3a5f 0%, #0b1324 100%);
        color: #fff; display: none; flex-direction: column; overflow: hidden;
      }
      .btl-arena-overlay.is-open { display: flex; }
      .btl-top-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        padding: calc(6px + env(safe-area-inset-top)) 10px 4px; flex-shrink: 0;
      }
      .btl-pill {
        background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.22);
        border-radius: 9999px; padding: 4px 9px; font-size: 10.5px; font-weight: 800; white-space: nowrap;
      }
      .btl-turn-pill { padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 900; white-space: nowrap; }
      .btl-turn-pill.is-player { background: #10b981; color: #fff; }
      .btl-turn-pill.is-ai { background: #f59e0b; color: #1e293b; }

      .btl-stats-strip {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        padding: 3px 10px; font-size: 10.5px; color: #cbd5e1; flex-shrink: 0;
      }
      .btl-stats-strip b { color: #fff; margin: 0 1px; }
      .btl-trash-mini-btn {
        background: rgba(255,255,255,0.14); color: #f8fafc; border: 1px solid rgba(255,255,255,0.25);
        border-radius: 9999px; padding: 2px 8px; font-size: 10px; font-weight: 800; white-space: nowrap;
      }

      .btl-board-wrap {
        flex: 1; display: flex; flex-direction: column; justify-content: space-between;
        padding: 2px 8px; max-width: 520px; width: 100%; margin: 0 auto; min-height: 0;
      }
      .btl-bench-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; }
      .btl-bench-cell { width: 100%; }
      .btl-active-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 2px 0; }
      .btl-active-holder { width: 88px; flex-shrink: 0; position: relative; }

      .btl-slot-empty {
        aspect-ratio: 63 / 88; border-radius: 7px; border: 1.5px dashed rgba(255,255,255,0.24);
        background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.38);
        display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 800;
      }
      .btl-pkm-card {
        aspect-ratio: 63 / 88; border-radius: 7px; border: 2px solid #94a3b8;
        position: relative; overflow: hidden; background: #0f172a;
        box-shadow: 0 4px 10px rgba(0,0,0,0.45);
      }
      .btl-pkm-card.is-target-glow { box-shadow: 0 0 0 3px #facc15, 0 0 14px #facc15; }
      .btl-pkm-card.is-fx-pulse { animation: btlPulseGlow 1.05s ease; }
      @keyframes btlPulseGlow {
        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(56,189,248,0.9); }
        40% { transform: scale(1.09); box-shadow: 0 0 0 6px rgba(56,189,248,0.7), 0 0 22px rgba(56,189,248,0.95); }
        100% { transform: scale(1); box-shadow: 0 4px 10px rgba(0,0,0,0.45); }
      }

      /* 裏向きカード＆一斉オープン演出 */
      .btl-pkm-card.is-face-down {
        border-color: #60a5fa;
        background: radial-gradient(circle at 50% 45%, #1d4ed8 0%, #1e3a8a 62%, #0f172a 100%);
        display: flex; align-items: center; justify-content: center;
      }
      .btl-card-back-inner {
        width: 82%; height: 86%; border-radius: 5px;
        border: 1.5px solid rgba(147, 197, 253, 0.55);
        background: repeating-linear-gradient(
          45deg,
          rgba(255,255,255,0.04) 0px,
          rgba(255,255,255,0.04) 4px,
          transparent 4px,
          transparent 8px
        );
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
      }
      .btl-card-back-ball {
        width: 24px; height: 24px; border-radius: 50%;
        border: 2px solid #e2e8f0;
        background: linear-gradient(180deg, #ef4444 0% 46%, #0f172a 46% 54%, #f8fafc 54% 100%);
        position: relative; box-shadow: 0 2px 6px rgba(0,0,0,0.45);
      }
      .btl-card-back-ball::after {
        content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
        width: 7px; height: 7px; border-radius: 50%; background: #fff; border: 1.5px solid #0f172a;
      }
      .btl-pkm-card.is-bench .btl-card-back-ball { width: 18px; height: 18px; border-width: 1.5px; }
      .btl-pkm-card.is-bench .btl-card-back-ball::after { width: 5px; height: 5px; border-width: 1px; }
      .btl-card-back-txt { font-size: 7.5px; font-weight: 900; color: #bfdbfe; letter-spacing: 0.08em; }
      .btl-pkm-card.is-fx-reveal {
        animation: btlCardReveal 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        transform-style: preserve-3d;
      }
      @keyframes btlCardReveal {
        0% { transform: perspective(600px) rotateY(90deg) scale(0.92); filter: brightness(1.65); }
        55% { transform: perspective(600px) rotateY(-8deg) scale(1.07); filter: brightness(1.25); box-shadow: 0 0 18px rgba(250, 204, 21, 0.88); }
        100% { transform: perspective(600px) rotateY(0deg) scale(1); filter: brightness(1); }
      }

      .btl-active-holder.is-fx-shake { animation: btlHitShake 0.5s ease; }
      @keyframes btlHitShake {
        0%, 100% { transform: translateX(0); }
        15% { transform: translateX(-8px) rotate(-3deg); }
        35% { transform: translateX(8px) rotate(3deg); }
        55% { transform: translateX(-6px); }
        75% { transform: translateX(5px); }
      }
      .btl-dmg-popup {
        position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%);
        z-index: 30; pointer-events: none; text-align: center;
        font-size: 26px; font-weight: 900; color: #fef08a;
        text-shadow: 0 2px 0 #b91c1c, 0 -2px 0 #b91c1c, 2px 0 0 #b91c1c, -2px 0 0 #b91c1c, 0 6px 14px rgba(0,0,0,0.75);
        animation: btlDmgFloat 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-dmg-weak { font-size: 11px; color: #fff; background: #dc2626; padding: 1px 6px; border-radius: 99px; margin-top: 2px; }
      @keyframes btlDmgFloat {
        0% { opacity: 0; transform: translate(-50%, -10%) scale(0.6); }
        20% { opacity: 1; transform: translate(-50%, -55%) scale(1.18); }
        75% { opacity: 1; transform: translate(-50%, -85%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -120%) scale(0.95); }
      }

      .btl-pkm-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-pkm-fallback {
        width: 100%; height: 100%; padding: 3px; color: #0f172a;
        display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
      }
      .btl-fb-name { font-size: 8.5px; font-weight: 900; line-height: 1.15; overflow: hidden; max-height: 22px; }
      .btl-fb-icon { font-size: 18px; margin-top: 2px; }
      .btl-hp-badge {
        position: absolute; left: 2px; right: 2px; top: 2px; background: rgba(15,23,42,0.82);
        border-radius: 4px; padding: 1px 3px;
      }
      .btl-hp-text { font-size: 8.5px; font-weight: 900; text-align: center; line-height: 1.15; font-variant-numeric: tabular-nums; }
      .btl-hp-bar { height: 3px; background: rgba(255,255,255,0.2); border-radius: 99px; overflow: hidden; margin-top: 1px; }
      .btl-hp-fill { height: 100%; }
      .btl-dmg-chip {
        position: absolute; right: 2px; top: 22px; background: #ef4444; color: #fff;
        font-size: 8.5px; font-weight: 900; padding: 0 4px; border-radius: 99px;
      }
      .btl-tool-chip { position: absolute; left: 2px; top: 22px; font-size: 10px; }
      .btl-status-stack {
        position: absolute; left: 2px; right: 2px; top: 38px;
        display: flex; flex-direction: column; align-items: center; gap: 2px; pointer-events: none;
      }
      .btl-status-pill {
        font-size: 8px; font-weight: 900; color: #fff; padding: 0.5px 4px;
        border-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.65); line-height: 1.25;
      }
      .btl-orbs {
        position: absolute; left: 2px; right: 2px; bottom: 2px; display: flex; flex-wrap: wrap; gap: 1px; justify-content: center;
      }
      .btl-orb {
        width: 13px; height: 13px; border-radius: 50%; font-size: 8px;
        display: inline-flex; align-items: center; justify-content: center; border: 1px solid #fff;
      }
      .btl-orb-more { font-size: 8px; font-weight: 900; background: #0f172a; padding: 0 3px; border-radius: 99px; }

      .btl-mid-divider {
        background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.14);
        border-radius: 10px; padding: 4px 9px; margin: 2px 0;
        display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px;
      }
      #btlLogTicker { flex: 1; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #f8fafc; }
      #btlStadiumChip { flex-shrink: 0; }
      .btl-stadium-btn {
        display: inline-flex; align-items: center; gap: 4px;
        background: rgba(16, 185, 129, 0.24); color: #a7f3d0;
        border: 1px solid #34d399; border-radius: 9999px;
        padding: 2px 8px 2px 4px; font-size: 10.5px; font-weight: 800;
        max-width: 145px; white-space: nowrap; cursor: pointer;
      }
      .btl-stadium-btn span:last-child { overflow: hidden; text-overflow: ellipsis; }
      .btl-stadium-mini-img {
        width: 16px; height: 22px; object-fit: cover; border-radius: 3px; flex-shrink: 0; display: block;
      }

      .btl-hand-wrap {
        background: rgba(15,23,42,0.88); border-top: 1px solid rgba(255,255,255,0.14);
        padding: 6px 8px 4px; flex-shrink: 0;
      }
      .btl-hand-strip {
        display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; -webkit-overflow-scrolling: touch;
      }
      .btl-hand-card {
        width: 60px; flex-shrink: 0; aspect-ratio: 63 / 88; border-radius: 6px; border: 2px solid #94a3b8;
        position: relative; overflow: hidden; background: #1e293b; transition: transform 0.15s ease;
      }
      .btl-hand-card.is-selected { transform: translateY(-7px); box-shadow: 0 0 0 2px #facc15; }
      .btl-hand-card.is-setup-glow { box-shadow: 0 0 0 2px #34d399; }
      .btl-hand-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-hand-fb { width: 100%; height: 100%; padding: 3px; color: #0f172a; display: flex; flex-direction: column; text-align: center; }
      .btl-hand-nm { font-size: 8px; font-weight: 900; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .btl-hand-sub { font-size: 8px; font-weight: 800; color: #475569; }
      .btl-hand-cap {
        position: absolute; left: 0; right: 0; bottom: 0; background: rgba(15,23,42,0.82);
        color: #fff; font-size: 7.5px; font-weight: 800; padding: 1px 2px; text-align: center;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }

      .btl-trash-grid {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
        max-height: 58dvh; overflow-y: auto; padding: 2px;
      }
      .btl-trash-tile {
        aspect-ratio: 63 / 88; border-radius: 6px; border: 2px solid #94a3b8;
        position: relative; overflow: hidden; background: #1e293b;
      }
      .btl-trash-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }

      .btl-action-bar {
        display: flex; gap: 5px; padding: 5px 8px calc(8px + env(safe-area-inset-bottom));
        background: #0b1324; flex-shrink: 0;
      }
      .btl-act-btn {
        flex: 1; padding: 9px 6px; border-radius: 12px; font-weight: 900; font-size: 12px;
        background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.18);
      }
      .btl-act-btn:disabled { opacity: 0.35; }
      .btl-act-btn.is-primary { background: #10b981; border-color: #34d399; }
      .btl-act-btn.is-attack { background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); border-color: #fb923c; }
      .btl-act-btn.is-end { background: #3b82f6; border-color: #60a5fa; }

    .btl-hand-zoom-overlay {
        position: fixed; inset: 0; bottom: var(--host-bottom-offset, 0px); z-index: 244;
        background: rgba(9, 15, 30, 0.88); backdrop-filter: blur(7px);
        display: none; flex-direction: column; align-items: center; justify-content: center;
        padding: calc(14px + env(safe-area-inset-top)) 14px calc(16px + env(safe-area-inset-bottom));
      }
      .btl-hand-zoom-overlay.is-open { display: flex; }
      .btl-hz-stage { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; max-width: 420px; }
      .btl-hz-card {
        width: min(64vw, 248px); aspect-ratio: 63 / 88; border-radius: 14px;
        overflow: hidden; border: 2.5px solid rgba(255,255,255,0.45);
        box-shadow: 0 18px 40px rgba(0,0,0,0.68); background: #0f172a;
      }
      .btl-hz-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-hz-nav {
        width: 38px; height: 38px; border-radius: 50%; background: rgba(255,255,255,0.18);
        color: #fff; font-size: 24px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .btl-hz-info {
        width: 100%; max-width: 340px; margin-top: 10px; padding: 10px 12px;
        background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18);
        border-radius: 14px; color: #f8fafc; font-size: 11.5px; line-height: 1.45; max-height: 22dvh; overflow-y: auto;
      }
      .btl-hz-actions { display: flex; gap: 8px; width: 100%; max-width: 340px; margin-top: 10px; }

      .btl-coin-overlay {
        position: fixed; inset: 0; z-index: 246;
        background: rgba(9, 15, 30, 0.84); backdrop-filter: blur(6px);
        display: none; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center;
      }
      .btl-coin-overlay.is-open { display: flex; }
      .btl-coin-stage { width: 124px; height: 124px; perspective: 800px; margin-bottom: 18px; }
      .btl-coin-3d { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; }
      .btl-coin-face {
        position: absolute; inset: 0; border-radius: 50%; backface-visibility: hidden; -webkit-backface-visibility: hidden;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        border: 5px solid #fef08a; box-shadow: 0 12px 30px rgba(0,0,0,0.55), inset 0 0 18px rgba(255,255,255,0.45);
      }
      .btl-coin-front { background: radial-gradient(circle at 32% 30%, #fde047 0%, #f59e0b 65%, #b45309 100%); color: #451a03; }
      .btl-coin-back { background: radial-gradient(circle at 32% 30%, #e2e8f0 0%, #64748b 65%, #1e293b 100%); border-color: #cbd5e1; color: #f8fafc; transform: rotateY(180deg); }
      .btl-coin-3d.is-spin-heads { animation: btlCoinHeads 1.5s cubic-bezier(0.2, 0.8, 0.25, 1) forwards; }
      .btl-coin-3d.is-spin-tails { animation: btlCoinTails 1.5s cubic-bezier(0.2, 0.8, 0.25, 1) forwards; }
      @keyframes btlCoinHeads {
        0% { transform: translateY(0) scale(0.9) rotateY(0deg); }
        45% { transform: translateY(-75px) scale(1.22) rotateY(720deg); }
        100% { transform: translateY(0) scale(1) rotateY(1440deg); }
      }
      @keyframes btlCoinTails {
        0% { transform: translateY(0) scale(0.9) rotateY(0deg); }
        45% { transform: translateY(-75px) scale(1.22) rotateY(900deg); }
        100% { transform: translateY(0) scale(1) rotateY(1620deg); }
      }

      .btl-turn-banner-overlay {
        position: fixed; inset: 0; z-index: 232; pointer-events: none;
        display: none; align-items: center; justify-content: center;
      }
      .btl-turn-banner-overlay.is-open { display: flex; }
      .btl-turn-band {
        width: 100%; padding: 18px 16px; text-align: center; color: #fff;
        box-shadow: 0 12px 32px rgba(0,0,0,0.45);
        border-top: 2px solid rgba(255,255,255,0.65); border-bottom: 2px solid rgba(255,255,255,0.65);
        animation: btlBandSlide 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-turn-band.is-your-turn { background: linear-gradient(90deg, rgba(16,185,129,0.2) 0%, #059669 22%, #0ea5e9 78%, rgba(14,165,233,0.2) 100%); }
      .btl-turn-band.is-ai-turn { background: linear-gradient(90deg, rgba(239,68,68,0.2) 0%, #dc2626 22%, #f97316 78%, rgba(249,115,22,0.2) 100%); }
      .btl-turn-band.is-end { background: linear-gradient(90deg, rgba(30,41,59,0.2) 0%, #1e293b 25%, #475569 75%, rgba(30,41,59,0.2) 100%); }
      .btl-turn-band-main { font-size: 26px; font-weight: 900; letter-spacing: 0.12em; text-shadow: 0 3px 10px rgba(0,0,0,0.35); }
      .btl-turn-band-sub { font-size: 12.5px; font-weight: 800; opacity: 0.94; margin-top: 2px; }
      @keyframes btlBandSlide {
        0% { opacity: 0; transform: scaleY(0.4) translateX(-40px); }
        100% { opacity: 1; transform: scaleY(1) translateX(0); }
      }
.btl-draw-overlay {
        position: fixed; inset: 0; bottom: var(--host-bottom-offset, 0px); z-index: 242;
        background: rgba(9, 15, 30, 0.52);
        display: none; flex-direction: column; align-items: center; justify-content: center;
        padding: 16px; transition: background 0.32s ease;
      }
      .btl-draw-overlay.is-open { display: flex; }
      .btl-draw-badge {
        background: rgba(15, 23, 42, 0.92); color: #fef08a; border: 1.5px solid #facc15;
        border-radius: 9999px; padding: 4px 14px; font-size: 12px; font-weight: 900;
        margin-bottom: 12px; transition: opacity 0.2s ease;
      }
      .btl-draw-stage {
        display: flex; align-items: center; justify-content: center; flex-wrap: wrap;
        gap: 8px; max-width: 360px;
        animation: btlDrawPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-draw-card {
        width: min(56vw, 215px); aspect-ratio: 63 / 88; border-radius: 13px;
        border: 3px solid #facc15; overflow: hidden; background: #0f172a;
        box-shadow: 0 18px 40px rgba(0,0,0,0.7);
      }
      .btl-draw-stage.is-multi .btl-draw-card {
        width: min(24vw, 88px); border-radius: 8px; border-width: 2px;
      }
      .btl-draw-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-draw-fb {
        width: 100%; height: 100%; padding: 8px;
        display: flex; flex-direction: column; text-align: center;
      }
      .btl-draw-name {
        margin-top: 10px; font-size: 14px; font-weight: 900; color: #fff;
        text-shadow: 0 2px 8px rgba(0,0,0,0.85); transition: opacity 0.2s ease;
      }
      .btl-draw-hint {
        margin-top: 4px; font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.62);
        transition: opacity 0.2s ease;
      }
      .btl-draw-overlay.is-to-hand { background: transparent; pointer-events: none; }
      .btl-draw-overlay.is-to-hand .btl-draw-badge,
      .btl-draw-overlay.is-to-hand .btl-draw-name,
      .btl-draw-overlay.is-to-hand .btl-draw-hint { opacity: 0; }
      .btl-draw-overlay.is-to-hand .btl-draw-stage {
        animation: btlDrawToHand 0.34s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      @keyframes btlDrawPopIn {
        0% { opacity: 0; transform: translateY(-18px) scale(0.72); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes btlDrawToHand {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(36vh) scale(0.26); }
      }
      .btl-hand-card.is-just-drawn { animation: btlHandArrive 0.55s ease; }
      @keyframes btlHandArrive {
        0% { transform: translateY(-12px) scale(1.1); box-shadow: 0 0 14px #facc15; }
        100% { transform: translateY(0) scale(1); }
      }
      .btl-hz-tool-box {
        width: 100%; max-width: 340px; margin: 8px auto 0; padding: 8px 10px;
        background: rgba(15, 23, 42, 0.92); border: 1.5px solid #38bdf8; border-radius: 12px;
        display: none; align-items: center; gap: 8px; color: #f8fafc;
      }
      .btl-hz-tool-thumb {
        width: 34px; aspect-ratio: 63 / 88; object-fit: cover; border-radius: 5px; flex-shrink: 0;
      }
      .btl-hz-tool-icon {
        width: 34px; height: 46px; border-radius: 5px; background: #1e293b;
        display: inline-flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;
      }
      .btl-hz-tool-info { flex: 1; min-width: 0; text-align: left; }
      .btl-hz-tool-name { font-size: 12px; font-weight: 900; color: #7dd3fc; line-height: 1.3; }
      .btl-hz-tool-eff {
        font-size: 11px; font-weight: 700; color: #e2e8f0; line-height: 1.35;
        margin-top: 2px; word-break: break-word;
      }
      .btl-hz-tool-btn {
        padding: 6px 10px; border-radius: 9px; border: 1.5px solid #38bdf8;
        background: #0369a1; color: #fff; font-size: 11px; font-weight: 800; flex-shrink: 0;
      }
      .btl-hz-ab-box {
        width: 100%; max-width: 340px; margin: 8px auto 0; padding: 8px 10px;
        background: rgba(30, 15, 58, 0.92); border: 1.5px solid #a855f7; border-radius: 12px;
        display: none; align-items: center; gap: 8px; color: #f8fafc;
      }
      .btl-hz-ab-info { flex: 1; min-width: 0; text-align: left; }
      .btl-hz-ab-name { font-size: 12px; font-weight: 900; color: #d8b4fe; line-height: 1.3; }
      .btl-hz-ab-eff {
        font-size: 11px; font-weight: 700; color: #e2e8f0; line-height: 1.35;
        margin-top: 2px; word-break: break-word;
      }
      .btl-hz-ab-btn {
        padding: 7px 12px; border-radius: 9px; border: 1.5px solid #c084fc;
        background: #7e22ce; color: #fff; font-size: 11.5px; font-weight: 900; flex-shrink: 0;
      }
      .btl-hz-ab-btn:disabled { opacity: 0.45; background: #475569; border-color: #64748b; }
       .btl-cutin-overlay {
        position: fixed; inset: 0; z-index: 230;
        display: none; align-items: center; justify-content: center; padding: 20px;
        background: rgba(9, 15, 30, 0.42);
      }
      .btl-cutin-overlay.is-open { display: flex; }
      .btl-cutin-box {
        width: min(270px, 78vw); background: rgba(15, 23, 42, 0.95); color: #fff;
        border-radius: 20px; padding: 14px 14px 10px; text-align: center;
        border: 2px solid #38bdf8; box-shadow: 0 18px 40px rgba(0,0,0,0.62);
        animation: btlCutinPop 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-cutin-box.is-attack { border-color: #f97316; background: linear-gradient(180deg, rgba(124,45,18,0.96) 0%, rgba(15,23,42,0.96) 100%); }
      .btl-cutin-box.is-ko { border-color: #ef4444; background: linear-gradient(180deg, rgba(127,29,29,0.96) 0%, rgba(15,23,42,0.96) 100%); }
      .btl-cutin-box.is-evolve { border-color: #facc15; }
      .btl-cutin-box.is-trainer { border-color: #a855f7; }
      .btl-cutin-box.is-energy { border-color: #14b8a6; }
      .btl-cutin-badge {
        display: inline-block; background: rgba(255,255,255,0.16); border-radius: 9999px;
        padding: 2px 10px; font-size: 11px; font-weight: 900; margin-bottom: 8px;
      }
      .btl-cutin-visual { width: 114px; aspect-ratio: 63 / 88; margin: 0 auto 9px; border-radius: 9px; overflow: hidden; box-shadow: 0 8px 20px rgba(0,0,0,0.55); }
      .btl-cutin-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-cutin-fb { width: 100%; height: 100%; border: 2px solid #fff; border-radius: 9px; padding: 6px; display: flex; flex-direction: column; justify-content: space-between; }
      .btl-cutin-title { font-size: 14.5px; font-weight: 900; line-height: 1.3; }
      .btl-cutin-detail { font-size: 11.5px; color: #e2e8f0; font-weight: 700; margin-top: 3px; }
      .btl-cutin-tap-hint { font-size: 9.5px; color: rgba(255,255,255,0.48); margin-top: 7px; font-weight: 700; }
      @keyframes btlCutinPop {
        0% { opacity: 0; transform: scale(0.84) translateY(14px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }

     .btl-opt-wrap {
        display: flex; align-items: center; gap: 6px; width: 100%;
      }
      .btl-opt-row {
        flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 9px 10px;
        background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 11px;
        font-size: 12.5px; font-weight: 800; color: #1e293b;
      }
      .btl-opt-row:disabled { opacity: 0.45; }
      .btl-opt-thumb-btn {
        padding: 0; border: 0; background: transparent; flex-shrink: 0; cursor: pointer;
        border-radius: 5px; overflow: hidden; display: inline-flex;
      }
      .btl-opt-thumb { width: 34px; aspect-ratio: 63/88; object-fit: cover; border-radius: 4px; flex-shrink: 0; display: block; }
      .btl-opt-zoom-btn {
        width: 36px; height: 36px; flex-shrink: 0; border-radius: 10px;
        background: #e0f2fe; border: 1.5px solid #38bdf8; color: #0369a1;
        font-size: 15px; display: inline-flex; align-items: center; justify-content: center;
      }
      .btl-spec-row { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 8px; }
    `;
    document.head.appendChild(style);

    const decksView = document.getElementById("view-decks");
    const decksList = document.getElementById("decksListContainer");
    if (decksView && decksList && !document.getElementById("btlLaunchBanner")) {
      const card = document.createElement("div");
      card.id = "btlLaunchBanner";
      card.className = "btl-launch-card";
      card.innerHTML = `
        <div style="min-width:0;">
          <div style="font-weight:900;font-size:14px;">⚔️ オフラインAI対戦</div>
          <div style="font-size:11px;color:#c7d2fe;">本家60枚・初期裏向きオープン・スタジアム確認対応</div>
        </div>
        <button id="btlOpenLobbyBtn" class="btl-launch-btn" type="button">対戦する</button>
      `;
      decksView.insertBefore(card, decksList);
      card.querySelector("#btlOpenLobbyBtn").addEventListener("click", () => openLobbyModal());
    }

    const pdsBar = document.querySelector("#pocketDeckSheet .pds-action-bar");
    if (pdsBar && !document.getElementById("pdsBattleBtn")) {
      const b = document.createElement("button");
      b.id = "pdsBattleBtn";
      b.type = "button";
      b.className = "pds-edit-pill";
      b.style.cssText = "background:#fee2e2;border-color:#ef4444;color:#b91c1c;";
      b.textContent = "⚔️ AI対戦";
      b.addEventListener("click", () => {
        const titleEl = document.getElementById("pdsDeckTitleBar");
        openLobbyModal(titleEl ? titleEl.textContent.trim() : null);
      });
      pdsBar.appendChild(b);
    }

    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div id="btlLobbyModal" class="modal-backdrop" style="z-index:200;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">⚔️ AI対戦ロビー（本家60枚ルール）</h3>
            <button id="btlCloseLobbyBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div class="form-group">
            <label>あなたのデッキ</label>
            <select id="btlPlayerDeckSelect" class="form-control"></select>
          </div>
          <div id="btlDeckDataStatus" style="font-size:11.5px;background:#f1f5f9;padding:7px 10px;border-radius:10px;margin-bottom:8px;color:#334155;"></div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
            <button id="btlAiScanDeckBtn" class="btn-ai-pill" type="button" style="padding:8px 12px;font-size:12px;width:100%;">✨ Gemini AIでワザ・HPを一括読取</button>
            <button id="btlEditDeckSpecsBtn" class="btn-pill-secondary" type="button" style="padding:7px 12px;justify-content:center;width:100%;">📝 デッキ内カードのワザ・HP・弱点を編集</button>
          </div>
          <div class="form-group">
            <label>対戦相手（オフラインAI）のデッキ</label>
            <select id="btlAiDeckSelect" class="form-control"></select>
          </div>
          <button id="btlStartMatchBtn" class="btn-save-solid" type="button" style="background:linear-gradient(135deg,#f59e0b 0%,#ef4444 100%);padding:12px;">⚔️ 対戦スタート！</button>
        </div>
      </div>

      <div id="btlSpecsModal" class="modal-backdrop" style="z-index:225;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">📝 カードのワザ・特性・効果設定</h3>
            <button id="btlCloseSpecsBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:6px;margin-bottom:8px;">
            <select id="btlSpecsCatFilter" class="form-control" style="padding:6px 8px;font-size:12px;font-weight:800;">
              <option value="all">📋 すべて表示</option>
              <option value="pokemon">👾 ポケモン</option>
              <option value="goods">🎒 グッズ</option>
              <option value="tool">🛠️ どうぐ</option>
              <option value="support">🧑 サポート</option>
              <option value="stadium">🏟️ スタジアム</option>
              <option value="energy">🔋 エネルギー</option>
            </select>
            <select id="btlSpecsCardSelect" class="form-control" style="padding:6px 8px;font-size:12px;font-weight:800;">
              <option value="all">カードを選択（すべて）</option>
            </select>
          </div>
          <div id="btlSpecsList" style="max-height:54dvh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px;"></div>
          <button id="btlSaveSpecsBtn" class="btn-save-solid" type="button">設定を保存</button>
        </div>
      </div>

      <div id="btlArenaOverlay" class="btl-arena-overlay">
        <div class="btl-top-bar">
          <button id="btlQuitBtn" class="btl-pill" type="button">✕ 終了</button>
          <span id="btlTurnBadge" class="btl-turn-pill is-player">準備中</span>
          <div style="display:flex;gap:4px;">
            <button id="btlSpeedBtn" class="btl-pill" type="button">🐌 超ゆっくり</button>
            <button id="btlOpenLogBtn" class="btl-pill" type="button">📜 ログ</button>
          </div>
        </div>
        <div id="btlAiStats" class="btl-stats-strip"></div>
        <div class="btl-board-wrap">
          <div id="btlAiBench" class="btl-bench-row"></div>
          <div class="btl-active-row"><div id="btlAiActive" class="btl-active-holder"></div></div>
          <div class="btl-mid-divider">
            <span id="btlLogTicker">バトル準備中...</span>
            <span id="btlStadiumChip" style="font-size:10px;color:#6ee7b7;font-weight:800;white-space:nowrap;"></span>
          </div>
          <div class="btl-active-row"><div id="btlPlActive" class="btl-active-holder"></div></div>
          <div id="btlPlBench" class="btl-bench-row"></div>
        </div>
        <div id="btlPlStats" class="btl-stats-strip"></div>
        <div class="btl-hand-wrap"><div id="btlHandStrip" class="btl-hand-strip"></div></div>
        <div id="btlActionBar" class="btl-action-bar"></div>
      </div>

      <div id="btlTrashModal" class="modal-backdrop" style="z-index:234;">
        <div class="modal-dialog" style="max-width:460px;">
          <div class="modal-header">
            <h3 id="btlTrashTitle" class="modal-title">🗑️ トラッシュ</h3>
            <button id="btlCloseTrashBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div style="font-size:11px;color:#64748b;margin-bottom:8px;">新しい順に表示（カードをタップすると拡大確認できます）</div>
          <div id="btlTrashGrid" class="btl-trash-grid"></div>
        </div>
      </div>

      <div id="btlHandZoomOverlay" class="btl-hand-zoom-overlay">
        <div id="btlHzPos" style="font-size:11.5px;font-weight:800;color:#cbd5e1;margin-bottom:8px;">カード確認</div>
        <div id="btlHzStage" class="btl-hz-stage">
          <button id="btlHzPrevBtn" class="btl-hz-nav" type="button">‹</button>
          <div id="btlHzCardBox" class="btl-hz-card"></div>
          <button id="btlHzNextBtn" class="btl-hz-nav" type="button">›</button>
        </div>
        <div id="btlHzInfo" class="btl-hz-info"></div>
        <div id="btlHzActions" class="btl-hz-actions"></div>
      </div>

      <div id="btlCoinOverlay" class="btl-coin-overlay">
        <div class="btl-coin-stage">
          <div id="btlCoin3d" class="btl-coin-3d">
            <div class="btl-coin-face btl-coin-front">
              <div style="font-size:34px;line-height:1;">⚡</div>
              <div id="btlCoinFrontLabel" style="font-size:14px;font-weight:900;margin-top:3px;">表・先攻</div>
            </div>
            <div class="btl-coin-face btl-coin-back">
              <div style="font-size:32px;line-height:1;">🔮</div>
              <div id="btlCoinBackLabel" style="font-size:14px;font-weight:900;margin-top:3px;">裏・後攻</div>
            </div>
          </div>
        </div>
        <div id="btlCoinTitle" style="font-size:19px;font-weight:900;color:#fff;margin-bottom:6px;">先攻・後攻を決めています...</div>
        <div id="btlCoinSub" style="font-size:12px;color:#cbd5e1;font-weight:700;max-width:300px;"></div>
        <div id="btlCoinChoiceBtns" style="display:none;gap:10px;margin-top:16px;width:100%;max-width:300px;justify-content:center;">
          <button id="btlChooseFirstBtn" type="button" class="btn-save-solid" style="flex:1;background:linear-gradient(135deg,#f59e0b 0%,#ea580c 100%);padding:11px 10px;">⚡ 先攻を選ぶ</button>
          <button id="btlChooseSecondBtn" type="button" class="btn-save-solid" style="flex:1;background:linear-gradient(135deg,#0284c7 0%,#2563eb 100%);padding:11px 10px;">🛡️ 後攻を選ぶ</button>
        </div>
      </div>

      <div id="btlTurnBannerOverlay" class="btl-turn-banner-overlay">
        <div id="btlTurnBannerBand" class="btl-turn-band is-your-turn">
          <div id="btlTurnBannerMain" class="btl-turn-band-main">YOUR TURN</div>
          <div id="btlTurnBannerSub" class="btl-turn-band-sub">あなたの番</div>
        </div>
      </div>
      
<div id="btlDrawOverlay" class="btl-draw-overlay">
        <div id="btlDrawBadge" class="btl-draw-badge">🃏 ドロー！</div>
        <div id="btlDrawStage" class="btl-draw-stage"></div>
        <div id="btlDrawName" class="btl-draw-name"></div>
        <div class="btl-draw-hint">タップで手札へ</div>
      </div>
      
      <div id="btlCutinOverlay" class="btl-cutin-overlay">
        <div id="btlCutinCard" class="btl-cutin-box"></div>
      </div>

      <div id="btlSelectModal" class="modal-backdrop" style="z-index:240;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="btlSelectTitle" class="modal-title">選択</h3>
            <button id="btlSelectCancelBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div id="btlSelectSub" style="font-size:12px;color:#475569;white-space:pre-line;margin-bottom:10px;"></div>
          <div id="btlSelectDeckSummary" style="display:none;margin-bottom:10px;"></div>
          <div id="btlSelectList" style="max-height:55dvh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;"></div>
        </div>
      </div>

      <div id="btlLogModal" class="modal-backdrop" style="z-index:245;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">📜 バトルログ</h3>
            <button id="btlCloseLogBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div id="btlLogBody" style="max-height:60dvh;overflow-y:auto;display:flex;flex-direction:column;gap:5px;font-size:12px;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById("btlCloseLobbyBtn").addEventListener("click", closeLobbyModal);
    document.getElementById("btlPlayerDeckSelect").addEventListener("change", refreshLobbyDeckStats);
    document.getElementById("btlAiScanDeckBtn").addEventListener("click", runBulkScanDeckSpecs);
    document.getElementById("btlEditDeckSpecsBtn").addEventListener("click", openDeckSpecsEditor);
    document.getElementById("btlCloseSpecsBtn").addEventListener("click", () => document.getElementById("btlSpecsModal").classList.remove("is-open"));
    document.getElementById("btlStartMatchBtn").addEventListener("click", () => {
      startMatch(document.getElementById("btlPlayerDeckSelect").value, document.getElementById("btlAiDeckSelect").value);
    });

    document.getElementById("btlSpeedBtn").addEventListener("click", () => {
      if (aiSpeedMode === "superslow") aiSpeedMode = "slow";
      else if (aiSpeedMode === "slow") aiSpeedMode = "normal";
      else aiSpeedMode = "superslow";
      renderBattleArena();
      const label = aiSpeedMode === "superslow" ? "🐌 超ゆっくり（じっくり確認）" : aiSpeedMode === "slow" ? "🐢 ゆっくり" : "🐇 標準";
      toast(`演出速度：${label}`);
    });

    document.getElementById("btlCutinOverlay").addEventListener("click", () => {
      if (cutinSkipResolver) cutinSkipResolver();
    });
    document.getElementById("btlDrawOverlay").addEventListener("click", () => {
      if (drawSkipResolver) drawSkipResolver();
    });
    document.getElementById("btlCoinOverlay").addEventListener("click", () => {
      if (coinChoiceResolver) return;
      if (coinSkipResolver) coinSkipResolver();
      if (drawSkipResolver) drawSkipResolver();
      drawShowcaseQueue = [];
      pendingHandUids.clear();
      justDrawnUids.clear();
      document.getElementById("btlDrawOverlay").classList.remove("is-open", "is-to-hand");
    });

    var closeTrashModal = typeof closeTrashModal === "function" ? closeTrashModal : function () {
      const m = document.getElementById("btlTrashModal");
      if (m) m.classList.remove("is-open", "open", "show");
    };

    document.getElementById("btlCloseTrashBtn").addEventListener("click", closeTrashModal);
    document.getElementById("btlTrashModal").addEventListener("click", (e) => {
      if (e.target.id === "btlTrashModal") closeTrashModal();
    });
    document.getElementById("btlHandZoomOverlay").addEventListener("click", (e) => {
      if (e.target.id === "btlHandZoomOverlay") closeCardZoom();
    });
    document.getElementById("btlHzPrevBtn").addEventListener("click", () => stepCardZoom(-1));
    document.getElementById("btlHzNextBtn").addEventListener("click", () => stepCardZoom(1));

    const hzStage = document.getElementById("btlHzStage");
    let hzStartX = 0;
    hzStage.addEventListener("touchstart", (e) => { if (e.touches.length === 1) hzStartX = e.touches[0].clientX; }, { passive: true });
    hzStage.addEventListener("touchend", (e) => {
      const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : hzStartX;
      const dx = endX - hzStartX;
      if (dx < -45) stepCardZoom(1);
      else if (dx > 45) stepCardZoom(-1);
    });

    document.getElementById("btlQuitBtn").addEventListener("click", () => {
      matchSessionId++;
      aiBusy = false;
      if (cutinSkipResolver) cutinSkipResolver();
      if (coinSkipResolver) coinSkipResolver();
      if (coinChoiceResolver) { const fn = coinChoiceResolver; coinChoiceResolver = null; fn(null); }
      const cBox = document.getElementById("btlCoinChoiceBtns");
      if (cBox) cBox.style.display = "none";
      closeCardZoom();
      closeTrashModal();
      document.getElementById("btlCoinOverlay").classList.remove("is-open");
      document.getElementById("btlTurnBannerOverlay").classList.remove("is-open");
      document.getElementById("btlCutinOverlay").classList.remove("is-open");
      document.getElementById("btlArenaOverlay").classList.remove("is-open");
      G = null;
    });
    document.getElementById("btlOpenLogBtn").addEventListener("click", () => {
      const lb = document.getElementById("btlLogBody");
      lb.innerHTML = (G?.logs || []).map((l) => `<div style="padding:5px 8px;border-radius:8px;background:${l.kind === "ko" ? "#fee2e2" : l.kind === "attack" ? "#ffedd5" : l.kind === "turn" ? "#e0f2fe" : "#f8fafc"};font-weight:${l.kind === "turn" || l.kind === "win" ? "900" : "600"};">${esc(l.msg)}</div>`).join("");
      document.getElementById("btlLogModal").classList.add("is-open");
    });
    document.getElementById("btlCloseLogBtn").addEventListener("click", () => document.getElementById("btlLogModal").classList.remove("is-open"));
  }

  loadBattleMeta();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectStylesAndDom);
  else injectStylesAndDom();
})();
