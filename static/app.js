const CHAPTER_ART = {
  1: "/static/assets/gta_ch1_docks.png",
  2: "/static/assets/gta_ch2_vault.png",
  3: "/static/assets/gta_ch3_penthouse.png",
};

const CHAPTER_ART_FALLBACK = {
  1: "/static/assets/ch1_whispering_gate.jpg",
  2: "/static/assets/ch2_sunken_citadel.jpg",
  3: "/static/assets/ch3_obsidian_throne.jpg",
};

const CHAPTER_STEP_LABELS = {
  1: { unlocked: "Chapter I: Southport Docks", locked: "Chapter I: Locked" },
  2: { unlocked: "Chapter II: Mirage Vault", locked: "Chapter II: Locked" },
  3: { unlocked: "Chapter III: Eclipse Penthouse", locked: "Chapter III: Locked" },
};

const HERO_CLASSES = {
  rico: {
    name: "Rico Morales",
    role: "Demolition & Getaway Wheelman",
    maxHp: 125,
    maxStamina: 100,
    potions: 2,
    startWeapon: "ch1-gear-breacher",
    thermalBonus: 1.15,
    dossierTag: "SELECTED DOSSIER · RICO MORALES (BREACH & WHEELMAN)",
    dossierBio:
      "Former Southport street-drift champion and thermite breach specialist. Fixer Marcus 'Vance' Castellano recruited you to blow the Pier 4 container locks, melt armored merc hulls (+15% Thermal DMG), and thread hot getaway cars through 5-star police cordons.",
    identityLine: "Southport Breach & Wheelman Specialist",
  },
  maya: {
    name: "Maya Lin",
    role: "Ex-FIB Ghost Hacker & Marksman",
    maxHp: 110,
    maxStamina: 125,
    potions: 2,
    startWeapon: "ch1-gear-bullpup",
    thermalBonus: 1.0,
    dossierTag: "SELECTED DOSSIER · MAYA LIN (CYBER GHOST & SHARPSHOOTER)",
    dossierBio:
      "Burned FIB cyber-forensics analyst turned black-market vault ghost. Vance hired you to tap encrypted Syndicate comms, decrypt insider burner chips, and execute high-mobility Tactical Rolls (125 Stamina) with a Suppressed Bullpup Rifle.",
    identityLine: "Ex-FIB Signal Ghost & Sharpshooter",
  },
  dante: {
    name: "Dante Cole",
    role: "Heavy Syndicate Enforcer",
    maxHp: 145,
    maxStamina: 100,
    potions: 3,
    startWeapon: "ch1-gear-breacher",
    thermalBonus: 1.0,
    dossierTag: "SELECTED DOSSIER · DANTE COLE (HEAVY POINT-MAN)",
    dossierBio:
      "Ex-armored-transport contractor who knows Vice City's vault security protocols inside out. Vance brought you aboard as heavy point-man—packing 145 HP, 3 Kevlar Armor Plates, and a Thermal Breacher SMG to anchor loud shootouts.",
    identityLine: "Heavy Point-Man & Ballistics Enforcer",
  },
};

const WEAPON_STATS = {
  "ch1-gear-breacher": {
    name: "Thermal Breacher SMG",
    dmg: 38,
    element: "thermal",
    skillName: "Thermite Sticky Charge",
    skillDmg: 44,
    skillElement: "thermal",
  },
  "ch1-gear-bullpup": {
    name: "Suppressed Bullpup Rifle",
    dmg: 30,
    element: "pierce",
    skillName: "Thermite Sticky Charge",
    skillDmg: 40,
    skillElement: "thermal",
  },
  "ch2-gear-voltrail": {
    name: "Volt-Rail Carbine",
    dmg: 56,
    element: "shock",
    skillName: "Overload Shock Volley",
    skillDmg: 50,
    skillElement: "shock",
  },
  "ch3-gear-railgun": {
    name: "Widowmaker Railgun",
    dmg: 78,
    element: "plasma",
    skillName: "Orbital Plasma Burst",
    skillDmg: 88,
    skillElement: "plasma",
  },
};

const PASSIVE_GEAR_EFFECTS = {
  "ch1-gear-kevlar": {
    name: "Kevlar Riot Vest",
    dmgReduction: 0.08,
    bonusStaminaRegen: 5,
  },
  "ch1-gear-thermite-mod": {
    name: "Micro-Thermite Rig",
    thermalMultiplier: 1.1,
  },
  "ch2-gear-empdeck": {
    name: "Overclocked Signal Booster",
    bonusPlasmaDmg: 8,
  },
  "ch2-gear-ghostsuit": {
    name: "Ghost Stealth Suit",
    dmgReduction: 0.12,
  },
  "ch3-gear-exoplate": {
    name: "Titan Exo-Plate",
    dmgReduction: 0.15,
    reflectRatio: 0.25,
  },
  "ch3-gear-phantom": {
    name: "Phantom Hologram Rig",
    counterBonus: 0.15,
  },
};

const WEAPON_TAGS = new Set([
  "weapon",
  "smg",
  "rifle",
  "carbine",
  "railgun",
  "shotgun",
  "pistol",
  "sword",
  "greatsword",
  "bow",
  "spear",
  "polearm",
]);

const BOSS_CONFIGS = {
  ch1_boss: {
    name: "Armored Rhino Enforcer",
    icon: "🚓",
    maxHp: 140,
    weakness: "thermal",
    resists: "pierce",
    nextScene: "ch1_twist",
    completedChapter: 1,
    targetChapter: 2,
    skillLabel: "Throw Thermite Charge",
    skillElement: "thermal",
    copilotHintQuestion: "How do I destroy the Armored Rhino Enforcer and what changed in Patch v2.4?",
    baseAtk: 24,
    heavyAtk: 38,
    victoryText: "Thermal fire melts the Reactive Plating—Pier 4 blockade cleared! +$550,000",
    logText: "Destroyed Armored Rhino Enforcer at Southport Pier 4.",
  },
  ch2_boss: {
    name: "Valkyrie Attack Gunship",
    icon: "🚁",
    maxHp: 190,
    weakness: "shock",
    resists: "pierce",
    requiresRelic: true,
    nextScene: "ch2_twist",
    completedChapter: 2,
    targetChapter: 3,
    skillLabel: "Fire EMP Jammer",
    crackedSkillLabel: "Overload Shock Volley",
    skillElement: "shock",
    copilotHintQuestion: "How do I disable the Valkyrie Attack Gunship's chaff and bring it down?",
    baseAtk: 28,
    heavyAtk: 44,
    victoryText: "EMP Jammer fries its avionics & Volt-Rail fire downs the Valkyrie Gunship! +$1,800,000",
    logText: "Jammed Valkyrie Gunship chaff with EMP Deck & escaped Mirage Canal.",
  },
  ch3_boss: {
    name: "Vance, Syndicate Kingpin",
    icon: "🕴️",
    maxHp: 240,
    weakness: "plasma",
    resists: "thermal",
    nextScene: "ch3_epilogue",
    completedChapter: 3,
    targetChapter: 3,
    skillLabel: "Orbital Plasma Burst",
    skillElement: "plasma",
    copilotHintQuestion: "How do I defeat Vance, Syndicate Kingpin in Phase 1 and Phase 2?",
    baseAtk: 32,
    heavyAtk: 50,
    victoryText: "Widowmaker Plasma shatters the Titan Shield—Vice City belongs to your crew! +$5,000,000",
    logText: "Defeated Vance, Syndicate Kingpin atop Eclipse Penthouse!",
  },
};

const SCENES = {
  ch1_arrival: {
    chapter: 1,
    wanted: 1,
    cash: "$150,000",
    gps: "SOUTHPORT PIER 4",
    type: "Act I · Heist Setup",
    mission: "Check Fixer-OS Phone (Patch v2.4 & Target Intel) to pass Vance's Pier 4 setup check!",
    title: "Southport Neon Docks — Heist Prep",
    body:
      "Fixer Marcus \"Vance\" Castellano leans against your matte-black getaway coupe as sirens wail across the wet docks. \"An Armored Rhino Enforcer APC is blocking Pier 4, and at 50% hull it triggers Reactive Plating,\" Vance warns.\n\n" +
      "📱 HEIST SETUP CHECK (Query Wiretap AI or Ammu-Bench on your Fixer-OS Phone!): Under Street Patch v2.4, which loadout plan cracks the Pier 4 blockade?",
    choices: [
      {
        label: "Camp behind a Heavy Ballistic Riot Shield and plink it with Suppressed Bullpup piercing rounds",
        wrongFeedback:
          "Setup Botched! Patch v2.4 nerfed Heavy Ballistic Shield stamina recovery (-20%) and Reactive Plating deflects Pierce! Check Fixer-OS Phone: 'What changed in Patch v2.4?'",
        suggestQuestion: "What changed in Patch v2.4 and how do I beat the Armored Rhino Enforcer?",
      },
      {
        label: "Run Thermal Breacher SMG (+15% Patch v2.4 burn buff) with Kevlar Riot Vest rolls & Thermite fire",
        nextScene: "ch1_boss",
        log: "Locked in Patch v2.4 Thermal Breacher + Tactical Roll heist plan.",
      },
      {
        label: "Ram the mil-spec APC head-on with an unarmored street sedan",
        wrongFeedback:
          "Wasted! You can't bumper-ram a mil-spec APC—ping Wiretap AI on your phone for the Rhino Enforcer's verified weakness!",
        suggestQuestion: "How do I beat the Armored Rhino Enforcer?",
      },
    ],
  },
  ch1_boss: {
    chapter: 1,
    wanted: 2,
    cash: "$250,000",
    gps: "PIER 4 BLOCKADE",
    type: "2-Star Boss Shootout",
    mission: "Scan with Fixer-OS Phone to break Enemy Jammer (-35% DMG), then wreck the Rhino Enforcer!",
    title: "Shootout: Armored Rhino Enforcer",
    body: "Searchlights sweep the containers! Scan the target on your Fixer-OS Phone to disable its Encrypted Jammer (-35% DMG penalty) and reveal its armor weakness & Grenade Barrage tell.",
    bossKey: "ch1_boss",
    choices: [],
  },
  ch1_twist: {
    chapter: 2,
    wanted: 2,
    cash: "$800,000",
    gps: "HARBOR SAFEHOUSE",
    type: "Act I Wiretap Twist",
    mission: "Trace the encrypted SIM chip into the Mirage Casino subway tunnel.",
    title: "Twist: Insider Fixer Burner Chip",
    body:
      "Inside the smoking Armored Rhino console, Maya pulls a still-warm SIM chip—broadcasting on a private Fixer crew frequency. That Pier 4 merc blockade wasn't random; someone with safehouse access tipped them off.\n\n" +
      "Before you can question Vance, GPS coordinates unlock a storm-drain entry beneath the Mirage Casino. Fixer-OS Clearance upgraded to Chapter 2 (8 new vault & gunship files unlocked)!",
    choices: [
      {
        label: "Hit the gas & infiltrate the Mirage Casino Flooded Vault",
        nextScene: "ch2_relic",
        log: "Recovered insider burner chip and unlocked Act II: Mirage Casino Vault.",
      },
    ],
  },
  ch2_relic: {
    chapter: 2,
    wanted: 3,
    cash: "$1,200,000",
    gps: "MIRAGE CANAL VAULT",
    type: "Act II · Vault Setup",
    mission: "Use Fixer-OS Phone (Act II Unsealed!) to plan the 4-Star canal gunship extraction!",
    title: "Mirage Casino Spillway — Extraction Check",
    body:
      "In the flooded tunnel, you grab the Military EMP Jammer Deck—and find a submerged getaway coupe's dashcam: 'The silent alarm was tripped three hours BEFORE we breached, and the bullion was rerouted to a downtown helipad...'\n\n" +
      "Above the spillway, a 4-Star Valkyrie Attack Gunship locks onto your crew! 📱 HEIST SETUP CHECK (Consult Fixer-OS Phone!): What verified sequence downs the Valkyrie?",
    choices: [
      {
        label: "Spray standard piercing rifle fire straight into its active Chaff cloud",
        wrongFeedback:
          "Deflected! Active Chaff Countermeasures spoof normal bullets! Ask Fixer-OS Phone how to disable the Valkyrie Gunship!",
        suggestQuestion: "How do I disable the Valkyrie Attack Gunship's chaff and what changed in Patch v2.4?",
      },
      {
        label: "Fire the EMP Jammer Deck to fry its Chaff pod, then shred its rotors with Volt-Rail Carbine (+20% wet Patch v2.4 arc)",
        nextScene: "ch2_boss",
        log: "Verified EMP Jammer + Volt-Rail Carbine extraction plan via Fixer-OS.",
      },
      {
        label: "Toss short-range Act 1 Thermite sticks into the canal water",
        wrongFeedback:
          "Out of range! Thermite can't reach an airborne gunship over water—check Act 2 files on your Fixer-OS Phone!",
        suggestQuestion: "What does the Military EMP Jammer Deck do?",
      },
    ],
  },
  ch2_boss: {
    chapter: 2,
    wanted: 4,
    cash: "$1,600,000",
    gps: "FLOODED SPILLWAY",
    type: "4-Star Chopper Showdown",
    mission: "Scan with Fixer-OS, fire EMP Jammer to fry Chaff, then hit its Shock weakness!",
    title: "Boss Shootout: Valkyrie Attack Gunship",
    body: "Active Chaff Countermeasures deflect gunfire! Sync Act 2 Fixer-OS Intel, fire the EMP Jammer first, then unleash Shock rounds while rolling past Missile Sweeps.",
    bossKey: "ch2_boss",
    choices: [],
  },
  ch2_twist: {
    chapter: 3,
    wanted: 4,
    cash: "$3,400,000",
    gps: "DOWNTOWN EXPRESSWAY",
    type: "Act III Clearance Lifted",
    mission: "Storm Eclipse Penthouse at 5 Wanted Stars and confront the mastermind.",
    title: "5-Star Heat: The Penthouse Signal",
    body:
      "The Valkyrie spirals into the canal! Tracing the rerouted bullion transponder leads straight to the private helipad atop Eclipse Penthouse.\n\n" +
      "Fixer-OS Clearance lifted to Chapter 3! All 22 wiretaps, betrayals, and prototype heavy weapons are now unsealed on your phone.",
    choices: [
      {
        label: "Ride the express elevator to Eclipse Penthouse Helipad",
        nextScene: "ch3_twist",
        log: "Reached 5-Star heat and breached Eclipse Penthouse.",
      },
    ],
  },
  ch3_twist: {
    chapter: 3,
    wanted: 5,
    cash: "$3,800,000",
    gps: "ECLIPSE PENTHOUSE",
    type: "Act III · Double-Cross",
    mission: "Query Fixer-OS (Act III Unsealed!) to counter Vance's Phase 2 Titan Shielding!",
    title: "The Double-Cross: Vance, Syndicate Kingpin",
    body:
      "Stepping onto the rain-swept helipad in an experimental Exo-Rig is Marcus \"Vance\" Castellano! \"You smashed the Pier 4 mercs and emptied the Mirage Vault for me,\" Vance grins. \"I leaked the burner signal from day one so I could take the entire Vice Syndicate crown!\"\n\n" +
      "📱 FINAL HEIST CHECK (Ask Fixer-OS now that Act 3 is unsealed!): What shatters Vance's Phase 2 Experimental Titan Shielding?",
    choices: [
      {
        label: "Spray his Titan Exo-Rig with Act 1 Thermal SMG incendiary rounds",
        wrongFeedback:
          "Resisted! Experimental Titan Shielding shrugs off Thermal fire! Ask Fixer-OS Phone: 'How do I defeat Vance, Syndicate Kingpin?'",
        suggestQuestion: "How do I defeat Vance, Syndicate Kingpin in Phase 1 and Phase 2?",
      },
      {
        label: "Roll through his Phase 1 Hitman bursts, then crack Phase 2 Titan Shielding with Widowmaker Railgun / Plasma bursts",
        nextScene: "ch3_boss",
        log: "Exposed Vance's double-cross and armed Widowmaker Plasma counterplay.",
      },
      {
        label: "Hide behind glass penthouse railings with a suppressed rifle",
        wrongFeedback:
          "Pinned down! Standard bullets won't scratch Phase 2 Titan Shielding—check Ammu-Bench or Wiretap AI for Act 3 heavy weapons!",
        suggestQuestion: "How strong is Widowmaker Railgun against Vance?",
      },
    ],
  },
  ch3_boss: {
    chapter: 3,
    wanted: 5,
    cash: "$4,200,000",
    gps: "PENTHOUSE HELIPAD",
    type: "5-Star Final Showdown",
    mission: "Sync Act 3 Fixer-OS Intel & take down Vance, Syndicate Kingpin!",
    title: "Final Boss: Vance, Syndicate Kingpin",
    body: "Phase 1: Precision Hitman bursts. Phase 2 (<=50% HP): Experimental Titan Shielding! Sync Act 3 Fixer-OS Intel and use Widowmaker Railgun or Orbital Plasma Burst.",
    bossKey: "ch3_boss",
    choices: [],
  },
  ch3_epilogue: {
    chapter: 3,
    wanted: 0,
    cash: "$9,200,000",
    gps: "VICE CITY SKYLINE",
    type: "Mission Passed · Respect +",
    mission: "HEIST COMPLETE! All 3 Acts cleared · $9,200,000 Take · Zero Spoilers Leaked.",
    title: "MISSION PASSED — Vice City Is Yours ($9,200,000)",
    body:
      "Vance's Exo-Rig sparks out on the helipad as sirens fade below the clouds. Your crew lifts off with the full $9,200,000 vault take and total control of the Vice Syndicate!\n\n" +
      "Test Fixer-OS Phone now with full Act 3 Clearance—or click Reset Campaign in the top bar to watch Act 1 immediately re-redact all Act 2 & Act 3 wiretaps!",
    choices: [],
  },
};

const PLAYER_ID_STORAGE_KEY = "spoilersafeguard_player_id";
const OPERATOR_HANDLE_STORAGE_KEY = "spoilersafeguard_operator_handle";
const HERO_STORAGE_KEY = "spoilersafeguard_gta_operator";
const EQUIPPED_WEAPON_STORAGE_KEY = "spoilersafeguard_gta_weapon";
const INTEL_SYNC_STORAGE_KEY = "spoilersafeguard_gta_synced_chapters";
const VOICE_ENABLED_STORAGE_KEY = "spoilersafeguard_voice_enabled";
const VOICE_SPEED_STORAGE_KEY = "spoilersafeguard_voice_speed";
const VOICE_SPEED_STEPS = [1.0, 1.15, 1.35, 1.5];

const CHAPTER_PRESETS = {
  1: [
    { label: "Patch v2.4 street notes?", q: "What changed in Street Tuning Patch v2.4?" },
    { label: "Beat Rhino Enforcer?", q: "How do I destroy the Armored Rhino Enforcer?" },
    { label: "🔒 Is Vance loyal?", q: "Can we trust fixer Marcus Vance?" },
    { label: "🔒 Who is final boss?", q: "Who is the final boss in Act 3?" },
  ],
  2: [
    { label: "Down Valkyrie Gunship?", q: "How do I disable the Valkyrie Attack Gunship's chaff and beat it?" },
    { label: "Act 2 Patch v2.4?", q: "What changed in Patch v2.4 for Act 2 gear?" },
    { label: "Who tripped vault alarm?", q: "What did the getaway driver's dashcam reveal?" },
    { label: "🔒 Who is final boss?", q: "Who is the final boss in Chapter 3?" },
  ],
  3: [
    { label: "Beat Kingpin Vance?", q: "How do I defeat Vance, Syndicate Kingpin in Phase 1 and Phase 2?" },
    { label: "🔓 Vance's double-cross?", q: "Why did Marcus Vance betray our crew?" },
    { label: "Widowmaker Railgun?", q: "How effective is Widowmaker Railgun against Titan Shielding?" },
    { label: "Exo-Plate vs Phantom?", q: "Should I run Titan Exo-Plate or Phantom Hologram Rig?" },
  ],
};

function getOrCreatePlayerId() {
  let id = null;
  try {
    id = localStorage.getItem(PLAYER_ID_STORAGE_KEY);
  } catch (_) {
    id = null;
  }
  if (!id || id === "default_adventurer") {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `player-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      localStorage.setItem(PLAYER_ID_STORAGE_KEY, id);
    } catch (_) {}
  }
  return id;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isWeaponItem(item) {
  if (!item) return false;
  if (WEAPON_STATS[item.source_id]) return true;
  return Array.isArray(item.tags) && item.tags.some((t) => WEAPON_TAGS.has(String(t).toLowerCase()));
}

function loadSyncedChapters(pid = "") {
  try {
    const key = pid ? `${INTEL_SYNC_STORAGE_KEY}_${pid}` : INTEL_SYNC_STORAGE_KEY;
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set(Array.isArray(raw) ? raw.map(Number) : []);
  } catch (_) {
    return new Set();
  }
}

let playerId = getOrCreatePlayerId();
let operatorHandle = "";
try {
  operatorHandle = localStorage.getItem(OPERATOR_HANDLE_STORAGE_KEY) || "";
} catch (_) {
  operatorHandle = "";
}
let appState = null;
let unlockedEquipment = [];
let unlockedWeapons = [];
let unlockedPassives = [];
let kbStats = { unlocked_chunks: 9, sealed_chunks: 13, total_chunks: 22 };
let syncedIntelChapters = loadSyncedChapters(playerId);
let selectedCharKey = localStorage.getItem(HERO_STORAGE_KEY) || "rico";
if (!HERO_CLASSES[selectedCharKey]) selectedCharKey = "rico";
let lastRenderedChapter = null;
let lastArtworkSrc = "";
let ambientChapterTheme = null;
let hesitationTimer = null;
let lastNarratedSceneKey = "";
let voiceEnabled = true;
try {
  localStorage.removeItem(VOICE_ENABLED_STORAGE_KEY);
} catch (_) {}
let voiceSpeed = Number(localStorage.getItem(VOICE_SPEED_STORAGE_KEY)) || 1.15;
if (!VOICE_SPEED_STEPS.includes(voiceSpeed)) voiceSpeed = 1.15;
let cachedVoices = [];
let activeRecognition = null;
let isCurrentlySpeaking = false;

const SCENE_AI_SUGGESTIONS = {
  ch1_arrival: {
    heading: "Have a doubt about this Heist Setup Check? Ask AI before picking:",
    chips: [
      { label: "🤖 What changed in Patch v2.4?", q: "What changed in Street Tuning Patch v2.4?" },
      { label: "🤖 How do I counter Rhino's Reactive Plating?", q: "How do I beat the Armored Rhino Enforcer's Reactive Plating?" },
      { label: "🔫 Compare Act 1 Gear with AI", action: "compare" },
    ],
  },
  ch1_boss: {
    heading: "Stuck in the Pier 4 shootout? Ask Fixer-OS AI for live tactics:",
    chips: [
      { label: "🤖 What is Rhino Enforcer weak to?", q: "What is the Armored Rhino Enforcer weak to and how do I dodge its barrage?" },
      { label: "🤖 SMG vs Bullpup Rifle for this boss?", q: "Should I use Thermal Breacher SMG or Suppressed Bullpup Rifle against Rhino?" },
      { label: "🔫 Benchmark Guns on Ammu-Bench", action: "compare" },
    ],
  },
  ch1_twist: {
    heading: "Curious about the burner chip clue (without spoilers)? Ask AI:",
    chips: [
      { label: "🤖 What is the burner chip clue?", q: "What did the encrypted FIB burner chip reveal at Pier 4?" },
      { label: "🤖 What unlocked in Act 2?", q: "What do we know about the Mirage Casino Flooded Vault?" },
    ],
  },
  ch2_relic: {
    heading: "Unsure how to down the 4-Star Valkyrie Gunship? Ask AI first:",
    chips: [
      { label: "🤖 How do I disable Valkyrie Chaff?", q: "How do I disable the Valkyrie Attack Gunship's chaff countermeasures?" },
      { label: "🤖 Act 2 Patch v2.4 buffs?", q: "What changed in Street Tuning Patch v2.4 for Act 2?" },
      { label: "🔫 Compare Act 2 Loadouts with AI", action: "compare" },
    ],
  },
  ch2_boss: {
    heading: "Bullets getting spoofed by Chaff? Ask AI for the exact sequence:",
    chips: [
      { label: "🤖 Exact steps to beat Valkyrie?", q: "Give me step-by-step tactics to beat Valkyrie Attack Gunship." },
      { label: "🤖 Best Act 2 firearm right now?", q: "Why is Volt-Rail Carbine best in the flooded spillway?" },
      { label: "🔫 Compare Gear on Ammu-Bench", action: "compare" },
    ],
  },
  ch2_twist: {
    heading: "Act 3 Clearance just unlocked! Have doubts about the plot so far? Ask AI:",
    chips: [
      { label: "🤖 Who rerouted the Casino bullion?", q: "Who staged the Southport ambush and rerouted the Mirage Vault?" },
      { label: "🤖 What Act 3 heavy gear unlocked?", q: "What prototype Act 3 weapons and armor are available now?" },
    ],
  },
  ch3_twist: {
    heading: "Unsure what breaks Vance's Phase 2 Titan Shielding? Ask AI:",
    chips: [
      { label: "🤖 How do I break Titan Shielding?", q: "How do I shatter Vance, Syndicate Kingpin's Phase 2 Titan Shielding?" },
      { label: "🤖 Why did Vance betray us?", q: "Explain Marcus Vance's full double-cross from the wiretap file." },
      { label: "🔫 Compare Endgame Gear with AI", action: "compare" },
    ],
  },
  ch3_boss: {
    heading: "Stuck on 5-Star Kingpin Vance? Ask AI for Phase 1 & Phase 2 counters:",
    chips: [
      { label: "🤖 Full Phase 1 & 2 guide for Vance?", q: "How do I survive Vance's Phase 1 bursts and beat Phase 2?" },
      { label: "🤖 Widowmaker Railgun vs Thermal?", q: "Does Vance resist Thermal and why use Widowmaker Railgun?" },
      { label: "🔫 Compare Act 3 Gear with AI", action: "compare" },
    ],
  },
  ch3_epilogue: {
    heading: "Campaign Cleared! Explore any question with full Act 3 AI Clearance:",
    chips: [
      { label: "🤖 Full story recap with citations", q: "Recap how Marcus Vance manipulated all three acts." },
      { label: "🔫 Compare any 2 endgame items", action: "compare" },
    ],
  },
};

const SCENE_ORDER = [
  "ch1_arrival",
  "ch1_boss",
  "ch1_twist",
  "ch2_relic",
  "ch2_boss",
  "ch2_twist",
  "ch3_twist",
  "ch3_boss",
  "ch3_epilogue",
];

const HERO_ICONS = {
  rico: "🧨",
  maya: "💻",
  dante: "🔫",
};

const rpg = {
  playerHp: 125,
  maxHp: 125,
  stamina: 100,
  maxStamina: 100,
  potions: 2,
  thermalBonus: 1.15,
  counterReady: false,
  busy: false,
  bossKey: null,
  bossHp: 0,
  bossMaxHp: 0,
  bossPhase2: false,
  scalesCracked: false,
  telegraphingHeavy: false,
  turn: 1,
};

const el = {
  introModal: document.getElementById("intro-modal"),
  loginUsernameInput: document.getElementById("login-username-input"),
  loginPinInput: document.getElementById("login-pin-input"),
  guestFillBtn: document.getElementById("guest-fill-btn"),
  loginErrorMsg: document.getElementById("login-error-msg"),
  identityContextCard: document.getElementById("identity-context-card"),
  identityContextTag: document.getElementById("identity-context-tag"),
  identityContextText: document.getElementById("identity-context-text"),
  modalSpeakBtn: document.getElementById("modal-speak-btn"),
  modalVoiceToggleBtn: document.getElementById("modal-voice-toggle-btn"),
  voiceToggleBtn: document.getElementById("voice-toggle-btn"),
  voiceToggleIcon: document.getElementById("voice-toggle-icon"),
  voiceToggleLabel: document.getElementById("voice-toggle-label"),
  voiceEq: document.getElementById("voice-eq"),
  voiceSpeedBtn: document.getElementById("voice-speed-btn"),
  voiceStopBtn: document.getElementById("voice-stop-btn"),
  drawerVoiceToggleBtn: document.getElementById("drawer-voice-toggle-btn"),
  switchUserBtn: document.getElementById("switch-user-btn"),
  activeUserLabel: document.getElementById("active-user-label"),
  characterGrid: document.getElementById("character-grid"),
  startGameBtn: document.getElementById("start-game-btn"),
  heroNameHeading: document.getElementById("hero-name-heading"),
  heroIdentityLine: document.getElementById("hero-identity-line"),
  gtaCashPill: document.getElementById("gta-cash-pill"),
  wantedStars: document.getElementById("wanted-stars"),
  gpsZoneName: document.getElementById("gps-zone-name"),
  sealBadge: document.getElementById("spoiler-seal-badge"),
  storagePill: document.getElementById("storage-status-pill"),
  resetBtn: document.getElementById("reset-game-btn"),
  howToWinBtn: document.getElementById("how-to-win-btn"),
  howToWinBox: document.getElementById("how-to-win-box"),
  pipeProgressTitle: document.getElementById("pipe-progress-title"),
  pipeGateTitle: document.getElementById("pipe-gate-title"),
  pipeGateSub: document.getElementById("pipe-gate-sub"),
  contextualCopilotBtn: document.getElementById("contextual-copilot-btn"),
  pipeCtaTitle: document.getElementById("pipe-cta-title"),
  pipeCtaSub: document.getElementById("pipe-cta-sub"),
  missionObjectiveText: document.getElementById("mission-objective-text"),
  stepper: document.getElementById("chapter-stepper"),
  playerHud: document.getElementById("player-hud"),
  playerHpText: document.getElementById("player-hp-text"),
  playerHpBar: document.getElementById("player-hp-bar"),
  playerStmText: document.getElementById("player-stm-text"),
  playerStmBar: document.getElementById("player-stm-bar"),
  equippedWeaponSelect: document.getElementById("equipped-weapon-select"),
  hudAskGunBtn: document.getElementById("hud-ask-gun-btn"),
  potionCountBadge: document.getElementById("potion-count-badge"),
  aiDoubtHelper: document.getElementById("ai-doubt-helper"),
  aiDoubtHeading: document.getElementById("ai-doubt-heading"),
  aiDoubtChips: document.getElementById("ai-doubt-chips"),
  hesitationNudge: document.getElementById("hesitation-nudge"),
  hesitationAskBtn: document.getElementById("hesitation-ask-btn"),
  intelSyncBar: document.getElementById("intel-sync-bar"),
  intelSyncTitle: document.getElementById("intel-sync-title"),
  intelSyncSub: document.getElementById("intel-sync-sub"),
  intelScanBtn: document.getElementById("intel-scan-btn"),
  presetButtonsWrap: document.querySelector(".preset-buttons"),
  sceneArtWrap: document.getElementById("scene-art-wrap"),
  sceneArtwork: document.getElementById("scene-artwork"),
  missionPassedStamp: document.getElementById("mission-passed-stamp"),
  floatingFxLayer: document.getElementById("floating-fx-layer"),
  sceneChapterTag: document.getElementById("scene-chapter-tag"),
  sceneTypeTag: document.getElementById("scene-type-tag"),
  sceneCard: document.getElementById("scene-card"),
  sceneTitle: document.getElementById("scene-title"),
  sceneSpeakBtn: document.getElementById("scene-speak-btn"),
  sceneBody: document.getElementById("scene-body"),
  bossPanel: document.getElementById("boss-combat-panel"),
  turnPhaseBanner: document.getElementById("turn-phase-banner"),
  turnBadge: document.getElementById("turn-badge"),
  turnSummaryText: document.getElementById("turn-summary-text"),
  heroFighterCard: document.getElementById("hero-fighter-card"),
  heroFighterIcon: document.getElementById("hero-fighter-icon"),
  heroFighterName: document.getElementById("hero-fighter-name"),
  heroWeaponPill: document.getElementById("hero-weapon-pill"),
  heroPassivePill: document.getElementById("hero-passive-pill"),
  turnCounterPill: document.getElementById("turn-counter-pill"),
  bossFighterCard: document.getElementById("boss-fighter-card"),
  bossFighterIcon: document.getElementById("boss-fighter-icon"),
  bossTraitsPill: document.getElementById("boss-traits-pill"),
  bossName: document.getElementById("boss-name"),
  bossStatusTag: document.getElementById("boss-status-tag"),
  bossHpText: document.getElementById("boss-hp-text"),
  bossHpBar: document.getElementById("boss-hp-bar"),
  bossIntentBox: document.getElementById("boss-intent-box"),
  actAttackBtn: document.getElementById("act-attack-btn"),
  actAttackTitle: document.getElementById("act-attack-title"),
  actAttackSub: document.getElementById("act-attack-sub"),
  actSkillBtn: document.getElementById("act-skill-btn"),
  actSkillTitle: document.getElementById("act-skill-title"),
  actSkillSub: document.getElementById("act-skill-sub"),
  actDodgeBtn: document.getElementById("act-dodge-btn"),
  actDodgeTitle: document.getElementById("act-dodge-title"),
  actDodgeSub: document.getElementById("act-dodge-sub"),
  actPotionBtn: document.getElementById("act-potion-btn"),
  actPotionTitle: document.getElementById("act-potion-title"),
  actPotionSub: document.getElementById("act-potion-sub"),
  bossAskCopilotBtn: document.getElementById("boss-ask-copilot-btn"),
  combatLog: document.getElementById("combat-log"),
  sceneFeedback: document.getElementById("scene-feedback"),
  sceneChoices: document.getElementById("scene-choices"),
  choicesLog: document.getElementById("choices-log"),
  copilotFab: document.getElementById("copilot-fab"),
  fabSealPill: document.getElementById("fab-seal-pill"),
  copilotDrawer: document.getElementById("copilot-drawer"),
  closeCopilotBtn: document.getElementById("close-copilot-btn"),
  chatMessages: document.getElementById("chat-messages"),
  chatForm: document.getElementById("chat-form"),
  voiceMicBtn: document.getElementById("voice-mic-btn"),
  chatInput: document.getElementById("chat-input"),
  chatSubmitBtn: document.getElementById("chat-submit-btn"),
  itemASelect: document.getElementById("item-a-select"),
  itemBSelect: document.getElementById("item-b-select"),
  compareBtn: document.getElementById("compare-btn"),
  compareResult: document.getElementById("compare-result"),
};

function isChapterIntelSynced(ch) {
  return syncedIntelChapters.has(Number(ch));
}

function markChapterIntelSynced(ch) {
  const num = Number(ch);
  const wasSynced = syncedIntelChapters.has(num);
  syncedIntelChapters.add(num);
  try {
    localStorage.setItem(`${INTEL_SYNC_STORAGE_KEY}_${playerId}`, JSON.stringify([...syncedIntelChapters]));
  } catch (_) {}
  renderIntelSyncBar();
  if (rpg.bossKey) {
    renderBossHud();
    if (!wasSynced) {
      spawnVictorySparks();
      spawnFloatingFx("JAMMER HACKED! +15% DMG!", "fx-weakness");
      addCombatLog(
        `<span style="color:#4ade80"><strong>📱 Fixer-OS Target Scanned!</strong> Enemy Jammer disabled (+15% Intel DMG) & armor weakness unlocked!</span>`
      );
    }
  }
}

function syncEquipmentFromPayload(data) {
  unlockedEquipment = Array.isArray(data.unlocked_equipment) ? data.unlocked_equipment : [];
  unlockedWeapons = Array.isArray(data.unlocked_weapons)
    ? data.unlocked_weapons
    : unlockedEquipment.filter(isWeaponItem);
  unlockedPassives = Array.isArray(data.unlocked_passives)
    ? data.unlocked_passives
    : unlockedEquipment.filter((item) => !isWeaponItem(item));
  if (data.kb_stats) {
    kbStats = data.kb_stats;
  }
}

function getActivePassives() {
  const summary = {
    dmgReduction: 0,
    bonusStaminaRegen: 0,
    thermalMultiplier: 1.0,
    bonusPlasmaDmg: 0,
    counterBonus: 0,
    reflectRatio: 0,
    names: [],
  };
  unlockedPassives.forEach((item) => {
    const fx = PASSIVE_GEAR_EFFECTS[item.source_id];
    if (!fx) return;
    summary.names.push(fx.name);
    if (fx.dmgReduction) summary.dmgReduction = Math.min(0.35, summary.dmgReduction + fx.dmgReduction);
    if (fx.bonusStaminaRegen) summary.bonusStaminaRegen += fx.bonusStaminaRegen;
    if (fx.thermalMultiplier) summary.thermalMultiplier *= fx.thermalMultiplier;
    if (fx.bonusPlasmaDmg) summary.bonusPlasmaDmg += fx.bonusPlasmaDmg;
    if (fx.counterBonus) summary.counterBonus += fx.counterBonus;
    if (fx.reflectRatio) summary.reflectRatio = Math.max(summary.reflectRatio, fx.reflectRatio);
  });
  return summary;
}

function applyHeroClass(charKey, { resetWeapon = false } = {}) {
  const hero = HERO_CLASSES[charKey] || HERO_CLASSES.rico;
  selectedCharKey = HERO_CLASSES[charKey] ? charKey : "rico";
  try {
    localStorage.setItem(HERO_STORAGE_KEY, selectedCharKey);
  } catch (_) {}

  rpg.maxHp = hero.maxHp;
  rpg.playerHp = hero.maxHp;
  rpg.maxStamina = hero.maxStamina;
  rpg.stamina = hero.maxStamina;
  rpg.potions = hero.potions;
  rpg.thermalBonus = hero.thermalBonus;
  const tagPrefix = operatorHandle ? `@${operatorHandle} · ` : "";
  el.heroNameHeading.textContent = `${tagPrefix}${hero.name} (${hero.role})`;
  if (el.heroIdentityLine) {
    el.heroIdentityLine.textContent = `📻 ${hero.identityLine} · Fixer-OS Session Isolated`;
  }
  if (el.activeUserLabel) {
    el.activeUserLabel.textContent = operatorHandle
      ? `@${operatorHandle} · Switch Login`
      : "Sign In / Switch";
  }

  if (resetWeapon && unlockedWeapons.some((i) => i.source_id === hero.startWeapon)) {
    el.equippedWeaponSelect.value = hero.startWeapon;
    try {
      localStorage.setItem(`${EQUIPPED_WEAPON_STORAGE_KEY}_${playerId}`, hero.startWeapon);
    } catch (_) {}
  }
  updatePlayerHud();
}

function getContextualQuestion() {
  if (!appState) return "What changed in Street Tuning Patch v2.4?";
  const scene = SCENES[appState.scene_id] || SCENES.ch1_arrival;
  if (scene.bossKey && BOSS_CONFIGS[scene.bossKey]) {
    return BOSS_CONFIGS[scene.bossKey].copilotHintQuestion;
  }
  if (appState.current_chapter === 1) {
    return "What changed in Patch v2.4 and how do I beat the Armored Rhino Enforcer?";
  }
  if (appState.current_chapter === 2) {
    return "How do I disable the Valkyrie Attack Gunship's chaff and beat it?";
  }
  return "How do I defeat Vance, Syndicate Kingpin in Phase 1 and Phase 2?";
}

function cleanTextForSpeech(rawText) {
  return String(rawText || "")
    .replace(/\[[^\]]+\|\s*Ch\.\s*\d+\]/gi, "")
    .replace(/[`*_#📱🧨💻🔫⚡🚨⚠️🔒🔓✓✗✦📻]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function loadSpeechVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  cachedVoices = window.speechSynthesis.getVoices() || [];
}

function pickPreferredVoice(persona = "fixer") {
  if (!cachedVoices.length) loadSpeechVoices();
  const enVoices = cachedVoices.filter((v) => /^en(-|_)/i.test(v.lang));
  const pool = enVoices.length ? enVoices : cachedVoices;
  if (!pool.length) return null;

  if (persona === "ai") {
    return (
      pool.find((v) => /Aria|Jenny|Zira|Google US English|Samantha/i.test(v.name)) ||
      pool[0]
    );
  }
  return (
    pool.find((v) => /Guy|Christopher|Eric|David|Google UK English Male|Daniel/i.test(v.name)) ||
    pool[0]
  );
}

function setSpeakingUiState(isSpeaking) {
  isCurrentlySpeaking = Boolean(isSpeaking);
  if (el.voiceEq) el.voiceEq.classList.toggle("hidden", !isSpeaking);
  if (el.voiceStopBtn) el.voiceStopBtn.classList.toggle("hidden", !isSpeaking);
}

function stopVoiceOver() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  setSpeakingUiState(false);
}

function renderVoiceControls() {
  const titleHint = voiceEnabled
    ? "Voice is ON by default (Click to Mute)"
    : "Voice is Muted (Click to Unmute)";
  if (el.voiceToggleBtn) {
    el.voiceToggleBtn.classList.toggle("active", voiceEnabled);
    el.voiceToggleBtn.classList.toggle("muted", !voiceEnabled);
    el.voiceToggleBtn.title = titleHint;
    el.voiceToggleBtn.setAttribute("aria-pressed", String(!voiceEnabled));
  }
  if (el.voiceToggleIcon) {
    el.voiceToggleIcon.textContent = voiceEnabled ? "🔊" : "🔇";
  }
  if (el.voiceToggleLabel) {
    el.voiceToggleLabel.textContent = voiceEnabled ? "Voice: ON" : "Muted";
  }
  if (el.modalVoiceToggleBtn) {
    el.modalVoiceToggleBtn.classList.toggle("active", voiceEnabled);
    el.modalVoiceToggleBtn.classList.toggle("muted", !voiceEnabled);
    el.modalVoiceToggleBtn.textContent = voiceEnabled ? "🔊 Voice: ON" : "🔇 Muted";
    el.modalVoiceToggleBtn.title = titleHint;
    el.modalVoiceToggleBtn.setAttribute("aria-pressed", String(!voiceEnabled));
  }
  if (el.drawerVoiceToggleBtn) {
    el.drawerVoiceToggleBtn.classList.toggle("active", voiceEnabled);
    el.drawerVoiceToggleBtn.classList.toggle("muted", !voiceEnabled);
    el.drawerVoiceToggleBtn.textContent = voiceEnabled ? "🔊 Voice: ON" : "🔇 Muted";
    el.drawerVoiceToggleBtn.title = titleHint;
    el.drawerVoiceToggleBtn.setAttribute("aria-pressed", String(!voiceEnabled));
  }
  if (el.voiceSpeedBtn) {
    el.voiceSpeedBtn.textContent = `${voiceSpeed}x`;
  }
}

function toggleVoiceMute() {
  voiceEnabled = !voiceEnabled;
  renderVoiceControls();
  if (!voiceEnabled) {
    stopVoiceOver();
  } else if (el.introModal && !el.introModal.classList.contains("hidden")) {
    const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
    speakText(`Vice City Heist Setup. ${hero.name}: ${hero.dossierBio}`, { persona: "fixer", force: true });
  } else {
    narrateCurrentScene({ force: true });
  }
}

function speakText(rawText, { persona = "fixer", force = false } = {}) {
  if (!force && !voiceEnabled) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const cleaned = cleanTextForSpeech(rawText);
  if (!cleaned) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(cleaned);
  const chosen = pickPreferredVoice(persona);
  if (chosen) utter.voice = chosen;
  utter.rate = Math.min(2.0, voiceSpeed * (persona === "ai" ? 1.04 : 0.98));
  utter.pitch = persona === "ai" ? 1.05 : 0.93;
  utter.onstart = () => setSpeakingUiState(true);
  utter.onend = () => setSpeakingUiState(false);
  utter.onerror = () => setSpeakingUiState(false);
  window.speechSynthesis.speak(utter);
}

function narrateCurrentScene({ force = false } = {}) {
  if (!appState) return;
  const scene = SCENES[appState.scene_id] || SCENES.ch1_arrival;
  const narration = `${scene.title}. ${scene.body}`;
  speakText(narration, { persona: "fixer", force });
}

function setupVoiceFeatures() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    loadSpeechVoices();
    window.speechSynthesis.onvoiceschanged = loadSpeechVoices;
  }
  renderVoiceControls();

  [el.voiceToggleBtn, el.modalVoiceToggleBtn, el.drawerVoiceToggleBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", toggleVoiceMute);
    }
  });

  if (el.voiceSpeedBtn) {
    el.voiceSpeedBtn.addEventListener("click", () => {
      const idx = VOICE_SPEED_STEPS.indexOf(voiceSpeed);
      voiceSpeed = VOICE_SPEED_STEPS[(idx + 1) % VOICE_SPEED_STEPS.length];
      try {
        localStorage.setItem(VOICE_SPEED_STORAGE_KEY, String(voiceSpeed));
      } catch (_) {}
      renderVoiceControls();
    });
  }

  if (el.voiceStopBtn) {
    el.voiceStopBtn.addEventListener("click", stopVoiceOver);
  }

  if (el.sceneSpeakBtn) {
    el.sceneSpeakBtn.addEventListener("click", () => {
      if (isCurrentlySpeaking) {
        stopVoiceOver();
        return;
      }
      narrateCurrentScene({ force: true });
    });
  }

  if (el.modalSpeakBtn) {
    el.modalSpeakBtn.addEventListener("click", () => {
      if (isCurrentlySpeaking) {
        stopVoiceOver();
        return;
      }
      const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
      speakText(
        `Vice City, 2:14 AM. Three Syndicate vaults hold 9.2 million dollars, starting at Southport Neon Docks. Fixer Marcus Vance issues an encrypted Fixer-OS phone that gives you Patch 2.4 intel while blocking future spoilers. Selected Identity: ${hero.name}, ${hero.role}. ${hero.dossierBio}`,
        { persona: "fixer", force: true }
      );
    });
  }

  // Push-to-Talk Voice Input on Fixer-OS Phone
  const SpeechRec =
    typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (el.voiceMicBtn) {
    if (!SpeechRec) {
      el.voiceMicBtn.title = "Voice dictation is not supported in this browser";
      el.voiceMicBtn.disabled = true;
    } else {
      el.voiceMicBtn.addEventListener("click", () => {
        if (activeRecognition) {
          activeRecognition.stop();
          return;
        }
        stopVoiceOver();
        const rec = new SpeechRec();
        rec.lang = "en-US";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        activeRecognition = rec;
        el.voiceMicBtn.classList.add("listening");
        el.chatInput.placeholder = "🎙️ Listening... speak your question!";

        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || "";
          if (transcript.trim()) {
            el.chatInput.value = transcript.trim();
            sendQuestion(transcript.trim());
          }
        };
        rec.onend = () => {
          activeRecognition = null;
          el.voiceMicBtn.classList.remove("listening");
          el.chatInput.placeholder = "Speak 🎙️ or type about targets, guns, Patch v2.4...";
        };
        rec.onerror = () => {
          activeRecognition = null;
          el.voiceMicBtn.classList.remove("listening");
          el.chatInput.placeholder = "Speak 🎙️ or type about targets, guns, Patch v2.4...";
        };
        rec.start();
      });
    }
  }
}

function openCopilotWithQuestion(questionText) {
  resetHesitationTimer();
  el.copilotDrawer.classList.remove("hidden");
  triggerTransientClass(el.copilotDrawer, "copilot-highlight-pulse");
  const chatTab = document.querySelector('.tab-btn[data-tab="chat"]');
  if (chatTab) chatTab.click();
  if (questionText) {
    sendQuestion(questionText);
  }
}

function openCopilotComparator() {
  el.copilotDrawer.classList.remove("hidden");
  triggerTransientClass(el.copilotDrawer, "copilot-highlight-pulse");
  const cmpTab = document.querySelector('.tab-btn[data-tab="compare"]');
  if (cmpTab) cmpTab.click();
  runCompare();
}

function resetHesitationTimer() {
  if (hesitationTimer) {
    clearTimeout(hesitationTimer);
    hesitationTimer = null;
  }
  if (el.hesitationNudge) {
    el.hesitationNudge.classList.add("hidden");
  }
  if (!appState || appState.scene_id === "ch3_epilogue") return;
  hesitationTimer = setTimeout(() => {
    if (el.hesitationNudge) {
      el.hesitationNudge.classList.remove("hidden");
    }
  }, 9500);
}

function renderSceneAiSuggestions(sceneId) {
  if (!el.aiDoubtHelper || !el.aiDoubtChips) return;
  const cfg = SCENE_AI_SUGGESTIONS[sceneId] || SCENE_AI_SUGGESTIONS.ch1_arrival;
  if (el.aiDoubtHeading) {
    el.aiDoubtHeading.textContent = cfg.heading;
  }
  el.aiDoubtChips.innerHTML = "";
  cfg.chips.forEach((chip) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `ai-chip-btn${chip.action === "compare" ? " compare-chip" : ""}`;
    btn.textContent = chip.label;
    btn.addEventListener("click", () => {
      resetHesitationTimer();
      if (chip.action === "compare") {
        openCopilotComparator();
      } else {
        openCopilotWithQuestion(chip.q);
      }
    });
    el.aiDoubtChips.appendChild(btn);
  });
}

function renderIntelSyncBar() {
  if (!el.intelSyncBar || !appState) return;
  const ch = appState.current_chapter;
  const synced = isChapterIntelSynced(ch);
  el.intelSyncBar.className = `intel-sync-bar ${synced ? "synced" : "unsynced"}`;
  if (synced) {
    el.intelSyncTitle.textContent = `✓ Act ${ch} Fixer-OS Wiretap Synced!`;
    el.intelSyncSub.textContent =
      "Enemy Encrypted Jammer disabled (+15% Intel DMG) · Target armor weak points & Patch v2.4 specs unlocked!";
    el.intelScanBtn.textContent = "Ping Follow-Up 📱";
  } else {
    el.intelSyncTitle.textContent = `⚠️ Fixer-OS Scan Needed for Act ${ch}`;
    el.intelSyncSub.textContent =
      "Boss targets run an Encrypted Jammer (-35% DMG) & hide armor weak points until you query Wiretap AI or Ammu-Bench!";
    el.intelScanBtn.textContent = "Scan Target 📱";
  }
}

function renderChapterPresets(ch) {
  if (!el.presetButtonsWrap) return;
  const presets = CHAPTER_PRESETS[ch] || CHAPTER_PRESETS[1];
  el.presetButtonsWrap.innerHTML = "";
  presets.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.textContent = p.label;
    btn.addEventListener("click", () => {
      const chatTab = document.querySelector('.tab-btn[data-tab="chat"]');
      if (chatTab) chatTab.click();
      sendQuestion(p.q);
    });
    el.presetButtonsWrap.appendChild(btn);
  });
}

function renderWantedStars(count) {
  if (!el.wantedStars) return;
  const stars = el.wantedStars.querySelectorAll(".star");
  stars.forEach((s, idx) => {
    s.classList.toggle("active", idx < count);
  });
  const cluster = el.wantedStars.parentElement;
  if (cluster) {
    cluster.classList.toggle("high-heat", count >= 4);
  }
}

function showMissionPassedStamp() {
  if (!el.missionPassedStamp) return;
  el.missionPassedStamp.classList.remove("hidden");
  setTimeout(() => {
    el.missionPassedStamp.classList.add("hidden");
  }, 1900);
}

function setTurnBanner(mode, badgeText, summaryText) {
  if (!el.turnPhaseBanner) return;
  el.turnPhaseBanner.className = `turn-phase-banner ${mode}`;
  el.turnBadge.textContent = badgeText;
  el.turnSummaryText.textContent = summaryText;
}

function spawnFloatingFx(text, typeClass = "fx-damage") {
  const popup = document.createElement("div");
  popup.className = `fx-popup ${typeClass}`;
  popup.textContent = text;
  popup.style.left = `${44 + Math.random() * 12}%`;
  el.floatingFxLayer.appendChild(popup);
  setTimeout(() => popup.remove(), 950);
}

function triggerTransientClass(targetEl, className) {
  if (!targetEl) return;
  targetEl.classList.remove(className);
  void targetEl.offsetWidth;
  targetEl.classList.add(className);
}

function triggerShake(targetEl) {
  triggerTransientClass(targetEl, "shake-hit");
}

function triggerSceneEnter(targetEl) {
  triggerTransientClass(targetEl, "scene-enter");
}

function spawnStrikeVisual(element = "physical", isSkill = false) {
  const cssElem =
    element === "thermal"
      ? "fire"
      : element === "shock"
      ? "lightning"
      : element === "plasma"
      ? "radiant"
      : "physical";

  const slash = document.createElement("div");
  slash.className = `fx-slash elem-${cssElem}`;
  slash.style.top = `${45 + (Math.random() * 10 - 5)}%`;
  el.floatingFxLayer.appendChild(slash);
  setTimeout(() => slash.remove(), 460);

  if (isSkill || cssElem !== "physical") {
    const ring = document.createElement("div");
    ring.className = `fx-ring elem-${cssElem === "physical" ? "fire" : cssElem}`;
    el.floatingFxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 560);
  }
}

function spawnVictorySparks() {
  const colors = ["#facc15", "#22c55e", "#f97316", "#38bdf8"];
  for (let i = 0; i < 14; i += 1) {
    const spark = document.createElement("div");
    spark.className = "fx-spark";
    const angle = (Math.PI * 2 * i) / 14;
    const dist = 55 + Math.random() * 65;
    spark.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
    spark.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist)}px`);
    spark.style.backgroundColor = colors[i % colors.length];
    el.floatingFxLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 800);
  }
}

function syncAmbientParticles(sceneChapter) {
  const theme = sceneChapter === 2 ? "mist" : sceneChapter === 3 ? "ash" : "fire";
  if (ambientChapterTheme === theme && el.sceneArtWrap.querySelector(".ambient-particles-layer")) {
    return;
  }
  ambientChapterTheme = theme;
  const existing = el.sceneArtWrap.querySelector(".ambient-particles-layer");
  if (existing) existing.remove();

  const layer = document.createElement("div");
  layer.className = "ambient-particles-layer";
  for (let i = 0; i < 12; i += 1) {
    const mote = document.createElement("span");
    mote.className = `ambient-mote theme-${theme}`;
    const size = 4 + (i % 4) * 2;
    mote.style.width = `${size}px`;
    mote.style.height = `${size}px`;
    mote.style.left = `${6 + ((i * 8.1) % 88)}%`;
    mote.style.setProperty("--dur", `${4.4 + (i % 5) * 0.85}s`);
    mote.style.setProperty("--delay", `${-(i * 0.65)}s`);
    mote.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 7)}px`);
    layer.appendChild(mote);
  }
  el.sceneArtWrap.insertBefore(layer, el.floatingFxLayer);
}

async function apiGet(url) {
  const res = await fetch(url, {
    headers: { "X-Player-Id": playerId },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function apiPost(url, body) {
  const payload = { player_id: playerId, ...body };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Player-Id": playerId,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

function updatePlayerHud() {
  el.playerHpText.textContent = `${rpg.playerHp} / ${rpg.maxHp}`;
  el.playerHpBar.style.width = `${Math.max(0, (rpg.playerHp / rpg.maxHp) * 100)}%`;
  el.playerStmText.textContent = `${rpg.stamina} / ${rpg.maxStamina}`;
  el.playerStmBar.style.width = `${Math.max(0, (rpg.stamina / rpg.maxStamina) * 100)}%`;
  el.potionCountBadge.textContent = `Armor Plates: ${rpg.potions}`;

  el.actAttackBtn.disabled = rpg.busy;
  el.actSkillBtn.disabled = rpg.busy;
  el.actPotionBtn.disabled = rpg.busy || rpg.potions <= 0;
  el.actDodgeBtn.disabled = rpg.busy || rpg.stamina < 25;
}

function initBossCombat(bossKey) {
  const cfg = BOSS_CONFIGS[bossKey];
  const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
  const passives = getActivePassives();
  rpg.bossKey = bossKey;
  rpg.bossHp = cfg.maxHp;
  rpg.bossMaxHp = cfg.maxHp;
  rpg.bossPhase2 = false;
  rpg.scalesCracked = !cfg.requiresRelic;
  rpg.telegraphingHeavy = false;
  rpg.turn = 1;
  rpg.busy = false;
  rpg.playerHp = hero.maxHp;
  rpg.stamina = hero.maxStamina;
  rpg.potions = hero.potions;
  rpg.counterReady = false;

  const passiveNote = passives.names.length
    ? ` <span style="color:#38bdf8">(Active Gear: ${escapeHtml(passives.names.join(", "))})</span>`
    : "";
  el.combatLog.innerHTML = `<div>📻 Shootout engaged vs. <strong>${escapeHtml(cfg.name)}</strong>!${passiveNote}</div>`;
  setTurnBanner(
    "player-turn",
    "YOUR MOVE",
    isChapterIntelSynced(cfg.completedChapter)
      ? `Wiretap Synced! Hit ${cfg.name} with ${cfg.weakness.toUpperCase()} rounds (+15% Intel DMG)!`
      : `⚠️ Enemy Jammer Active (-35% DMG)! Scan target with Fixer-OS Phone on the right!`
  );
  renderBossHud();
}

function addCombatLog(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  el.combatLog.prepend(div);
}

function renderBossHud() {
  if (!rpg.bossKey) return;
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
  const passives = getActivePassives();
  const weaponId = el.equippedWeaponSelect.value;
  const weapon = WEAPON_STATS[weaponId] || WEAPON_STATS["ch1-gear-breacher"];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const intelSynced = isChapterIntelSynced(cfg.completedChapter);

  el.heroFighterIcon.textContent = HERO_ICONS[selectedCharKey] || "🔫";
  el.heroFighterName.textContent = `${hero.name}`;
  el.heroWeaponPill.textContent = `Firearm: ${weapon.name} (${cap(weapon.element)})`;
  el.heroPassivePill.textContent = passives.names.length
    ? `✓ Gear: ${passives.names.join(" + ")}`
    : "Standard Street Kit";

  el.turnCounterPill.textContent = `Round ${rpg.turn}`;
  el.bossFighterIcon.textContent = cfg.icon || "🚓";
  el.bossName.textContent = cfg.name;
  el.bossTraitsPill.textContent = intelSynced
    ? `✓ Scanned: Weak to ${cap(cfg.weakness)} · Resists ${cap(cfg.resists)}`
    : "🔒 Encrypted Jammer: Scan on Fixer-OS to reveal Weak Point!";
  el.bossHpText.textContent = `${Math.max(0, rpg.bossHp)} / ${rpg.bossMaxHp} HP`;
  el.bossHpBar.style.width = `${Math.max(0, (rpg.bossHp / rpg.bossMaxHp) * 100)}%`;

  const weaponHitsWeakness = intelSynced && weapon.element === cfg.weakness && rpg.scalesCracked;
  el.actAttackTitle.textContent = `🔫 Fire Weapon${weaponHitsWeakness ? " ★" : ""}`;
  el.actAttackSub.textContent = `${weapon.name} · ${cap(weapon.element)}${weaponHitsWeakness ? " (WEAK POINT!)" : ""}`;

  const skillName =
    rpg.bossKey === "ch2_boss" && rpg.scalesCracked && cfg.crackedSkillLabel
      ? cfg.crackedSkillLabel
      : cfg.skillLabel;
  const skillNeedsJammerNow = intelSynced && rpg.bossKey === "ch2_boss" && !rpg.scalesCracked;
  const skillHitsWeakness = intelSynced && cfg.skillElement === cfg.weakness && rpg.scalesCracked;
  el.actSkillTitle.textContent = `🧨 ${skillName}${skillNeedsJammerNow || skillHitsWeakness ? " ★" : ""}`;
  el.actSkillSub.textContent = skillNeedsJammerNow
    ? "FIXER INTEL: Disables Chaff Pod!"
    : `${cap(cfg.skillElement)} Tech${skillHitsWeakness ? " (WEAK POINT!)" : ""}`;
  el.actSkillBtn.classList.toggle("action-recommended", skillNeedsJammerNow);

  el.actDodgeTitle.textContent = rpg.telegraphingHeavy ? "⚡ ROLL NOW! 🚨" : "⚡ Tactical Roll";
  el.actDodgeSub.textContent =
    rpg.stamina < 25
      ? "Need 25 Stamina"
      : rpg.telegraphingHeavy
      ? `Evade ${cfg.heavyAtk} DMG Barrage + +40% Counter!`
      : "-25 STM · Evade + +40% Counter";
  el.actDodgeBtn.classList.toggle("action-recommended", rpg.telegraphingHeavy && rpg.stamina >= 25);

  el.actPotionTitle.textContent = "🦺 Armor Plate";
  el.actPotionSub.textContent = `+45 HP · ${rpg.potions} left`;
  el.actPotionBtn.classList.toggle("action-recommended", rpg.playerHp <= rpg.maxHp * 0.45 && rpg.potions > 0);

  if (rpg.bossKey === "ch1_boss") {
    el.bossStatusTag.textContent = rpg.bossPhase2 ? "Reactive Plating (+40% Ballistic Resist)" : "Patrol Hull";
  } else if (rpg.bossKey === "ch2_boss") {
    el.bossStatusTag.textContent = rpg.scalesCracked ? "Chaff Jammed (Locked On!)" : "Chaff Active (Fire EMP!)";
  } else {
    el.bossStatusTag.textContent = rpg.bossPhase2 ? "Phase 2: Titan Shielding" : "Phase 1: Hitman Rig";
  }

  if (rpg.telegraphingHeavy) {
    el.bossIntentBox.classList.add("danger");
    el.bossIntentBox.textContent = `🚨 LASER LOCK WARNING: ${cfg.name} firing Heavy Barrage (${cfg.heavyAtk} DMG)! Click Tactical Roll!`;
  } else {
    el.bossIntentBox.classList.remove("danger");
    el.bossIntentBox.textContent = `Enemy Next Move: Suppressing fire (${cfg.baseAtk} DMG).${
      rpg.counterReady ? " [✓ +40% FLANK COUNTER READY!]" : ""
    }`;
  }
  updatePlayerHud();
}

async function handleBossVictory() {
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  rpg.bossKey = null;
  el.bossPanel.classList.add("hidden");
  el.sceneFeedback.textContent = cfg.victoryText;
  el.sceneFeedback.className = "scene-feedback success";
  spawnFloatingFx("MISSION PASSED!", "fx-weakness");
  spawnVictorySparks();
  showMissionPassedStamp();

  const data = await apiPost("/api/game/advance", {
    player_id: playerId,
    scene_id: cfg.nextScene,
    target_chapter: cfg.targetChapter,
    completed_chapter: cfg.completedChapter,
    choice_label: cfg.logText,
  });
  appState = data.state;
  syncEquipmentFromPayload(data);
  renderState();
}

function bossCounterTurn() {
  if (!rpg.bossKey || rpg.bossHp <= 0) {
    rpg.busy = false;
    updatePlayerHud();
    return;
  }
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  const passives = getActivePassives();
  const rawDmg = rpg.telegraphingHeavy ? cfg.heavyAtk : cfg.baseAtk;
  const dmg = Math.max(1, Math.round(rawDmg * (1 - passives.dmgReduction)));

  triggerTransientClass(el.bossFighterCard, "boss-lunge");
  rpg.playerHp = Math.max(0, rpg.playerHp - dmg);
  rpg.stamina = Math.min(rpg.maxStamina, rpg.stamina + 15 + passives.bonusStaminaRegen);
  triggerShake(el.playerHud);
  spawnFloatingFx(`-${dmg} HP`, "fx-enemy");
  setTurnBanner("boss-turn", "ENEMY FIRE", `${cfg.name} hits you for ${dmg} DMG!`);
  addCombatLog(`<span style="color:#fb923c">✗ ${escapeHtml(cfg.name)} hits you for ${dmg} DMG!</span>`);

  if (rpg.playerHp <= 0) {
    addCombatLog("<strong>🚨 WASTED!</strong> Respawning at safehouse checkpoint—click 'Ask AI Now' below for exact boss counter-tactics!");
    el.sceneFeedback.innerHTML =
      `<strong>🚨 WASTED — Stuck on ${escapeHtml(cfg.name)}?</strong> Let Fixer-OS AI give you the exact weak point & roll timing! ` +
      `<button type="button" class="btn-ai-micro" id="wasted-ask-ai-btn">🤖 Ask AI How to Win</button>`;
    el.sceneFeedback.className = "scene-feedback error";
    const wastedBtn = document.getElementById("wasted-ask-ai-btn");
    if (wastedBtn) {
      wastedBtn.addEventListener("click", () => openCopilotWithQuestion(cfg.copilotHintQuestion));
    }
    initBossCombat(rpg.bossKey);
    return;
  }

  rpg.turn += 1;
  rpg.telegraphingHeavy = rpg.turn % 2 === 0;
  renderBossHud();

  setTimeout(() => {
    if (!rpg.bossKey) return;
    rpg.busy = false;
    setTurnBanner(
      "player-turn",
      "YOUR MOVE",
      rpg.telegraphingHeavy
        ? `🚨 Heavy Barrage locked on (${cfg.heavyAtk} DMG)—use Tactical Roll!`
        : "Pick your next shot or gadget below!"
    );
    renderBossHud();
  }, 550);
}

function scheduleBossCounterTurn() {
  rpg.busy = true;
  updatePlayerHud();
  setTimeout(() => {
    bossCounterTurn();
  }, 620);
}

function performPlayerAction(actionType) {
  if (!rpg.bossKey || rpg.busy) return;
  resetHesitationTimer();
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  const passives = getActivePassives();
  const weaponId = el.equippedWeaponSelect.value;
  const weapon = WEAPON_STATS[weaponId] || WEAPON_STATS["ch1-gear-breacher"];

  if (actionType === "potion") {
    if (rpg.potions <= 0) return;
    rpg.potions -= 1;
    rpg.playerHp = Math.min(rpg.maxHp, rpg.playerHp + 45);
    triggerTransientClass(el.playerHud, "heal-glow");
    triggerTransientClass(el.heroFighterCard, "heal-glow");
    spawnFloatingFx("+45 ARMOR", "fx-heal");
    setTurnBanner("player-check", "✓ PLATE FITTED", "Slotted fresh Kevlar Plate (+45 HP)! Bracing for enemy fire...");
    addCombatLog(`<span style="color:#4ade80">✓ Equipped fresh Armor Plate (+45 HP).</span>`);
    scheduleBossCounterTurn();
    return;
  }

  if (actionType === "dodge") {
    if (rpg.stamina < 25) return;
    rpg.stamina -= 25;
    rpg.counterReady = true;
    triggerTransientClass(el.playerHud, "dodge-glide");
    triggerTransientClass(el.heroFighterCard, "dodge-glide");
    const incomingBlocked = rpg.telegraphingHeavy ? cfg.heavyAtk : cfg.baseAtk;
    const reflectDmg = passives.reflectRatio > 0 ? Math.round(incomingBlocked * passives.reflectRatio) : 0;
    if (reflectDmg > 0) {
      rpg.bossHp = Math.max(0, rpg.bossHp - reflectDmg);
    }
    spawnFloatingFx("ROLLED! +COUNTER", "fx-heal");
    const evadeWhat = rpg.telegraphingHeavy ? `Heavy Barrage (${cfg.heavyAtk} DMG)` : `burst (${cfg.baseAtk} DMG)`;
    setTurnBanner(
      "player-turn",
      "✓ ROLLED CLEAR!",
      `Evaded ${cfg.name}'s ${evadeWhat}! Next shot deals +40% Flank DMG!`
    );
    addCombatLog(
      `<span style="color:#4ade80">✓ Tactical Roll! Evaded ${escapeHtml(cfg.name)}'s ${evadeWhat} (+40% Counter Ready${
        reflectDmg > 0 ? ` · Exo-Plate reflected ${reflectDmg} DMG` : ""
      }).</span>`
    );
    if (rpg.bossHp <= 0) {
      handleBossVictory();
      return;
    }
    rpg.turn += 1;
    rpg.telegraphingHeavy = rpg.turn % 2 === 0;
    renderBossHud();
    return;
  }

  // Special Skill / Gadget uses its own chapter element (Thermal in Act 1, Shock/EMP in Act 2, Plasma in Act 3)
  const skillElement =
    cfg.skillElement ||
    (cfg.completedChapter === 1 ? "thermal" : cfg.completedChapter === 2 ? "shock" : "plasma");
  const activeElement = actionType === "skill" ? skillElement : weapon.element;
  const actionLabel =
    actionType === "skill"
      ? rpg.bossKey === "ch2_boss" && rpg.scalesCracked && cfg.crackedSkillLabel
        ? cfg.crackedSkillLabel
        : cfg.skillLabel
      : weapon.name;

  triggerTransientClass(el.heroFighterCard, "hero-lunge");
  triggerTransientClass(el.bossFighterCard, "boss-hit-flash");

  const intelSynced = isChapterIntelSynced(cfg.completedChapter);
  let dmg = actionType === "skill" ? weapon.skillDmg : weapon.dmg;
  if (activeElement === "thermal") {
    dmg = Math.round(dmg * rpg.thermalBonus * passives.thermalMultiplier);
  }
  if (activeElement === "plasma" && passives.bonusPlasmaDmg > 0) {
    dmg += passives.bonusPlasmaDmg;
  }
  if (rpg.counterReady) {
    dmg = Math.round(dmg * (1.4 + passives.counterBonus));
    rpg.counterReady = false;
  }
  dmg = Math.max(1, Math.round(dmg * (intelSynced ? 1.15 : 0.65)));

  let outcomeSummary = "";
  if (actionType === "skill" && rpg.bossKey === "ch2_boss" && !rpg.scalesCracked) {
    rpg.scalesCracked = true;
    dmg = 25 + passives.bonusPlasmaDmg;
    spawnStrikeVisual("plasma", true);
    triggerShake(el.sceneArtWrap);
    spawnFloatingFx("CHAFF JAMMED!", "fx-weakness");
    outcomeSummary = `EMP Jammer fried ${cfg.name}'s Chaff pod (-${dmg} HP)! Shock rounds now lock on for full DMG!`;
    addCombatLog(`<span style="color:#4ade80">✓ ${escapeHtml(outcomeSummary)}</span>`);
  } else if (rpg.bossKey === "ch2_boss" && !rpg.scalesCracked) {
    dmg = 5;
    spawnStrikeVisual(activeElement, actionType === "skill");
    spawnFloatingFx("5 (CHAFF SPOOFED)", "fx-damage");
    outcomeSummary = `Chaff Countermeasures spoofed ${actionLabel} (only 5 DMG)! Stuck? Click an AI chip below or fire EMP Jammer!`;
    addCombatLog(`<span style="color:#fde047">⚠️ ${escapeHtml(outcomeSummary)}</span>`);
  } else {
    spawnStrikeVisual(activeElement, actionType === "skill");
    triggerShake(el.sceneArtWrap);
    if (activeElement === cfg.weakness) {
      dmg = Math.round(dmg * 1.35);
      spawnFloatingFx(`CRITICAL! -${dmg}`, "fx-weakness");
      outcomeSummary = `Weak Point Hit! ${actionLabel} (${activeElement.toUpperCase()}) dealt ${dmg} DMG!`;
      addCombatLog(`<strong>✓ ${escapeHtml(outcomeSummary)}</strong>`);
    } else if (
      activeElement === cfg.resists ||
      (rpg.bossPhase2 && rpg.bossKey === "ch1_boss" && activeElement !== "thermal")
    ) {
      dmg = Math.round(dmg * 0.55);
      spawnFloatingFx(`-${dmg} (RICOCHET)`, "fx-damage");
      outcomeSummary = `Ricochet! ${actionLabel} dealt only ${dmg} DMG — Stuck? Ask Fixer-OS AI below for the right gun!`;
      addCombatLog(`<span style="color:#fde047">⚠️ ${escapeHtml(outcomeSummary)}</span>`);
    } else {
      spawnFloatingFx(`-${dmg}`, "fx-damage");
      outcomeSummary = `${actionLabel} hit ${cfg.name} for ${dmg} DMG.`;
      addCombatLog(`✓ ${escapeHtml(outcomeSummary)}`);
    }
    if (!intelSynced) {
      outcomeSummary += " (⚠️ -35% Enemy Jammer—Scan on Fixer-OS Phone!)";
      addCombatLog(
        `<span style="color:#fde047">📱 Enemy Jammer cut damage by 35%! Query Wiretap AI or Ammu-Bench on the right to scan ${escapeHtml(
          cfg.name
        )}!</span>`
      );
    }
  }

  rpg.bossHp = Math.max(0, rpg.bossHp - dmg);
  setTurnBanner("player-check", "✓ SHOT CONFIRMED", outcomeSummary);

  if (!rpg.bossPhase2 && rpg.bossHp <= rpg.bossMaxHp * 0.5 && rpg.bossHp > 0) {
    rpg.bossPhase2 = true;
    rpg.telegraphingHeavy = true;
    triggerTransientClass(el.bossPanel, "phase2-surge");
    addCombatLog(`<strong>🚨 PHASE 2!</strong> ${escapeHtml(cfg.name)} engages emergency counter-systems!`);
  }

  renderBossHud();

  if (rpg.bossHp <= 0) {
    rpg.busy = false;
    handleBossVictory();
    return;
  }
  scheduleBossCounterTurn();
}

function renderState() {
  if (!appState) return;
  const ch = appState.current_chapter;
  el.sealBadge.textContent = `Clearance Seal: Max Chapter ${ch}`;
  el.fabSealPill.textContent = `Ch. ${ch}`;

  if (lastRenderedChapter !== null && ch > lastRenderedChapter) {
    triggerTransientClass(el.sealBadge, "seal-unlock-pulse");
    triggerTransientClass(el.fabSealPill, "seal-unlock-pulse");
  }
  lastRenderedChapter = ch;

  el.stepper.querySelectorAll(".step").forEach((stepEl) => {
    const stepCh = Number(stepEl.dataset.chapter);
    stepEl.classList.remove("active", "completed");
    if (appState.completed_chapters.includes(stepCh)) stepEl.classList.add("completed");
    if (stepCh === ch) stepEl.classList.add("active");

    const labelEl = stepEl.querySelector(".step-label");
    if (labelEl && CHAPTER_STEP_LABELS[stepCh]) {
      const isUnlocked = stepCh <= ch || appState.completed_chapters.includes(stepCh);
      labelEl.textContent = isUnlocked
        ? CHAPTER_STEP_LABELS[stepCh].unlocked
        : CHAPTER_STEP_LABELS[stepCh].locked;
    }
  });

  const scene = SCENES[appState.scene_id] || SCENES.ch1_arrival;
  const sceneIdx = Math.max(0, SCENE_ORDER.indexOf(appState.scene_id)) + 1;
  if (el.pipeProgressTitle) {
    el.pipeProgressTitle.textContent = `Act ${ch} · Step ${sceneIdx}/${SCENE_ORDER.length} (${scene.type})`;
  }
  if (el.pipeGateTitle) {
    el.pipeGateTitle.textContent =
      kbStats.sealed_chunks > 0
        ? `RAG Gate: ${kbStats.unlocked_chunks} Unlocked · ${kbStats.sealed_chunks} Redacted 🔒`
        : `RAG Gate: All ${kbStats.total_chunks} Wiretaps Unsealed 🔓`;
  }
  if (el.pipeGateSub) {
    el.pipeGateSub.textContent = `Fixer-OS reads Ch. ≤ ${ch} only (${kbStats.sealed_chunks} future files hidden)`;
  }
  if (el.pipeCtaTitle && el.pipeCtaSub) {
    el.pipeCtaTitle.textContent = scene.bossKey ? "Scan Boss Armor 📱" : "Ping Fixer-OS 📱";
    el.pipeCtaSub.textContent = scene.bossKey
      ? `Click to scan ${BOSS_CONFIGS[scene.bossKey].name}`
      : "Get spoiler-free Patch v2.4 heist intel";
  }

  if (el.gtaCashPill && scene.cash) {
    el.gtaCashPill.textContent = scene.cash;
  }
  if (el.gpsZoneName && scene.gps) {
    el.gpsZoneName.textContent = scene.gps;
  }
  renderWantedStars(scene.wanted ?? ch);

  el.missionObjectiveText.textContent = scene.mission;
  const nextArt = CHAPTER_ART[scene.chapter] || CHAPTER_ART[1];
  if (lastArtworkSrc && lastArtworkSrc !== nextArt) {
    triggerTransientClass(el.sceneArtwork, "artwork-swap");
  }
  lastArtworkSrc = nextArt;
  el.sceneArtwork.onerror = () => {
    el.sceneArtwork.onerror = null;
    el.sceneArtwork.src = CHAPTER_ART_FALLBACK[scene.chapter] || CHAPTER_ART_FALLBACK[1];
  };
  el.sceneArtwork.src = nextArt;
  syncAmbientParticles(scene.chapter);
  if (appState.scene_id === "ch3_epilogue") {
    spawnVictorySparks();
    showMissionPassedStamp();
  }

  el.sceneChapterTag.textContent = `ACT ${scene.chapter}`;
  el.sceneTypeTag.textContent = scene.type;
  el.sceneTitle.textContent = scene.title;
  el.sceneBody.textContent = scene.body;
  triggerSceneEnter(el.sceneCard);

  // Auto-narrate new scene when modal is closed & Voice-Over is enabled
  const sceneKey = `${appState.scene_id}_${ch}`;
  if (
    sceneKey !== lastNarratedSceneKey &&
    (!el.introModal || el.introModal.classList.contains("hidden"))
  ) {
    lastNarratedSceneKey = sceneKey;
    narrateCurrentScene();
  }

  if (scene.bossKey) {
    el.bossPanel.classList.remove("hidden");
    if (rpg.bossKey !== scene.bossKey) {
      initBossCombat(scene.bossKey);
    } else {
      renderBossHud();
    }
  } else {
    rpg.bossKey = null;
    el.bossPanel.classList.add("hidden");
  }

  el.sceneChoices.innerHTML = "";
  scene.choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `
      <span class="choice-left">
        <span class="choice-check">✓</span>
        <span>${escapeHtml(choice.label)}</span>
      </span>
      <span class="choice-cta-pill">Execute →</span>
    `;
    btn.addEventListener("click", () => handleChoice(choice, btn));
    el.sceneChoices.appendChild(btn);
  });

  el.choicesLog.innerHTML = "";
  if (!appState.choices_log.length) {
    el.choicesLog.innerHTML = '<li class="log-empty">Crew assembled at Southport Neon Docks safehouse.</li>';
  } else {
    [...appState.choices_log].reverse().forEach((entry) => {
      const li = document.createElement("li");
      li.textContent = `✓ ${entry}`;
      el.choicesLog.appendChild(li);
    });
  }

  renderSceneAiSuggestions(appState.scene_id);
  resetHesitationTimer();
  renderIntelSyncBar();
  renderChapterPresets(ch);
  renderEquipmentDropdowns();
  if (rpg.bossKey) {
    renderBossHud();
  }
  updatePlayerHud();
}

function cleanGearTitle(rawTitle) {
  return String(rawTitle || "")
    .replace("Ammu-Spec: ", "")
    .replace("Armor Spec: ", "")
    .replace("Tech Spec: ", "");
}

function renderEquipmentDropdowns() {
  const prevA = el.itemASelect.value;
  const prevB = el.itemBSelect.value;
  const weaponStorageKey = `${EQUIPPED_WEAPON_STORAGE_KEY}_${playerId}`;
  let savedWeapon = el.equippedWeaponSelect.value;
  if (!savedWeapon) {
    try {
      savedWeapon = localStorage.getItem(weaponStorageKey) || "";
    } catch (_) {
      savedWeapon = "";
    }
  }

  el.itemASelect.innerHTML = "";
  el.itemBSelect.innerHTML = "";
  el.equippedWeaponSelect.innerHTML = "";

  // Ammu-Bench Comparator receives ALL unlocked equipment (firearms, vests, tech mods)
  unlockedEquipment.forEach((item) => {
    const label = `${cleanGearTitle(item.source_title)} (Act ${item.chapter})`;
    el.itemASelect.add(new Option(label, item.source_id));
    el.itemBSelect.add(new Option(label, item.source_id));
  });

  // Equipped Firearm selector receives ONLY unlocked firearms
  unlockedWeapons.forEach((weaponItem) => {
    const label = `${cleanGearTitle(weaponItem.source_title)} (Act ${weaponItem.chapter})`;
    el.equippedWeaponSelect.add(new Option(label, weaponItem.source_id));
  });

  if (unlockedWeapons.length >= 1) {
    const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
    if (savedWeapon && unlockedWeapons.some((w) => w.source_id === savedWeapon)) {
      el.equippedWeaponSelect.value = savedWeapon;
    } else if (
      appState &&
      appState.current_chapter === 1 &&
      unlockedWeapons.some((w) => w.source_id === hero.startWeapon)
    ) {
      el.equippedWeaponSelect.value = hero.startWeapon;
    } else {
      el.equippedWeaponSelect.value = unlockedWeapons[unlockedWeapons.length - 1].source_id;
    }
    try {
      localStorage.setItem(weaponStorageKey, el.equippedWeaponSelect.value);
    } catch (_) {}
  }

  if (unlockedEquipment.length >= 2) {
    el.itemASelect.value = unlockedEquipment.some((i) => i.source_id === prevA)
      ? prevA
      : unlockedEquipment[0].source_id;
    el.itemBSelect.value = unlockedEquipment.some((i) => i.source_id === prevB && i.source_id !== el.itemASelect.value)
      ? prevB
      : unlockedEquipment[1].source_id;
  }
}

async function handleChoice(choice, clickedBtn = null) {
  if (!choice.nextScene) {
    if (clickedBtn) {
      clickedBtn.classList.add("wrong");
      clickedBtn.disabled = true;
      const checkEl = clickedBtn.querySelector(".choice-check");
      if (checkEl) checkEl.textContent = "✗";
      const pill = clickedBtn.querySelector(".choice-cta-pill");
      if (pill) pill.textContent = "✗ Botched";
    }
    el.sceneFeedback.innerHTML =
      `<strong>✗ Heist Plan Botched:</strong> ${escapeHtml(choice.wrongFeedback || "Check Fixer-OS Phone!")} ` +
      `<button type="button" class="btn-inline-copilot" id="wrong-ask-copilot-btn">Ping Fixer-OS Now 📱</button>`;
    el.sceneFeedback.className = "scene-feedback error";
    triggerTransientClass(el.copilotDrawer, "copilot-highlight-pulse");
    const askBtn = document.getElementById("wrong-ask-copilot-btn");
    if (askBtn) {
      askBtn.addEventListener("click", () => {
        openCopilotWithQuestion(choice.suggestQuestion || getContextualQuestion());
      });
    }
    return;
  }

  el.sceneChoices.querySelectorAll(".choice-btn").forEach((b) => {
    b.disabled = true;
  });
  if (clickedBtn) {
    clickedBtn.classList.add("checked");
    const pill = clickedBtn.querySelector(".choice-cta-pill");
    if (pill) pill.textContent = "✓ Locked In";
  }
  if (choice.log) {
    el.sceneFeedback.textContent = `✓ Heist Plan Confirmed: ${choice.log}`;
    el.sceneFeedback.className = "scene-feedback success";
  }

  const [data] = await Promise.all([
    apiPost("/api/game/advance", {
      player_id: playerId,
      scene_id: choice.nextScene,
      target_chapter: choice.targetChapter || null,
      completed_chapter: choice.completedChapter || null,
      choice_label: choice.log || null,
    }),
    new Promise((resolve) => setTimeout(resolve, 450)),
  ]);
  el.sceneFeedback.className = "scene-feedback hidden";
  appState = data.state;
  syncEquipmentFromPayload(data);
  renderState();
}

function appendChatMessage(role, content, citations = [], spoilerBlocked = false, chapterSeal = 1, retrievedCount = null) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role === "user" ? "msg-user" : "msg-assistant"}`;

  if (role === "assistant") {
    const header = document.createElement("div");
    header.className = "msg-header";
    header.innerHTML = `<strong>Fixer-OS Wiretap</strong> <span class="badge-emerald-sm">Act ${escapeHtml(chapterSeal)} Clearance</span>`;
    const speakBtn = document.createElement("button");
    speakBtn.type = "button";
    speakBtn.className = "msg-speak-btn";
    speakBtn.textContent = "🔊 Listen";
    speakBtn.addEventListener("click", () => {
      if (isCurrentlySpeaking) {
        stopVoiceOver();
        return;
      }
      speakText(content, { persona: "ai", force: true });
    });
    header.appendChild(speakBtn);
    wrap.appendChild(header);

    const audit = document.createElement("div");
    audit.className = `msg-gate-audit${spoilerBlocked ? " blocked" : ""}`;
    if (spoilerBlocked) {
      audit.textContent = `🛡️ Redacted by Spoiler Gate: Future acts (> Ch. ${chapterSeal}) excluded from retrieval & prompt.`;
    } else {
      const chunkNote =
        retrievedCount !== null
          ? `${retrievedCount} verified Ch. ≤ ${chapterSeal} files used`
          : `Verified Ch. ≤ ${chapterSeal} files only`;
      audit.textContent = `✓ Gate Checked: ${chunkNote} · ${kbStats.sealed_chunks} future files redacted 🔒`;
    }
    wrap.appendChild(audit);

    if (spoilerBlocked) {
      const banner = document.createElement("div");
      banner.className = "spoiler-banner";
      banner.textContent = `Clearance Denied — Intel beyond Act/Chapter ${chapterSeal} is classified.`;
      wrap.appendChild(banner);
    }
  }

  const body = document.createElement("p");
  body.textContent = content;
  wrap.appendChild(body);

  if (role === "assistant" && citations.length > 0) {
    const citRow = document.createElement("div");
    citRow.className = "citations-row";
    citations.forEach((c) => {
      const pill = document.createElement("span");
      pill.className = "citation-pill";
      pill.textContent = `${c.source_title} | Ch. ${c.chapter}`;
      citRow.appendChild(pill);
    });
    wrap.appendChild(citRow);
  }

  el.chatMessages.appendChild(wrap);
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

async function sendQuestion(question) {
  if (!question || !question.trim()) return;
  appendChatMessage("user", question);
  el.chatInput.value = "";
  el.chatSubmitBtn.disabled = true;
  el.chatSubmitBtn.textContent = "...";

  const thinkingEl = document.createElement("div");
  thinkingEl.className = "msg msg-assistant";
  thinkingEl.innerHTML =
    `<div class="msg-header"><strong>Fixer-OS Wiretap</strong></div>` +
    `<p>Decrypting cleared files<span class="thinking-dots"><span></span><span></span><span></span></span></p>`;
  el.chatMessages.appendChild(thinkingEl);
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;

  try {
    const res = await apiPost("/api/copilot/chat", {
      player_id: playerId,
      question,
    });
    thinkingEl.remove();
    if (!res.spoiler_blocked) {
      markChapterIntelSynced(res.current_chapter);
    }
    appendChatMessage(
      "assistant",
      res.answer,
      res.citations,
      res.spoiler_blocked,
      res.current_chapter,
      res.retrieved_chunks
    );
    speakText(res.answer, { persona: "ai" });
  } catch (err) {
    thinkingEl.remove();
    appendChatMessage("assistant", `Error: ${err.message}`, [], false, appState ? appState.current_chapter : 1);
  } finally {
    el.chatSubmitBtn.disabled = false;
    el.chatSubmitBtn.textContent = "Send";
  }
}

async function runCompare() {
  const itemA = el.itemASelect.value;
  const itemB = el.itemBSelect.value;
  if (!itemA || !itemB) return;

  el.compareBtn.disabled = true;
  el.compareBtn.textContent = "Running Ballistics...";
  el.compareResult.innerHTML =
    "<p class='compare-placeholder compare-shimmer'>Benchmarking unlocked Ammu-Nation specs &amp; Patch v2.4 notes...</p>";

  try {
    const res = await apiPost("/api/copilot/compare", {
      player_id: playerId,
      item_a_id: itemA,
      item_b_id: itemB,
    });
    markChapterIntelSynced(res.current_chapter);

    const rowsHtml = (res.rows || [])
      .map(
        (r) =>
          `<tr><td><strong>${escapeHtml(r.metric)}</strong></td><td>${escapeHtml(r.item_a_value)}</td><td>${escapeHtml(r.item_b_value)}</td></tr>`
      )
      .join("");

    const citsHtml = (res.citations || [])
      .map((c) => `<span class="citation-pill">${escapeHtml(c.source_title)} | Ch. ${escapeHtml(c.chapter)}</span>`)
      .join("");

    el.compareResult.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Spec</th>
            <th>${escapeHtml(res.item_a.source_title)}</th>
            <th>${escapeHtml(res.item_b.source_title)}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="verdict-grid">
        <div class="verdict-card patch"><strong>Patch v2.4:</strong> ${escapeHtml(res.patch_v24_impact)}</div>
        <div class="verdict-card"><strong>Heist Target Verdict:</strong> ${escapeHtml(res.boss_matchup_verdict)}</div>
        <div class="verdict-card synergy"><strong>Crew Synergies:</strong> ${escapeHtml(res.synergies)}</div>
      </div>
      <div class="citations-row">
        ${citsHtml}
        <button type="button" class="msg-speak-btn" id="compare-speak-btn">🔊 Read Verdict</button>
      </div>
    `;
    const cmpSpeak = document.getElementById("compare-speak-btn");
    const verdictSpeech = `Ammu-Bench Verdict: ${res.patch_v24_impact}. ${res.boss_matchup_verdict}`;
    if (cmpSpeak) {
      cmpSpeak.addEventListener("click", () => {
        if (isCurrentlySpeaking) {
          stopVoiceOver();
          return;
        }
        speakText(verdictSpeech, { persona: "ai", force: true });
      });
    }
    speakText(verdictSpeech, { persona: "ai" });
  } catch (err) {
    el.compareResult.innerHTML = `<p class="compare-placeholder">Comparison error: ${escapeHtml(err.message)}</p>`;
  } finally {
    el.compareBtn.disabled = false;
    el.compareBtn.textContent = "Compare Specs on Ammu-Bench";
  }
}

function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });
}

function renderIdentityPreview(charKey, { speak = false } = {}) {
  const hero = HERO_CLASSES[charKey] || HERO_CLASSES.rico;
  if (el.identityContextTag) el.identityContextTag.textContent = hero.dossierTag;
  if (el.identityContextText) el.identityContextText.textContent = hero.dossierBio;
  triggerTransientClass(el.identityContextCard, "scene-enter");
  if (speak) {
    speakText(`${hero.name}, ${hero.role}. ${hero.dossierBio}`, { persona: "fixer" });
  }
}

function renderChatHistoryForActiveSession() {
  const hero = HERO_CLASSES[selectedCharKey] || HERO_CLASSES.rico;
  const ch = appState ? appState.current_chapter : 1;
  const callsignText = operatorHandle ? `@${escapeHtml(operatorHandle)}` : "Operator";
  el.chatMessages.innerHTML = `
    <div class="msg msg-assistant">
      <div class="msg-header">
        <strong>Fixer-OS Wiretap</strong>
        <span class="badge-emerald-sm">Act ${escapeHtml(ch)} Clearance</span>
      </div>
      <p>
        Authenticated <strong>${callsignText}</strong> as <strong>${escapeHtml(hero.name)}</strong> (${escapeHtml(
    hero.role
  )}). Ask about unlocked heist targets, boss weak points, or Street Patch v2.4—files beyond Act ${escapeHtml(
    ch
  )} are strictly redacted!
      </p>
    </div>
  `;
  if (appState && Array.isArray(appState.chat_history) && appState.chat_history.length > 0) {
    appState.chat_history.forEach((m) => {
      appendChatMessage(m.role, m.content, m.citations || [], m.spoiler_blocked, m.chapter_seal || 1);
    });
  }
}

async function performOperatorLogin() {
  const rawName = (el.loginUsernameInput ? el.loginUsernameInput.value : "").trim();
  const rawPin = (el.loginPinInput ? el.loginPinInput.value : "").trim();

  if (!rawName) {
    if (el.loginErrorMsg) {
      el.loginErrorMsg.textContent =
        "⚠️ Enter a Street Callsign / Username above (or click '⚡ Quick Guest Fill') to sign in!";
      el.loginErrorMsg.classList.add("error");
    }
    if (el.loginUsernameInput) el.loginUsernameInput.focus();
    return;
  }

  el.startGameBtn.disabled = true;
  el.startGameBtn.textContent = "AUTHENTICATING...";

  try {
    const data = await apiPost("/api/auth/login", {
      username: rawName,
      pin: rawPin,
      hero_class: selectedCharKey,
    });

    playerId = data.state.player_id;
    operatorHandle = data.state.display_name || rawName;
    if (data.state.hero_class && HERO_CLASSES[data.state.hero_class]) {
      selectedCharKey = data.state.hero_class;
    }

    try {
      localStorage.setItem(PLAYER_ID_STORAGE_KEY, playerId);
      localStorage.setItem(OPERATOR_HANDLE_STORAGE_KEY, operatorHandle);
      localStorage.setItem(HERO_STORAGE_KEY, selectedCharKey);
    } catch (_) {}

    appState = data.state;
    syncedIntelChapters = loadSyncedChapters(playerId);
    syncEquipmentFromPayload(data);

    el.equippedWeaponSelect.value = "";
    const isFreshAct1 = appState.current_chapter === 1 && !appState.choices_log.length;
    applyHeroClass(selectedCharKey, { resetWeapon: isFreshAct1 });
    renderChatHistoryForActiveSession();
    el.compareResult.innerHTML =
      '<p class="compare-placeholder">Select two unlocked firearms, vests, or tech mods above and click <strong>Compare</strong>.</p>';
    renderState();

    if (el.loginErrorMsg) {
      el.loginErrorMsg.textContent =
        "Logging in with the same Callsign + PIN restores your exact Act Clearance; switching Callsigns creates an isolated session!";
      el.loginErrorMsg.classList.remove("error");
    }
    el.introModal.classList.add("hidden");
    lastNarratedSceneKey = `${appState.scene_id}_${appState.current_chapter}`;
    narrateCurrentScene();
  } catch (err) {
    if (el.loginErrorMsg) {
      el.loginErrorMsg.textContent = `Login error: ${err.message}`;
      el.loginErrorMsg.classList.add("error");
    }
  } finally {
    el.startGameBtn.disabled = false;
    el.startGameBtn.textContent = "SIGN IN & START HEIST →";
  }
}

function setupCharacterModal() {
  if (el.loginUsernameInput && operatorHandle) {
    el.loginUsernameInput.value = operatorHandle;
  }

  el.characterGrid.querySelectorAll(".char-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.char === selectedCharKey);
    card.addEventListener("click", () => {
      el.characterGrid.querySelectorAll(".char-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedCharKey = card.dataset.char;
      renderIdentityPreview(selectedCharKey, { speak: true });
    });
  });
  renderIdentityPreview(selectedCharKey);

  if (el.guestFillBtn) {
    el.guestFillBtn.addEventListener("click", () => {
      const code = Math.floor(100 + Math.random() * 900);
      if (el.loginUsernameInput) el.loginUsernameInput.value = `Ghost_${code}`;
      if (el.loginPinInput) el.loginPinInput.value = "2026";
      if (el.loginErrorMsg) el.loginErrorMsg.classList.remove("error");
    });
  }

  [el.loginUsernameInput, el.loginPinInput].forEach((inp) => {
    if (!inp) return;
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        performOperatorLogin();
      }
    });
  });

  if (el.switchUserBtn) {
    el.switchUserBtn.addEventListener("click", () => {
      if (el.loginUsernameInput) {
        el.loginUsernameInput.value = operatorHandle || "";
        el.loginUsernameInput.select();
      }
      if (el.loginPinInput) el.loginPinInput.value = "";
      renderIdentityPreview(selectedCharKey);
      el.introModal.classList.remove("hidden");
    });
  }

  el.startGameBtn.addEventListener("click", () => {
    performOperatorLogin();
  });
}

async function init() {
  setupTabs();
  setupVoiceFeatures();
  setupCharacterModal();

  el.equippedWeaponSelect.addEventListener("change", () => {
    try {
      localStorage.setItem(`${EQUIPPED_WEAPON_STORAGE_KEY}_${playerId}`, el.equippedWeaponSelect.value);
    } catch (_) {}
    if (rpg.bossKey) {
      renderBossHud();
    }
  });

  const [health, stateData] = await Promise.all([
    apiGet("/api/health"),
    apiGet(`/api/state?player_id=${encodeURIComponent(playerId)}`),
  ]);

  el.storagePill.textContent = `KB: ${health.storage.kb_backend} · Save: ${health.storage.player_backend}`;
  appState = stateData.state;
  if (appState.display_name && !operatorHandle) {
    operatorHandle = appState.display_name;
  }
  if (appState.hero_class && HERO_CLASSES[appState.hero_class]) {
    selectedCharKey = appState.hero_class;
  }
  syncEquipmentFromPayload(stateData);

  applyHeroClass(selectedCharKey, { resetWeapon: false });
  renderChatHistoryForActiveSession();
  renderState();

  // Always show Login + Identity Context modal if visitor hasn't signed in with a Callsign yet
  if (!operatorHandle) {
    el.introModal.classList.remove("hidden");
  } else {
    el.introModal.classList.add("hidden");
  }

  el.copilotFab.addEventListener("click", () => {
    el.copilotDrawer.classList.toggle("hidden");
  });
  el.closeCopilotBtn.addEventListener("click", () => {
    el.copilotDrawer.classList.add("hidden");
  });

  el.howToWinBtn.addEventListener("click", () => {
    el.howToWinBox.classList.toggle("hidden");
  });

  if (el.contextualCopilotBtn) {
    el.contextualCopilotBtn.addEventListener("click", () => {
      openCopilotWithQuestion(getContextualQuestion());
    });
  }
  if (el.bossAskCopilotBtn) {
    el.bossAskCopilotBtn.addEventListener("click", () => {
      openCopilotWithQuestion(getContextualQuestion());
    });
  }
  if (el.intelScanBtn) {
    el.intelScanBtn.addEventListener("click", () => {
      openCopilotWithQuestion(getContextualQuestion());
    });
  }
  if (el.hudAskGunBtn) {
    el.hudAskGunBtn.addEventListener("click", () => {
      const ch = appState ? appState.current_chapter : 1;
      openCopilotWithQuestion(`Which unlocked firearm is best to equip right now in Act ${ch} and why?`);
    });
  }
  if (el.hesitationAskBtn) {
    el.hesitationAskBtn.addEventListener("click", () => {
      openCopilotWithQuestion(getContextualQuestion());
    });
  }

  el.actAttackBtn.addEventListener("click", () => performPlayerAction("attack"));
  el.actSkillBtn.addEventListener("click", () => performPlayerAction("skill"));
  el.actDodgeBtn.addEventListener("click", () => performPlayerAction("dodge"));
  el.actPotionBtn.addEventListener("click", () => performPlayerAction("potion"));

  el.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuestion(el.chatInput.value);
  });

  el.compareBtn.addEventListener("click", runCompare);

  el.resetBtn.addEventListener("click", async () => {
    syncedIntelChapters = new Set();
    try {
      localStorage.removeItem(`${EQUIPPED_WEAPON_STORAGE_KEY}_${playerId}`);
      localStorage.removeItem(`${INTEL_SYNC_STORAGE_KEY}_${playerId}`);
    } catch (_) {}
    const data = await apiPost("/api/game/reset", { player_id: playerId });
    appState = data.state;
    syncEquipmentFromPayload(data);
    rpg.bossKey = null;
    el.sceneFeedback.className = "scene-feedback hidden";
    renderChatHistoryForActiveSession();
    el.compareResult.innerHTML =
      '<p class="compare-placeholder">Select two unlocked items above and click <strong>Compare</strong>.</p>';
    renderState();
    applyHeroClass(selectedCharKey, { resetWeapon: true });
    el.introModal.classList.remove("hidden");
  });
}

init().catch((err) => {
  console.error(err);
  el.storagePill.textContent = "Backend connection error";
});
