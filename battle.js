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
    energy_retrieval: "エネルギー回収（トラッシュから基本エネ2枚まで選んで手札へ）",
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
  let weaknessEnabled = true;
  let manualDualMode = false;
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

  /* 一人二役・Undo・山札/トラッシュ閲覧・効果音用の状態管理 */
  const SFX_MUTE_KEY = "pokeca_battle_sfx_muted_v1";
  const DECK_RECORDS_KEY = "pokeca_deck_records_v1";
  const MATCHUP_RECORDS_KEY = "pokeca_matchup_records_v1";
  const BATTLE_HISTORY_KEY = "pokeca_battle_history_v1";
  let matchupActiveTab = "matrix";
  let matchupSelectedHistoryIdx = -1;

  function loadMatchupRecords() {
    try {
      const raw = localStorage.getItem(MATCHUP_RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }

  function loadBattleHistory() {
    try {
      const raw = localStorage.getItem(BATTLE_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function recordMatchupAndHistory(pKey, pName, aKey, aName, playerWon, turns, reason, logs, isDual) {
    if (!pName || !aName) return;
    const keyA = String(pKey || pName);
    const keyB = String(aKey || aName);
    // デッキ相性マトリクス（双方向記録）
    const rec = loadMatchupRecords();
    const ensure = (me, meName, opp, oppName) => {
      if (!rec[me]) rec[me] = { name: meName, vs: {} };
      rec[me].name = meName;
      if (!rec[me].vs[opp]) rec[me].vs[opp] = { name: oppName, wins: 0, losses: 0 };
      rec[me].vs[opp].name = oppName;
      return rec[me].vs[opp];
    };
    const slotAB = ensure(keyA, pName, keyB, aName);
    if (playerWon) slotAB.wins++; else slotAB.losses++;
    if (keyA !== keyB) {
      const slotBA = ensure(keyB, aName, keyA, pName);
      if (playerWon) slotBA.losses++; else slotBA.wins++;
    }
    try { localStorage.setItem(MATCHUP_RECORDS_KEY, JSON.stringify(rec)); } catch (_) {}

    // 直近10試合のターン別ログ履歴
    const hist = loadBattleHistory();
    const compactLogs = (logs || []).slice(-200).map((l) => ({
      msg: String(l.msg || ""),
      kind: l.kind || "normal",
      turn: Number(l.turn) || 1
    }));
    hist.unshift({
      ts: Date.now(),
      pName,
      aName,
      playerWon: Boolean(playerWon),
      isDual: Boolean(isDual),
      turns: Number(turns) || 1,
      reason: String(reason || ""),
      logs: compactLogs
    });
    if (hist.length > 10) hist.length = 10;
    try { localStorage.setItem(BATTLE_HISTORY_KEY, JSON.stringify(hist)); } catch (_) {}
  }

  function renderGroupedTurnLogsHtml(logs, defaultOpenLatestOnly = true) {
    const arr = Array.isArray(logs) ? logs : [];
    if (arr.length === 0) {
      return `<div style="text-align:center;color:#64748b;padding:16px;">ログはまだありません</div>`;
    }
    const groups = new Map();
    arr.forEach((l) => {
      const t = Number(l.turn) || 1;
      if (!groups.has(t)) groups.set(t, []);
      groups.get(t).push(l);
    });
    const turnNums = [...groups.keys()].sort((a, b) => b - a);
    return turnNums.map((t, idx) => {
      const items = groups.get(t) || [];
      const koCnt = items.filter((x) => x.kind === "ko").length;
      const atkCnt = items.filter((x) => x.kind === "attack").length;
      const isOpen = defaultOpenLatestOnly ? (idx === 0) : true;
      const badge = `${koCnt > 0 ? `💥${koCnt} ` : ""}${atkCnt > 0 ? `⚔️${atkCnt} ` : ""}${items.length}件`;
      const rows = items.map((l) => {
        const bg = l.kind === "ko" ? "#fee2e2" : l.kind === "attack" ? "#ffedd5" : l.kind === "turn" ? "#e0f2fe" : l.kind === "win" ? "#fef3c7" : "#f8fafc";
        const fw = (l.kind === "turn" || l.kind === "win" || l.kind === "ko") ? "900" : "600";
        return `<div style="padding:4px 8px;border-radius:7px;background:${bg};color:#0f172a;font-weight:${fw};margin-top:3px;">${esc(l.msg)}</div>`;
      }).join("");
      return `
        <details class="btl-log-turn-group"${isOpen ? " open" : ""}>
          <summary class="btl-log-turn-summary">
            <span>ターン ${t}</span>
            <span style="font-size:10.5px;color:#475569;">${badge}</span>
          </summary>
          <div style="padding:4px 2px 2px;">${rows}</div>
        </details>
      `;
    }).join("");
  }
  const matchPhotoMap = new Map();
  let turnHistoryStack = [];
  let turnStartSnapshot = null;
  let pileViewState = { owner: "player", pile: "discard", cat: "all" };
  let lastPlayedLandingUid = null;
  let lastPlayerChoiceId = null;
  let lastAiChoiceId = null;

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

  function recordDeckAiMatchResult(deckId, isWin) {
    if (!deckId) return;
    const records = loadDeckRecords();
    const cur = records[deckId] || { wins: 0, losses: 0, lastPlayedAt: 0 };
    if (isWin) cur.wins = (Number(cur.wins) || 0) + 1;
    else cur.losses = (Number(cur.losses) || 0) + 1;
    cur.lastPlayedAt = Date.now();
    records[deckId] = cur;
    try { localStorage.setItem(DECK_RECORDS_KEY, JSON.stringify(records)); } catch (_) {}
    try { window.dispatchEvent(new CustomEvent("pokecaDeckRecordsUpdated")); } catch (_) {}
  }

  /* Web Audio API 効果音エンジン（外部ファイル不使用） */
  const BattleSfx = {
    ctx: null,
    muted: (() => {
      try { return localStorage.getItem(SFX_MUTE_KEY) === "1"; } catch (_) { return false; }
    })(),
    ensureCtx() {
      if (this.muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try { this.ctx = new AC(); } catch (_) { return null; }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    toggle() {
      this.muted = !this.muted;
      try { localStorage.setItem(SFX_MUTE_KEY, this.muted ? "1" : "0"); } catch (_) {}
      if (!this.muted) this.playEnergy();
      return this.muted;
    },
    playDraw() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const dur = 0.13;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1400, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(3400, ctx.currentTime + dur);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
      } catch (_) {}
    },
    playEnergy() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(784, now);
        osc.frequency.setValueAtTime(1174.66, now + 0.065);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } catch (_) {}
    },
    playCoin() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        [2093, 3136].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.16);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.055, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.34);
        });
      } catch (_) {}
    },
    playDamage() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.22);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);

        const len = Math.floor(ctx.sampleRate * 0.14);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 650;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        src.connect(lp);
        lp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
      } catch (_) {}
    }
  };

  function isManualDualMode() {
    return Boolean(G ? G.manualDualMode : manualDualMode);
  }
  function isAiAutoSide(sideKey) {
    return sideKey === "ai" && !isManualDualMode();
  }
  function getCtrlSideKey() {
    if (!G) return "player";
    if (!isManualDualMode()) return "player";
    if (G.phase === "setup") return G.setupViewSide || "player";
    return G.activeSide || "player";
  }

  function registerMatchPhotos(cards) {
    (cards || []).forEach((c) => {
      if (c && c.uid && c.photoUrl) matchPhotoMap.set(c.uid, c.photoUrl);
    });
  }

  function stripPhotoUrlsForClone(val) {
    if (!val || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(stripPhotoUrlsForClone);
    const out = {};
    Object.keys(val).forEach((k) => {
      if (k === "photoUrl") out[k] = "";
      else out[k] = stripPhotoUrlsForClone(val[k]);
    });
    return out;
  }

  function restorePhotoUrlsInObject(val) {
    if (!val || typeof val !== "object") return;
    if (Array.isArray(val)) {
      val.forEach(restorePhotoUrlsInObject);
      return;
    }
    if (val.uid && matchPhotoMap.has(val.uid)) {
      val.photoUrl = matchPhotoMap.get(val.uid);
    }
    Object.keys(val).forEach((k) => {
      if (k !== "photoUrl" && val[k] && typeof val[k] === "object") {
        restorePhotoUrlsInObject(val[k]);
      }
    });
  }

  function createBattleSnapshot() {
    if (!G) return null;
    try {
      return stripPhotoUrlsForClone(G);
    } catch (_) {
      return null;
    }
  }

  function commitUndoSnapshot(snap) {
    if (!snap) return;
    turnHistoryStack.push(snap);
    if (turnHistoryStack.length > 30) turnHistoryStack.shift();
  }

  function pushUndoSnapshot() {
    const snap = createBattleSnapshot();
    if (snap) commitUndoSnapshot(snap);
  }

  function restoreBattleSnapshot(snap, toastMsg) {
    if (!snap) return;
    matchSessionId++;
    aiBusy = false;
    drawShowcaseQueue = [];
    drawShowcaseRunning = false;
    pendingHandUids.clear();
    justDrawnUids.clear();
    if (cutinSkipResolver) { const fn = cutinSkipResolver; cutinSkipResolver = null; fn(); }
    if (coinSkipResolver) { const fn = coinSkipResolver; coinSkipResolver = null; fn(); }
    if (drawSkipResolver) { const fn = drawSkipResolver; drawSkipResolver = null; fn(); }
    closeCardZoom();
    closeTrashModal();
    const selModal = document.getElementById("btlSelectModal");
    if (selModal) selModal.classList.remove("is-open");
    const coinOv = document.getElementById("btlCoinOverlay");
    if (coinOv) coinOv.classList.remove("is-open");
    const turnOv = document.getElementById("btlTurnBannerOverlay");
    if (turnOv) turnOv.classList.remove("is-open");
    const drawOv = document.getElementById("btlDrawOverlay");
    if (drawOv) drawOv.classList.remove("is-open", "is-to-hand");
    const cutinOv = document.getElementById("btlCutinOverlay");
    if (cutinOv) cutinOv.classList.remove("is-open");

    const cloned = JSON.parse(JSON.stringify(snap));
    restorePhotoUrlsInObject(cloned);
    G = cloned;
    if (toastMsg) {
      addLog(`↩️ ${toastMsg}`, "info");
      toast(toastMsg);
    }
    renderBattleArena();
  }

  function undoLastBattleStep() {
    if (!G || turnHistoryStack.length === 0) return toast("戻せる操作履歴がありません");
    if (aiBusy) return toast("処理完了まで少し待ってください");
    const prev = turnHistoryStack.pop();
    restoreBattleSnapshot(prev, "1手前の盤面に戻しました");
  }

  function resetToTurnStart() {
    if (!G || !turnStartSnapshot) return toast("ターン開始時の記録がありません");
    if (aiBusy) return toast("処理完了まで少し待ってください");
    turnHistoryStack = [];
    restoreBattleSnapshot(turnStartSnapshot, `ターン${turnStartSnapshot.turn}の開始時に戻しました`);
  }
  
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
    try { window.dispatchEvent(new CustomEvent("pokecaBattleMetaUpdated")); } catch (_) {}
  }
  function resolveBundledPhotoId(rawPathOrId) {
    if (typeof rawPathOrId !== "string" || !rawPathOrId) return "";
    if (/^p\d+_\d{3,4}$/.test(rawPathOrId)) return rawPathOrId;
    let m = rawPathOrId.match(/^cards\/(p\d+_\d{3,4})\.(jpg|jpeg|png)$/i);
    if (m) return m[1].toLowerCase();
    m = rawPathOrId.match(/^ポケカ\/IMG_(\d{4})\.(jpg|jpeg|png|heic)$/i);
    if (m) {
      const num = Number(m[1]);
      if (num >= 9018 && num <= 9068) return `p1_${m[1]}`;
    }
    m = rawPathOrId.match(/^ポケカ2\/ファイル_(\d{3})\.png$/i);
    if (m) return `p2_${m[1]}`;
    m = rawPathOrId.match(/^ポケカ3\/IMG_(\d{4})\.(jpg|jpeg|png|heic)$/i);
    if (m) return `p3_${m[1]}`;
    m = rawPathOrId.match(/^ポケカ3\/ファイル_(\d{3})\.png$/i);
    if (m) return `p3_${m[1]}`;
    return "";
  }
  function getBundledPhotoDataUrl(rawPathOrId) {
    const id = resolveBundledPhotoId(rawPathOrId);
    if (!id) return "";
    const map = window.__POKECA_BUNDLED_PHOTOS__;
    return (map && typeof map[id] === "string" && map[id].startsWith("data:image/")) ? map[id] : "";
  }
  function seedBundledPhotosIntoBattleMap() {
    const appState = loadAppState();
    (appState.packs || []).forEach((p) => {
      Object.entries(p.cards || {}).forEach(([slotStr, c]) => {
        if (!c || c.userRemovedPhoto) return;
        const dataUrl = getBundledPhotoDataUrl(c.bundledPhotoId || c.imagePath);
        if (!dataUrl) return;
        const key = `${p.id}__${Number(slotStr)}`;
        const cur = photoMap.get(key);
        if (!cur || (typeof cur === "string" && !cur.startsWith("data:") && !cur.startsWith("blob:"))) {
          photoMap.set(key, dataUrl);
        }
      });
    });
  }
  function loadPhotosFromDB() {
    return new Promise((resolve) => {
      const finish = () => {
        seedBundledPhotosIntoBattleMap();
        resolve();
      };
      if (!window.indexedDB) return finish();
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onsuccess = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(DB_STORE)) return finish();
          const tx = db.transaction(DB_STORE, "readonly");
          const cur = tx.objectStore(DB_STORE).openCursor();
          cur.onsuccess = (ev) => {
            const c = ev.target.result;
            if (c) {
              const val = c.value;
              if (typeof val === "string" && !val.startsWith("data:") && !val.startsWith("blob:")) {
                const dataUrl = getBundledPhotoDataUrl(val);
                if (dataUrl) photoMap.set(c.key, dataUrl);
              } else {
                photoMap.set(c.key, val);
              }
              c.continue();
            } else finish();
          };
          cur.onerror = () => finish();
        };
        req.onerror = () => finish();
      } catch (_) { finish(); }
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
    BattleSfx.playCoin();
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
    BattleSfx.playCoin();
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
    const dualOn = isManualDualMode();
    band.className = `btl-turn-band ${isPl ? "is-your-turn" : "is-ai-turn"}`;
    mainTxt.textContent = dualOn ? (isPl ? "P1 TURN" : "P2 TURN") : (isPl ? "YOUR TURN" : "AI'S TURN");
    subTxt.textContent = `TURN ${nextTurnNum} — ${G && G[nextSideKey] ? G[nextSideKey].name : (isPl ? "あなた" : "相手")}の番`;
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
    await wait(pace(820));
    if (!isSessionAlive(sid)) return;
  }

  function resolveSlotSelector(sideKey, benchIdx = -1) {
    if (benchIdx >= 0) {
      return sideKey === "ai" ? `[data-ai-bench="${benchIdx}"]` : `[data-pl-bench="${benchIdx}"]`;
    }
    return sideKey === "ai" ? "#btlAiActive" : "#btlPlActive";
  }

  function playHealEffect(sideKey, benchIdx = -1, amount = 30) {
    const sel = resolveSlotSelector(sideKey, benchIdx);
    const holder = document.querySelector(sel);
    if (!holder) return;
    BattleSfx.playEnergy();
    flashBoardTarget(`${sel} .btl-pkm-card`, "is-fx-heal-glow", 900);
    const pop = document.createElement("div");
    pop.className = "btl-heal-popup";
    pop.textContent = `+${amount}`;
    holder.appendChild(pop);
    setTimeout(() => pop.remove(), 1150);
  }

  /* ワザ発動時の体当たり（タックル）＋0.1秒ヒットストップ＋画面シェイク */
  async function playAttackTackleSequence(attackerKey, defKey, dmg, sid) {
    const atkCard = document.querySelector(attackerKey === "player" ? "#btlPlActive .btl-pkm-card" : "#btlAiActive .btl-pkm-card");
    const arenaEl = document.getElementById("btlArenaOverlay");
    const tackleCls = attackerKey === "player" ? "is-fx-tackle-up" : "is-fx-tackle-down";

    if (atkCard) {
      atkCard.classList.remove("is-fx-tackle-up", "is-fx-tackle-down");
      void atkCard.offsetWidth;
      atkCard.classList.add(tackleCls);
    }

    // 手前引き〜衝突到達まで待機
    await wait(165);
    if (!isSessionAlive(sid)) return;

    // 衝突瞬間：0.1秒ヒットストップ＋フラッシュ＋効果音＋画面シェイク
    BattleSfx.playDamage();
    const defEl = document.querySelector(defKey === "ai" ? "#btlAiActive .btl-pkm-card" : "#btlPlActive .btl-pkm-card");
    if (defEl) defEl.classList.add("is-fx-hitstop");
    if (arenaEl) {
      const flash = document.createElement("div");
      flash.className = "btl-hit-flash";
      arenaEl.appendChild(flash);
      setTimeout(() => flash.remove(), 140);
    }
    await wait(100); // 0.1s ヒットストップ
    if (defEl) defEl.classList.remove("is-fx-hitstop");
    if (!isSessionAlive(sid)) return;

    if (arenaEl && dmg > 0) {
      arenaEl.classList.remove("is-fx-screen-shake");
      void arenaEl.offsetWidth;
      arenaEl.classList.add("is-fx-screen-shake");
      setTimeout(() => arenaEl.classList.remove("is-fx-screen-shake"), 340);
    }
    await wait(110);
    if (atkCard) atkCard.classList.remove(tackleCls);
  }

  /* エネルギー付与時の光るオーブ弧状飛行アニメーション */
  function playEnergyOrbFlight(fromSource, toSelector, energyType = "無色") {
    const toEl = typeof toSelector === "string" ? document.querySelector(toSelector) : toSelector;
    if (!toEl) return;
    BattleSfx.playEnergy();

    let fromEl = null;
    if (typeof fromSource === "string") {
      if (fromSource === "hand") fromEl = document.querySelector(".btl-hand-wrap");
      else if (fromSource === "deck") fromEl = document.getElementById("btlPlDeckBtn") || document.getElementById("btlPlStats");
      else if (fromSource === "discard") fromEl = document.getElementById("btlPlTrashBtn") || document.getElementById("btlPlStats");
      else fromEl = document.querySelector(fromSource);
    } else if (fromSource && fromSource.getBoundingClientRect) {
      fromEl = fromSource;
    }

    const toRect = toEl.getBoundingClientRect();
    const endX = toRect.left + toRect.width / 2;
    const endY = toRect.top + toRect.height / 2;

    let startX = window.innerWidth * 0.5;
    let startY = window.innerHeight * 0.82;
    if (fromEl) {
      const r = fromEl.getBoundingClientRect();
      startX = r.left + r.width / 2;
      startY = r.top + r.height / 2;
    }

    const ti = TYPE_INFO[energyType] || TYPE_INFO["無色"];
    const orb = document.createElement("div");
    orb.className = "btl-energy-orb-fly";
    orb.style.background = `radial-gradient(circle at 35% 35%, #ffffff 0%, ${ti.color} 55%, #0f172a 100%)`;
    orb.style.boxShadow = `0 0 18px ${ti.color}, 0 0 32px ${ti.color}`;
    orb.textContent = ti.icon;
    document.body.appendChild(orb);

    const ctrlX = (startX + endX) / 2 + (startX < endX ? -46 : 46);
    const ctrlY = Math.min(startY, endY) - 64;
    const startTs = performance.now();
    const dur = 360;

    const tick = (now) => {
      const t = Math.min(1, (now - startTs) / dur);
      const u = 1 - t;
      const x = u * u * startX + 2 * u * t * ctrlX + t * t * endX;
      const y = u * u * startY + 2 * u * t * ctrlY + t * t * endY;
      const sc = t < 0.75 ? (0.85 + 0.35 * Math.sin(t * Math.PI)) : (1.15 - (t - 0.75) * 2.2);
      orb.style.left = `${x}px`;
      orb.style.top = `${y}px`;
      orb.style.transform = `translate(-50%, -50%) scale(${Math.max(0.4, sc)})`;
      orb.style.opacity = t > 0.85 ? String((1 - t) / 0.15) : "1";
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        orb.remove();
        flashBoardTarget(typeof toSelector === "string" ? `${toSelector} .btl-pkm-card` : null, "is-fx-pulse", 650);
      }
    };
    requestAnimationFrame(tick);
  }

  /* カード移動・ドロー・トラッシュ時のスライド飛行アニメーション */
  function playCardMoveFlight(card, fromSel, toSel, dur = 260) {
    const fromEl = typeof fromSel === "string" ? document.querySelector(fromSel) : fromSel;
    const toEl = typeof toSel === "string" ? document.querySelector(toSel) : toSel;
    BattleSfx.playDraw();
    if (!fromEl || !toEl) return;
    const fr = fromEl.getBoundingClientRect();
    const tr = toEl.getBoundingClientRect();
    const ti = getCardTypeInfo(card);
    const ghost = document.createElement("div");
    ghost.className = "btl-move-fly-card";
    ghost.style.borderColor = ti.color;
    ghost.innerHTML = (card && card.photoUrl)
      ? `<img src="${card.photoUrl}" alt="" />`
      : `<div style="width:100%;height:100%;background:${ti.bg};display:flex;align-items:center;justify-content:center;font-size:16px;">${ti.icon}</div>`;
    ghost.style.left = `${fr.left + fr.width / 2}px`;
    ghost.style.top = `${fr.top + fr.height / 2}px`;
    document.body.appendChild(ghost);
    void ghost.offsetWidth;
    ghost.style.transition = `left ${dur}ms cubic-bezier(0.22,1,0.36,1), top ${dur}ms cubic-bezier(0.22,1,0.36,1), transform ${dur}ms ease, opacity ${dur}ms ease`;
    ghost.style.left = `${tr.left + tr.width / 2}px`;
    ghost.style.top = `${tr.top + tr.height / 2}px`;
    ghost.style.transform = "translate(-50%, -50%) scale(0.9)";
    ghost.style.opacity = "0.2";
    setTimeout(() => ghost.remove(), dur + 40);
  }

  /* きぜつ時の粉砕・フェードアウト＆サイド取得飛行シーケンス */
  async function playKoAndPrizeSequence(defKey, atkKey, prizeCount, sid) {
    const defSel = defKey === "ai" ? "#btlAiActive" : "#btlPlActive";
    const defHolder = document.querySelector(defSel);
    const defCard = defHolder ? defHolder.querySelector(".btl-pkm-card") : null;
    BattleSfx.playDamage();

    if (defCard && defHolder) {
      defCard.classList.add("is-fx-ko-shatter");
      const r = defCard.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      for (let i = 0; i < 10; i++) {
        const shard = document.createElement("div");
        shard.className = "btl-ko-shard";
        const ang = (Math.PI * 2 * i) / 10 + (Math.random() * 0.4 - 0.2);
        const dist = 36 + Math.random() * 44;
        shard.style.left = `${cx}px`;
        shard.style.top = `${cy}px`;
        shard.style.setProperty("--sx", `${Math.round(Math.cos(ang) * dist)}px`);
        shard.style.setProperty("--sy", `${Math.round(Math.sin(ang) * dist)}px`);
        shard.style.setProperty("--sr", `${Math.round(Math.random() * 240 - 120)}deg`);
        document.body.appendChild(shard);
        setTimeout(() => shard.remove(), 580);
      }
      await wait(520);
      if (!isSessionAlive(sid)) return;
    }

    const flyCount = Math.max(0, Math.min(3, Number(prizeCount) || 0));
    if (flyCount > 0) {
      const fromNode = document.getElementById(atkKey === "player" ? "btlPlStats" : "btlAiStats");
      const toNode = atkKey === "player" ? document.querySelector(".btl-hand-wrap") : document.getElementById("btlAiStats");
      if (fromNode && toNode) {
        const fr = fromNode.getBoundingClientRect();
        const tr = toNode.getBoundingClientRect();
        for (let i = 0; i < flyCount; i++) {
          BattleSfx.playDraw();
          const pr = document.createElement("div");
          pr.className = "btl-prize-fly-card";
          pr.style.left = `${fr.left + 32 + i * 10}px`;
          pr.style.top = `${fr.top + fr.height / 2}px`;
          document.body.appendChild(pr);
          void pr.offsetWidth;
          pr.style.left = `${tr.left + tr.width * 0.5}px`;
          pr.style.top = `${tr.top + tr.height * 0.4}px`;
          pr.style.transform = "translate(-50%, -50%) scale(0.55) rotate(16deg)";
          pr.style.opacity = "0";
          setTimeout(() => pr.remove(), 460);
          await wait(90);
        }
        await wait(340);
      }
    }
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

  // 他デッキ・他パックの同名カードから設定済みの対戦ロジックを検索して自動引き継ぎする
  function findInheritedSpecByName(normName) {
    if (!normName) return null;
    const byNameKey = `name__${normName}`;
    if (battleMetaMap[byNameKey] && battleMetaMap[byNameKey].aiScanned) {
      return battleMetaMap[byNameKey];
    }
    for (const val of Object.values(battleMetaMap)) {
      if (val && val.savedCardName === normName && val.aiScanned) {
        return val;
      }
    }
    const appState = loadAppState();
    for (const p of (appState.packs || [])) {
      const slots = p.cards || p.slots || {};
      for (const [sn, slot] of Object.entries(slots)) {
        if (slot && norm(slot.name) === normName) {
          const sk = `${p.id}__${sn}`;
          if (battleMetaMap[sk] && battleMetaMap[sk].aiScanned) {
            return battleMetaMap[sk];
          }
        }
      }
    }
    if (battleMetaMap[byNameKey]) return battleMetaMap[byNameKey];
    return null;
  }

  function getCardSpec(binderCard) {
    const keySlot = binderCard.photoKey;
    const normName = norm(binderCard.name);
    const keyName = `name__${normName}`;
    let spec = null;
    let inherited = false;

    const slotEntry = keySlot ? battleMetaMap[keySlot] : null;
    if (slotEntry && slotEntry.aiScanned) {
      spec = { ...slotEntry };
    } else {
      const foundSameName = findInheritedSpecByName(normName);
      if (foundSameName) {
        spec = { ...foundSameName };
        if (!slotEntry || foundSameName.aiScanned) inherited = true;
      } else if (slotEntry) {
        spec = { ...slotEntry };
      } else if (battleMetaMap[keyName]) {
        spec = { ...battleMetaMap[keyName] };
        inherited = true;
      } else {
        spec = getDefaultSpec(binderCard.name, binderCard.type);
      }
    }

    if (inherited) spec._inherited = true;

    if (["goods", "support", "tool", "stadium"].includes(spec.category) && (!spec.trainerEffect || spec.trainerEffect === "none")) {
      const guessed = guessTrainerEffect(binderCard.name, spec.category);
      if (guessed !== "none") spec.trainerEffect = guessed;
    }
    return spec;
  }

  function setCardSpec(binderCard, spec) {
    const clean = { ...spec };
    delete clean._inherited;
    const normName = norm(binderCard.name);
    if (normName) clean.savedCardName = normName;
    if (binderCard.photoKey) battleMetaMap[binderCard.photoKey] = clean;
    if (binderCard.name) battleMetaMap[`name__${normName}`] = clean;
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
        BattleSfx.playDraw();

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
    const showSide = (G && isManualDualMode()) ? G[getCtrlSideKey()] : (G ? G.player : null);
    if (G && G.phase === "play" && side === showSide && drawn.length > 0) {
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
    G.logs.push({ msg, kind, turn: G.turn, ts: Date.now() });
    if (G.logs.length > 300) G.logs.shift();
  }

  async function startMatch(playerChoiceId, aiChoiceId) {
    lastPlayerChoiceId = playerChoiceId;
    lastAiChoiceId = aiChoiceId;
    const resOv = document.getElementById("btlResultOverlay");
    if (resOv) resOv.classList.remove("is-open");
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
    const isDual = manualDualMode;
    matchPhotoMap.clear();
    registerMatchPhotos(pBuilt.cards);
    registerMatchPhotos(aBuilt.cards);
    turnHistoryStack = [];
    turnStartSnapshot = null;

    G = {
      phase: "setup",
      aiRevealed: isDual,
      aiRevealAnim: false,
      manualDualMode: isDual,
      setupViewSide: "player",
      playerDeckId: playerChoiceId.startsWith("user:") ? playerChoiceId.slice(5) : null,
      playerChoiceId,
      aiChoiceId,
      winner: null,
      winReason: "",
      turn: 1,
      activeSide: "player",
      firstSide: "player",
      weaknessEnabled: weaknessEnabled,
      stadium: null,
      logs: [],
      stats: { koCount: 0, dmgByCard: {} },
      selectedHandUid: null,
      energyAttachedThisTurn: false,
      supporterUsedThisTurn: false,
      retreatedThisTurn: false,
      stadiumUsedThisTurn: false,
      player: { name: isDual ? "あなた(P1)" : "あなた", deckName: pBuilt.deckName, deck: shuffle([...pBuilt.cards]), hand: [], active: null, bench: [], prizes: [], discard: [] },
      ai: { name: isDual ? "相手(P2)" : "AI", deckName: aBuilt.deckName, deck: shuffle([...aBuilt.cards]), hand: [], active: null, bench: [], prizes: [], discard: [] }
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
    if (!G.player.active) return toast("自分（P1）のバトル場にたねポケモンを1匹選んでください");
    if (!G.ai.active) return toast("相手（P2）のバトル場にたねポケモンを1匹選んでください");

    const sid = matchSessionId;
    aiBusy = true;

    // 相手カード一斉オープン演出
    G.aiRevealed = true;
    G.aiRevealAnim = true;
    const aiBenchText = G.ai.bench.length > 0 ? `（ベンチ${G.ai.bench.length}匹）` : "";
    addLog(`✨ 一斉オープン！${G.ai.name}のバトル場は「${G.ai.active.card.name}」${aiBenchText}！`, "important");
    renderBattleArena();

    await wait(900);
    if (!isSessionAlive(sid)) return;
    G.aiRevealAnim = false;

    const pPrizeCnt = G.player.deck.length >= 10 ? 6 : Math.max(1, Math.floor(G.player.deck.length / 2));
    const aPrizeCnt = G.ai.deck.length >= 10 ? 6 : Math.max(1, Math.floor(G.ai.deck.length / 2));
    for (let i = 0; i < pPrizeCnt && G.player.deck.length > 0; i++) G.player.prizes.push(G.player.deck.shift());
    for (let i = 0; i < aPrizeCnt && G.ai.deck.length > 0; i++) G.ai.prizes.push(G.ai.deck.shift());

    G.phase = "play";
    addLog(`サイドセット完了（${G.player.name}${G.player.prizes.length}枚 / ${G.ai.name}${G.ai.prizes.length}枚）。バトル開始！`, "important");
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

    let chooseActiveSideKey = null;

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
          if (opp === G.player && G.stats) G.stats.koCount = (G.stats.koCount || 0) + 1;
          await playKoAndPrizeSequence(sideKey, oppKey, taken.length, sid);
          if (!isSessionAlive(sid)) return "over";
          renderBattleArena();

          if ((opp === G.player || isManualDualMode()) && taken.length > 0) {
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

          if (isAiAutoSide(sideKey)) {
            side.bench.sort((a, b) => (b.energies.length * 100 + (getMaxHp(b) - b.damage)) - (a.energies.length * 100 + (getMaxHp(a) - a.damage)));
            side.active = side.bench.shift();
            addLog(`AIはベンチから${side.active.card.name}をバトル場に出した。`, "info");
            renderBattleArena();
          } else {
            chooseActiveSideKey = sideKey;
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
              if (isAiAutoSide(sideKey)) {
                side.bench.sort((a, b) => (b.energies.length * 100 + (getMaxHp(b) - b.damage)) - (a.energies.length * 100 + (getMaxHp(a) - a.damage)));
                side.active = side.bench.shift();
                addLog(`AIはベンチから${side.active.card.name}をバトル場に出した。`, "info");
                renderBattleArena();
              } else {
                chooseActiveSideKey = sideKey;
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
    return chooseActiveSideKey ? `chooseActive:${chooseActiveSideKey}` : "continue";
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
    const showDrawName = (!isAiAutoSide(sideKey)) && drawn;
    addLog(`━━ ターン${G.turn}：${side.name}の番（1枚ドロー${showDrawName ? `：${drawn.name}` : ""}）`, "turn");
    renderBattleArena();

    if (isAiAutoSide(sideKey)) {
      aiBusy = false;
      window.runAiTurn(sid);
    } else {
      turnHistoryStack = [];
      turnStartSnapshot = createBattleSnapshot();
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
      if (!isAiAutoSide(prevSide)) {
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

    const releaseExpiredCantAttack = (sKey) => {
      const sObj = G && G[sKey];
      if (!sObj) return;
      [sObj.active, ...(sObj.bench || [])].forEach((sl) => {
        if (sl && sl.cantAttackTurn && sl.cantAttackTurn <= G.turn) {
          sl.cantAttackTurn = 0;
          sl.cantAttackName = "";
        }
      });
    };

    if (checkRes === "choosePlayerActive" || (typeof checkRes === "string" && checkRes.startsWith("chooseActive:"))) {
      const targetSideKey = checkRes.includes(":") ? checkRes.split(":")[1] : "player";
      const targetSide = G[targetSideKey];
      G.phase = "chooseActive";
      aiBusy = false;
      renderBattleArena();
      openSelectModal(`次のバトルポケモンを選択（${targetSide.name}）`, `${targetSide.name}のベンチからバトル場に出すポケモンを選んでください`, targetSide.bench.map((sl, i) => ({
        label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
        photoUrl: sl.card.photoUrl,
        onPick: () => {
          targetSide.active = targetSide.bench.splice(i, 1)[0];
          G.phase = "play";
          addLog(`${targetSide.name}は${targetSide.active.card.name}をバトル場に出した。`, "info");
          releaseExpiredCantAttack(prevSide);
          G.stadiumUsedThisTurn = false;
          G.turn += 1;
          beginTurn(nextSide, prevSide, sid);
        }
      })), false);
      return;
    }

    releaseExpiredCantAttack(prevSide);
    G.stadiumUsedThisTurn = false;
    G.turn += 1;
    await beginTurn(nextSide, prevSide, sid);
  }
  function resolveResultMvpCard() {
    if (!G) return null;
    const dmgMap = (G.stats && G.stats.dmgByCard) || {};
    const entries = Object.values(dmgMap).filter((x) => x && x.name);
    if (entries.length > 0) {
      entries.sort((a, b) => (Number(b.totalDmg) || 0) - (Number(a.totalDmg) || 0));
      return entries[0];
    }
    const pool = [
      G.player && G.player.active ? G.player.active.card : null,
      ...((G.player && G.player.bench) || []).map((s) => s && s.card),
      ...((G.player && G.player.hand) || []).filter((c) => c && c.category === "pokemon"),
      ...((G.player && G.player.discard) || []).filter((c) => c && c.category === "pokemon"),
      ...((G.player && G.player.deck) || []).filter((c) => c && c.category === "pokemon")
    ].filter(Boolean);
    if (pool.length > 0) {
      return { name: pool[0].name, photoUrl: pool[0].photoUrl || "", totalDmg: 0 };
    }
    return null;
  }

  function showBattleResultScreen(winnerSide, reason) {
    const ov = document.getElementById("btlResultOverlay");
    const box = document.getElementById("btlResultCard");
    const confettiEl = document.getElementById("btlResultConfetti");
    const bannerEl = document.getElementById("btlResultBanner");
    const titleEl = document.getElementById("btlResultTitle");
    const reasonEl = document.getElementById("btlResultReason");
    const statsEl = document.getElementById("btlResultStats");
    const mvpEl = document.getElementById("btlResultMvpBox");
    if (!ov || !box) return;

    const isPlWin = winnerSide === "player";
    const dualOn = isManualDualMode();
    if (bannerEl) bannerEl.className = `btl-result-banner ${isPlWin ? "is-win" : "is-lose"}`;
    if (titleEl) {
      titleEl.textContent = dualOn
        ? (isPlWin ? "P1 VICTORY!" : "P2 VICTORY!")
        : (isPlWin ? "VICTORY!" : "DEFEAT...");
    }
    if (reasonEl) reasonEl.textContent = reason || "";

    const totalTurns = (G && G.turn) ? G.turn : 1;
    const koCount = (G && G.stats && G.stats.koCount) ? G.stats.koCount : 0;
    const plTaken = G && G.player ? Math.max(0, 6 - (G.player.prizes || []).length) : 0;
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="btl-res-stat"><div class="btl-res-stat-num">${totalTurns}</div><div class="btl-res-stat-lbl">総ターン数</div></div>
        <div class="btl-res-stat"><div class="btl-res-stat-num">${koCount}</div><div class="btl-res-stat-lbl">きぜつさせた数</div></div>
        <div class="btl-res-stat"><div class="btl-res-stat-num">${plTaken}</div><div class="btl-res-stat-lbl">取ったサイド</div></div>
      `;
    }

    const mvp = resolveResultMvpCard();
    if (mvpEl) {
      if (mvp) {
        const photoUrl = mvp.photoUrl || (matchPhotoMap.get(mvp.name) || "");
        mvpEl.innerHTML = `
          <div class="btl-result-mvp-badge">🏆 MATCH MVP</div>
          <div class="btl-result-mvp-row">
            <div class="btl-result-mvp-card">
              ${photoUrl
                ? `<img src="${photoUrl}" alt="${esc(mvp.name)}" />`
                : `<div class="btl-result-mvp-fb"><span>⚡</span><div>${esc(mvp.name)}</div></div>`}
            </div>
            <div class="btl-result-mvp-info">
              <div class="btl-result-mvp-name">${esc(mvp.name)}</div>
              <div class="btl-result-mvp-dmg">累計ダメージ <strong>${Number(mvp.totalDmg || 0).toLocaleString()}</strong></div>
              <div class="btl-result-mvp-sub">${Number(mvp.totalDmg || 0) > 0 ? "この試合の最大アタッカー！" : "この試合のバトル主力"}</div>
            </div>
          </div>
        `;
      } else {
        mvpEl.innerHTML = `<div style="font-size:12px;color:#cbd5e1;">MVPデータなし</div>`;
      }
    }

    // 紙吹雪・光パーティクル生成
    if (confettiEl) {
      const colors = isPlWin
        ? ["#facc15", "#34d399", "#38bdf8", "#f472b6", "#fb923c", "#ffffff"]
        : ["#94a3b8", "#60a5fa", "#cbd5e1", "#818cf8"];
      const cnt = isPlWin ? 36 : 16;
      let html = "";
      for (let i = 0; i < cnt; i++) {
        const left = Math.round(Math.random() * 100);
        const delay = (Math.random() * 1.4).toFixed(2);
        const dur = (2.1 + Math.random() * 1.6).toFixed(2);
        const col = colors[i % colors.length];
        const size = 6 + Math.round(Math.random() * 6);
        html += `<span class="btl-confetti" style="left:${left}%;background:${col};width:${size}px;height:${Math.round(size * 1.4)}px;animation-delay:${delay}s;animation-duration:${dur}s;"></span>`;
      }
      confettiEl.innerHTML = html;
    }

    if (isPlWin) BattleSfx.playCoin();
    ov.classList.add("is-open");
  }

  function endMatch(winnerSide, reason) {
    if (!G || G.phase === "over") return;
    G.phase = "over";
    G.winner = winnerSide;
    G.winReason = reason;
    aiBusy = false;
    closeCardZoom();
    closeTrashModal();
    if (!isManualDualMode() && G.playerDeckId) {
      recordDeckAiMatchResult(G.playerDeckId, winnerSide === "player");
    }
    const winLabel = isManualDualMode()
      ? (winnerSide === "player" ? "P1の勝利！" : "P2の勝利！")
      : (winnerSide === "player" ? "あなたの勝利！" : "AIの勝利…");
    addLog(`🏆 決着！${winLabel}（${reason}）`, "win");
    recordMatchupAndHistory(
      G.playerChoiceId || G.player.deckName,
      G.player.deckName,
      G.aiChoiceId || G.ai.deckName,
      G.ai.deckName,
      winnerSide === "player",
      G.turn,
      reason,
      G.logs,
      isManualDualMode()
    );
    renderBattleArena();
    setTimeout(() => showBattleResultScreen(winnerSide, reason), 260);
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

    if (isAiAutoSide(chooserKey)) {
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
        if (attackerKey === "player" && G.stats && G.stats.dmgByCard && atkSide.active && atkSide.active.card) {
          const cName = atkSide.active.card.name || "ポケモン";
          const prev = G.stats.dmgByCard[cName] || { name: cName, photoUrl: atkSide.active.card.photoUrl || "", type: atkSide.active.card.type || "無色", totalDmg: 0 };
          prev.totalDmg += spec.amount;
          G.stats.dmgByCard[cName] = prev;
        }
        addLog(
          spec.kind === "counters"
            ? `🔮 「${atk.name}」の効果で${defSide.name}のベンチの${sl.card.name}にダメカン${spec.amount / 10}個（${spec.amount}ダメージ）をのせた！`
            : `🎯 「${atk.name}」の効果で${defSide.name}のベンチの${sl.card.name}に${spec.amount}ダメージ！`,
          "attack"
        );
        renderBattleArena();
        const bCellSel = resolveSlotSelector(defKey, bIdx);
        flashBoardTarget(`${bCellSel} .btl-pkm-card`);
        const bHolder = document.querySelector(bCellSel);
        if (bHolder) {
          const pop = document.createElement("div");
          pop.className = "btl-dmg-popup";
          pop.style.fontSize = "19px";
          pop.textContent = `-${spec.amount}`;
          bHolder.appendChild(pop);
          setTimeout(() => pop.remove(), 1100);
        }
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
        if (attackerKey === "player" && G.stats) G.stats.koCount = (G.stats.koCount || 0) + 1;
        BattleSfx.playDamage();
        renderBattleArena();

        if (atkSide === G.player && taken.length > 0) {
          await playPlayerHandShowcaseNow(taken, `🎁 サイド獲得！（${taken.length}枚）`);
          if (!isSessionAlive(sid)) return;
        } else if (isManualDualMode() && taken.length > 0) {
          await playPlayerHandShowcaseNow(taken, `🎁 ${atkSide.name} サイド獲得！（${taken.length}枚）`);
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

    if (isAiAutoSide(attackerKey)) {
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
    const mAdd = nTxt.match(/コインを1回投げ.*?(?:オモテ|表)なら.*?(?:[+＋](\d+)|(\d+)\s*ダメージ追加)/);
    if (mAdd) {
      return { mode: "once_add", bonus: Number(mAdd[1] || mAdd[2]) };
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
  async function openManualAttackEffectLoop(atk, sid, attackerKey = "player") {
    const defKey = attackerKey === "player" ? "ai" : "player";
    const meSide = G[attackerKey];
    const oppSide = G[defKey];
    const oppBenchPrefix = defKey === "ai" ? '[data-ai-bench="' : '[data-pl-bench="';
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
      const oppAct = oppSide.active;
      const oppHpText = oppAct
        ? `相手バトル場「${oppAct.card.name}」残りHP ${Math.max(0, getMaxHp(oppAct) - oppAct.damage)}/${getMaxHp(oppAct)}`
        : "";
      const subText = `${atk.effect ? `効果：${atk.effect}\n` : ""}${oppHpText}\n必要な効果を選んでください（複数可・終わったら完了）`;

      const action = await pick(`✨ 「${atk.name}」の効果を手動適用`, subText, [
        { label: "✅ 効果の処理を完了して次へ", value: "done" },
        { label: "🪙 コイントスを投げる（表 / 裏）", value: "coin" },
        { label: "💥 相手バトル場のダメージを増減（追加ダメ・軽減）", value: "opp_dmg", disabled: !oppAct },
        { label: "🎯 相手のベンチポケモンにダメージ", value: "bench_dmg", disabled: oppSide.bench.length === 0 },
        { label: "⚡ 相手バトル場を特殊状態にする", value: "opp_status", disabled: !oppAct },
        { label: "🃏 自分の山札からカードを引く（1〜3枚）", value: "draw", disabled: meSide.deck.length === 0 },
        { label: "🔍 自分の山札から1枚選んで手札に加える", value: "search_deck", disabled: meSide.deck.length === 0 },
        { label: "💚 自分バトル場のHPを回復", value: "heal_self", disabled: !meSide.active || meSide.active.damage <= 0 },
        { label: "🔋 自分バトル場のエネルギーをトラッシュ", value: "discard_ene", disabled: !meSide.active || meSide.active.energies.length === 0 },
        { label: "🔄 自分のバトル場とベンチを入れ替える", value: "switch_self", disabled: meSide.bench.length === 0 },
        { label: "🌪️ 相手のバトル場とベンチを入れ替える", value: "switch_opp", disabled: oppSide.bench.length === 0 },
        { label: "💥 自分バトル場に反動ダメージ", value: "recoil", disabled: !meSide.active }
      ]);

      if (!action || action === "done") break;

      if (action === "coin") {
        const isHeads = await playUtilityCoinFlip(`${atk.name} コイン判定`);
        addLog(`🪙 ワザ効果コイン：${isHeads ? "✨ 表（オモテ）！" : "🔮 裏（ウラ）！"}`, "important");
        renderBattleArena();
      } else if (action === "opp_dmg" && oppSide.active) {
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
          oppSide.active.damage = Math.max(0, oppSide.active.damage + delta);
          addLog(`💥 ワザ効果：相手の${oppSide.active.card.name}に${delta > 0 ? `+${delta}追加ダメージ` : `${Math.abs(delta)}ダメージ軽減`}！`, "attack");
          renderBattleArena();
          if (delta > 0) await playDamageHitEffect(defKey, delta, "", sid);
        }
      } else if (action === "bench_dmg" && oppSide.bench.length > 0) {
        const bIdx = await pick("🎯 相手のベンチを選択", "ダメージまたはダメカンを与える相手のベンチポケモンを選択", oppSide.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          value: i
        })));
        if (bIdx !== null && oppSide.bench[bIdx]) {
          const sl = oppSide.bench[bIdx];
          const isRocketSl = String(sl.card.name || "").includes("ロケット団");
          const isRuleBoxSl = (Number(sl.card.prizeCount) || 1) >= 2 || /(ex|EX|V|VMAX|VSTAR|GX|かがやく)/.test(String(sl.card.name || ""));

          const blockedByVeil = isRocketSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(oppSide, "resist_veil", "レジストヴェール");
          const blockedByShaymin = !isRuleBoxSl && typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(oppSide, "flower_curtain", "はなのカーテン");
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
                flashBoardTarget(`${oppBenchPrefix}${bIdx}"] .btl-pkm-card`);

                if (sl.damage >= getMaxHp(sl)) {
                  let prizeTake = Number(sl.card.prizeCount) || 1;
                  const hasLegacy = (sl.energies || []).some((e) => String(e.name || "").includes("レガシー"));
                  const legacyFlag = defKey === "player" ? "playerLegacyUsed" : "aiLegacyUsed";
                  if (hasLegacy && !G[legacyFlag]) {
                    prizeTake = Math.max(0, prizeTake - 1);
                    G[legacyFlag] = true;
                    addLog(`🌈 レガシーエネルギーの効果で、相手がとるサイドが1枚少なくなった！`, "important");
                  }

                  oppSide.bench.splice(bIdx, 1);
                  oppSide.discard.push(...sl.stack, ...sl.energies);
                  if (sl.tool) oppSide.discard.push(sl.tool);
                  const taken = [];
                  for (let i = 0; i < prizeTake && meSide.prizes.length > 0; i++) {
                    const pr = meSide.prizes.shift();
                    meSide.hand.push(pr);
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
      } else if (action === "opp_status" && oppSide.active) {
        const sl = oppSide.active;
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
      } else if (action === "draw") {
        const cnt = await pick("🃏 山札からドロー", "引く枚数を選択", [1, 2, 3].map((v) => ({ label: `${v}枚引く`, value: v })));
        if (cnt) {
          const drawn = drawCards(meSide, cnt);
          addLog(`🃏 ワザ効果：${meSide.name}は山札から${drawn.length}枚引いた。`, "info");
          renderBattleArena();
        }
      } else if (action === "search_deck") {
        const uMap = new Map();
        meSide.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        const pickedName = await pick("🔍 山札から1枚選択", "手札に加えるカードを選択（自動でシャッフルされます）", [...uMap.values()].map((c) => ({
          label: c.name,
          photoUrl: c.photoUrl,
          card: c,
          value: c.name
        })));
        if (pickedName) {
          const real = meSide.deck.find((x) => x.name === pickedName);
          if (real) {
            meSide.deck = meSide.deck.filter((x) => x.uid !== real.uid);
            meSide.hand.push(real);
            shuffle(meSide.deck);
            addLog(`🔍 ワザ効果：山札から「${real.name}」を手札に加えた！`, "info");
            enqueuePlayerHandShowcase([real], "🔍 山札から手札へ！");
            renderBattleArena();
          }
        }
      } else if (action === "heal_self" && meSide.active) {
        const amt = await pick("💚 自分バトル場のHP回復", "回復量を選択", [
          { label: "30 回復", value: 30 },
          { label: "50 回復", value: 50 },
          { label: "100 回復", value: 100 },
          { label: "全回復", value: 9999 }
        ]);
        if (amt) {
          meSide.active.damage = Math.max(0, meSide.active.damage - amt);
          addLog(`💚 ワザ効果：${meSide.active.card.name}のHPを回復した！`, "info");
          renderBattleArena();
        }
      } else if (action === "discard_ene" && meSide.active) {
        const sl = meSide.active;
        const eneOpts = sl.energies.map((e, i) => ({
          label: `🔋 ${e.name} を1個トラッシュ`,
          photoUrl: e.photoUrl,
          value: i
        }));
        eneOpts.push({ label: "🗑️ ついているエネルギーをすべてトラッシュ", value: "all" });
        const picked = await pick("🔋 エネルギーをトラッシュ", `${sl.card.name}から外すエネルギーを選択`, eneOpts);
        if (picked === "all") {
          const n = sl.energies.length;
          meSide.discard.push(...sl.energies);
          sl.energies = [];
          addLog(`🔋 ワザ効果：${sl.card.name}のエネルギーをすべて(${n}個)トラッシュした。`, "info");
          renderBattleArena();
        } else if (typeof picked === "number" && sl.energies[picked]) {
          const [removed] = sl.energies.splice(picked, 1);
          meSide.discard.push(removed);
          addLog(`🔋 ワザ効果：${sl.card.name}の${removed.name}をトラッシュした。`, "info");
          renderBattleArena();
        }
      } else if (action === "switch_self" && meSide.bench.length > 0) {
        const bIdx = await pick("🔄 自分のベンチと入れ替え", "バトル場に出すベンチポケモンを選択", meSide.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          card: sl.card,
          value: i
        })));
        if (bIdx !== null && meSide.bench[bIdx]) {
          const nextAct = meSide.bench.splice(bIdx, 1)[0];
          if (meSide.active) { clearSlotStatus(meSide.active); meSide.bench.push(meSide.active); }
          meSide.active = nextAct;
          addLog(`🔄 ワザ効果：ベンチの${nextAct.card.name}と入れ替えた！`, "info");
          renderBattleArena();
        }
      } else if (action === "switch_opp" && oppSide.bench.length > 0) {
        if (oppSide.active && typeof hasRockFightingProtection === "function" && hasRockFightingProtection(oppSide.active)) {
          toast(`🪨 相手の${oppSide.active.card.name}はロックとうエネルギーの効果で入れ替えられません`);
          addLog(`🪨 相手の${oppSide.active.card.name}はロックとうエネルギーの効果でワザの効果を受けなかった！`, "info");
        } else {
          const hasVeil = typeof hasActiveFieldAbility === "function" && hasActiveFieldAbility(oppSide, "resist_veil", "レジストヴェール");
          const bIdx = await pick("🌪️ 相手のベンチを呼び出す", "バトル場に出す相手のベンチポケモンを選択", oppSide.bench.map((sl, i) => {
            const blocked = hasVeil && String(sl.card.name || "").includes("ロケット団");
            return {
              label: blocked ? `🚫 ${sl.card.name}（レジストヴェールで効果無効）` : `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
              photoUrl: sl.card.photoUrl,
              card: sl.card,
              value: i,
              disabled: blocked
            };
          }));
          if (bIdx !== null && oppSide.bench[bIdx]) {
            const nextAct = oppSide.bench.splice(bIdx, 1)[0];
            if (oppSide.active) {
              clearSlotStatus(oppSide.active);
              oppSide.bench.push(oppSide.active);
            }
            oppSide.active = nextAct;
            addLog(`🌪️ ワザ効果：相手のベンチから${nextAct.card.name}をバトル場に呼び出した！`, "info");
            renderBattleArena();
          }
        }
      } else if (action === "recoil" && meSide.active) {
        const rec = await pick("💥 自分への反動ダメージ", "受けるダメージを選択", [10, 20, 30, 50].map((v) => ({ label: `${v} ダメージ`, value: v })));
        if (rec) {
          meSide.active.damage += rec;
          addLog(`💥 ワザ効果：${meSide.active.card.name}も反動で${rec}ダメージ！`, "attack");
          renderBattleArena();
          await playDamageHitEffect(attackerKey, rec, "", sid);
        }
      }
    }
  }
  async function performAttack(attackerKey, attackIdx, forceManualEffect = false) {
    if (!G || G.phase !== "play") return;
    const sid = matchSessionId;
    if (G.turn === 1 && attackerKey === G.firstSide) {
      if (!isAiAutoSide(attackerKey)) toast("先攻1ターン目はワザを使えません");
      return;
    }
    const atkSide = G[attackerKey];
    const defKey = attackerKey === "player" ? "ai" : "player";
    const defSide = G[defKey];
    if (!atkSide.active || !defSide.active) return;

    if (atkSide.active.status && (atkSide.active.status.special === "asleep" || atkSide.active.status.special === "paralyzed")) {
      const stName = atkSide.active.status.special === "asleep" ? "ねむり" : "マヒ";
      if (!isAiAutoSide(attackerKey)) toast(`${stName}状態のためワザを使えません（🛠️手動で解除可）`);
      return;
    }

    const atk = (atkSide.active.card.attacks || [])[attackIdx];
    if (!atk) return;
    if (getEffectiveEnergyCount(atkSide.active) < atk.cost) {
      if (!isAiAutoSide(attackerKey)) toast(`エネルギーが足りません（必要 ${atk.cost}個）`);
      return;
    }

    if (!isAiAutoSide(attackerKey)) pushUndoSnapshot();
    aiBusy = true;
    closeCardZoom();
    renderBattleArena();

// ブレイブキャリバー・サンダーボルト・メガブレイブ等の連続使用制限チェック
    if (atkSide.active && atkSide.active.cantAttackTurn === G.turn && (!atkSide.active.cantAttackName || atkSide.active.cantAttackName === atk.name)) {
      if (!isAiAutoSide(attackerKey)) toast(`🚫 ${atkSide.active.card.name}は前の番のワザの効果で、この番「${atk.name}」を使えません`);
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
      if (isAiAutoSide(attackerKey)) {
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
        if (isAiAutoSide(attackerKey)) {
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

    // でんこうせっか（効果欄にコイン記載があればコイントスで追加ダメージ：二重実行防止）
    if (atkName.includes("でんこうせっか") && atkEffStr.includes("コイン") && !didFlipCoin) {
      didFlipCoin = true;
      const heads = await playUtilityCoinFlip("でんこうせっか コイン判定");
      if (!isSessionAlive(sid)) return;
      if (heads) {
        const dm = atkEffStr.match(/(\d+)\s*ダメージ/) || atkEffStr.match(/[+＋](\d+)/);
        const bonus = dm ? Number(dm[1]) : 20;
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
    const isWeaknessOn = G ? (G.weaknessEnabled !== false) : weaknessEnabled;
    if (isWeaknessOn) {
      const fairyZoneActive = defSide.active.card.type === "ドラゴン" && (hasActiveFieldAbility(atkSide, "fairy_zone", "フェアリーゾーン") || hasActiveFieldAbility(defSide, "fairy_zone", "フェアリーゾーン"));
      const effectiveWeakness = fairyZoneActive ? "超" : defSide.active.card.weakness;
      if (dmg > 0 && effectiveWeakness && atkSide.active.card.type === effectiveWeakness) {
        dmg *= 2;
        weakText = fairyZoneActive ? "【弱点×2！（フェアリーゾーン）】" : "【弱点×2！】";
      }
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

    if (dmg > 0) {
      await playAttackTackleSequence(attackerKey, defKey, dmg, sid);
      if (!isSessionAlive(sid)) return;
    }

    defSide.active.damage += dmg;
    if (attackerKey === "player" && dmg > 0 && G.stats && G.stats.dmgByCard && atkSide.active && atkSide.active.card) {
      const cName = atkSide.active.card.name || "ポケモン";
      const prev = G.stats.dmgByCard[cName] || { name: cName, photoUrl: atkSide.active.card.photoUrl || "", type: atkSide.active.card.type || "無色", totalDmg: 0 };
      prev.totalDmg += dmg;
      if (!prev.photoUrl && atkSide.active.card.photoUrl) prev.photoUrl = atkSide.active.card.photoUrl;
      G.stats.dmgByCard[cName] = prev;
    }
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
        if (isAiAutoSide(attackerKey)) {
          let attached = 0;
          for (let i = 0; i < 3; i++) {
            const ene = atkSide.discard.find(isBasicFight);
            if (!ene) break;
            const target = [...atkSide.bench].sort((a, b) => (getMaxHp(b) - b.damage) - (getMaxHp(a) - a.damage))[0];
            if (!target) break;
            atkSide.discard = atkSide.discard.filter((x) => x.uid !== ene.uid);
            target.energies.push(ene);
            const tBenchIdx = atkSide.bench.indexOf(target);
            playEnergyOrbFlight("discard", resolveSlotSelector(attackerKey, tBenchIdx), resolveEnergyDisplayType(ene));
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
                      const bi = atkSide.bench.indexOf(b);
                      playEnergyOrbFlight("discard", resolveSlotSelector(attackerKey, bi), resolveEnergyDisplayType(ene));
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

        if (isAiAutoSide(attackerKey) || steelFound.length === 0) {
          steelFound.forEach((e) => atkSide.active.energies.push(e));
          if (steelFound.length > 0) {
            playEnergyOrbFlight("deck", resolveSlotSelector(attackerKey, -1), "鋼");
          }
          nonSteel.forEach((c) => atkSide.hand.push(c));
          if (!isAiAutoSide(attackerKey) && nonSteel.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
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
                    playEnergyOrbFlight("deck", resolveSlotSelector(attackerKey, -1), resolveEnergyDisplayType(e));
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

   // 5. ザシアンV「ブレイブキャリバー」・ナンジャモのハラバリーex「サンダーボルト」等（次の自分の番、ワザが使えない）
    const isSelfNextTurnLock = atkName.includes("ブレイブキャリバー")
      || atkName.includes("サンダーボルト")
      || (/次の自分の番/.test(atkEffStr) && /ワザが使えない/.test(atkEffStr) && !/「[^」]+」が使えない/.test(atkEffStr));
    if (isSelfNextTurnLock && atkSide.active) {
      atkSide.active.cantAttackName = "";
      atkSide.active.cantAttackTurn = G.turn + 2;
      addLog(`⚡ ${atkSide.active.card.name}は「${activeAtk.name}」の反動で、次の自分の番ワザが使えない！`, "info");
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
        if (isAiAutoSide(attackerKey)) {
          atkSide.deck = atkSide.deck.filter((x) => x.uid !== fightEne.uid);
          const target = atkSide.bench[0] || atkSide.active;
          target.energies.push(fightEne);
          const bi = target === atkSide.active ? -1 : atkSide.bench.indexOf(target);
          playEnergyOrbFlight("deck", resolveSlotSelector(attackerKey, bi), resolveEnergyDisplayType(fightEne));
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
                  const bi = sl === atkSide.active ? -1 : atkSide.bench.indexOf(sl);
                  playEnergyOrbFlight("deck", resolveSlotSelector(attackerKey, bi), resolveEnergyDisplayType(real));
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

      if (isAllTrash || isAiAutoSide(attackerKey)) {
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
    if (!isAiAutoSide(attackerKey) && (forceManualEffect || (!isAutoHandledAtk && needsManualAttackEffect(targetAtkObj)))) {
      await openManualAttackEffectLoop(targetAtkObj, sid, attackerKey);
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
      if (attackerKey === "player" && G.stats) G.stats.koCount = (G.stats.koCount || 0) + 1;

      await playKoAndPrizeSequence(defKey, attackerKey, taken.length, sid);
      if (!isSessionAlive(sid)) return;

      defSide.active = null;
      defSide.discard.push(...koSlot.stack, ...koSlot.energies);
      if (koSlot.tool) defSide.discard.push(koSlot.tool);
      renderBattleArena();

      await showActionCutin({
        badge: "💀 きぜつ！",
        title: `${koSlot.card.name} がきぜつ！`,
        detail: `${atkSide.name}がサイドを${taken.length}枚取った（残り${atkSide.prizes.length}枚）`,
        card: koSlot.card,
        accent: "ko",
        duration: 1350
      }, sid);
      if (!isSessionAlive(sid)) return;

      if ((atkSide === G.player || isManualDualMode()) && taken.length > 0) {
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

      if (isAiAutoSide(defKey)) {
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
        openSelectModal(`次のバトルポケモンを選択（${defSide.name}）`, `${defSide.name}のベンチからバトル場に出すポケモンを選んでください`, defSide.bench.map((sl, i) => ({
          label: `${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}・エネ${sl.energies.length}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            defSide.active = defSide.bench.splice(i, 1)[0];
            G.phase = "play";
            addLog(`${defSide.name}は${defSide.active.card.name}をバトル場に出した。`, "info");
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
    const isAuto = isAiAutoSide(sideKey);
    const draftUndoSnap = !isAuto ? createBattleSnapshot() : null;
    let undoCommitted = false;

    if (card.category === "support") {
      if (G.supporterUsedThisTurn) { if (!isAuto) toast("サポートは1ターンに1枚までです"); return false; }
      if (G.turn === 1 && sideKey === G.firstSide && card.trainerEffect !== "carmine") { if (!isAuto) toast("先攻1ターン目はサポートを使えません"); return false; }
    }

   // playTrainerCard 内の consumeCard に追加
    const consumeCard = () => {
      if (draftUndoSnap && !undoCommitted) {
        commitUndoSnapshot(draftUndoSnap);
        undoCommitted = true;
      }
      if (card.category === "support") {
        G.supporterUsedThisTurn = true;
        if (String(card.name || "").includes("ロケット団")) G.rocketSupportUsedThisTurn = true;
      }
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      side.discard.push(card);
    };

    if (card.category === "stadium") {
      if (!isAuto && G.stadiumPlayedThisTurn) {
        toast("スタジアムは1ターンに1枚までです");
        return false;
      }
      if (!isAuto && G.stadium && norm(G.stadium.name) === norm(card.name)) {
        toast("場にあるのと同じ名前のスタジアムは出せません");
        return false;
      }
      if (draftUndoSnap && !undoCommitted) {
        commitUndoSnapshot(draftUndoSnap);
        undoCommitted = true;
      }
      const hadPrevStadium = Boolean(G.stadium);
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      if (G.stadium) side.discard.push(G.stadium);
      G.stadium = card;
      if (!isAuto) G.stadiumPlayedThisTurn = true;
      addLog(`🏟️ ${side.name}がスタジアム「${card.name}」を${hadPrevStadium ? "貼り替えた" : "場に出した"}（中央ボタンで拡大確認できます）。`, "trainer");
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
      if (side.deck.length === 0) { if (!isAuto) toast("山札が0枚です"); return false; }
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
      if (isAuto && cands.length === 0) return false;
      if (isAuto) {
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
      if (isAuto && cands.length === 0) return false;
      if (isAuto) {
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
      if (isAuto && cands.length === 0) return false;

      if (isAuto) {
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
        openMultiSelectModal({
          title: `🎣 ${card.name}（最大${maxPick}枚）`,
          sub: `トラッシュから手札に戻すカードを選んでください（最大${maxPick}枚）`,
          items: cands.map((c) => ({
            key: c.uid,
            label: c.category === "pokemon" ? `🐾 ${c.name}（${c.stage || "たね"}）` : `🔋 ${c.name}`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: maxPick,
          allowEmpty: true,
          emptyLabel: "該当なし（回収せずに終了）",
          confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
          isDeckSearch: false,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
            const pickedIds = new Set(picked.map((x) => x.uid));
            consumeCard();
            side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
            side.hand.push(...picked);
            if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
              enqueuePlayerHandShowcase(picked, `🎣 ${card.name}（${picked.length}枚）`);
            }
            addLog(
              picked.length > 0
                ? `🎣 「${card.name}」でトラッシュから${picked.map((x) => x.name).join("・")}を手札に加えた！`
                : `🎣 「${card.name}」を使用したが、該当なしとして手札に加えずに終了した。`,
              "trainer"
            );
            if (onDone) onDone();
          }
        });
        return { ok: true, summary: "" };
      }
    }

    // 8. カナリィ（手札1枚トラッシュ→山札から雷ポケモン4枚まで手札へ）
    if (eff === "canari") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (!isAuto) toast("トラッシュする手札が他に1枚必要です"); return false; }
      const lightPokes = side.deck.filter((c) => c.category === "pokemon" && c.type === "雷");
      if (isAuto && lightPokes.length === 0) return false;

      if (isAuto) {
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
        openSelectModal(`⚡ ${card.name}（コスト選択）`, "最初にトラッシュする手札を1枚選んでください", others.map((c) => ({
          label: `🗑️ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const deckLights = side.deck.filter((x) => x && x.category === "pokemon" && x.type === "雷");
            openMultiSelectModal({
              title: `⚡ ${card.name}（最大4枚）`,
              sub: "山札から手札に加える雷ポケモンを選んでください（最大4枚／再タップで解除可）",
              items: deckLights.map((lc) => ({
                key: lc.uid,
                label: `⚡ ${lc.name}（${lc.stage || "たね"}・HP ${lc.hp || 70}）`,
                photoUrl: lc.photoUrl,
                card: lc
              })),
              maxSelect: 4,
              allowEmpty: true,
              emptyLabel: "該当なし（手札に加えずに山札を切る）",
              confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
              isDeckSearch: true,
              allowCancel: true,
              onConfirm: (pickedItems) => finishCanari(c, pickedItems.map((it) => it.card).filter(Boolean))
            });
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 9. ミツルの思いやり（メガシンカexのHP全回復＋ついているエネすべて手札へ）
    if (eff === "wally_comp") {
      const targets = [side.active, ...side.bench].filter((sl) => sl && isMegaPokemon(sl.card) && sl.damage > 0);
      if (targets.length === 0) { if (!isAuto) toast("ダメージを受けているメガシンカポケモンが場にいません"); return false; }
      const applyWally = (sl) => {
        consumeCard();
        const healed = sl.damage;
        sl.damage = 0;
        const retEnes = sl.energies.slice();
        sl.energies = [];
        side.hand.push(...retEnes);
        if (!isAuto && retEnes.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
          enqueuePlayerHandShowcase(retEnes, `💚 ${card.name}（エネ回収）`);
        }
        addLog(`💚 ${side.name}が「${card.name}」で${sl.card.name}のHPを全回復（-${healed}）し、エネ${retEnes.length}枚を手札に戻した！`, "trainer");
        if (onDone) onDone();
        const hBi = sl === side.active ? -1 : side.bench.indexOf(sl);
        playHealEffect(sideKey, hBi, healed);
        return { ok: true, summary: `${sl.card.name}のHPを全回復（エネ${retEnes.length}枚手札へ）` };
      };
      if (isAuto) {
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
      if (cands.length === 0) { if (!isAuto) toast("山札にロケット団のサポートがありません"); return false; }
      if (isAuto) {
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
      if (side.deck.length === 0) { if (!isAuto) toast("山札が0枚です"); return false; }
      const top7 = side.deck.slice(0, 7);
      const isBugTarget = (c) =>
        (c.category === "pokemon" && c.type === "草") ||
        (isBasicEne3(c) && (c.type === "草" || String(c.name || "").includes("草")));
      const hits = top7.filter(isBugTarget);

      if (isAuto) {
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
        const previewNames = top7.map((c) => c.name).join(" / ");
        openMultiSelectModal({
          title: `🦋 ${card.name}（最大2枚）`,
          sub: `上7枚：${previewNames}\n手札に加える草ポケモン・基本草エネを選択（2枚まで）`,
          items: hits.map((c) => ({
            key: c.uid,
            label: c.category === "pokemon" ? `🌿 ${c.name}（${c.stage || "たね"}・HP ${c.hp || 70}）` : `🍃 ${c.name}`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: 2,
          allowEmpty: true,
          emptyLabel: "選ばずに山札へ戻して切る",
          confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
          isDeckSearch: false,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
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
          }
        });
        return { ok: true, summary: "" };
      }
    }

    // 3. シークレットボックス（手札3枚トラッシュ→グッズ・どうぐ・サポート・スタジアム各1枚手札へ）
    if (eff === "secret_box") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length < 3) { if (!isAuto) toast("トラッシュする手札が他に3枚必要です"); return false; }
      const cats = ["goods", "tool", "support", "stadium"];
      if (!cats.some((cat) => side.deck.some((c) => c.category === cat))) {
        if (!isAuto) toast("山札にサーチ対象のトレーナーズがありません");
        return false;
      }

      if (isAuto) {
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
      if (allTools.length === 0) { if (!isAuto) toast("お互いの場にポケモンのどうぐがついていません"); return false; }

      if (isAuto) {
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
      if (isAuto && cands.length === 0) return false;
      if (isAuto) {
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
        openMultiSelectModal({
          title: `🕊️ ${card.name}（最大5枚）`,
          sub: "トラッシュから山札に戻すポケモンを選択（最大5枚）",
          items: cands.map((c) => ({
            key: c.uid,
            label: `🐾 ${c.name}（${c.stage || "たね"}）`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: 5,
          allowEmpty: true,
          emptyLabel: "該当なし（戻さずに終了）",
          confirmLabelFn: (cnt) => `選んだ${cnt}枚を山札に戻して確定`,
          isDeckSearch: false,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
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
          }
        });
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
        if (!isAuto) toast(`すでに手札が${targetHand}枚以上あります`);
        return false;
      }
      if (side.deck.length === 0) { if (!isAuto) toast("山札が0枚です"); return false; }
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
        if (!isAuto) toast("バトルポケモンが「ロケット団のポケモン」ではありません");
        return false;
      }
      if (side.bench.length === 0) {
        if (!isAuto) toast("入れ替える自分のベンチポケモンがいません");
        return false;
      }
      if (isAuto) {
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
      if (space <= 0) { if (!isAuto) toast("ベンチがいっぱいです"); return false; }
      const isRocketBasic = (c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && isRocketCard3(c);
      const cands = side.deck.filter(isRocketBasic);
      if (isAuto && cands.length === 0) return false;
      const maxPut = Math.min(3, space);

      if (isAuto) {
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
        openMultiSelectModal({
          title: `🖤 ${card.name}（最大${maxPut}匹）`,
          sub: `山札からベンチに出すロケット団のたねポケモンを選択（最大${maxPut}匹）`,
          items: cands.map((c) => ({
            key: c.uid,
            label: `🐾 ${c.name}（HP ${c.hp || 70}）`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: maxPut,
          allowEmpty: true,
          emptyLabel: "該当なし（ベンチに出さず山札を切る）",
          confirmLabelFn: (cnt) => `選んだ${cnt}匹をベンチに出して確定`,
          isDeckSearch: true,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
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
          }
        });
        return { ok: true, summary: "" };
      }
    }

    // 10. タラゴン（手札1枚トラッシュ→トラッシュからポケモン・基本エネ計2枚まで手札へ）
    if (eff === "tarragon") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (!isAuto) toast("トラッシュする手札が他に1枚必要です"); return false; }
      const isTarTarget = (c) => c.category === "pokemon" || isBasicEne3(c);
      if (!side.discard.some(isTarTarget) && !others.some(isTarTarget)) {
        if (!isAuto) toast("トラッシュから回収できるポケモン・基本エネルギーがありません");
        return false;
      }

      if (isAuto) {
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
          addLog(
            picked.length > 0
              ? `⛏️ 「${card.name}」で${discardTarget.name}をトラッシュし、${picked.map((x) => x.name).join("・")}を手札に加えた！`
              : `⛏️ 「${card.name}」で${discardTarget.name}をトラッシュしたが、該当なしとして回収せずに終了した。`,
            "trainer"
          );
          if (onDone) onDone();
        };
        openSelectModal(`⛏️ ${card.name}（コスト選択）`, "最初にトラッシュする手札を1枚選んでください", others.map((c) => ({
          label: `🗑️ ${c.name}`,
          photoUrl: c.photoUrl,
          card: c,
          onPick: () => {
            const pool = [...side.discard, c].filter(isTarTarget);
            openMultiSelectModal({
              title: `⛏️ ${card.name}（最大2枚）`,
              sub: "トラッシュから手札に加えるカードを選択（2枚まで）",
              items: pool.map((pc) => ({
                key: pc.uid,
                label: pc.category === "pokemon" ? `🐾 ${pc.name}（${pc.stage || "たね"}）` : `🔋 ${pc.name}`,
                photoUrl: pc.photoUrl,
                card: pc
              })),
              maxSelect: 2,
              allowEmpty: true,
              emptyLabel: "該当なし（回収せずに終了）",
              confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
              isDeckSearch: false,
              allowCancel: true,
              onConfirm: (pickedItems) => finishTarragon(c, pickedItems.map((it) => it.card).filter(Boolean))
            });
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    // 11. マツバの確信（手札1枚トラッシュ→相手のベンチポケモンの数ぶん引く）
    if (eff === "morty_conviction") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length === 0) { if (!isAuto) toast("トラッシュする手札が他に1枚必要です"); return false; }
      const drawCnt = opp.bench.length;
      if (drawCnt <= 0) { if (!isAuto) toast("相手のベンチポケモンが0匹のため引けません"); return false; }
      if (side.deck.length === 0) { if (!isAuto) toast("山札が0枚です"); return false; }

      if (isAuto) {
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
      if (isAuto) {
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
      if (side.prizes.length === 0) { if (!isAuto) toast("サイドが0枚です"); return false; }
      const swapPrize = (idx) => {
        if (draftUndoSnap && !undoCommitted) {
          commitUndoSnapshot(draftUndoSnap);
          undoCommitted = true;
        }
        G.supporterUsedThisTurn = true;
        side.hand = side.hand.filter((c) => c.uid !== card.uid);
        const [taken] = side.prizes.splice(idx, 1);
        side.hand.push(taken);
        side.prizes.push(card);
        if (!isAuto && typeof enqueuePlayerHandShowcase === "function") {
          enqueuePlayerHandShowcase([taken], `🃏 ${card.name}で獲得`);
        }
        addLog(`🃏 ${side.name}が「${card.name}」でサイドから${!isAuto ? taken.name : "1枚"}を手札に加え、このカードをサイドに置いた！`, "trainer");
        if (onDone) onDone();
      };
      if (isAuto) {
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

      if (isAuto) {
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
                const gBi = targetSlot === side.active ? -1 : side.bench.indexOf(targetSlot);
                playEnergyOrbFlight("discard", resolveSlotSelector(sideKey, gBi), "鋼");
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
      if (G.turn <= 2) { if (!isAuto) toast("最初の自分の番はふしぎなアメを使えません"); return false; }
      const stage2Hand = side.hand.filter((c) => c.category === "pokemon" && c.stage === "2進化");
      const basicSlots = [side.active, ...side.bench].filter((sl) => sl && (sl.card.stage || "たね") === "たね" && sl.playedTurn < G.turn);
      if (stage2Hand.length === 0) { if (!isAuto) toast("手札に2進化ポケモンがありません"); return false; }
      if (basicSlots.length === 0) { if (!isAuto) toast("進化できるたねポケモンが場にいません（出した番は不可）"); return false; }

      if (isAuto) {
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
        if (!isAuto) toast("山札にグッズもポケモンのどうぐもありません");
        return false;
      }

      if (isAuto) {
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
      if (isAuto && cands.length === 0) return false;

      if (isAuto) {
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
        openMultiSelectModal({
          title: `🎣 ${card.name}（最大3枚）`,
          sub: "トラッシュから山札に戻すカードを選んでください（最大3枚）",
          items: cands.map((c) => ({
            key: c.uid,
            label: `${c.category === "pokemon" ? "👾" : "🔋"} ${c.name}`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: 3,
          allowEmpty: true,
          emptyLabel: "該当なし（戻さずに山札を切る）",
          confirmLabelFn: (cnt) => `選んだ${cnt}枚を山札に戻して確定`,
          isDeckSearch: false,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
            const pickedIds = new Set(picked.map((x) => x.uid));
            consumeCard();
            side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
            side.deck.push(...picked);
            shuffle(side.deck);
            addLog(
              picked.length > 0
                ? `🎣 「${card.name}」で ${picked.map((x) => x.name).join("・")} を山札に戻した！`
                : `🎣 「${card.name}」を使用したが、該当なしとして戻さずに終了した。`,
              "trainer"
            );
            if (onDone) onDone();
          }
        });
        return { ok: true, summary: "" };
      }
    }

    if (eff === "energy_switch") {
      const allSlots = [side.active, ...side.bench].filter(Boolean);
      const donorSlots = allSlots.filter((sl) => sl.energies.length > 0);
      if (allSlots.length < 2 || donorSlots.length === 0) {
        if (!isAuto) toast("エネルギーを付け替えるポケモンが足りません");
        return false;
      }

      if (isAuto) {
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
      const enes = side.discard.filter(isBasicEnergy);
      if (isAuto) {
        if (enes.length === 0) return false;
        consumeCard();
        const take = enes.slice(0, 2);
        take.forEach((e) => { side.discard = side.discard.filter((x) => x.uid !== e.uid); side.hand.push(e); });
        addLog(`🔋 AIが「${card.name}」で基本エネルギーを${take.length}枚手札に回収した！`, "trainer");
        if (onDone) onDone();
        return { ok: true, summary: `トラッシュから基本エネルギーを${take.length}枚手札に加えた` };
      } else {
        if (enes.length === 0) {
          toast("トラッシュに基本エネルギーがありません");
          return false;
        }
        openMultiSelectModal({
          title: `🔋 ${card.name}（最大2枚）`,
          sub: "トラッシュから手札に加える基本エネルギーを選んでください（最大2枚／再タップで解除可）",
          items: enes.map((e) => ({
            key: e.uid,
            label: `🔋 ${e.name}`,
            photoUrl: e.photoUrl,
            card: e
          })),
          maxSelect: 2,
          allowEmpty: true,
          emptyLabel: "該当なし（回収せずに終了）",
          confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
          isDeckSearch: false,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
            const pickedIds = new Set(picked.map((x) => x.uid));
            consumeCard();
            side.discard = side.discard.filter((x) => !pickedIds.has(x.uid));
            side.hand.push(...picked);
            if (picked.length > 0 && typeof enqueuePlayerHandShowcase === "function") {
              enqueuePlayerHandShowcase(picked, `🔋 ${card.name}（${picked.length}枚）`);
            }
            addLog(
              picked.length > 0
                ? `🔋 「${card.name}」でトラッシュから${picked.map((x) => x.name).join("・")}を手札に回収した！`
                : `🔋 「${card.name}」を使用したが、回収せずに終了した。`,
              "trainer"
            );
            if (onDone) onDone();
          }
        });
        return { ok: true, summary: "" };
      }
    }

    if (eff === "pal_pad") {
      const sups = side.discard.filter((c) => c.category === "support");
      if (sups.length === 0) { if (!isAuto) toast("トラッシュにサポートがありません"); return false; }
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
      if (targets.length === 0) { if (!isAuto) toast("ダメージを受けているポケモンがいません"); return false; }
      if (isAuto || targets.length === 1) {
        consumeCard();
        const healedAmt = Math.min(30, targets[0].damage);
        targets[0].damage = Math.max(0, targets[0].damage - 30);
        addLog(`💚 ${side.name}が「${card.name}」で${targets[0].card.name}のHPを30回復！`, "trainer");
        if (onDone) onDone();
        const hBi = targets[0] === side.active ? -1 : side.bench.indexOf(targets[0]);
        playHealEffect(sideKey, hBi, healedAmt);
        return { ok: true, summary: `${targets[0].card.name}のHPを30回復` };
      } else {
        openSelectModal(card.name, "HPを30回復するポケモンを選んでください", targets.map((sl) => ({
          label: `${sl.card.name}（残りHP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
          photoUrl: sl.card.photoUrl,
          onPick: () => {
            consumeCard();
            const healedAmt = Math.min(30, sl.damage);
            sl.damage = Math.max(0, sl.damage - 30);
            addLog(`💚 ${side.name}が「${card.name}」で${sl.card.name}のHPを30回復！`, "trainer");
            if (onDone) onDone();
            const hBi = sl === side.active ? -1 : side.bench.indexOf(sl);
            playHealEffect(sideKey, hBi, healedAmt);
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "switch") {
      if (side.bench.length === 0) { if (!isAuto) toast("ベンチにポケモンがいません"); return false; }
      if (isAuto) {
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
      if (opp.bench.length === 0) { if (!isAuto) toast("相手のベンチにポケモンがいません"); return false; }
      if (isAuto) {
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
      if (side.bench.length >= 5) { if (!isAuto) toast("ベンチがいっぱいです（最大5匹）"); return false; }
      const cands = side.deck.filter((c) => c.category === "pokemon" && (c.stage || "たね") === "たね" && (eff === "search_basic" || (Number(c.hp) || 999) <= 70));
      if (isAuto && cands.length === 0) return false;

      if (isAuto) {
        consumeCard();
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
      } else if (eff === "search_poffin") {
        const maxPut = Math.min(2, 5 - side.bench.length);
        openMultiSelectModal({
          title: `🎒 ${card.name}（最大${maxPut}匹）`,
          sub: `山札からベンチに出すHP70以下のたねポケモンを選択（最大${maxPut}匹）`,
          items: cands.map((c) => ({
            key: c.uid,
            label: `${c.name}（HP ${c.hp || 70}）`,
            photoUrl: c.photoUrl,
            card: c
          })),
          maxSelect: maxPut,
          allowEmpty: true,
          emptyLabel: "該当なし（ベンチに出さず山札を切る）",
          confirmLabelFn: (cnt) => `選んだ${cnt}匹をベンチに出して確定`,
          isDeckSearch: true,
          onConfirm: (pickedItems) => {
            const picked = pickedItems.map((it) => it.card).filter(Boolean);
            const pickedIds = new Set(picked.map((x) => x.uid));
            consumeCard();
            side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
            picked.forEach((p) => side.bench.push(createPokemonSlot(p, G.turn)));
            shuffle(side.deck);
            addLog(
              picked.length > 0
                ? `🎒 「${card.name}」で${picked.map((x) => x.name).join("・")}をベンチに出した！`
                : `🎒 「${card.name}」を使用したが、該当なしとしてベンチに出さず山札を切った。`,
              "trainer"
            );
            if (onDone) onDone();
          }
        });
        return { ok: true, summary: "" };
      } else {
        consumeCard();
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
        pickOne(1, false);
        return { ok: true, summary: "" };
      }
    }

    if (eff === "search_pokemon") {
      const others = side.hand.filter((c) => c.uid !== card.uid);
      if (others.length < 2) { if (!isAuto) toast("トラッシュする手札が2枚足りません"); return false; }
      const pokes = side.deck.filter((c) => c.category === "pokemon");
      if (isAuto && pokes.length === 0) return false;
      consumeCard();

      if (isAuto) {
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
      if (isAuto && enes.length === 0) return false;
      if (others.length < 1) { if (!isAuto) toast("トラッシュする手札が1枚足りません"); return false; }

      if (isAuto) {
        consumeCard();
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
        openSelectModal(`${card.name}：1枚トラッシュ`, "手札からトラッシュするカードを1枚選んでください", others.map((h) => ({
          label: h.name,
          photoUrl: h.photoUrl,
          card: h,
          onPick: () => {
            consumeCard();
            side.hand = side.hand.filter((x) => x.uid !== h.uid);
            side.discard.push(h);
            const deckEnes = side.deck.filter((c) => c.category === "energy");
            openMultiSelectModal({
              title: `🔋 ${card.name}（最大2枚）`,
              sub: "山札から手札に加えるエネルギーを選択（2枚まで／再タップで解除可）",
              items: deckEnes.map((ec) => ({
                key: ec.uid,
                label: `🔋 ${ec.name}`,
                photoUrl: ec.photoUrl,
                card: ec
              })),
              maxSelect: 2,
              allowEmpty: true,
              emptyLabel: "該当なし（手札に加えずに山札を切る）",
              confirmLabelFn: (cnt) => `選んだ${cnt}枚を手札に加えて確定`,
              isDeckSearch: true,
              allowCancel: false,
              onConfirm: (pickedItems) => {
                const picked = pickedItems.map((it) => it.card).filter(Boolean);
                const pickedIds = new Set(picked.map((x) => x.uid));
                side.deck = side.deck.filter((x) => !pickedIds.has(x.uid));
                side.hand.push(...picked);
                shuffle(side.deck);
                if (picked.length > 0) {
                  enqueuePlayerHandShowcase(picked, `🔋 ${card.name}（${picked.length}枚）`);
                  addLog(`🔋 「${card.name}」で${picked.map((x) => x.name).join("・")}を手札に加えた！`, "trainer");
                } else {
                  addLog(`🔋 「${card.name}」を使用したが、該当なしとして手札に加えずに山札を切った。`, "trainer");
                }
                if (onDone) onDone();
              }
            });
          }
        })), true);
        return { ok: true, summary: "" };
      }
    }
    if (eff === "recover_discard") {
      const cands = side.discard.filter((c) => c.category === "pokemon" || c.category === "energy");
      if (isAuto && cands.length === 0) return false;
      if (isAuto) {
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

  /* ================= 山札・トラッシュ一覧モーダル（種別フィルタ＆同種まとめ表示） ================= */
  function matchesPileCategory(card, cat) {
    if (!card || cat === "all") return true;
    if (cat === "pokemon") return card.category === "pokemon";
    if (cat === "energy") return card.category === "energy";
    if (cat === "trainer") return ["goods", "tool", "support", "stadium"].includes(card.category);
    return true;
  }

  function renderPileModalContent() {
    if (!G) return;
    const { owner, pile, cat } = pileViewState;
    const side = G[owner];
    if (!side) return;
    const rawList = pile === "deck" ? [...side.deck] : [...side.discard].reverse();
    const pileTitle = pile === "deck" ? `📚 ${side.name}の山札` : `🗑️ ${side.name}のトラッシュ`;
    document.getElementById("btlTrashTitle").textContent = `${pileTitle}（${rawList.length}枚）`;

    const tabsEl = document.getElementById("btlPileFilterTabs");
    if (tabsEl) {
      const counts = {
        all: rawList.length,
        pokemon: rawList.filter((c) => matchesPileCategory(c, "pokemon")).length,
        trainer: rawList.filter((c) => matchesPileCategory(c, "trainer")).length,
        energy: rawList.filter((c) => matchesPileCategory(c, "energy")).length
      };
      const tabDefs = [
        { key: "all", label: `すべて(${counts.all})` },
        { key: "pokemon", label: `ポケモン(${counts.pokemon})` },
        { key: "trainer", label: `トレーナーズ(${counts.trainer})` },
        { key: "energy", label: `エネルギー(${counts.energy})` }
      ];
      tabsEl.innerHTML = tabDefs.map((t) =>
        `<button type="button" class="btl-pile-tab${cat === t.key ? " is-active" : ""}" data-cat="${t.key}">${esc(t.label)}</button>`
      ).join("");
      tabsEl.querySelectorAll(".btl-pile-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          pileViewState.cat = btn.dataset.cat;
          renderPileModalContent();
        });
      });
    }

    const filtered = rawList.filter((c) => matchesPileCategory(c, cat));
    const grouped = [];
    const groupMap = new Map();
    filtered.forEach((c) => {
      const k = `${norm(c.name)}__${c.category || ""}`;
      const existing = groupMap.get(k);
      if (existing) {
        existing.count += 1;
      } else {
        const entry = { card: c, count: 1 };
        groupMap.set(k, entry);
        grouped.push(entry);
      }
    });

    const hintEl = document.getElementById("btlPileHint");
    if (hintEl) {
      hintEl.textContent = pile === "deck"
        ? "同名カードをまとめて表示中（タップで拡大確認）"
        : "新しい順・同名まとめ表示（タップで拡大確認）";
    }

    const grid = document.getElementById("btlTrashGrid");
    if (grouped.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:24px 8px;font-size:12.5px;font-weight:700;">該当するカードはありません。</div>`;
    } else {
      const zoomCards = grouped.map((g) => g.card);
      grid.innerHTML = grouped.map((g, idx) => {
        const c = g.card;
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
            ${g.count > 1 ? `<span class="btl-pile-qty-badge">×${g.count}</span>` : ""}
            <div class="btl-hand-cap">${esc(c.name)}</div>
          </div>
        `;
      }).join("");

      grid.querySelectorAll(".btl-trash-tile").forEach((el) => {
        el.addEventListener("click", () => {
          openTrashZoom(zoomCards, Number(el.dataset.tidx), owner, pile === "deck" ? "山札" : "トラッシュ");
        });
      });
    }
  }

  function openPileModal(ownerKey, pileType = "discard") {
    if (!G) return;
    const side = G[ownerKey];
    if (!side) return;
    pileViewState = { owner: ownerKey, pile: pileType === "deck" ? "deck" : "discard", cat: "all" };
    renderPileModalContent();
    document.getElementById("btlTrashModal").classList.add("is-open");
  }

  function openTrashModal(ownerKey) {
    openPileModal(ownerKey, "discard");
  }

  function openTrashZoom(cardsList, idx, ownerKey, pileLabel = "トラッシュ") {
    if (!cardsList || cardsList.length === 0) return;
    zoomState = {
      mode: "trash",
      idx: Math.max(0, Math.min(cardsList.length - 1, Number(idx) || 0)),
      owner: ownerKey,
      pileLabel,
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

 window.getHandActionMeta = function getHandActionMeta(card, targetSideKey = null) {
    if (!G || !card) return { disabled: true, label: "使用不可" };
    const sideKey = targetSideKey || getCtrlSideKey();
    const side = G[sideKey];
    if (!side) return { disabled: true, label: "使用不可" };

    const boardSlots = [side.active, ...side.bench].filter(Boolean);

    if (G.phase === "setup") {
      if (card.category === "pokemon" && getNormalizedStage(card) === "たね") {
        if (!side.active) return { disabled: false, label: "⚔️ バトル場に出す" };
        if (side.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
        return { disabled: true, label: "ベンチがいっぱいです" };
      }
      return { disabled: true, label: "初期配置はたねポケモンのみ" };
    }

    if (G.phase !== "play" || G.activeSide !== sideKey || aiBusy || isAiAutoSide(sideKey)) {
      return { disabled: true, label: "相手の番・処理中は使用不可" };
    }

    if (card.category === "pokemon") {
      const stg = getNormalizedStage(card);
      if (stg === "たね") {
        if (!side.active) return { disabled: false, label: "⚔️ バトル場に出す" };
        if (side.bench.length < 5) return { disabled: false, label: "🪑 ベンチに出す" };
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
      if (G.turn === 1 && G.firstSide === sideKey && card.trainerEffect !== "carmine") return { disabled: true, label: "先攻1ターン目はサポート不可" };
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
    if (!G || !G.stadium || G.phase !== "play" || G.activeSide !== sideKey || aiBusy || isAiAutoSide(sideKey)) return;
    if (G.stadiumUsedThisTurn) {
      toast("スタジアムの効果は1ターンに1回までです");
      return;
    }

    const st = G.stadium;
    const eff = st.trainerEffect || "none";
    const side = G[sideKey];
    pushUndoSnapshot();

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
            if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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
            if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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
      const hAmt = Math.min(30, side.active.damage);
      side.active.damage = Math.max(0, side.active.damage - 30);
      G.stadiumUsedThisTurn = true;
      addLog(`🏟️ スタジアム「${st.name}」の効果で${side.active.card.name}のHPを30回復！`, "trainer");
      renderBattleArena();
      playHealEffect(sideKey, -1, hAmt);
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
            if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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
            if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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
          if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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

    if (eff === "stadium_levincia" || String(st.name || "").includes("ハッコウシティ")) {
      const enes = side.discard.filter((c) => c.category === "energy" && (c.type === "雷" || String(c.name || "").includes("雷")) && !String(c.name || "").includes("ボルト"));
      if (enes.length === 0) return toast("トラッシュに基本雷エネルギーがありません");
      const maxTake = Math.min(2, enes.length);
      const takeEnes = (cnt) => {
        if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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
          if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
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

  /* 盤面のポケモンの特性を使う（1匹につき1ターン1回・進化すると再使用可） */
 function usePokemonAbility(slot, explicitOwnerKey = null) {
    if (!G || !slot || !slot.card || G.phase !== "play" || aiBusy) return;
    const ownerKey = explicitOwnerKey || ((G.ai.active === slot || G.ai.bench.includes(slot)) ? "ai" : "player");
    if (G.activeSide !== ownerKey || isAiAutoSide(ownerKey)) return;
    const oppKey = ownerKey === "player" ? "ai" : "player";
    const side = G[ownerKey];
    const oppSide = G[oppKey];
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

    const draftSnap = createBattleSnapshot();
    let undoSaved = false;
    const markUsed = () => {
      if (draftSnap && !undoSaved) { commitUndoSnapshot(draftSnap); undoSaved = true; }
      slot.abilityUsedKey = usedKey;
    };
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
            playEnergyOrbFlight("hand", resolveSlotSelector(ownerKey, sl === side.active ? -1 : side.bench.indexOf(sl)), "雷");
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
      if (oppSide.bench.length === 0) return toast("相手のベンチにポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "バトル場に呼び出す相手のベンチポケモンを選択", oppSide.bench.map((b, idx) => ({
        label: `${b.card.name}（HP ${getMaxHp(b) - b.damage}/${getMaxHp(b)}・エネ${b.energies.length}）`,
        photoUrl: b.card.photoUrl,
        card: b.card,
        onPick: () => {
          const oldAct = oppSide.active;
          if (oldAct) clearSlotStatus(oldAct);
          const [picked] = oppSide.bench.splice(idx, 1);
          if (oldAct) oppSide.bench.push(oldAct);
          oppSide.active = picked;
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
            playEnergyOrbFlight("discard", resolveSlotSelector(ownerKey, slot === side.active ? -1 : side.bench.indexOf(slot)), resolveEnergyDisplayType(real));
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
          playEnergyOrbFlight("hand", resolveSlotSelector(ownerKey, slot === side.active ? -1 : side.bench.indexOf(slot)), "闘");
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
      const oppTargets = [oppSide.active, ...oppSide.bench].filter(Boolean);
      if (oppTargets.length === 0) return toast("相手の場にポケモンがいません");

      const pickOppTarget = (fromSlot, moveDmg) => {
        openSelectModal(`✨ アドレナブレイン（${moveDmg}ダメージ移動）`, "ダメカンをのせ替える相手のポケモンを選択", oppTargets.map((toSlot) => ({
          label: `${toSlot === oppSide.active ? "【相手バトル】" : "【相手ベンチ】"}${toSlot.card.name}（HP ${getMaxHp(toSlot) - toSlot.damage}/${getMaxHp(toSlot)}）`,
          photoUrl: toSlot.card.photoUrl,
          card: toSlot.card,
          onPick: () => {
            if (toSlot !== oppSide.active && isBattleColosseumActive()) {
              return toast("バトルコロシアムの効果で相手のベンチポケモンにはダメカンをのせられません");
            }
            markUsed();
            fromSlot.damage = Math.max(0, fromSlot.damage - moveDmg);
            toSlot.damage += moveDmg;
            addLog(`✨ ${card.name}の特性「${abName}」で${fromSlot.card.name}から相手の${toSlot.card.name}へダメカン${moveDmg / 10}個（${moveDmg}ダメ）をのせ替えた！`, "attack");
            if (toSlot.damage >= getMaxHp(toSlot)) {
              const prizeTake = Number(toSlot.card.prizeCount) || 1;
              const isAiAct = toSlot === oppSide.active;
              if (isAiAct) oppSide.active = null;
              else oppSide.bench = oppSide.bench.filter((x) => x !== toSlot);
              oppSide.discard.push(...toSlot.stack, ...toSlot.energies);
              if (toSlot.tool) oppSide.discard.push(toSlot.tool);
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
              if (side.prizes.length === 0) { renderBattleArena(); endMatch(ownerKey, `${side.name}がサイドをすべて取り切った！`); return; }
              if (isAiAct) {
                if (oppSide.bench.length === 0) { renderBattleArena(); endMatch(ownerKey, "相手の場にポケモンがいなくなった！"); return; }
                oppSide.active = oppSide.bench.shift();
                addLog(`${oppSide.name}は${oppSide.active.card.name}をバトル場に出した。`, "info");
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
      if (attached.length > 0) playEnergyOrbFlight("deck", resolveSlotSelector(ownerKey, slot === side.active ? -1 : side.bench.indexOf(slot)), "鋼");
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
                  playEnergyOrbFlight(fromDeck ? "deck" : "discard", resolveSlotSelector(ownerKey, sl === side.active ? -1 : side.bench.indexOf(sl)), resolveEnergyDisplayType(real));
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
          const hAmt = Math.min(30, sl.damage);
          sl.damage = Math.max(0, sl.damage - 30);
          markUsed();
          addLog(`✨ ${card.name}の特性「${abName}」で${sl.card.name}のHPを30回復！`, "trainer");
          renderBattleArena();
          playHealEffect(ownerKey, sl === side.active ? -1 : side.bench.indexOf(sl), hAmt);
        }
      })), true);
      return;
    }

    if (eff === "dmg_opp20") {
      const oppTargets = [oppSide.active, ...oppSide.bench].filter(Boolean);
      if (oppTargets.length === 0) return toast("相手の場にポケモンがいません");
      openSelectModal(`✨ 特性「${abName}」`, "ダメカンを2個（20ダメージ）のせる相手のポケモンを選択", oppTargets.map((sl) => ({
        label: `${sl === oppSide.active ? "【相手バトル場】" : "【相手ベンチ】"}${sl.card.name}（HP ${getMaxHp(sl) - sl.damage}/${getMaxHp(sl)}）`,
        photoUrl: sl.card.photoUrl,
        card: sl.card,
        onPick: () => {
          markUsed();
          sl.damage += 20;
          addLog(`✨ ${card.name}の特性「${abName}」で相手の${sl.card.name}に20ダメージ！`, "attack");
          if (sl.damage >= getMaxHp(sl)) {
            const prizeTake = Number(sl.card.prizeCount) || 1;
            const isOppAct = sl === oppSide.active;
            if (isOppAct) {
              oppSide.active = null;
            } else {
              oppSide.bench = oppSide.bench.filter((x) => x !== sl);
            }
            oppSide.discard.push(...sl.stack, ...sl.energies);
            if (sl.tool) oppSide.discard.push(sl.tool);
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
              endMatch(ownerKey, `${side.name}がサイドをすべて取り切った！`);
              return;
            }
            if (isOppAct) {
              if (oppSide.bench.length === 0) {
                renderBattleArena();
                endMatch(ownerKey, "相手の場にポケモンがいなくなった！");
                return;
              }
              oppSide.active = oppSide.bench.shift();
              addLog(`${oppSide.name}は${oppSide.active.card.name}をバトル場に出した。`, "info");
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
    const isWeaknessOn = G ? (G.weaknessEnabled !== false) : weaknessEnabled;
    const weakMult = (isWeaknessOn && oppAct.card.weakness && oppAct.card.weakness === "闘") ? 2 : 1;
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
    const sideKey = getCtrlSideKey();
    const hand = G && G[sideKey] ? G[sideKey].hand : [];
    if (!hand || hand.length === 0) return;
    zoomState = {
      mode: "hand",
      idx: Math.max(0, Math.min(hand.length - 1, Number(idx) || 0)),
      owner: sideKey,
      list: hand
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
    const handOwner = zoomState.owner || getCtrlSideKey();
    const len = zoomState.mode === "hand" ? (G?.[handOwner]?.hand?.length || 0) : zoomState.list.length;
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
      const hOwner = zoomState.owner || getCtrlSideKey();
      const handArr = (G[hOwner] && G[hOwner].hand) || [];
      totalLen = handArr.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      card = handArr[zoomState.idx];
      const ownerPrefix = isManualDualMode() ? `${G[hOwner].name}の` : "";
      document.getElementById("btlHzPos").textContent = `${ownerPrefix}手札 ${zoomState.idx + 1} / ${totalLen}（左右スワイプで切替）`;
    } else if (zoomState.mode === "trash") {
      totalLen = zoomState.list.length;
      if (totalLen === 0) { closeCardZoom(); return; }
      zoomState.idx = Math.max(0, Math.min(totalLen - 1, zoomState.idx));
      card = zoomState.list[zoomState.idx];
      const ownerLabel = G[zoomState.owner]?.name || (zoomState.owner === "player" ? "あなた" : "AI");
      const pLabel = zoomState.pileLabel || "トラッシュ";
      document.getElementById("btlHzPos").textContent = `${pLabel === "山札" ? "📚" : "🗑️"} ${ownerLabel}の${pLabel}（${zoomState.idx + 1} / ${totalLen}）`;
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
      const isWeaknessOn = G ? (G.weaknessEnabled !== false) : weaknessEnabled;
      const eneSummary = summarizeAttachedEnergies(slot.energies);
      const eneText = eneSummary.length > 0
        ? eneSummary.map((item) => item.isSpecial
            ? `<span style="display:inline-flex;align-items:center;gap:2px;background:#334155;border:1px solid #fde047;color:#fef08a;padding:0 5px;border-radius:99px;font-size:10.5px;font-weight:900;margin-right:3px;">★${esc(item.name)}${item.count > 1 ? `×${item.count}` : ""}</span>`
            : `<span style="display:inline-flex;align-items:center;gap:2px;background:${item.ti.color};color:#fff;padding:0 5px;border-radius:99px;font-size:10.5px;font-weight:900;margin-right:3px;">${item.ti.icon}${esc(item.type)}×${item.count}</span>`
          ).join("") + `（計${slot.energies.length}個）`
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
      const weakDisp = card.weakness ? `${esc(card.weakness)}${isWeaknessOn ? "" : "（無効）"}` : "なし";
      infoHtml += `<div style="color:#cbd5e1;margin-bottom:4px;">弱点:${weakDisp} ／ にげる:${retDisp} ／ サイド:${card.prizeCount || 1}枚</div>`;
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
          if (G.stadium && norm(G.stadium.name) === norm(c.name)) return { disabled: true, label: "場と同名のスタジアムは出せません" };
          return { disabled: false, label: G.stadium ? "🏟️ スタジアムを貼り替える" : "🏟️ スタジアムを場に出す" };
        }
        return { disabled: false, label: "カードを使う" };
      };

      const hOwner = zoomState.owner || getCtrlSideKey();
      const act = getHandActionMeta(card, hOwner);
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzUseBtn" class="btl-act-btn is-primary" style="flex:2;" type="button" ${act.disabled ? "disabled" : ""}>${esc(act.label)}</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzUseBtn").onclick = () => {
        closeCardZoom();
        executePlayerHandCard(card.uid, hOwner);
      };
    } else if (zoomState.mode === "field" && (zoomState.owner === "player" || isManualDualMode()) && G.phase === "setup") {
      const fSide = G[zoomState.owner];
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzReturnBtn" class="btl-act-btn is-end" style="flex:1.6;" type="button">↩️ 手札に戻す</button>
      `;
      document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      document.getElementById("btlHzReturnBtn").onclick = () => {
        if (fieldEntry.isActive) { fSide.hand.push(slot.card); fSide.active = null; }
        else { fSide.hand.push(slot.card); fSide.bench.splice(fieldEntry.benchIdx, 1); }
        closeCardZoom();
        renderBattleArena();
      };
    } else if (zoomState.mode === "field" && !isAiAutoSide(zoomState.owner) && fieldEntry.isActive && G.phase === "play" && G.activeSide === zoomState.owner && !aiBusy) {
      const slotLockedAll = Boolean(slot && slot.cantAttackTurn === G.turn && !slot.cantAttackName);
      const canAtk = !(G.turn === 1 && G.firstSide === zoomState.owner) && !slotLockedAll;
      actionsEl.innerHTML = `
        <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
        <button id="btlHzRetreatBtn" class="btl-act-btn" type="button" ${G[zoomState.owner].bench.length === 0 || G.retreatedThisTurn ? "disabled" : ""}>🏃 にげる</button>
        <button id="btlHzAttackBtn" class="btl-act-btn is-attack" style="flex:1.4;" type="button" ${canAtk ? "" : "disabled"}>${slotLockedAll ? "🚫 この番は使えない" : "⚔️ ワザ"}</button>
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
      const stEff = card.trainerEffect || (String(card.name || "").includes("ハッコウシティ") ? "stadium_levincia" : "none");
      const ctrlKey = getCtrlSideKey();
      const isPassive = ["stadium_hp30", "stadium_dmg20", "stadium_retreat_minus1", "stadium_battle_colosseum", "stadium_festival"].includes(stEff);
      const canUseNow = G.phase === "play" && G.activeSide === ctrlKey && !isAiAutoSide(ctrlKey) && !aiBusy && !G.stadiumUsedThisTurn;
      if (isPassive) {
        actionsEl.innerHTML = `
          <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
          <button class="btl-act-btn" style="flex:1.8;" type="button" disabled>✨ 場にある間ずっと自動適用中</button>
        `;
        document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
      } else {
        const btnLabel = G.stadiumUsedThisTurn
          ? "✓ この番は使用済み（1ターン1回）"
          : (canUseNow ? "🏟️ この効果を使う" : "自分の番に使用できます");
        actionsEl.innerHTML = `
          <button id="btlHzCloseBtn" class="btl-act-btn" type="button">閉じる</button>
          <button id="btlHzUseStadiumBtn" class="btl-act-btn ${G.stadiumUsedThisTurn ? "" : "is-primary"}" style="flex:1.8;${G.stadiumUsedThisTurn ? "opacity:0.55;background:#334155;" : ""}" type="button" ${canUseNow ? "" : "disabled"}>${btnLabel}</button>
        `;
        document.getElementById("btlHzCloseBtn").onclick = closeCardZoom;
        document.getElementById("btlHzUseStadiumBtn").onclick = () => {
          if (G.stadiumUsedThisTurn) return toast("スタジアムの効果は1ターンに1回までです");
          closeCardZoom();
          useStadiumEffect(ctrlKey);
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
        const slotOwnerKey = G.player.active === abSlot || G.player.bench.includes(abSlot) ? "player" : "ai";
        const isMine = !isAiAutoSide(slotOwnerKey);
        const usedKey = `${G.turn}:${card.uid}`;
        const alreadyUsed = abSlot.abilityUsedKey === usedKey;
        const canUseNow = isMine && G.phase === "play" && G.activeSide === slotOwnerKey && !aiBusy && !alreadyUsed;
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
            usePokemonAbility(abSlot, slotOwnerKey);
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
  function applyHandCardToSlot(sideKey, card, isActive, benchIdx) {
    if (!G || !card) return false;
    const side = G[sideKey];
    if (!side) return false;
    const slot = isActive ? side.active : side.bench[benchIdx];
    if (!slot) return false;
    const targetSel = sideKey === "player"
      ? (isActive ? "#btlPlActive .btl-pkm-card" : `[data-pl-bench="${benchIdx}"] .btl-pkm-card`)
      : (isActive ? "#btlAiActive .btl-pkm-card" : `[data-ai-bench="${benchIdx}"] .btl-pkm-card`);

    if (card.category === "energy") {
      if (G.energyAttachedThisTurn) { toast("エネルギーは1ターンに1枚までです"); return false; }
      pushUndoSnapshot();
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      slot.energies.push(card);
      G.energyAttachedThisTurn = true;
      G.selectedHandUid = null;
      addLog(`🔋 ${side.name}の${slot.card.name}に${card.name}をつけた。`, "info");
      renderBattleArena();
      playEnergyOrbFlight("hand", resolveSlotSelector(sideKey, isActive ? -1 : benchIdx), resolveEnergyDisplayType(card));
      return true;
    }
    if (card.category === "tool") {
      if (slot.tool) { toast("すでにポケモンのどうぐが付いています"); return false; }
      pushUndoSnapshot();
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      slot.tool = card;
      G.selectedHandUid = null;
      addLog(`🛠️ ${side.name}の${slot.card.name}に「${card.name}」をつけた！`, "trainer");
      renderBattleArena();
      playCardMoveFlight(card, ".btl-hand-wrap", resolveSlotSelector(sideKey, isActive ? -1 : benchIdx), 240);
      flashBoardTarget(targetSel);
      return true;
    }
    if (card.category === "pokemon") {
      if (!canEvolveOnto(card, slot, G.turn)) {
        toast(`このポケモンには進化できません（必要進化元: ${card.evolvesFrom || "前の段階"}／出した番・1ターン目は進化不可）`);
        return false;
      }
      pushUndoSnapshot();
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      const prevName = slot.card.name;
      slot.stack.push(card);
      slot.card = card;
      slot.playedTurn = G.turn;
      clearSlotStatus(slot);
      G.selectedHandUid = null;
      lastPlayedLandingUid = card.uid;
      addLog(`✨ ${side.name}の${prevName}が${card.name}に進化した！`, "important");
      renderBattleArena();
      flashBoardTarget(targetSel);
      return true;
    }
    return false;
  }

  function executePlayerHandCard(cardUid, explicitSideKey = null) {
    if (!G || aiBusy) return;
    const sideKey = explicitSideKey || getCtrlSideKey();
    if (isAiAutoSide(sideKey)) return;
    const side = G[sideKey];
    if (!side) return;
    const card = side.hand.find((c) => c.uid === cardUid);
    if (!card) return;

    const stage = getNormalizedStage(card);

    if (G.phase === "setup") {
      if (card.category !== "pokemon" || stage !== "たね") {
        return toast("初期配置では「たねポケモン」だけを出せます");
      }
      if (!side.active) {
        side.hand = side.hand.filter((c) => c.uid !== card.uid);
        side.active = createPokemonSlot(card, 0);
        lastPlayedLandingUid = card.uid;
        addLog(`${side.name}：バトル場に${card.name}を配置した。`, "info");
      } else if (side.bench.length < 5) {
        side.hand = side.hand.filter((c) => c.uid !== card.uid);
        side.bench.push(createPokemonSlot(card, 0));
        lastPlayedLandingUid = card.uid;
        addLog(`${side.name}：ベンチに${card.name}を配置した。`, "info");
      } else {
        toast("ベンチがいっぱいです（最大5匹）");
      }
      BattleSfx.playDraw();
      renderBattleArena();
      return;
    }

    if (G.phase !== "play" || G.activeSide !== sideKey) return toast("相手の番です");

    if (card.category === "pokemon" && stage === "たね") {
      if (!side.active) {
        pushUndoSnapshot();
        side.hand = side.hand.filter((c) => c.uid !== card.uid);
        side.active = createPokemonSlot(card, G.turn);
        lastPlayedLandingUid = card.uid;
        addLog(`${side.name}がバトル場に${card.name}を出した。`, "info");
        G.selectedHandUid = null;
        BattleSfx.playDraw();
        renderBattleArena();
        return;
      }
      if (side.bench.length >= 5) return toast("ベンチがいっぱいです（最大5匹）");
      pushUndoSnapshot();
      side.hand = side.hand.filter((c) => c.uid !== card.uid);
      side.bench.push(createPokemonSlot(card, G.turn));
      lastPlayedLandingUid = card.uid;
      addLog(`${side.name}がベンチに${card.name}を出した。`, "info");
      G.selectedHandUid = null;
      BattleSfx.playDraw();
      renderBattleArena();
      return;
    }

    if (card.category === "goods" || card.category === "support" || card.category === "stadium") {
      window.playTrainerCard(sideKey, card, () => renderBattleArena());
      renderBattleArena();
      return;
    }

    if (card.category === "pokemon" && stage !== "たね") {
      if (G.turn <= 2) {
        return toast("お互いの最初のターンは進化できません");
      }
      const boardSlots = [side.active, ...side.bench].filter(Boolean);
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
      ? `🔋 「${card.name}」をつけるポケモンをタップしてください`
      : card.category === "tool"
        ? `🛠️ 「${card.name}」をつけるポケモンをタップしてください`
        : `✨ 「${card.name}」に進化させるポケモンをタップしてください`;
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

  function onBoardSlotTap(ownerKey, isActive, benchIdx) {
    if (!G) return;
    const side = G[ownerKey];
    if (!side) return;
    const slot = isActive ? side.active : side.bench[benchIdx];
    if (!slot) return;

    const ctrlKey = getCtrlSideKey();
    if (!aiBusy && !isAiAutoSide(ctrlKey) && ownerKey === ctrlKey && G.phase === "play" && G.activeSide === ctrlKey && G.selectedHandUid) {
      const card = side.hand.find((c) => c.uid === G.selectedHandUid);
      if (card && applyHandCardToSlot(ctrlKey, card, isActive, benchIdx)) {
        return;
      }
    }

    openFieldZoom(slot, ownerKey);
  }

  function openAttackPicker(forceManual = false) {
    const ctrlKey = getCtrlSideKey();
    if (!G || G.phase !== "play" || G.activeSide !== ctrlKey || isAiAutoSide(ctrlKey) || aiBusy) return;
    const atkSide = G[ctrlKey];
    const defSide = G[ctrlKey === "player" ? "ai" : "player"];
    if (!atkSide.active) return;
    if (G.turn === 1 && G.firstSide === ctrlKey) return toast("先攻1ターン目はワザを使えません");
    if (atkSide.active.status && (atkSide.active.status.special === "asleep" || atkSide.active.status.special === "paralyzed")) {
      const stName = atkSide.active.status.special === "asleep" ? "ねむり" : "マヒ";
      return toast(`${stName}状態のためワザを使えません（🛠️手動メニューから解除できます）`);
    }

    const sl = atkSide.active;
    const atks = sl.card.attacks || [];
    if (atks.length === 0) return toast("このポケモンにワザが登録されていません");

    const isWeaknessOn = G ? (G.weaknessEnabled !== false) : weaknessEnabled;
    const defAct = defSide && defSide.active;
    const fairyZoneActive = Boolean(
      defAct && defAct.card && defAct.card.type === "ドラゴン" &&
      (hasActiveFieldAbility(G.player, "fairy_zone", "フェアリーゾーン") || hasActiveFieldAbility(G.ai, "fairy_zone", "フェアリーゾーン"))
    );
    const effectiveWeakness = defAct && defAct.card ? (fairyZoneActive ? "超" : defAct.card.weakness) : "";
    const isWeakMatch = Boolean(isWeaknessOn && defAct && effectiveWeakness && sl.card.type === effectiveWeakness);

   const anyLocked = atks.some((a) => sl.cantAttackTurn === G.turn && (!sl.cantAttackName || sl.cantAttackName === a.name));
   const opts = atks.map((a, idx) => {
      const lockedByRecoil = sl.cantAttackTurn === G.turn && (!sl.cantAttackName || sl.cantAttackName === a.name);
      const ok = !lockedByRecoil && getEffectiveEnergyCount(sl) >= a.cost;
      const isManual = forceManual || needsManualAttackEffect(a);
      const baseDmg = Number(a.damage) || 0;
      const dmgLabel = (isWeakMatch && baseDmg > 0)
        ? `${baseDmg}ダメ → 弱点×2で${baseDmg * 2}ダメ`
        : `${a.damage}ダメ`;
      return {
        label: `${ok ? "✅" : "🔒"} ${a.name}（必要エネ${a.cost} ／ ${dmgLabel}）${lockedByRecoil ? "【🚫この番は使えない】" : (isManual ? "【🛠️効果手動】" : "")}${a.effect ? ` — ${a.effect}` : ""}`,
        disabled: !ok,
        onPick: () => performAttack(ctrlKey, idx, forceManual)
      };
    });

    opts.push({
      label: forceManual
        ? "🛠️ 効果を手動で選ぶモード：ON（タップでOFF）"
        : "🛠️ 効果を手動で選ぶモード：OFF（未登録ワザはタップでON）",
      onPick: () => openAttackPicker(!forceManual)
    });

    const lockHint = anyLocked ? "\n🚫 前の番のワザ反動により制限中です（ベンチに下がると解除）" : "";
    openSelectModal(`⚔️ ${sl.card.name}のワザ`, `ついているエネルギー：${sl.energies.length}個 ／ 弱点計算：${isWeaknessOn ? "あり（×2）" : "なし"}${lockHint}`, opts, true);
  }

  function openRetreatPicker() {
    const ctrlKey = getCtrlSideKey();
    if (!G || G.phase !== "play" || G.activeSide !== ctrlKey || isAiAutoSide(ctrlKey) || aiBusy) return;
    const side = G[ctrlKey];
    if (G.retreatedThisTurn) return toast("にげるは1ターンに1回までです");
    if (!side.active || side.bench.length === 0) return toast("入れ替えるベンチポケモンがいません");
    if (side.active.status && (side.active.status.special === "asleep" || side.active.status.special === "paralyzed")) {
      const stName = side.active.status.special === "asleep" ? "ねむり" : "マヒ";
      return toast(`${stName}状態のため逃げられません（いれかえ系グッズか🛠️手動で対応）`);
    }

    const activeSlot = side.active;
    const cost = getRetreatCost(activeSlot);
    if (activeSlot.energies.length < cost) return toast(`にげるエネルギーが足りません（必要 ${cost}個）`);
    const executeRetreat = (benchIndex, chosenEnergyUids) => {
      pushUndoSnapshot();
      chosenEnergyUids.forEach((uid) => {
        const eIdx = activeSlot.energies.findIndex((e) => e.uid === uid);
        if (eIdx >= 0) side.discard.push(activeSlot.energies.splice(eIdx, 1)[0]);
      });
      clearSlotStatus(activeSlot);
      const nextAct = side.bench.splice(benchIndex, 1)[0];
      side.bench.push(activeSlot);
      side.active = nextAct;
      G.retreatedThisTurn = true;
      addLog(`🏃 ${side.name}：にげる！${nextAct.card.name}をバトル場に出した。`, "info");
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

    openSelectModal("🏃 にげる（ベンチ選択）", `エネルギーを${cost}個トラッシュして交代します`, side.bench.map((sl, i) => ({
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
    const ctrlKey = getCtrlSideKey();
    const oppKey = ctrlKey === "player" ? "ai" : "player";
    const meSide = G[ctrlKey];
    const oppSide = G[oppKey];
    openSelectModal("🛠️ 手動補助（コイン・特殊状態・特性用）", "未自動化のワザ判定や特性を手動で反映できます", [
      {
        label: "🪙 コイントスを投げる（表 / 裏）",
        onPick: async () => {
          const isHeads = await playUtilityCoinFlip("コイントス");
          addLog(`🪙 コイントス結果：${isHeads ? "✨ 表（オモテ）！" : "🔮 裏（ウラ）！"}`, "important");
          renderBattleArena();
        }
      },
      { label: `⚡ ${oppSide.name}バトル場の特殊状態（どく・やけど・マヒ等）`, onPick: () => openStatusToggleMenu(oppKey) },
      { label: `⚡ ${meSide.name}バトル場の特殊状態（どく・やけど・マヒ等）`, onPick: () => openStatusToggleMenu(ctrlKey) },
      { label: `💥 ${oppSide.name}バトル場に +10 ダメカン`, onPick: () => { if (oppSide.active) { pushUndoSnapshot(); oppSide.active.damage += 10; addLog(`🛠️ 手動：${oppSide.name}バトル場に10ダメージ`, "info"); renderBattleArena(); } } },
      { label: `💚 ${oppSide.name}バトル場のダメカン -10`, onPick: () => { if (oppSide.active) { pushUndoSnapshot(); oppSide.active.damage = Math.max(0, oppSide.active.damage - 10); renderBattleArena(); } } },
      { label: `💚 ${meSide.name}バトル場のHPを +30 回復`, onPick: () => { if (meSide.active) { pushUndoSnapshot(); const hAmt = Math.min(30, meSide.active.damage); meSide.active.damage = Math.max(0, meSide.active.damage - 30); addLog(`🛠️ 手動：${meSide.name}バトル場を30回復`, "info"); renderBattleArena(); if (hAmt > 0) playHealEffect(ctrlKey, -1, hAmt); } } },
      { label: `🃏 ${meSide.name}の山札から1枚ドロー`, onPick: () => { pushUndoSnapshot(); const [d] = drawCards(meSide, 1); if (d) addLog(`🛠️ 手動ドロー(${meSide.name})：${d.name}`, "info"); renderBattleArena(); } },
      { label: `🔍 ${meSide.name}の山札を見て1枚手札に加える`, onPick: () => {
        const uMap = new Map();
        meSide.deck.forEach((c) => { if (!uMap.has(c.name)) uMap.set(c.name, c); });
        openSelectModal("山札から1枚選択", "手札に加えるカードを選択（自動でシャッフルされます）", [...uMap.values()].map((c) => ({
          label: c.name,
          photoUrl: c.photoUrl,
          onPick: () => {
            const real = meSide.deck.find((x) => x.name === c.name);
            if (real) {
              pushUndoSnapshot();
              meSide.deck = meSide.deck.filter((x) => x.uid !== real.uid);
              meSide.hand.push(real);
              shuffle(meSide.deck);
              addLog(`🛠️ 手動サーチ(${meSide.name})：${real.name}`, "info");
              enqueuePlayerHandShowcase([real], "🔍 山札から手札へ！");
              renderBattleArena();
            }
          }
        })), true);
      } }
    ], true);
  }

  /* ================= UI描画：バトル盤面 ================= */
  function isSpecialEnergyCard(e) {
    if (!e) return false;
    const nm = String(e.name || "").trim();
    if (nm.startsWith("基本")) return false;
    if (/(特殊|ジェット|ルミナス|ネオアッパー|レガシー|ミスト|ダブルターボ|プリズム|ロック|リバーサル|セラピー|メディカル|リッチ|スパイク|ロケット団|イグニッション|ブーメラン|エンリッチ)/.test(nm)) {
      return true;
    }
    const compact = nm.replace(/\s+/g, "");
    return !/^(?:基本)?(?:草|炎|水|雷|超|闘|悪|鋼|無色)?エネルギー$/.test(compact);
  }

  function resolveEnergyDisplayType(e) {
    if (!e) return "無色";
    const nm = String(e.name || "");
    if (/草|くさ/.test(nm)) return "草";
    if (/炎|ほのお/.test(nm)) return "炎";
    if (/水|みず/.test(nm)) return "水";
    if (/雷|かみなり|ボルト/.test(nm)) return "雷";
    if (/超|ちょう/.test(nm)) return "超";
    if (/闘|とう/.test(nm)) return "闘";
    if (/悪|あく/.test(nm)) return "悪";
    if (/鋼|はがね/.test(nm)) return "鋼";
    return TYPE_INFO[e.type] ? e.type : "無色";
  }

  function summarizeAttachedEnergies(energies) {
    if (!Array.isArray(energies) || energies.length === 0) return [];
    const basicMap = new Map();
    const specialMap = new Map();
    energies.forEach((e) => {
      if (!e) return;
      if (isSpecialEnergyCard(e)) {
        const nm = String(e.name || "特殊エネ");
        const prev = specialMap.get(nm);
        if (prev) prev.count += 1;
        else {
          const shortName = nm.replace(/エネルギー$/g, "").trim().slice(0, 5) || "特殊";
          specialMap.set(nm, { isSpecial: true, name: nm, shortName, count: 1 });
        }
      } else {
        const tp = resolveEnergyDisplayType(e);
        const prev = basicMap.get(tp);
        if (prev) prev.count += 1;
        else basicMap.set(tp, { isSpecial: false, type: tp, count: 1, ti: TYPE_INFO[tp] || TYPE_INFO["無色"] });
      }
    });
    return [...basicMap.values(), ...specialMap.values()];
  }

  function renderEnergyOrbs(energies, isBench = false) {
    const summary = summarizeAttachedEnergies(energies);
    if (summary.length === 0) return "";
    const benchCls = isBench ? " is-bench-pill" : "";
    return `<div class="btl-orbs">${summary.map((item) => {
      if (item.isSpecial) {
        return `<span class="btl-ene-pill is-special${benchCls}" title="${esc(item.name)} ×${item.count}">★${esc(item.shortName)}${item.count > 1 ? item.count : ""}</span>`;
      }
      return `<span class="btl-ene-pill${benchCls}" style="background:${item.ti.color};" title="${esc(item.type)}エネルギー ×${item.count}">${item.ti.icon}${item.count}</span>`;
    }).join("")}</div>`;
  }

  function renderStatusBadgesHtml(slot, isBench) {
    if (isBench) return "";
    const keys = getActiveStatusKeys(slot);
    if (keys.length === 0) return "";
    return `<div class="btl-status-stack">${keys.map((k) => `<span class="btl-status-pill" style="background:${STATUS_BADGE_META[k].bg};">${STATUS_BADGE_META[k].label}</span>`).join("")}</div>`;
  }

  function renderPeekEnergiesHtml(energies, isBench) {
    if (!Array.isArray(energies) || energies.length === 0) return "";
    const maxDots = isBench ? 5 : 8;
    const shown = energies.slice(0, maxDots);
    const extra = energies.length - shown.length;
    const dotsHtml = shown.map((e) => {
      const isSp = isSpecialEnergyCard(e);
      const tp = resolveEnergyDisplayType(e);
      const ti = TYPE_INFO[tp] || TYPE_INFO["無色"];
      if (isSp) {
        return `<span class="btl-peek-orb is-special" title="${esc(e.name)}">★</span>`;
      }
      return `<span class="btl-peek-orb" style="background:${ti.color};" title="${esc(e.name)}">${ti.icon}</span>`;
    }).join("");
    return `<div class="btl-peek-energies${isBench ? " is-bench" : ""}">${dotsHtml}${extra > 0 ? `<span class="btl-peek-extra">+${extra}</span>` : ""}</div>`;
  }

  function renderPeekToolHtml(tool, isBench) {
    if (!tool) return "";
    const label = esc(String(tool.name || "どうぐ").slice(0, 6));
    return `
      <div class="btl-peek-tool${isBench ? " is-bench" : ""}" title="${esc(tool.name)}">
        ${tool.photoUrl ? `<img src="${tool.photoUrl}" alt="${esc(tool.name)}" />` : `<span>🛠️${isBench ? "" : label}</span>`}
      </div>
    `;
  }

  function renderFieldCardHtml(slot, isBench, isHighlight, isFaceDown = false, isRevealAnim = false) {
    if (!slot) return `<div class="btl-slot-empty">${isBench ? "ベンチ" : "バトル場"}</div>`;
    if (isFaceDown) {
      return `
        <div class="btl-pkm-wrap">
          <div class="btl-pkm-card${isBench ? " is-bench" : " is-active-spot"} is-face-down">
            <div class="btl-card-back-inner">
              <div class="btl-card-back-ball"></div>
              ${isBench ? "" : `<div class="btl-card-back-txt">SET</div>`}
            </div>
          </div>
        </div>
      `;
    }
    const c = slot.card;
    const maxHp = getMaxHp(slot);
    const remHp = Math.max(0, maxHp - slot.damage);
    const pct = Math.max(0, Math.min(100, Math.round((remHp / maxHp) * 100)));
    const prevPct = typeof slot._lastHpPct === "number" ? slot._lastHpPct : pct;
    const ghostPct = prevPct > pct ? prevPct : pct;
    slot._lastHpPct = pct;
    const hpColor = pct > 50 ? "#22c55e" : pct > 25 ? "#f59e0b" : "#ef4444";
    const ti = TYPE_INFO[c.type] || TYPE_INFO["無色"];
    const isLand = Boolean(lastPlayedLandingUid && c.uid === lastPlayedLandingUid);

    return `
      <div class="btl-pkm-wrap${(slot.energies && slot.energies.length > 0) ? " has-peek-ene" : ""}">
        ${renderPeekEnergiesHtml(slot.energies, isBench)}
        ${renderPeekToolHtml(slot.tool, isBench)}
        <div class="btl-pkm-card${isBench ? " is-bench" : " is-active-spot"}${isHighlight ? " is-target-glow" : ""}${isRevealAnim ? " is-fx-reveal" : ""}${isLand ? " is-fx-land" : ""}" style="border-color:${ti.color};">
          ${c.photoUrl
            ? `<img class="btl-pkm-img" src="${c.photoUrl}" alt="${esc(c.name)}" />`
            : `<div class="btl-pkm-fallback" style="background:${ti.bg};">
                 <div class="btl-fb-name">${esc(c.name)}</div>
                 <div class="btl-fb-icon">${ti.icon}</div>
               </div>`}
          <div class="btl-hp-badge">
            <div class="btl-hp-text">${remHp}/${maxHp}</div>
            <div class="btl-hp-bar">
              <div class="btl-hp-ghost" data-target-pct="${pct}" style="width:${ghostPct}%;"></div>
              <div class="btl-hp-fill" style="width:${pct}%;background:${hpColor};"></div>
            </div>
          </div>
          ${slot.damage > 0 ? `<div class="btl-dmg-chip">-${slot.damage}</div>` : ""}
          ${slot.tool ? `<div class="btl-tool-chip">🛠️</div>` : ""}
          ${slot.cantAttackTurn === G.turn ? `<div class="btl-lock-chip">🚫ワザ不可</div>` : ""}
          ${renderStatusBadgesHtml(slot, isBench)}
          ${renderEnergyOrbs(slot.energies, isBench)}
        </div>
      </div>
    `;
  }

  function syncWeaknessUi() {
    const activeOn = G ? (G.weaknessEnabled !== false) : weaknessEnabled;
    const lobbyBtn = document.getElementById("btlLobbyWeaknessBtn");
    if (lobbyBtn) {
      lobbyBtn.textContent = activeOn ? "あり（×2）" : "なし（無効）";
      lobbyBtn.style.background = activeOn ? "" : "#64748b";
    }
    const arenaBtn = document.getElementById("btlWeaknessBtn");
    if (arenaBtn) {
      arenaBtn.textContent = activeOn ? "⚡弱点ON" : "🛡️弱点OFF";
      arenaBtn.style.background = activeOn ? "rgba(245, 158, 11, 0.28)" : "rgba(100, 116, 139, 0.45)";
      arenaBtn.style.borderColor = activeOn ? "#fbbf24" : "rgba(255,255,255,0.22)";
    }

    const dualOn = isManualDualMode();
    const lobbyModeBtn = document.getElementById("btlLobbyModeBtn");
    if (lobbyModeBtn) {
      lobbyModeBtn.textContent = dualOn ? "👥 一人二役（手動）" : "🤖 オフラインAI";
      lobbyModeBtn.style.background = dualOn ? "#7c3aed" : "";
    }
    const arenaModeBtn = document.getElementById("btlModeBtn");
    if (arenaModeBtn) {
      arenaModeBtn.textContent = dualOn ? "👥2役" : "🤖AI";
      arenaModeBtn.style.background = dualOn ? "rgba(139, 92, 246, 0.45)" : "rgba(255,255,255,0.14)";
      arenaModeBtn.style.borderColor = dualOn ? "#c4b5fd" : "rgba(255,255,255,0.22)";
    }
    const sfxBtn = document.getElementById("btlSfxBtn");
    if (sfxBtn) {
      sfxBtn.textContent = BattleSfx.muted ? "🔇" : "🔊";
      sfxBtn.title = BattleSfx.muted ? "効果音：ミュート中（タップでON）" : "効果音：ON（タップでミュート）";
      sfxBtn.style.background = BattleSfx.muted ? "rgba(100, 116, 139, 0.45)" : "rgba(16, 185, 129, 0.28)";
      sfxBtn.style.borderColor = BattleSfx.muted ? "rgba(255,255,255,0.2)" : "#34d399";
    }
  }

  /* 手札カードのドラッグ（スワイプ）出し判定・実行 */
  function handleHandCardDrop(sideKey, card, clientX, clientY) {
    if (!G || !card || aiBusy || isAiAutoSide(sideKey)) return;
    const side = G[sideKey];
    if (!side) return;
    const actMeta = window.getHandActionMeta ? window.getHandActionMeta(card, sideKey) : { disabled: false };
    if (actMeta.disabled) {
      toast(actMeta.label || "今は出せません");
      return;
    }

    const hitEl = document.elementFromPoint(clientX, clientY);
    const handWrap = document.querySelector(".btl-hand-wrap");
    const handTop = handWrap ? handWrap.getBoundingClientRect().top : (window.innerHeight * 0.72);
    const droppedOnArena = clientY < handTop - 12 || Boolean(hitEl && hitEl.closest(".btl-board-wrap"));
    if (!droppedOnArena) return;

    const stage = getNormalizedStage(card);
    if (card.category === "pokemon" && stage === "たね") {
      executePlayerHandCard(card.uid, sideKey);
      return;
    }

    if (card.category === "goods" || card.category === "support" || card.category === "stadium") {
      executePlayerHandCard(card.uid, sideKey);
      return;
    }

    if (hitEl) {
      const targetActSel = sideKey === "player" ? "#btlPlActive" : "#btlAiActive";
      const targetBenchAttr = sideKey === "player" ? "data-pl-bench" : "data-ai-bench";
      const actCell = hitEl.closest(targetActSel);
      const benchCell = hitEl.closest(`[${targetBenchAttr}]`);
      if (actCell && side.active) {
        applyHandCardToSlot(sideKey, card, true, -1);
        return;
      }
      if (benchCell) {
        const bIdx = Number(benchCell.getAttribute(targetBenchAttr));
        if (side.bench[bIdx]) {
          applyHandCardToSlot(sideKey, card, false, bIdx);
          return;
        }
      }
    }

    // 対象スロット以外へドロップした場合は従来のターゲット選択モードへ
    executePlayerHandCard(card.uid, sideKey);
  }

  function attachHandDragHandlers(el, card, handIdx, ctrlKey) {
    let startX = 0, startY = 0, tracking = false, dragging = false, ghostEl = null, suppressClick = false;

    const cleanupDrag = () => {
      if (ghostEl && ghostEl.parentNode) ghostEl.parentNode.removeChild(ghostEl);
      ghostEl = null;
      document.querySelectorAll(".btl-drop-target").forEach((n) => n.classList.remove("btl-drop-target"));
      el.style.opacity = "";
    };

    const highlightDropZones = (enable) => {
      document.querySelectorAll(".btl-drop-target").forEach((n) => n.classList.remove("btl-drop-target"));
      if (!enable || !G) return;
      const side = G[ctrlKey];
      const stage = getNormalizedStage(card);
      if (card.category === "energy" || card.category === "tool" || (card.category === "pokemon" && stage !== "たね")) {
        const actId = ctrlKey === "player" ? "#btlPlActive" : "#btlAiActive";
        const bAttr = ctrlKey === "player" ? "data-pl-bench" : "data-ai-bench";
        if (side.active) {
          const canApply = card.category === "energy" ? !G.energyAttachedThisTurn : card.category === "tool" ? !side.active.tool : canEvolveOnto(card, side.active, G.turn);
          if (canApply) document.querySelector(`${actId} .btl-pkm-card`)?.classList.add("btl-drop-target");
        }
        side.bench.forEach((sl, bi) => {
          if (!sl) return;
          const canApply = card.category === "energy" ? !G.energyAttachedThisTurn : card.category === "tool" ? !sl.tool : canEvolveOnto(card, sl, G.turn);
          if (canApply) document.querySelector(`[${bAttr}="${bi}"] .btl-pkm-card`)?.classList.add("btl-drop-target");
        });
      } else if (card.category === "pokemon" && stage === "たね") {
        const actId = ctrlKey === "player" ? "#btlPlActive" : "#btlAiActive";
        const bRow = ctrlKey === "player" ? "#btlPlBench" : "#btlAiBench";
        if (!side.active) document.querySelector(`${actId} .btl-slot-empty`)?.classList.add("btl-drop-target");
        else document.querySelectorAll(`${bRow} .btl-slot-empty`).forEach((n) => n.classList.add("btl-drop-target"));
      } else {
        document.querySelector(".btl-board-wrap")?.classList.add("btl-drop-target");
      }
    };

    const startDragMode = (cx, cy) => {
      dragging = true;
      suppressClick = true;
      el.style.opacity = "0.28";
      const ti = getCardTypeInfo(card);
      ghostEl = document.createElement("div");
      ghostEl.className = "btl-drag-ghost";
      ghostEl.style.borderColor = ti.color;
      ghostEl.innerHTML = card.photoUrl
        ? `<img src="${card.photoUrl}" alt="${esc(card.name)}" />`
        : `<div class="btl-hand-fb" style="background:${ti.bg};"><div class="btl-hand-nm">${esc(card.name)}</div><div style="font-size:20px;margin:auto 0;">${ti.icon}</div></div>`;
      ghostEl.style.left = `${cx}px`;
      ghostEl.style.top = `${cy}px`;
      document.body.appendChild(ghostEl);
      highlightDropZones(true);
    };

    const moveGhost = (cx, cy) => {
      if (!ghostEl) return;
      ghostEl.style.left = `${cx}px`;
      ghostEl.style.top = `${cy}px`;
    };

    el.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1 || aiBusy) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
      dragging = false;
      suppressClick = false;
    }, { passive: true });

    el.addEventListener("touchmove", (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const cx = e.touches[0].clientX;
      const cy = e.touches[0].clientY;
      const dx = cx - startX;
      const dy = startY - cy;
      if (!dragging) {
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) {
          tracking = false;
          return;
        }
        if (dy > 20 && dy > Math.abs(dx) * 1.15) {
          if (e.cancelable) e.preventDefault();
          startDragMode(cx, cy);
        }
      } else {
        if (e.cancelable) e.preventDefault();
        moveGhost(cx, cy);
      }
    }, { passive: false });

    const endTouchDrag = (e) => {
      if (!tracking && !dragging) return;
      const wasDragging = dragging;
      tracking = false;
      dragging = false;
      const t = e.changedTouches && e.changedTouches[0];
      cleanupDrag();
      if (wasDragging && t) {
        handleHandCardDrop(ctrlKey, card, t.clientX, t.clientY);
        setTimeout(() => { suppressClick = false; }, 60);
      }
    };
    el.addEventListener("touchend", endTouchDrag);
    el.addEventListener("touchcancel", () => { tracking = false; dragging = false; cleanupDrag(); });

    el.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || aiBusy) return;
      startX = e.clientX;
      startY = e.clientY;
      tracking = true;
      dragging = false;
      suppressClick = false;
      const onMm = (mv) => {
        if (!tracking) return;
        const dx = mv.clientX - startX;
        const dy = startY - mv.clientY;
        if (!dragging && dy > 20 && dy > Math.abs(dx) * 1.1) {
          startDragMode(mv.clientX, mv.clientY);
        } else if (dragging) {
          moveGhost(mv.clientX, mv.clientY);
        }
      };
      const onMu = (up) => {
        window.removeEventListener("mousemove", onMm);
        window.removeEventListener("mouseup", onMu);
        const wasDragging = dragging;
        tracking = false;
        dragging = false;
        cleanupDrag();
        if (wasDragging) {
          handleHandCardDrop(ctrlKey, card, up.clientX, up.clientY);
          setTimeout(() => { suppressClick = false; }, 60);
        }
      };
      window.addEventListener("mousemove", onMm);
      window.addEventListener("mouseup", onMu);
    });

    el.addEventListener("click", () => {
      if (suppressClick) return;
      if (G.selectedHandUid && G.selectedHandUid === card.uid) {
        G.selectedHandUid = null;
        renderBattleArena();
        return;
      }
      openHandZoom(handIdx);
    });
  }

  function renderBattleArena() {
    syncWeaknessUi();
    if (!G) return;
    const ctrlKey = getCtrlSideKey();
    const dualOn = isManualDualMode();
    const turnBadge = document.getElementById("btlTurnBadge");
    if (turnBadge) {
      const winnerLabel = G.winner === "player"
        ? (dualOn ? "🏆 P1 WIN!" : "🏆 WIN!")
        : (dualOn ? "🏆 P2 WIN!" : "💀 LOSE");
      turnBadge.textContent = G.phase === "setup"
        ? `初期配置（${G.firstSide === "player" ? "P1先攻" : (dualOn ? "P2先攻" : "後攻")}）`
        : G.phase === "over"
          ? winnerLabel
          : `T${G.turn} ${G[G.activeSide].name}の番`;
      turnBadge.className = `btl-turn-pill ${G.activeSide === "player" ? "is-player" : "is-ai"}`;
    }

    const spdBtn = document.getElementById("btlSpeedBtn");
    if (spdBtn) {
      spdBtn.textContent = aiSpeedMode === "superslow" ? "🐌遅" : aiSpeedMode === "slow" ? "🐢中" : "🐇速";
    }

    const aiStatsEl = document.getElementById("btlAiStats");
    aiStatsEl.innerHTML = `
      <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${dualOn ? "👤" : "🤖"} ${esc(G.ai.deckName.slice(0, 12))} (手<b>${G.ai.hand.length}</b>)</span>
      <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
        <span style="white-space:nowrap;">🎴<b>${G.ai.prizes.length}</b></span>
        <button id="btlAiDeckBtn" class="btl-trash-mini-btn" type="button">📚山${G.ai.deck.length}</button>
        <button id="btlAiTrashBtn" class="btl-trash-mini-btn" type="button">🗑️${G.ai.discard.length}</button>
      </span>
    `;
    aiStatsEl.querySelector("#btlAiDeckBtn").addEventListener("click", () => openPileModal("ai", "deck"));
    aiStatsEl.querySelector("#btlAiTrashBtn").addEventListener("click", () => openPileModal("ai", "discard"));

    const hideAiField = G.phase === "setup" && !G.aiRevealed && !dualOn;
    const revealAiAnim = Boolean(G.aiRevealAnim);

    const selCard = G.selectedHandUid ? G[ctrlKey].hand.find((c) => c.uid === G.selectedHandUid) : null;
    const isTargetableFor = (ownerKey, sl) => {
      if (!selCard || !sl || ownerKey !== ctrlKey || isAiAutoSide(ctrlKey)) return false;
      if (selCard.category === "energy" && !G.energyAttachedThisTurn) return true;
      if (selCard.category === "tool" && !sl.tool) return true;
      if (selCard.category === "pokemon") return canEvolveOnto(selCard, sl, G.turn);
      return false;
    };

    const aiBenchEl = document.getElementById("btlAiBench");
    aiBenchEl.innerHTML = Array.from({ length: 5 }).map((_, i) => `<div class="btl-bench-cell" data-ai-bench="${i}">${renderFieldCardHtml(G.ai.bench[i] || null, true, isTargetableFor("ai", G.ai.bench[i]), hideAiField, revealAiAnim)}</div>`).join("");
    aiBenchEl.querySelectorAll("[data-ai-bench]").forEach((el) => {
      const idx = Number(el.dataset.aiBench);
      if (G.ai.bench[idx]) {
        el.addEventListener("click", () => {
          if (hideAiField) return toast("対戦スタート後に相手カードが公開されます");
          onBoardSlotTap("ai", false, idx);
        });
      }
    });

    const aiActEl = document.getElementById("btlAiActive");
    aiActEl.innerHTML = renderFieldCardHtml(G.ai.active, false, isTargetableFor("ai", G.ai.active), hideAiField, revealAiAnim);
    aiActEl.onclick = () => {
      if (!G.ai.active) return;
      if (hideAiField) return toast("対戦スタート後に相手カードが公開されます");
      onBoardSlotTap("ai", true, -1);
    };

    const latest = G.logs.length > 0 ? G.logs[G.logs.length - 1] : null;
    document.getElementById("btlLogTicker").textContent = latest ? latest.msg : "バトル開始";

    // スタジアム表示（タップで拡大確認できる写真付きボタン／効果使用済み表示付き）
    const stEl = document.getElementById("btlStadiumChip");
    if (stEl) {
      if (G.stadium) {
        const stEff = G.stadium.trainerEffect || (String(G.stadium.name || "").includes("ハッコウシティ") ? "stadium_levincia" : "none");
        const isPassiveSt = ["stadium_hp30", "stadium_dmg20", "stadium_retreat_minus1", "stadium_battle_colosseum", "stadium_festival"].includes(stEff);
        const showUsedMark = !isPassiveSt && Boolean(G.stadiumUsedThisTurn);
        const thumb = G.stadium.photoUrl
          ? `<img src="${G.stadium.photoUrl}" class="btl-stadium-mini-img" alt="" />`
          : `<span>🏟️</span>`;
        stEl.innerHTML = `<button type="button" class="btl-stadium-btn${showUsedMark ? " is-used" : ""}" title="タップでスタジアムを拡大">${thumb}<span>${esc(G.stadium.name)}${showUsedMark ? "（済）" : ""}</span></button>`;
        const stBtn = stEl.querySelector("button");
        if (stBtn) stBtn.onclick = openStadiumZoom;
      } else {
        stEl.innerHTML = "";
      }
    }

    const plActEl = document.getElementById("btlPlActive");
    plActEl.innerHTML = renderFieldCardHtml(G.player.active, false, isTargetableFor("player", G.player.active));
    plActEl.onclick = () => onBoardSlotTap("player", true, -1);

    const plBenchEl = document.getElementById("btlPlBench");
    plBenchEl.innerHTML = Array.from({ length: 5 }).map((_, i) => `<div class="btl-bench-cell" data-pl-bench="${i}">${renderFieldCardHtml(G.player.bench[i] || null, true, isTargetableFor("player", G.player.bench[i]))}</div>`).join("");
    plBenchEl.querySelectorAll("[data-pl-bench]").forEach((el) => {
      const idx = Number(el.dataset.plBench);
      el.addEventListener("click", () => onBoardSlotTap("player", false, idx));
    });

    const plStatsEl = document.getElementById("btlPlStats");
    plStatsEl.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
        <span style="white-space:nowrap;">🎴サイド<b>${G.player.prizes.length}</b></span>
        <button id="btlPlDeckBtn" class="btl-trash-mini-btn" type="button">📚山札(${G.player.deck.length})</button>
        <button id="btlPlTrashBtn" class="btl-trash-mini-btn" type="button">🗑️トラ(${G.player.discard.length})</button>
      </span>
      <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${G.energyAttachedThisTurn ? "🔋済" : "🔋可"} / ${G.supporterUsedThisTurn ? "🧑済" : "🧑可"}</span>
    `;
    plStatsEl.querySelector("#btlPlDeckBtn").addEventListener("click", () => openPileModal("player", "deck"));
    plStatsEl.querySelector("#btlPlTrashBtn").addEventListener("click", () => openPileModal("player", "discard"));

    // Undo / ターン開始時に戻す / 一人二役サイド表示バー
    const undoBar = document.getElementById("btlUndoBar");
    if (undoBar) {
      if (G.phase === "play") {
        const canUndo = turnHistoryStack.length > 0 && !aiBusy && !isAiAutoSide(G.activeSide);
        const canResetTurn = Boolean(turnStartSnapshot) && !aiBusy && !isAiAutoSide(G.activeSide);
        undoBar.style.display = "flex";
        undoBar.innerHTML = `
          <div style="display:flex;align-items:center;gap:4px;">
            <button id="btlUndoBtn" class="btl-undo-btn" type="button" ${canUndo ? "" : "disabled"}>↩️ 1手戻す${turnHistoryStack.length > 0 ? `(${turnHistoryStack.length})` : ""}</button>
            <button id="btlResetTurnBtn" class="btl-undo-btn" type="button" ${canResetTurn ? "" : "disabled"}>⏮️ ターン最初へ</button>
          </div>
          <span class="btl-ctrl-side-badge${ctrlKey === "ai" ? " is-p2" : ""}">${dualOn ? `👤 操作中：${esc(G[ctrlKey].name)}（手札${G[ctrlKey].hand.length}枚）` : `手札 ${G.player.hand.length}枚（上にスワイプで場に出せます）`}</span>
        `;
        undoBar.querySelector("#btlUndoBtn").addEventListener("click", undoLastBattleStep);
        undoBar.querySelector("#btlResetTurnBtn").addEventListener("click", resetToTurnStart);
      } else if (G.phase === "setup" && dualOn) {
        undoBar.style.display = "flex";
        undoBar.innerHTML = `
          <div style="display:flex;align-items:center;gap:5px;width:100%;justify-content:center;">
            <button id="btlSetupP1Btn" class="btl-undo-btn${ctrlKey === "player" ? " is-active-side" : ""}" type="button">👤 P1(自分)の手札を配置</button>
            <button id="btlSetupP2Btn" class="btl-undo-btn${ctrlKey === "ai" ? " is-active-side" : ""}" type="button">👤 P2(相手)の手札を配置</button>
          </div>
        `;
        undoBar.querySelector("#btlSetupP1Btn").addEventListener("click", () => { G.setupViewSide = "player"; G.selectedHandUid = null; renderBattleArena(); });
        undoBar.querySelector("#btlSetupP2Btn").addEventListener("click", () => { G.setupViewSide = "ai"; G.selectedHandUid = null; renderBattleArena(); });
      } else {
        undoBar.style.display = "none";
        undoBar.innerHTML = "";
      }
    }

    const activeHandList = (G[ctrlKey] && G[ctrlKey].hand) ? G[ctrlKey].hand : [];
    const handEl = document.getElementById("btlHandStrip");
    handEl.innerHTML = activeHandList.map((c, idx) => {
      if (pendingHandUids.has(c.uid)) return "";
      const ti = getCardTypeInfo(c);
      const isSel = G.selectedHandUid === c.uid;
      const isJustDrawn = justDrawnUids.has(c.uid);
      const isSetupBasic = G.phase === "setup" && c.category === "pokemon" && getNormalizedStage(c) === "たね";
      const actMeta = window.getHandActionMeta ? window.getHandActionMeta(c, ctrlKey) : { disabled: true };
      const isPlayable = !actMeta.disabled;
      return `
        <div class="btl-hand-card${isSel ? " is-selected" : ""}${isPlayable ? " is-playable" : ""}${isSetupBasic ? " is-setup-glow" : ""}${isJustDrawn ? " is-just-drawn" : ""}" data-hidx="${idx}" data-uid="${c.uid}" style="border-color:${ti.color};">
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
      const hIdx = Number(el.dataset.hidx);
      const hCard = activeHandList[hIdx];
      if (hCard) attachHandDragHandlers(el, hCard, hIdx, ctrlKey);
    });
    lastPlayedLandingUid = null;

    const actBar = document.getElementById("btlActionBar");
    if (G.phase === "setup") {
      actBar.innerHTML = `<button id="btlConfirmSetupBtn" class="btl-act-btn is-primary" style="flex:1;" type="button" ${G.player.active && G.ai.active && !aiBusy ? "" : "disabled"}>⚔️ 対戦スタート！${dualOn ? "（手動テスト開始）" : "（一斉オープン）"}</button>`;
      document.getElementById("btlConfirmSetupBtn").addEventListener("click", finishSetupAndBegin);
    } else if (G.phase === "over") {
      actBar.innerHTML = `
        <div style="flex:1;text-align:center;font-weight:900;color:#fff;font-size:13px;">${G.winner === "player" ? `🏆 ${G.player.name}の勝利！` : `🏆 ${G.ai.name}の勝利！`}（${esc(G.winReason)}）</div>
        <button id="btlExitAfterWinBtn" class="btl-act-btn is-primary" type="button">ロビーへ戻る</button>
      `;
      document.getElementById("btlExitAfterWinBtn").addEventListener("click", () => {
        document.getElementById("btlArenaOverlay").classList.remove("is-open");
        openLobbyModal();
      });
    } else {
      const myTurn = G.activeSide === ctrlKey && !isAiAutoSide(ctrlKey) && G.phase === "play" && !aiBusy;
      const actSlot = G[ctrlKey].active;
      const actLockedAll = Boolean(actSlot && actSlot.cantAttackTurn === G.turn && !actSlot.cantAttackName);
      const canAtk = myTurn && actSlot && !(G.turn === 1 && G.firstSide === ctrlKey) && !actLockedAll;
      actBar.innerHTML = `
        <button id="btlBtnAttack" class="btl-act-btn is-attack" type="button" ${canAtk ? "" : "disabled"}>${actLockedAll ? "🚫 ワザ不可" : "⚔️ ワザ"}</button>
        <button id="btlBtnRetreat" class="btl-act-btn" type="button" ${myTurn ? "" : "disabled"}>🏃 にげる</button>
        <button id="btlBtnManual" class="btl-act-btn" type="button" ${myTurn ? "" : "disabled"}>🛠️ 手動</button>
        <button id="btlBtnEndTurn" class="btl-act-btn is-end" type="button" ${myTurn ? "" : "disabled"}>⏭️ 番終了</button>
      `;
      document.getElementById("btlBtnAttack").addEventListener("click", () => openAttackPicker(false));
      document.getElementById("btlBtnRetreat").addEventListener("click", openRetreatPicker);
      document.getElementById("btlBtnManual").addEventListener("click", openManualAssistMenu);
      document.getElementById("btlBtnEndTurn").addEventListener("click", () => {
        pushUndoSnapshot();
        addLog(`${G[ctrlKey].name}は番を終了した。`, "info");
        endTurn();
      });
    }

    requestAnimationFrame(() => {
      document.querySelectorAll(".btl-hp-ghost[data-target-pct]").forEach((el) => {
        el.style.width = `${el.dataset.targetPct}%`;
      });
    });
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

  function renderSelectDeckSummary(isDeckSearch, playerDeck) {
    const summaryEl = document.getElementById("btlSelectDeckSummary");
    if (!summaryEl) return;
    if (!isDeckSearch) {
      summaryEl.style.display = "none";
      summaryEl.innerHTML = "";
      return;
    }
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
      const k = Object.prototype.hasOwnProperty.call(catCounts, d.category) ? d.category : "goods";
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
  }

  function openSelectModal(title, sub, options, allowCancel = true, onCancel = null) {
    const ov = document.getElementById("btlSelectModal");
    document.getElementById("btlSelectTitle").textContent = title;
    document.getElementById("btlSelectSub").textContent = sub || "";
    const list = document.getElementById("btlSelectList");
    const multiBar = document.getElementById("btlSelectMultiBar");
    const multiFooter = document.getElementById("btlSelectMultiFooter");
    if (multiBar) { multiBar.style.display = "none"; multiBar.innerHTML = ""; }
    if (multiFooter) { multiFooter.style.display = "none"; multiFooter.innerHTML = ""; }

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

    const ctrlKey = getCtrlSideKey();
    const playerDeck = (G && G[ctrlKey] && Array.isArray(G[ctrlKey].deck)) ? G[ctrlKey].deck : [];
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
    renderSelectDeckSummary(isDeckSearch, playerDeck);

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

  /* 複数枚選択モーダル（再タップ解除・ハイライト・選択中カード表示・山札内訳対応） */
  function openMultiSelectModal({
    title,
    sub = "",
    items = [],
    maxSelect = 1,
    minSelect = 0,
    allowEmpty = true,
    emptyLabel = "該当なし（選ばずに完了）",
    confirmLabelFn = null,
    isDeckSearch = false,
    allowCancel = true,
    onConfirm,
    onCancel = null
  }) {
    const ov = document.getElementById("btlSelectModal");
    const titleEl = document.getElementById("btlSelectTitle");
    const subEl = document.getElementById("btlSelectSub");
    const list = document.getElementById("btlSelectList");
    const multiBar = document.getElementById("btlSelectMultiBar");
    const multiFooter = document.getElementById("btlSelectMultiFooter");
    if (!ov || !list) return;

    titleEl.textContent = title;
    subEl.textContent = sub || "";

    const ctrlKey = getCtrlSideKey();
    const playerDeck = (G && G[ctrlKey] && Array.isArray(G[ctrlKey].deck)) ? G[ctrlKey].deck : [];
    const playerDeckUidSet = new Set(playerDeck.map((d) => d && d.uid).filter(Boolean));
    renderSelectDeckSummary(Boolean(isDeckSearch), playerDeck);

    const selectedKeys = [];
    const itemByKey = new Map();
    const zoomList = [];
    const zoomIndexByIdx = new Map();
    items.forEach((it, idx) => {
      itemByKey.set(it.key, it);
      const rc = it.card || findCardForSelectOption(it);
      if (rc) {
        zoomIndexByIdx.set(idx, zoomList.length);
        zoomList.push({ card: rc, disabled: false, onPick: null });
      }
    });

    const renderMultiState = () => {
      const prevScroll = list.scrollTop;
      const selCount = selectedKeys.length;
      const atMax = selCount >= maxSelect;

      if (multiBar) {
        const chipsHtml = selCount > 0
          ? selectedKeys.map((k, i) => {
              const it = itemByKey.get(k);
              const nm = (it && it.card && it.card.name) || (it && it.label) || "";
              return `<button type="button" class="btl-multi-chip" data-rkey="${esc(k)}" title="タップで選択解除">✓ ${i + 1}. ${esc(nm)} ✕</button>`;
            }).join("")
          : `<span style="font-size:11px;color:#64748b;font-weight:700;">タップで選択 ／ 選択中カードを再タップで解除できます</span>`;
        multiBar.style.display = "block";
        multiBar.innerHTML = `
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:7px 9px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;">
              <span style="font-size:11.5px;font-weight:900;color:#065f46;">✅ 選択中：${selCount} / ${maxSelect}枚</span>
              <span style="font-size:10px;font-weight:700;color:#047857;">再タップで解除可</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;">${chipsHtml}</div>
          </div>
        `;
        multiBar.querySelectorAll("[data-rkey]").forEach((chipBtn) => {
          chipBtn.addEventListener("click", () => {
            const rk = chipBtn.dataset.rkey;
            const pos = selectedKeys.indexOf(rk);
            if (pos >= 0) {
              selectedKeys.splice(pos, 1);
              renderMultiState();
            }
          });
        });
      }

      if (items.length === 0) {
        list.innerHTML = `<div style="text-align:center;color:#64748b;font-size:12px;font-weight:700;padding:14px 8px;">対象となるカードがありません。「${esc(emptyLabel)}」で完了できます。</div>`;
      } else {
        list.innerHTML = items.map((it, idx) => {
          const selOrder = selectedKeys.indexOf(it.key);
          const isSelected = selOrder >= 0;
          const isDimmed = !isSelected && atMax;
          const hasZoom = zoomIndexByIdx.has(idx);
          const zIdx = hasZoom ? zoomIndexByIdx.get(idx) : -1;
          const rc = it.card || findCardForSelectOption(it);

          let metaBadgesHtml = "";
          if (isDeckSearch && rc && rc.uid && playerDeckUidSet.has(rc.uid) && rc.name) {
            const kindLabel = getSelectCardKindLabel(rc);
            const remCnt = playerDeck.filter((d) => d && d.name === rc.name).length;
            if (remCnt > 0) {
              metaBadgesHtml = `<span style="display:inline-flex;align-items:center;gap:4px;margin-left:6px;flex-wrap:wrap;vertical-align:middle;"><span style="background:#e2e8f0;color:#334155;font-size:10px;font-weight:800;padding:1px 6px;border-radius:9999px;">${esc(kindLabel)}</span><span style="background:#dbeafe;color:#1d4ed8;font-size:10px;font-weight:900;padding:1px 6px;border-radius:9999px;">残り${remCnt}枚</span></span>`;
            }
          }

          const orderBadge = isSelected ? `<span class="btl-multi-badge">✓ #${selOrder + 1}</span>` : "";
          return `
            <div class="btl-opt-wrap${isSelected ? " is-multi-selected" : ""}${isDimmed ? " is-multi-dimmed" : ""}">
              ${it.photoUrl
                ? (hasZoom
                    ? `<button type="button" class="btl-opt-thumb-btn" data-zidx="${zIdx}" title="タップで拡大"><img src="${it.photoUrl}" class="btl-opt-thumb" alt="" /></button>`
                    : `<img src="${it.photoUrl}" class="btl-opt-thumb" alt="" />`)
                : ""}
              <button type="button" class="btl-opt-row" data-idx="${idx}">
                <span style="flex:1;text-align:left;display:flex;align-items:center;flex-wrap:wrap;gap:2px;">${orderBadge}<span>${esc(it.label)}</span>${metaBadgesHtml}</span>
              </button>
              ${hasZoom ? `<button type="button" class="btl-opt-zoom-btn" data-zidx="${zIdx}" title="拡大して確認">🔍</button>` : ""}
            </div>
          `;
        }).join("");

        list.querySelectorAll(".btl-opt-row").forEach((btn) => {
          btn.addEventListener("click", () => {
            const it = items[Number(btn.dataset.idx)];
            if (!it) return;
            const pos = selectedKeys.indexOf(it.key);
            if (pos >= 0) {
              selectedKeys.splice(pos, 1);
              renderMultiState();
            } else if (selectedKeys.length >= maxSelect) {
              toast(`最大${maxSelect}枚まで選択できます（選択中カードを再タップで解除）`);
            } else {
              selectedKeys.push(it.key);
              renderMultiState();
            }
          });
        });

        list.querySelectorAll("[data-zidx]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            openSelectZoom(zoomList, Number(btn.dataset.zidx));
          });
        });
      }

      if (multiFooter) {
        const canFinishEmpty = selCount === 0 && allowEmpty;
        const canFinishPicked = selCount > 0 && selCount >= minSelect;
        const canConfirm = canFinishEmpty || canFinishPicked;
        const confirmTxt = selCount === 0
          ? `⏭️ ${emptyLabel}`
          : `✅ ${confirmLabelFn ? confirmLabelFn(selCount) : `選んだ${selCount}枚で確定`}`;
        multiFooter.style.display = "flex";
        multiFooter.innerHTML = `
          ${selCount > 0 ? `<button id="btlMultiClearBtn" type="button" class="btn-pill-secondary" style="padding:10px 14px;justify-content:center;">クリア</button>` : ""}
          <button id="btlMultiConfirmBtn" type="button" class="btn-save-solid" style="flex:1;" ${canConfirm ? "" : "disabled"}>${esc(confirmTxt)}</button>
        `;
        const clrBtn = document.getElementById("btlMultiClearBtn");
        if (clrBtn) {
          clrBtn.addEventListener("click", () => {
            selectedKeys.length = 0;
            renderMultiState();
          });
        }
        const cfmBtn = document.getElementById("btlMultiConfirmBtn");
        if (cfmBtn) {
          cfmBtn.addEventListener("click", () => {
            if (!canConfirm) return;
            const pickedItems = selectedKeys.map((k) => itemByKey.get(k)).filter(Boolean);
            ov.classList.remove("is-open");
            if (multiBar) { multiBar.style.display = "none"; multiBar.innerHTML = ""; }
            if (multiFooter) { multiFooter.style.display = "none"; multiFooter.innerHTML = ""; }
            if (onConfirm) onConfirm(pickedItems);
          });
        }
      }
      list.scrollTop = prevScroll;
    };

    const closeBtn = document.getElementById("btlSelectCancelBtn");
    closeBtn.style.display = allowCancel ? "inline-flex" : "none";
    closeBtn.onclick = () => {
      ov.classList.remove("is-open");
      if (multiBar) { multiBar.style.display = "none"; multiBar.innerHTML = ""; }
      if (multiFooter) { multiFooter.style.display = "none"; multiFooter.innerHTML = ""; }
      if (onCancel) onCancel();
    };
    renderMultiState();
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
      const isBasicEne = s.category === "energy" && String(it.binder.name || "").startsWith("基本");
      const statusBadgeHtml = s._inherited
        ? `<span style="background:#e0f2fe;color:#0369a1;border:1px solid #38bdf8;padding:1px 6px;border-radius:9999px;font-size:9.5px;font-weight:900;flex-shrink:0;">✨ 同名自動引継</span>`
        : (!s.aiScanned && !isBasicEne
            ? `<span style="background:#fef3c7;color:#b45309;border:1px solid #f59e0b;padding:1px 6px;border-radius:9999px;font-size:9.5px;font-weight:900;flex-shrink:0;">! 未設定</span>`
            : `<span style="background:#dcfce7;color:#15803d;padding:1px 6px;border-radius:9999px;font-size:9.5px;font-weight:900;flex-shrink:0;">✅ 設定済</span>`);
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
              <div style="display:flex;align-items:center;gap:5px;min-width:0;">
                <div style="font-weight:900;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;">${esc(it.binder.name)}</div>
                ${statusBadgeHtml}
              </div>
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
        border-radius: 9999px; padding: 3px 7px; font-size: 10px; font-weight: 800; white-space: nowrap;
      }
      .btl-turn-pill { padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 900; white-space: nowrap; }
      .btl-turn-pill.is-player { background: #10b981; color: #fff; }
      .btl-turn-pill.is-ai { background: #f59e0b; color: #1e293b; }

      .btl-stats-strip {
        position: relative; z-index: 18;
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        padding: 4px 8px; min-height: 30px; font-size: 10.5px; color: #cbd5e1; flex-shrink: 0;
        background: rgba(11, 19, 36, 0.96);
        border-top: 1px solid rgba(255,255,255,0.12);
        border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      .btl-stats-strip b { color: #fff; margin: 0 1px; }
      .btl-trash-mini-btn {
        background: rgba(255,255,255,0.16); color: #f8fafc; border: 1px solid rgba(255,255,255,0.3);
        border-radius: 9999px; padding: 2px 7px; font-size: 10px; font-weight: 800; white-space: nowrap; flex-shrink: 0;
      }

      .btl-board-wrap {
        position: relative; z-index: 1;
        flex: 1; display: flex; flex-direction: column; justify-content: space-evenly;
        padding: 2px 6px; max-width: 520px; width: 100%; margin: 0 auto; min-height: 0;
        overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
      }
      .btl-bench-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; }
      .btl-bench-cell { width: 100%; }
      .btl-active-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 1px 0; }
      .btl-active-holder { width: clamp(66px, 18.5vw, 82px); flex-shrink: 0; position: relative; }

      .btl-slot-empty {
        aspect-ratio: 63 / 88; border-radius: 7px; border: 1.5px dashed rgba(255,255,255,0.24);
        background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.38);
        display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 800;
      }
      .btl-pkm-wrap {
        position: relative; width: 100%; overflow: visible;
      }
      .btl-pkm-wrap.has-peek-ene { margin-bottom: 5px; }
      .btl-pkm-card {
        aspect-ratio: 63 / 88; border-radius: 7px; border: 2px solid #94a3b8;
        position: relative; overflow: hidden; background: #0f172a; z-index: 2;
        box-shadow: 0 4px 10px rgba(0,0,0,0.45);
      }
      .btl-peek-energies {
        position: absolute; left: 3px; right: 3px; bottom: -7px; z-index: 1;
        display: flex; align-items: center; justify-content: center; pointer-events: none;
      }
      .btl-peek-orb {
        width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid #fff;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 8px; line-height: 1; margin-left: -4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.65);
      }
      .btl-peek-orb:first-child { margin-left: 0; }
      .btl-peek-orb.is-special {
        background: linear-gradient(135deg, #f59e0b 0%, #6366f1 100%);
        color: #fef08a; border-color: #fde047; font-size: 7.5px; font-weight: 900;
      }
      .btl-peek-energies.is-bench .btl-peek-orb {
        width: 11px; height: 11px; font-size: 6.5px; margin-left: -3px; border-width: 1px;
      }
      .btl-peek-extra {
        font-size: 7.5px; font-weight: 900; color: #fef08a; background: rgba(15,23,42,0.9);
        padding: 0 3px; border-radius: 99px; margin-left: 1px;
      }
      .btl-peek-tool {
        position: absolute; right: -7px; bottom: 8px; width: 16px; height: 32px; z-index: 1;
        border-radius: 4px; border: 1.5px solid #c4b5fd;
        background: linear-gradient(180deg, #6d28d9 0%, #3b0764 100%);
        color: #f3e8ff; font-size: 7px; font-weight: 900; overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        writing-mode: vertical-rl; box-shadow: 2px 3px 6px rgba(0,0,0,0.55); pointer-events: none;
      }
      .btl-peek-tool.is-bench { right: -4px; bottom: 5px; width: 11px; height: 20px; font-size: 6px; }
      .btl-peek-tool img { width: 100%; height: 100%; object-fit: cover; display: block; }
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

      .btl-active-holder.is-fx-shake { animation: btlHitShake 0.42s ease; }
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
        font-size: 26px; font-weight: 900; color: #ff4d4f;
        text-shadow: 0 2px 0 #7f1d1d, 0 -2px 0 #7f1d1d, 2px 0 0 #7f1d1d, -2px 0 0 #7f1d1d, 0 6px 14px rgba(0,0,0,0.8);
        animation: btlDmgFloat 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-heal-popup {
        position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%);
        z-index: 30; pointer-events: none; text-align: center;
        font-size: 24px; font-weight: 900; color: #4ade80;
        text-shadow: 0 2px 0 #064e3b, 0 -2px 0 #064e3b, 2px 0 0 #064e3b, -2px 0 0 #064e3b, 0 5px 12px rgba(0,0,0,0.75);
        animation: btlDmgFloat 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-pkm-card.is-fx-heal-glow { animation: btlHealGlow 0.9s ease; }
      @keyframes btlHealGlow {
        0%, 100% { box-shadow: 0 4px 10px rgba(0,0,0,0.45); }
        45% { box-shadow: 0 0 0 4px #4ade80, 0 0 20px rgba(74, 222, 128, 0.85); }
      }
      .btl-pkm-card.is-fx-tackle-up { animation: btlTackleUp 0.28s cubic-bezier(0.22, 1, 0.36, 1); z-index: 12; }
      .btl-pkm-card.is-fx-tackle-down { animation: btlTackleDown 0.28s cubic-bezier(0.22, 1, 0.36, 1); z-index: 12; }
      @keyframes btlTackleUp {
        0% { transform: translateY(0) scale(1); }
        32% { transform: translateY(14px) scale(0.95); }
        68% { transform: translateY(-48px) scale(1.1); }
        100% { transform: translateY(0) scale(1); }
      }
      @keyframes btlTackleDown {
        0% { transform: translateY(0) scale(1); }
        32% { transform: translateY(-14px) scale(0.95); }
        68% { transform: translateY(48px) scale(1.1); }
        100% { transform: translateY(0) scale(1); }
      }
      .btl-pkm-card.is-fx-hitstop { filter: brightness(2.1) contrast(1.2); transform: scale(1.04); }
      .btl-hit-flash {
        position: absolute; inset: 0; z-index: 40; pointer-events: none;
        background: radial-gradient(circle at 50% 42%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 65%);
        animation: btlFlashOut 0.14s ease forwards;
      }
      @keyframes btlFlashOut { from { opacity: 1; } to { opacity: 0; } }
      .btl-arena-overlay.is-fx-screen-shake { animation: btlScreenShake 0.32s ease; }
      @keyframes btlScreenShake {
        0%, 100% { transform: translate(0, 0); }
        20% { transform: translate(-5px, 3px); }
        40% { transform: translate(5px, -3px); }
        60% { transform: translate(-4px, -2px); }
        80% { transform: translate(3px, 2px); }
      }
      .btl-energy-orb-fly {
        position: fixed; z-index: 295; pointer-events: none;
        width: 28px; height: 28px; border-radius: 50%; border: 2px solid #fff;
        display: flex; align-items: center; justify-content: center; font-size: 14px;
      }
      .btl-move-fly-card {
        position: fixed; z-index: 292; pointer-events: none;
        width: 52px; aspect-ratio: 63 / 88; border-radius: 6px; border: 2px solid #fff;
        overflow: hidden; transform: translate(-50%, -50%) scale(1.05);
        box-shadow: 0 10px 22px rgba(0,0,0,0.6);
      }
      .btl-move-fly-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-pkm-card.is-fx-ko-shatter {
        animation: btlKoShatter 0.52s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      @keyframes btlKoShatter {
        0% { transform: scale(1) rotate(0deg); filter: brightness(1); opacity: 1; }
        22% { transform: scale(1.08) rotate(-4deg); filter: brightness(2.8) saturate(0.2); opacity: 1; }
        100% { transform: scale(0.42) rotate(18deg) translateY(14px); filter: brightness(1.8) blur(2px); opacity: 0; }
      }
      .btl-ko-shard {
        position: fixed; z-index: 296; pointer-events: none;
        width: 12px; height: 12px; border-radius: 3px;
        background: linear-gradient(135deg, #ffffff 0%, #fde047 100%);
        box-shadow: 0 0 10px #fff;
        animation: btlKoShardFly 0.54s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes btlKoShardFly {
        0% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(0deg); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--sx, 0px)), calc(-50% + var(--sy, 0px))) scale(0.25) rotate(var(--sr, 90deg)); }
      }
      .btl-prize-fly-card {
        position: fixed; z-index: 295; pointer-events: none;
        width: 30px; aspect-ratio: 63 / 88; border-radius: 5px;
        border: 2px solid #fde047;
        background: linear-gradient(135deg, #1d4ed8 0%, #312e81 100%);
        box-shadow: 0 0 16px rgba(250, 204, 21, 0.9);
        transform: translate(-50%, -50%) scale(1);
        transition: left 0.42s cubic-bezier(0.22, 1, 0.36, 1), top 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s ease, opacity 0.42s ease;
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
      .btl-hp-bar { height: 4px; background: rgba(255,255,255,0.2); border-radius: 99px; overflow: hidden; margin-top: 1px; position: relative; }
      .btl-hp-ghost { position: absolute; left: 0; top: 0; bottom: 0; background: #f87171; transition: width 0.55s ease 0.16s; z-index: 1; }
      .btl-hp-fill { position: relative; z-index: 2; height: 100%; transition: width 0.18s ease; }
      .btl-dmg-chip {
        position: absolute; right: 2px; top: 22px; background: #ef4444; color: #fff;
        font-size: 8.5px; font-weight: 900; padding: 0 4px; border-radius: 99px;
      }
      .btl-tool-chip { position: absolute; left: 2px; top: 22px; font-size: 10px; }
      .btl-lock-chip {
        position: absolute; left: 2px; right: 2px; top: 50%; transform: translateY(-50%); z-index: 5;
        background: rgba(153, 27, 27, 0.92); color: #fef2f2; border: 1px solid #fca5a5;
        border-radius: 5px; font-size: 8px; font-weight: 900; text-align: center;
        padding: 1px 2px; box-shadow: 0 2px 6px rgba(0,0,0,0.7); pointer-events: none;
      }
      .btl-status-stack {
        position: absolute; left: 2px; right: 2px; top: 38px;
        display: flex; flex-direction: column; align-items: center; gap: 2px; pointer-events: none;
      }
      .btl-status-pill {
        font-size: 8px; font-weight: 900; color: #fff; padding: 0.5px 4px;
        border-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.65); line-height: 1.25;
      }
      .btl-orbs {
        position: absolute; left: 2px; right: 2px; bottom: 2px; display: flex; flex-wrap: wrap; gap: 2px; justify-content: center; pointer-events: none;
      }
      .btl-ene-pill {
        display: inline-flex; align-items: center; gap: 1px;
        padding: 1px 4px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.92);
        font-size: 9px; font-weight: 900; line-height: 1.15; color: #fff;
        box-shadow: 0 1px 3px rgba(0,0,0,0.75); white-space: nowrap;
      }
      .btl-ene-pill.is-bench-pill {
        padding: 0.5px 3px; font-size: 7.5px;
      }
      .btl-ene-pill.is-special {
        background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
        border-color: #fde047; color: #fef08a;
      }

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
      .btl-stadium-btn.is-used {
        background: rgba(100, 116, 139, 0.36); color: #cbd5e1;
        border-color: rgba(148, 163, 184, 0.55); opacity: 0.85;
      }
      .btl-stadium-btn span:last-child { overflow: hidden; text-overflow: ellipsis; }
      .btl-stadium-mini-img {
        width: 16px; height: 22px; object-fit: cover; border-radius: 3px; flex-shrink: 0; display: block;
      }
      .btl-log-turn-group {
        border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff; padding: 4px 7px;
      }
      .btl-log-turn-summary {
        display: flex; align-items: center; justify-content: space-between;
        font-weight: 900; font-size: 12px; color: #0f172a; cursor: pointer; padding: 3px 2px; list-style: none;
      }
      .btl-log-turn-summary::-webkit-details-marker { display: none; }
      .btl-matchup-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
      .btl-matchup-table {
        border-collapse: collapse; width: max-content; min-width: 100%; font-size: 10.5px;
      }
      .btl-matchup-table th, .btl-matchup-table td {
        border: 1px solid #cbd5e1; padding: 5px 6px; text-align: center; white-space: nowrap; color: #0f172a;
      }
      .btl-matchup-table th { background: #f1f5f9; font-weight: 900; max-width: 100px; overflow: hidden; text-overflow: ellipsis; }
      .btl-matchup-cell.is-good { background: #dcfce7; color: #166534; font-weight: 900; }
      .btl-matchup-cell.is-even { background: #fef9c3; color: #854d0e; font-weight: 800; }
      .btl-matchup-cell.is-bad { background: #fee2e2; color: #991b1b; font-weight: 900; }

      .btl-hand-wrap {
        background: rgba(15,23,42,0.88); border-top: 1px solid rgba(255,255,255,0.14);
        padding: 8px 8px 4px; flex-shrink: 0;
      }
      .btl-hand-strip {
        display: flex; gap: 6px; overflow-x: auto; padding: 10px 2px 4px; -webkit-overflow-scrolling: touch;
      }
      .btl-hand-card {
        width: 60px; flex-shrink: 0; aspect-ratio: 63 / 88; border-radius: 6px; border: 2px solid #94a3b8;
        position: relative; overflow: hidden; background: #1e293b;
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, opacity 0.15s ease;
        touch-action: pan-x;
      }
      .btl-hand-card.is-playable {
        box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.7), 0 0 11px rgba(52, 211, 153, 0.55);
        animation: btlPlayableGlow 2.1s ease-in-out infinite;
      }
      @keyframes btlPlayableGlow {
        0%, 100% { box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.65), 0 0 9px rgba(52, 211, 153, 0.45); }
        50% { box-shadow: 0 0 0 2.5px rgba(110, 231, 183, 0.92), 0 0 15px rgba(56, 189, 248, 0.68); }
      }
      .btl-hand-card.is-selected {
        transform: translateY(-12px) scale(1.06);
        box-shadow: 0 10px 18px rgba(0,0,0,0.6), 0 0 0 2.5px #facc15 !important;
        animation: none;
        z-index: 4;
      }
      .btl-hand-card.is-setup-glow { box-shadow: 0 0 0 2px #34d399, 0 0 10px rgba(52,211,153,0.6); }

      /* スワイプ（ドラッグ）出しゴースト＆着地スプリング */
      .btl-drag-ghost {
        position: fixed; z-index: 290; pointer-events: none;
        width: 68px; aspect-ratio: 63 / 88; border-radius: 8px; border: 2.5px solid #34d399;
        overflow: hidden; background: #0f172a;
        transform: translate(-50%, -70%) scale(1.16);
        box-shadow: 0 18px 34px rgba(0, 0, 0, 0.72), 0 0 16px rgba(52, 211, 153, 0.65);
      }
      .btl-drag-ghost img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-drop-target {
        outline: 2.5px dashed #34d399 !important;
        box-shadow: 0 0 16px rgba(52, 211, 153, 0.65) !important;
      }
      .btl-pkm-card.is-fx-land {
        animation: btlCardLandSpring 0.34s cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
      }
      @keyframes btlCardLandSpring {
        0% { transform: scale(1.24) translateY(-14px); filter: brightness(1.3); }
        60% { transform: scale(0.94) translateY(2px); }
        100% { transform: scale(1) translateY(0); filter: brightness(1); }
      }

      /* Undo / 操作サイドバー */
      .btl-undo-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        padding: 3px 8px; background: rgba(11, 19, 36, 0.92);
        border-top: 1px solid rgba(255,255,255,0.1); flex-shrink: 0;
      }
      .btl-undo-btn {
        background: rgba(255,255,255,0.12); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.2);
        border-radius: 9999px; padding: 2px 8px; font-size: 10px; font-weight: 800; white-space: nowrap;
      }
      .btl-undo-btn:disabled { opacity: 0.32; }
      .btl-undo-btn.is-active-side { background: #7c3aed; border-color: #c4b5fd; color: #fff; }
      .btl-ctrl-side-badge {
        font-size: 10px; font-weight: 800; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .btl-ctrl-side-badge.is-p2 { color: #fcd34d; }

      /* 山札・トラッシュ種別タブ＆同種まとめバッジ */
      .btl-pile-tabs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin-bottom: 8px;
      }
      .btl-pile-tab {
        background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 9999px;
        padding: 5px 4px; font-size: 10.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .btl-pile-tab.is-active {
        background: #0f172a; color: #fff; border-color: #0f172a;
      }
      .btl-pile-qty-badge {
        position: absolute; right: 2px; bottom: 14px; z-index: 4;
        background: rgba(15, 23, 42, 0.9); color: #fef08a; border: 1px solid rgba(255,255,255,0.45);
        border-radius: 9999px; padding: 0 5px; font-size: 10px; font-weight: 900; line-height: 1.3;
      }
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
        0% { transform: translateY(0) scale(0.9) rotateX(0deg) rotateY(0deg); }
        45% { transform: translateY(-78px) scale(1.24) rotateX(360deg) rotateY(720deg); }
        82% { transform: translateY(4px) scale(1.04) rotateX(720deg) rotateY(1440deg); }
        100% { transform: translateY(0) scale(1) rotateX(720deg) rotateY(1440deg); }
      }
      @keyframes btlCoinTails {
        0% { transform: translateY(0) scale(0.9) rotateX(0deg) rotateY(0deg); }
        45% { transform: translateY(-78px) scale(1.24) rotateX(360deg) rotateY(900deg); }
        82% { transform: translateY(4px) scale(1.04) rotateX(720deg) rotateY(1620deg); }
        100% { transform: translateY(0) scale(1) rotateX(720deg) rotateY(1620deg); }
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
      .btl-opt-wrap.is-multi-selected .btl-opt-row {
        border: 2px solid #10b981; background: #ecfdf5; color: #065f46;
        box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.22);
      }
      .btl-opt-wrap.is-multi-selected .btl-opt-thumb { outline: 2px solid #10b981; }
      .btl-opt-wrap.is-multi-dimmed { opacity: 0.56; }
      .btl-multi-badge {
        display: inline-flex; align-items: center; justify-content: center;
        background: #10b981; color: #fff; font-size: 10px; font-weight: 900;
        padding: 1px 6px; border-radius: 9999px; margin-right: 5px; flex-shrink: 0;
      }
      .btl-multi-chip {
        display: inline-flex; align-items: center; gap: 3px;
        background: #d1fae5; color: #065f46; border: 1px solid #34d399;
        border-radius: 9999px; padding: 2px 8px; font-size: 10.5px; font-weight: 800; cursor: pointer;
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

      /* Phase 4: ポケポケ風リザルト画面＆MVP表彰 */
      .btl-result-overlay {
        position: fixed; inset: 0; bottom: var(--host-bottom-offset, 0px); z-index: 260;
        background: radial-gradient(circle at 50% 25%, rgba(30, 41, 59, 0.94) 0%, rgba(9, 13, 24, 0.97) 100%);
        backdrop-filter: blur(10px);
        display: none; align-items: center; justify-content: center; padding: 16px; overflow: hidden;
      }
      .btl-result-overlay.is-open { display: flex; }
      .btl-result-confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
      .btl-confetti {
        position: absolute; top: -18px; border-radius: 3px; opacity: 0.9;
        animation: btlConfettiFall 2.8s linear infinite;
      }
      @keyframes btlConfettiFall {
        0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
        100% { transform: translateY(110vh) rotate(540deg); opacity: 0.25; }
      }
      .btl-result-card {
        position: relative; z-index: 2; width: 100%; max-width: 390px;
        background: rgba(15, 23, 42, 0.92); color: #f8fafc;
        border-radius: 24px; padding: 18px 16px 16px;
        border: 2px solid rgba(255,255,255,0.18);
        box-shadow: 0 24px 55px rgba(0, 0, 0, 0.72);
        animation: btlCutinPop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .btl-result-banner {
        text-align: center; padding: 12px 10px; border-radius: 16px; margin-bottom: 12px;
      }
      .btl-result-banner.is-win {
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.25), rgba(16, 185, 129, 0.28));
        border: 1.5px solid #facc15;
      }
      .btl-result-banner.is-lose {
        background: linear-gradient(135deg, rgba(100, 116, 139, 0.3), rgba(51, 65, 85, 0.45));
        border: 1.5px solid #94a3b8;
      }
      .btl-result-title {
        font-size: 28px; font-weight: 900; letter-spacing: 0.08em; line-height: 1.1;
        text-shadow: 0 4px 16px rgba(0,0,0,0.6);
      }
      .btl-result-banner.is-win .btl-result-title { color: #fef08a; }
      .btl-result-banner.is-lose .btl-result-title { color: #cbd5e1; }
      .btl-result-reason { font-size: 11.5px; color: #e2e8f0; font-weight: 700; margin-top: 5px; }
      .btl-result-stats {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 12px;
      }
      .btl-res-stat {
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
        border-radius: 12px; padding: 8px 6px; text-align: center;
      }
      .btl-res-stat-num { font-size: 20px; font-weight: 900; color: #fff; line-height: 1.15; }
      .btl-res-stat-lbl { font-size: 10px; font-weight: 800; color: #94a3b8; margin-top: 2px; }
      .btl-result-mvp-box {
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.14), rgba(56, 189, 248, 0.12));
        border: 1.5px solid rgba(250, 204, 21, 0.65); border-radius: 16px;
        padding: 11px; margin-bottom: 14px;
      }
      .btl-result-mvp-badge {
        display: inline-block; background: #facc15; color: #451a03;
        font-size: 10px; font-weight: 900; padding: 2px 9px; border-radius: 9999px; margin-bottom: 8px;
      }
      .btl-result-mvp-row { display: flex; align-items: center; gap: 12px; }
      .btl-result-mvp-card {
        width: 84px; flex-shrink: 0; aspect-ratio: 63 / 88; border-radius: 10px; overflow: hidden;
        border: 2px solid #fde047; box-shadow: 0 10px 24px rgba(0,0,0,0.55); background: #0f172a;
      }
      .btl-result-mvp-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .btl-result-mvp-fb {
        width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 4px; text-align: center; font-size: 10px; font-weight: 900; color: #fff;
      }
      .btl-result-mvp-info { flex: 1; min-width: 0; }
      .btl-result-mvp-name { font-size: 16px; font-weight: 900; color: #fff; line-height: 1.25; }
      .btl-result-mvp-dmg { font-size: 13px; font-weight: 800; color: #fde047; margin-top: 4px; }
      .btl-result-mvp-dmg strong { font-size: 19px; }
      .btl-result-mvp-sub { font-size: 10.5px; color: #cbd5e1; margin-top: 3px; font-weight: 700; }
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
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f8fafc;border:1px solid var(--border-light);border-radius:10px;padding:8px 10px;margin-bottom:8px;">
            <span style="font-size:12px;font-weight:800;color:#1e293b;">⚡ 弱点計算（×2）</span>
            <button id="btlLobbyWeaknessBtn" class="btn-pill-primary" type="button" style="padding:5px 12px;font-size:11.5px;">あり（×2）</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:10px;padding:8px 10px;margin-bottom:10px;">
            <div>
              <div style="font-size:12px;font-weight:800;color:#4c1d95;">👥 対戦モード</div>
              <div style="font-size:10px;color:#6d28d9;font-weight:700;">一人二役なら相手側の手札・場も操作できます</div>
            </div>
            <button id="btlLobbyModeBtn" class="btn-pill-primary" type="button" style="padding:5px 11px;font-size:11.5px;flex-shrink:0;">🤖 オフラインAI</button>
          </div>
          <button id="btlStartMatchBtn" class="btn-save-solid" type="button" style="background:linear-gradient(135deg,#f59e0b 0%,#ef4444 100%);padding:12px;">⚔️ 対戦スタート！</button>
          <button id="btlOpenMatchupBtn" class="btn-pill-secondary" type="button" style="width:100%;margin-top:8px;padding:9px;justify-content:center;">📊 デッキ相性表・対戦ログ履歴</button>
        </div>
      </div>

      <div id="btlSpecsModal" class="modal-backdrop is-sheet" style="z-index:225;">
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
          <div style="display:flex;gap:3px;flex-wrap:nowrap;">
            <button id="btlModeBtn" class="btl-pill" type="button">🤖AI</button>
            <button id="btlSfxBtn" class="btl-pill" type="button">🔊</button>
            <button id="btlWeaknessBtn" class="btl-pill" type="button">⚡弱点ON</button>
            <button id="btlSpeedBtn" class="btl-pill" type="button">🐌</button>
            <button id="btlOpenLogBtn" class="btl-pill" type="button">📜</button>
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
        <div id="btlUndoBar" class="btl-undo-bar" style="display:none;"></div>
        <div class="btl-hand-wrap"><div id="btlHandStrip" class="btl-hand-strip"></div></div>
        <div id="btlActionBar" class="btl-action-bar"></div>
      </div>

      <div id="btlTrashModal" class="modal-backdrop is-sheet" style="z-index:234;">
        <div class="modal-dialog" style="max-width:460px;">
          <div class="modal-header">
            <h3 id="btlTrashTitle" class="modal-title">🗑️ トラッシュ</h3>
            <button id="btlCloseTrashBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div id="btlPileFilterTabs" class="btl-pile-tabs"></div>
          <div id="btlPileHint" style="font-size:11px;color:#64748b;margin-bottom:8px;">新しい順に表示（カードをタップすると拡大確認できます）</div>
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

      <div id="btlSelectModal" class="modal-backdrop is-sheet" style="z-index:240;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="btlSelectTitle" class="modal-title">選択</h3>
            <button id="btlSelectCancelBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div id="btlSelectSub" style="font-size:12px;color:#475569;white-space:pre-line;margin-bottom:10px;"></div>
          <div id="btlSelectDeckSummary" style="display:none;margin-bottom:10px;"></div>
          <div id="btlSelectMultiBar" style="display:none;margin-bottom:8px;"></div>
          <div id="btlSelectList" style="max-height:55dvh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;"></div>
          <div id="btlSelectMultiFooter" style="display:none;gap:8px;margin-top:10px;"></div>
        </div>
      </div>

      <div id="btlLogModal" class="modal-backdrop is-sheet" style="z-index:245;">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">📜 ターン別バトルログ</h3>
            <div style="display:flex;gap:5px;align-items:center;">
              <button id="btlLogExpandAllBtn" class="btn-pill-secondary" type="button" style="padding:3px 9px;font-size:10.5px;">全展開</button>
              <button id="btlCloseLogBtn" class="modal-close-x" type="button">✕</button>
            </div>
          </div>
          <div id="btlLogBody" style="max-height:60dvh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;font-size:11.5px;"></div>
        </div>
      </div>

      <div id="btlMatchupModal" class="modal-backdrop is-sheet" style="z-index:246;">
        <div class="modal-dialog" style="max-width:490px;">
          <div class="modal-header">
            <h3 class="modal-title">📊 デッキ相性表・対戦履歴</h3>
            <button id="btlCloseMatchupBtn" class="modal-close-x" type="button">✕</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <button id="btlMatchupTabMatrixBtn" class="btn-pill-primary" type="button" style="justify-content:center;padding:7px;">📊 相性表</button>
            <button id="btlMatchupTabHistBtn" class="btn-pill-secondary" type="button" style="justify-content:center;padding:7px;">📜 対戦ログ履歴</button>
          </div>
          <div id="btlMatchupBody" style="max-height:60dvh;overflow-y:auto;font-size:12px;"></div>
        </div>
      </div>

      <div id="btlResultOverlay" class="btl-result-overlay">
        <div id="btlResultConfetti" class="btl-result-confetti"></div>
        <div id="btlResultCard" class="btl-result-card">
          <div id="btlResultBanner" class="btl-result-banner is-win">
            <div id="btlResultTitle" class="btl-result-title">VICTORY!</div>
            <div id="btlResultReason" class="btl-result-reason"></div>
          </div>
          <div id="btlResultStats" class="btl-result-stats"></div>
          <div id="btlResultMvpBox" class="btl-result-mvp-box"></div>
          <div style="display:flex;gap:8px;margin-bottom:6px;">
            <button id="btlResultRematchBtn" class="btn-save-solid" type="button" style="flex:1;background:linear-gradient(135deg,#f59e0b 0%,#ef4444 100%);padding:11px 8px;">🔄 もう一戦</button>
            <button id="btlResultHomeBtn" class="btn-pill-secondary" type="button" style="flex:1;padding:11px 8px;justify-content:center;">🏠 ロビーへ戻る</button>
          </div>
          <button id="btlResultMatchupBtn" class="btn-pill-secondary" type="button" style="width:100%;padding:7px;justify-content:center;font-size:11.5px;">📊 相性表・対戦ログを見る</button>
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
    const toggleWeaknessSetting = () => {
      weaknessEnabled = !weaknessEnabled;
      if (G) G.weaknessEnabled = weaknessEnabled;
      syncWeaknessUi();
      renderBattleArena();
      toast(weaknessEnabled ? "⚡ 弱点計算：あり（×2適用）" : "🛡️ 弱点計算：なし（×2無効）");
    };
    const lWeakBtn = document.getElementById("btlLobbyWeaknessBtn");
    if (lWeakBtn) lWeakBtn.addEventListener("click", toggleWeaknessSetting);
    const aWeakBtn = document.getElementById("btlWeaknessBtn");
    if (aWeakBtn) aWeakBtn.addEventListener("click", toggleWeaknessSetting);

    const toggleDualMode = () => {
      manualDualMode = !manualDualMode;
      if (G) {
        G.manualDualMode = manualDualMode;
        if (manualDualMode) {
          G.aiRevealed = true;
          G.player.name = "あなた(P1)";
          G.ai.name = "相手(P2)";
        } else {
          G.player.name = "あなた";
          G.ai.name = "AI";
        }
        G.selectedHandUid = null;
      }
      syncWeaknessUi();
      renderBattleArena();
      toast(manualDualMode ? "👥 一人二役（手動操作）モード ON" : "🤖 AI対戦モード ON");
      if (G && !manualDualMode && G.phase === "play" && G.activeSide === "ai" && !aiBusy) {
        window.runAiTurn(matchSessionId);
      }
    };
    const lModeBtn = document.getElementById("btlLobbyModeBtn");
    if (lModeBtn) lModeBtn.addEventListener("click", toggleDualMode);
    const aModeBtn = document.getElementById("btlModeBtn");
    if (aModeBtn) aModeBtn.addEventListener("click", toggleDualMode);
    const sfxBtn = document.getElementById("btlSfxBtn");
    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        const muted = BattleSfx.toggle();
        syncWeaknessUi();
        toast(muted ? "🔇 効果音をミュートしました" : "🔊 効果音 ON");
      });
    }
    syncWeaknessUi();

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
      document.getElementById("btlResultOverlay").classList.remove("is-open");
      document.getElementById("btlArenaOverlay").classList.remove("is-open");
      G = null;
    });
    document.getElementById("btlResultRematchBtn").addEventListener("click", () => {
      document.getElementById("btlResultOverlay").classList.remove("is-open");
      if (lastPlayerChoiceId && lastAiChoiceId) {
        startMatch(lastPlayerChoiceId, lastAiChoiceId);
      } else {
        openLobbyModal();
      }
    });
    document.getElementById("btlResultHomeBtn").addEventListener("click", () => {
      document.getElementById("btlResultOverlay").classList.remove("is-open");
      document.getElementById("btlArenaOverlay").classList.remove("is-open");
      G = null;
      openLobbyModal();
    });
    document.getElementById("btlOpenLogBtn").addEventListener("click", () => {
      const lb = document.getElementById("btlLogBody");
      lb.innerHTML = renderGroupedTurnLogsHtml(G?.logs || [], true);
      const exBtn = document.getElementById("btlLogExpandAllBtn");
      if (exBtn) exBtn.textContent = "全展開";
      document.getElementById("btlLogModal").classList.add("is-open");
    });
    document.getElementById("btlLogExpandAllBtn").addEventListener("click", () => {
      const detailsList = [...document.querySelectorAll("#btlLogBody .btl-log-turn-group")];
      const allOpen = detailsList.length > 0 && detailsList.every((d) => d.open);
      detailsList.forEach((d) => { d.open = !allOpen; });
      document.getElementById("btlLogExpandAllBtn").textContent = allOpen ? "全展開" : "全閉";
    });
    document.getElementById("btlCloseLogBtn").addEventListener("click", () => document.getElementById("btlLogModal").classList.remove("is-open"));

    const renderMatchupModalContent = () => {
      const body = document.getElementById("btlMatchupBody");
      const mBtn = document.getElementById("btlMatchupTabMatrixBtn");
      const hBtn = document.getElementById("btlMatchupTabHistBtn");
      if (mBtn) mBtn.className = matchupActiveTab === "matrix" ? "btn-pill-primary" : "btn-pill-secondary";
      if (hBtn) hBtn.className = matchupActiveTab === "history" ? "btn-pill-primary" : "btn-pill-secondary";
      if (!body) return;

      if (matchupActiveTab === "matrix") {
        const rec = loadMatchupRecords();
        const keys = Object.keys(rec);
        if (keys.length === 0) {
          body.innerHTML = `<div style="text-align:center;color:#64748b;padding:18px;">まだ対戦記録がありません。<br>AI対戦または一人二役モードで決着すると自動で相性表が記録されます。</div>`;
          return;
        }
        const headerCols = keys.map((k) => `<th title="${esc(rec[k].name)}">${esc(rec[k].name)}</th>`).join("");
        const rows = keys.map((rowK) => {
          const cells = keys.map((colK) => {
            if (rowK === colK) return `<td style="background:#f8fafc;color:#94a3b8;">-</td>`;
            const st = rec[rowK].vs && rec[rowK].vs[colK];
            if (!st || (st.wins + st.losses) === 0) return `<td style="color:#94a3b8;">-</td>`;
            const tot = st.wins + st.losses;
            const pct = Math.round((st.wins / tot) * 100);
            const cls = pct >= 60 ? "is-good" : pct >= 40 ? "is-even" : "is-bad";
            return `<td class="btl-matchup-cell ${cls}">${st.wins}-${st.losses}<br><span style="font-size:9px;">${pct}%</span></td>`;
          }).join("");
          return `<tr><th title="${esc(rec[rowK].name)}" style="text-align:left;">${esc(rec[rowK].name)}</th>${cells}</tr>`;
        }).join("");
        body.innerHTML = `
          <div style="font-size:10.5px;color:#64748b;margin-bottom:6px;">行（自分側）の列（相手側）に対する 勝-敗（勝率）</div>
          <div class="btl-matchup-scroll"><table class="btl-matchup-table"><thead><tr><th>デッキ</th>${headerCols}</tr></thead><tbody>${rows}</tbody></table></div>
          <button id="btlClearMatchupBtn" type="button" class="btn-danger-soft" style="margin-top:10px;width:100%;padding:7px;">相性表・履歴をリセット</button>
        `;
        const clr = document.getElementById("btlClearMatchupBtn");
        if (clr) clr.addEventListener("click", () => {
          try {
            localStorage.removeItem(MATCHUP_RECORDS_KEY);
            localStorage.removeItem(BATTLE_HISTORY_KEY);
          } catch (_) {}
          matchupSelectedHistoryIdx = -1;
          renderMatchupModalContent();
          toast("相性表・対戦履歴をリセットしました");
        });
      } else {
        const hist = loadBattleHistory();
        if (hist.length === 0) {
          body.innerHTML = `<div style="text-align:center;color:#64748b;padding:18px;">保存された対戦履歴はまだありません。</div>`;
          return;
        }
        if (matchupSelectedHistoryIdx >= 0 && hist[matchupSelectedHistoryIdx]) {
          const item = hist[matchupSelectedHistoryIdx];
          body.innerHTML = `
            <button id="btlHistBackBtn" type="button" class="btn-pill-secondary" style="margin-bottom:8px;padding:5px 10px;font-size:11px;">← 一覧へ戻る</button>
            <div style="font-weight:900;margin-bottom:6px;">${esc(item.pName)} vs ${esc(item.aName)}（${item.turns}T / ${item.playerWon ? "P1勝" : "P2/AI勝"}）</div>
            <div style="display:flex;flex-direction:column;gap:5px;">${renderGroupedTurnLogsHtml(item.logs, false)}</div>
          `;
          document.getElementById("btlHistBackBtn").addEventListener("click", () => {
            matchupSelectedHistoryIdx = -1;
            renderMatchupModalContent();
          });
          return;
        }
        body.innerHTML = hist.map((h, idx) => {
          const dt = new Date(h.ts || Date.now());
          const ds = `${dt.getMonth() + 1}/${dt.getDate()} ${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
          const resBadge = h.playerWon
            ? `<span style="background:#dcfce7;color:#166534;padding:1px 7px;border-radius:9999px;font-size:10px;font-weight:900;">WIN</span>`
            : `<span style="background:#fee2e2;color:#991b1b;padding:1px 7px;border-radius:9999px;font-size:10px;font-weight:900;">LOSE</span>`;
          return `
            <button type="button" data-hist-idx="${idx}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 10px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;margin-bottom:6px;text-align:left;color:#0f172a;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:11.5px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(h.pName)} vs ${esc(h.aName)}</div>
                <div style="font-size:10px;color:#64748b;font-weight:700;">${ds} ・ ${h.turns}ターン${h.isDual ? " ・ 一人二役" : ""}</div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">${resBadge}<span>→</span></div>
            </button>
          `;
        }).join("");
        body.querySelectorAll("[data-hist-idx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            matchupSelectedHistoryIdx = Number(btn.dataset.histIdx);
            renderMatchupModalContent();
          });
        });
      }
    };

    const openMatchupModal = () => {
      matchupActiveTab = "matrix";
      matchupSelectedHistoryIdx = -1;
      renderMatchupModalContent();
      document.getElementById("btlMatchupModal").classList.add("is-open");
    };
    const lMatchup = document.getElementById("btlOpenMatchupBtn");
    if (lMatchup) lMatchup.addEventListener("click", openMatchupModal);
    const rMatchup = document.getElementById("btlResultMatchupBtn");
    if (rMatchup) rMatchup.addEventListener("click", openMatchupModal);
    document.getElementById("btlCloseMatchupBtn").addEventListener("click", () => document.getElementById("btlMatchupModal").classList.remove("is-open"));
    document.getElementById("btlMatchupTabMatrixBtn").addEventListener("click", () => { matchupActiveTab = "matrix"; renderMatchupModalContent(); });
    document.getElementById("btlMatchupTabHistBtn").addEventListener("click", () => { matchupActiveTab = "history"; matchupSelectedHistoryIdx = -1; renderMatchupModalContent(); });
  }

  window.openBattleLobby = openLobbyModal;
  loadBattleMeta();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectStylesAndDom);
  else injectStylesAndDom();
})();
