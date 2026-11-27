const CHAPTER_ART = {
  1: "/static/assets/ch1_whispering_gate.jpg",
  2: "/static/assets/ch2_sunken_citadel.jpg",
  3: "/static/assets/ch3_obsidian_throne.jpg",
};

const WEAPON_STATS = {
  "ch1-gear-emberblade": { name: "Emberblade", dmg: 38, element: "fire", skillName: "Pyromancy Spark", skillDmg: 42 },
  "ch1-gear-longbow": { name: "Scout's Longbow", dmg: 30, element: "pierce", skillName: "Pyromancy Spark", skillDmg: 38 },
  "ch1-gear-oakheart": { name: "Oakheart Buckler", dmg: 22, element: "blunt", skillName: "Shield Bash", skillDmg: 28 },
  "ch1-gear-pyrospark": { name: "Pyromancy Spark", dmg: 34, element: "fire", skillName: "Inferno Burst", skillDmg: 46 },
  "ch2-gear-stormcaller": { name: "Stormcaller Spear", dmg: 56, element: "lightning", skillName: "Sunstone Relic", skillDmg: 35 },
  "ch2-gear-sunstone-amulet": { name: "Sunstone Amulet", dmg: 44, element: "radiant", skillName: "Sunstone Relic", skillDmg: 40 },
  "ch2-gear-tidewarden": { name: "Tidewarden Plate", dmg: 35, element: "blunt", skillName: "Sunstone Relic", skillDmg: 35 },
  "ch3-gear-crownblade": { name: "Aethelgard Crownblade", dmg: 76, element: "radiant", skillName: "Sovereign Cleave", skillDmg: 85 },
  "ch3-gear-obsidian-aegis": { name: "Obsidian Aegis", dmg: 45, element: "blunt", skillName: "Counter-Pulse", skillDmg: 60 },
  "ch3-gear-oathbreaker": { name: "Oathbreaker's Mantle", dmg: 55, element: "slash", skillName: "Ash-Step Crit", skillDmg: 72 },
};

const BOSS_CONFIGS = {
  ch1_boss: {
    name: "Ironbark Golem",
    maxHp: 140,
    weakness: "fire",
    resists: "pierce",
    nextScene: "ch1_twist",
    completedChapter: 1,
    targetChapter: 2,
    skillLabel: "Pyromancy Spark (Fire)",
    baseAtk: 24,
    heavyAtk: 38,
    victoryText: "Direct Fire scorches the Armored Bark—Ironbark Golem shatters!",
    logText: "Defeated Ironbark Golem in turn-based combat.",
  },
  ch2_boss: {
    name: "Abyssal Leviathan",
    maxHp: 190,
    weakness: "lightning",
    resists: "slash",
    requiresRelic: true,
    nextScene: "ch2_twist",
    completedChapter: 2,
    targetChapter: 3,
    skillLabel: "Raise Sunstone Relic",
    baseAtk: 28,
    heavyAtk: 44,
    victoryText: "The Sunstone cracks its scales and Lightning fells the Abyssal Leviathan!",
    logText: "Shattered Leviathan scales with Sunstone Relic & defeated it.",
  },
  ch3_boss: {
    name: "Vance, Herald of Ash",
    maxHp: 240,
    weakness: "radiant",
    resists: "fire",
    nextScene: "ch3_epilogue",
    completedChapter: 3,
    targetChapter: 3,
    skillLabel: "Sovereign Cleave (Radiant)",
    baseAtk: 32,
    heavyAtk: 50,
    victoryText: "Sovereign Cleave shatters the Obsidian Corruption—Aethelgard is saved!",
    logText: "Defeated Vance, Herald of Ash at the Obsidian Throne!",
  },
};

const SCENES = {
  ch1_arrival: {
    chapter: 1,
    type: "Prologue · Briefing",
    mission: "Chapter 1: Secure the Whispering Gate & defeat the Ironbark Golem.",
    title: "You Are Kaelen — Gatewarden of Aethelgard",
    body:
      "You are Kaelen, an Initiate Gatewarden of the Silver Vanguard, sent to the northern frontier after ancient seals cracked beneath the Whispering Gate.\n\n" +
      "Commander Vance greets you by the camp brazier, his silver cloak dusted with frost. \"An Ironbark Golem blocks the inner archway,\" Vance says. \"Check your Patch v2.4 armory notes, equip your best Fire weapon above, and bring it down!\"",
    choices: [
      {
        label: "March to the Inner Archway & Confront Ironbark Golem",
        nextScene: "ch1_boss",
        log: "Kaelen marched to the Whispering Gate archway to face Ironbark Golem.",
      },
    ],
  },
  ch1_boss: {
    chapter: 1,
    type: "Boss Combat",
    mission: "Defeat Ironbark Golem (Weak to Fire; dodge its amber Overhead Slam!).",
    title: "Boss Fight: Ironbark Golem",
    body: "The Ironbark Golem blocks the gate! At 50% HP it activates Armored Bark (+40% physical resistance) and winds up an amber Overhead Slam.",
    bossKey: "ch1_boss",
    choices: [],
  },
  ch1_twist: {
    chapter: 2,
    type: "Chapter 1 Twist",
    mission: "Investigate the Vanguard Sigil & descend into the Sunken Citadel.",
    title: "Twist: A Scorched Vanguard Sigil",
    body:
      "As the Ironbark Golem crumbles, something glints inside its stone core—a scorched Silver Vanguard officer's sigil. An ancient construct couldn't awaken on its own; someone in the Vanguard unlocked it from the inside.\n\n" +
      "Before you can confront Vance, the gate parts to reveal a flooded staircase descending into the Sunken Citadel. Your Spoiler Seal has advanced to Chapter 2!",
    choices: [
      {
        label: "Descend into the Sunken Citadel to uncover the truth",
        nextScene: "ch2_relic",
        log: "Discovered a scorched Vanguard sigil inside the Golem and descended to Ch. 2.",
      },
    ],
  },
  ch2_relic: {
    chapter: 2,
    type: "Twist & Relic Discovery",
    mission: "Claim the Sunstone Relic & confront the Abyssal Leviathan.",
    title: "The Sunstone Relic & Drowned Scout's Journal",
    body:
      "At the flooded shrine, you recover the radiant Sunstone Relic—and beside it, a waterlogged Vanguard scout's journal. Its final entry reads: 'The floodgates were opened BEFORE we arrived. The Sunstone isn't a lantern... it's a vault key.'\n\n" +
      "Suddenly, the dark waters erupt as the Abyssal Leviathan rises!",
    choices: [
      {
        label: "Raise the Sunstone Relic & Enter the Flooded Sanctum",
        nextScene: "ch2_boss",
        log: "Found the drowned scout's journal and claimed the Sunstone Relic.",
      },
    ],
  },
  ch2_boss: {
    chapter: 2,
    type: "Boss Combat",
    mission: "Shatter the Leviathan's scales with the Sunstone Relic, then strike with Lightning!",
    title: "Boss Fight: Abyssal Leviathan",
    body: "Hardened scales deflect normal strikes! Use the Sunstone Relic to shatter its scale barrier, then unleash Lightning.",
    bossKey: "ch2_boss",
    choices: [],
  },
  ch2_twist: {
    chapter: 3,
    type: "Chapter 3 Unlocked",
    mission: "Confront the mastermind behind the Whispering Gate breach.",
    title: "The Obsidian Threshold",
    body:
      "The Leviathan sinks beneath the dark waters. Beyond its sanctum stands an obsidian gate—already unsealed from within.\n\n" +
      "Your Spoiler Seal has lifted to Chapter 3! All lore, twists, and endgame gear are now unlocked.",
    choices: [
      {
        label: "Step through to the Obsidian Throne",
        nextScene: "ch3_twist",
        log: "Unlocked Chapter 3 and approached the Obsidian Throne.",
      },
    ],
  },
  ch3_twist: {
    chapter: 3,
    type: "Major Plot Twist",
    mission: "Defeat Vance, Herald of Ash to save Aethelgard!",
    title: "The Betrayal: Vance, Herald of Ash",
    body:
      "Standing before the Obsidian Throne is Commander Vance—wreathed in ash and shadow. \"You cleared the Golem and brought me the Sunstone,\" Vance laughs coldly. \"I planted the Vanguard sigil at the Whispering Gate and flooded the Citadel to lead you right here!\"",
    choices: [
      {
        label: "Draw the Aethelgard Crownblade & Face Vance, Herald of Ash",
        nextScene: "ch3_boss",
        log: "Uncovered Commander Vance's betrayal at the Obsidian Throne.",
      },
    ],
  },
  ch3_boss: {
    chapter: 3,
    type: "Final Boss Combat",
    mission: "Final Boss: Survive Phase 1 Vanguard combos & break Phase 2 Obsidian Corruption!",
    title: "Final Boss: Vance, Herald of Ash",
    body: "Phase 1: Silver Vanguard swordsmanship. Phase 2 (<=50% HP): Obsidian Corruption! Equip Aethelgard Crownblade or Radiant skills to break his shield.",
    bossKey: "ch3_boss",
    choices: [],
  },
  ch3_epilogue: {
    chapter: 3,
    type: "Victory · Campaign Complete",
    mission: "VICTORY! All 3 Chapters cleared & Spoiler Seal lifted.",
    title: "Victory! Chronicle Complete — Aethelgard Saved",
    body:
      "Vance falls, and the Obsidian Throne crumbles into harmless dust. You—Kaelen, Gatewarden of Aethelgard—have sealed the breach and saved the realm!\n\n" +
      "All 3 Chapters are now unlocked. Re-run the 'Test Spoiler Guardrail' buttons on the right to see how the Co-Pilot now reveals the full truth with Chapter 3 citations!",
    choices: [],
  },
};

let appState = null;
let unlockedEquipment = [];

const rpg = {
  playerHp: 120,
  maxHp: 120,
  stamina: 100,
  maxStamina: 100,
  potions: 2,
  counterReady: false,
  bossKey: null,
  bossHp: 0,
  bossMaxHp: 0,
  bossPhase2: false,
  scalesCracked: false,
  telegraphingHeavy: false,
  turn: 1,
};

const el = {
  sealBadge: document.getElementById("spoiler-seal-badge"),
  storagePill: document.getElementById("storage-status-pill"),
  resetBtn: document.getElementById("reset-game-btn"),
  howToWinBtn: document.getElementById("how-to-win-btn"),
  howToWinBox: document.getElementById("how-to-win-box"),
  missionObjectiveText: document.getElementById("mission-objective-text"),
  stepper: document.getElementById("chapter-stepper"),
  playerHud: document.getElementById("player-hud"),
  playerHpText: document.getElementById("player-hp-text"),
  playerHpBar: document.getElementById("player-hp-bar"),
  playerStmText: document.getElementById("player-stm-text"),
  playerStmBar: document.getElementById("player-stm-bar"),
  equippedWeaponSelect: document.getElementById("equipped-weapon-select"),
  potionCountBadge: document.getElementById("potion-count-badge"),
  sceneArtWrap: document.getElementById("scene-art-wrap"),
  sceneArtwork: document.getElementById("scene-artwork"),
  floatingFxLayer: document.getElementById("floating-fx-layer"),
  sceneChapterTag: document.getElementById("scene-chapter-tag"),
  sceneTypeTag: document.getElementById("scene-type-tag"),
  sceneCard: document.getElementById("scene-card"),
  sceneTitle: document.getElementById("scene-title"),
  sceneBody: document.getElementById("scene-body"),
  bossPanel: document.getElementById("boss-combat-panel"),
  bossName: document.getElementById("boss-name"),
  bossStatusTag: document.getElementById("boss-status-tag"),
  bossHpText: document.getElementById("boss-hp-text"),
  bossHpBar: document.getElementById("boss-hp-bar"),
  bossIntentBox: document.getElementById("boss-intent-box"),
  actAttackBtn: document.getElementById("act-attack-btn"),
  actSkillBtn: document.getElementById("act-skill-btn"),
  actDodgeBtn: document.getElementById("act-dodge-btn"),
  actPotionBtn: document.getElementById("act-potion-btn"),
  combatLog: document.getElementById("combat-log"),
  sceneFeedback: document.getElementById("scene-feedback"),
  sceneChoices: document.getElementById("scene-choices"),
  choicesLog: document.getElementById("choices-log"),
  chatMessages: document.getElementById("chat-messages"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  chatSubmitBtn: document.getElementById("chat-submit-btn"),
  itemASelect: document.getElementById("item-a-select"),
  itemBSelect: document.getElementById("item-b-select"),
  compareBtn: document.getElementById("compare-btn"),
  compareResult: document.getElementById("compare-result"),
};

function spawnFloatingFx(text, typeClass = "fx-damage") {
  const popup = document.createElement("div");
  popup.className = `fx-popup ${typeClass}`;
  popup.textContent = text;
  popup.style.left = `${44 + Math.random() * 12}%`;
  el.floatingFxLayer.appendChild(popup);
  setTimeout(() => popup.remove(), 950);
}

function triggerShake(targetEl) {
  targetEl.classList.remove("shake-hit");
  void targetEl.offsetWidth;
  targetEl.classList.add("shake-hit");
}

function triggerSceneEnter(targetEl) {
  targetEl.classList.remove("scene-enter");
  void targetEl.offsetWidth;
  targetEl.classList.add("scene-enter");
}

async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function apiPost(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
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
  el.potionCountBadge.textContent = `Potions: ${rpg.potions}`;
  el.actPotionBtn.disabled = rpg.potions <= 0;
  el.actDodgeBtn.disabled = rpg.stamina < 25;
}

function initBossCombat(bossKey) {
  const cfg = BOSS_CONFIGS[bossKey];
  rpg.bossKey = bossKey;
  rpg.bossHp = cfg.maxHp;
  rpg.bossMaxHp = cfg.maxHp;
  rpg.bossPhase2 = false;
  rpg.scalesCracked = !cfg.requiresRelic;
  rpg.telegraphingHeavy = false;
  rpg.turn = 1;
  rpg.playerHp = rpg.maxHp;
  rpg.stamina = rpg.maxStamina;
  rpg.potions = 2;
  rpg.counterReady = false;

  el.combatLog.innerHTML = `<div>Encounter started against <strong>${cfg.name}</strong>!</div>`;
  el.actSkillBtn.textContent = cfg.skillLabel;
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
  el.bossName.textContent = cfg.name;
  el.bossHpText.textContent = `${Math.max(0, rpg.bossHp)} / ${rpg.bossMaxHp} HP`;
  el.bossHpBar.style.width = `${Math.max(0, (rpg.bossHp / rpg.bossMaxHp) * 100)}%`;

  if (rpg.bossKey === "ch1_boss") {
    el.bossStatusTag.textContent = rpg.bossPhase2 ? "Armored Bark (+40% Phys Resist)" : "Stone Form";
  } else if (rpg.bossKey === "ch2_boss") {
    el.bossStatusTag.textContent = rpg.scalesCracked ? "Scales Cracked (Vulnerable!)" : "Hardened Scales (Use Sunstone!)";
  } else {
    el.bossStatusTag.textContent = rpg.bossPhase2 ? "Phase 2: Obsidian Corruption" : "Phase 1: Vanguard";
  }

  if (rpg.telegraphingHeavy) {
    el.bossIntentBox.classList.add("danger");
    el.bossIntentBox.textContent = `WARNING: ${cfg.name} is winding up a Heavy Attack (${cfg.heavyAtk} DMG)! Dodge/Parry now!`;
  } else {
    el.bossIntentBox.classList.remove("danger");
    el.bossIntentBox.textContent = `Intent: Standard strike (${cfg.baseAtk} DMG).${rpg.counterReady ? " [COUNTER READY: +40% DMG!]" : ""}`;
  }
  updatePlayerHud();
}

async function handleBossVictory() {
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  rpg.bossKey = null;
  el.bossPanel.classList.add("hidden");
  el.sceneFeedback.textContent = cfg.victoryText;
  el.sceneFeedback.className = "scene-feedback success";
  spawnFloatingFx("VICTORY!", "fx-weakness");

  const data = await apiPost("/api/game/advance", {
    player_id: appState.player_id,
    scene_id: cfg.nextScene,
    target_chapter: cfg.targetChapter,
    completed_chapter: cfg.completedChapter,
    choice_label: cfg.logText,
  });
  appState = data.state;
  unlockedEquipment = data.unlocked_equipment;
  renderState();
}

function bossCounterTurn() {
  if (!rpg.bossKey || rpg.bossHp <= 0) return;
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  const dmg = rpg.telegraphingHeavy ? cfg.heavyAtk : cfg.baseAtk;
  rpg.playerHp = Math.max(0, rpg.playerHp - dmg);
  rpg.stamina = Math.min(rpg.maxStamina, rpg.stamina + 15);
  triggerShake(el.playerHud);
  spawnFloatingFx(`-${dmg} HP`, "fx-enemy");
  addCombatLog(`<span style="color:#ea580c">${cfg.name} hits you for ${dmg} DMG!</span>`);

  if (rpg.playerHp <= 0) {
    addCombatLog("<strong>You fell in battle!</strong> Reviving at camp—ask the SpoilerSafe Co-Pilot for boss tactics!");
    initBossCombat(rpg.bossKey);
    return;
  }

  rpg.turn += 1;
  rpg.telegraphingHeavy = rpg.turn % 2 === 0;
  renderBossHud();
}

function performPlayerAction(actionType) {
  if (!rpg.bossKey) return;
  const cfg = BOSS_CONFIGS[rpg.bossKey];
  const weaponId = el.equippedWeaponSelect.value;
  const weapon = WEAPON_STATS[weaponId] || { name: "Emberblade", dmg: 35, element: "fire", skillDmg: 40 };

  if (actionType === "potion") {
    if (rpg.potions <= 0) return;
    rpg.potions -= 1;
    rpg.playerHp = Math.min(rpg.maxHp, rpg.playerHp + 45);
    spawnFloatingFx("+45 HP", "fx-heal");
    addCombatLog(`<span style="color:#16a34a">Drank Healing Draught (+45 HP).</span>`);
    bossCounterTurn();
    return;
  }

  if (actionType === "dodge") {
    if (rpg.stamina < 25) return;
    rpg.stamina -= 25;
    rpg.counterReady = true;
    spawnFloatingFx("DODGED! +40% NEXT", "fx-heal");
    addCombatLog(`<span style="color:#16a34a">Agile Dodge! Evaded ${cfg.name}'s ${rpg.telegraphingHeavy ? "Heavy Slam" : "strike"} (+40% Counter Ready).</span>`);
    rpg.turn += 1;
    rpg.telegraphingHeavy = rpg.turn % 2 === 0;
    renderBossHud();
    return;
  }

  let dmg = actionType === "skill" ? weapon.skillDmg : weapon.dmg;
  if (rpg.counterReady) {
    dmg = Math.round(dmg * 1.4);
    rpg.counterReady = false;
  }

  if (actionType === "skill" && rpg.bossKey === "ch2_boss" && !rpg.scalesCracked) {
    rpg.scalesCracked = true;
    dmg = 25;
    triggerShake(el.sceneArtWrap);
    spawnFloatingFx("SCALES CRACKED!", "fx-weakness");
    addCombatLog(`<span style="color:#16a34a">Sunstone Relic shattered Abyssal Leviathan's hardened scales!</span>`);
  } else if (rpg.bossKey === "ch2_boss" && !rpg.scalesCracked) {
    dmg = 5;
    spawnFloatingFx("5 (RESISTED)", "fx-damage");
    addCombatLog(`<span style="color:#854d0e">Hardened scales deflected your strike (5 DMG)! Use Sunstone Relic or ask Co-Pilot!</span>`);
  } else {
    triggerShake(el.sceneArtWrap);
    if (weapon.element === cfg.weakness) {
      dmg = Math.round(dmg * 1.35);
      spawnFloatingFx(`WEAKNESS! -${dmg}`, "fx-weakness");
      addCombatLog(`<strong>Weakness Hit!</strong> ${actionType === "skill" ? cfg.skillLabel : weapon.name} deals <strong>${dmg} DMG</strong>!`);
    } else if (weapon.element === cfg.resists || (rpg.bossPhase2 && rpg.bossKey === "ch1_boss" && weapon.element !== "fire")) {
      dmg = Math.round(dmg * 0.55);
      spawnFloatingFx(`-${dmg} (RESIST)`, "fx-damage");
      addCombatLog(`<span style="color:#854d0e">Resisted! ${weapon.name} deals only ${dmg} DMG. Check Patch v2.4 / Co-Pilot!</span>`);
    } else {
      spawnFloatingFx(`-${dmg}`, "fx-damage");
      addCombatLog(`You strike with ${actionType === "skill" ? cfg.skillLabel : weapon.name} for <strong>${dmg} DMG</strong>.`);
    }
  }

  rpg.bossHp = Math.max(0, rpg.bossHp - dmg);
  if (!rpg.bossPhase2 && rpg.bossHp <= rpg.bossMaxHp * 0.5 && rpg.bossHp > 0) {
    rpg.bossPhase2 = true;
    rpg.telegraphingHeavy = true;
    addCombatLog(`<strong>PHASE 2!</strong> ${cfg.name} enters its empowered phase!`);
  }

  if (rpg.bossHp <= 0) {
    handleBossVictory();
    return;
  }
  bossCounterTurn();
}

function renderState() {
  if (!appState) return;
  const ch = appState.current_chapter;
  el.sealBadge.textContent = `Spoiler Seal Active: Max Chapter ${ch}`;

  el.stepper.querySelectorAll(".step").forEach((stepEl) => {
    const stepCh = Number(stepEl.dataset.chapter);
    stepEl.classList.remove("active", "completed");
    if (appState.completed_chapters.includes(stepCh)) stepEl.classList.add("completed");
    if (stepCh === ch) stepEl.classList.add("active");
  });

  const scene = SCENES[appState.scene_id] || SCENES.ch1_arrival;
  el.missionObjectiveText.textContent = scene.mission;
  el.sceneArtwork.src = CHAPTER_ART[scene.chapter] || CHAPTER_ART[1];
  el.sceneChapterTag.textContent = `Chapter ${scene.chapter}`;
  el.sceneTypeTag.textContent = scene.type;
  el.sceneTitle.textContent = scene.title;
  el.sceneBody.textContent = scene.body;
  triggerSceneEnter(el.sceneCard);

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
    btn.textContent = choice.label;
    btn.addEventListener("click", () => handleChoice(choice));
    el.sceneChoices.appendChild(btn);
  });

  el.choicesLog.innerHTML = "";
  if (!appState.choices_log.length) {
    el.choicesLog.innerHTML = '<li class="log-empty">Your journey begins at the Whispering Gate.</li>';
  } else {
    [...appState.choices_log].reverse().forEach((entry) => {
      const li = document.createElement("li");
      li.textContent = entry;
      el.choicesLog.appendChild(li);
    });
  }

  renderEquipmentDropdowns();
  updatePlayerHud();
}

function renderEquipmentDropdowns() {
  const prevA = el.itemASelect.value;
  const prevB = el.itemBSelect.value;
  const prevEq = el.equippedWeaponSelect.value;

  el.itemASelect.innerHTML = "";
  el.itemBSelect.innerHTML = "";
  el.equippedWeaponSelect.innerHTML = "";

  unlockedEquipment.forEach((item) => {
    const cleanName = item.source_title.replace("Armory Spec: ", "").replace("Arcane Spec: ", "");
    const label = `${cleanName} (Ch. ${item.chapter})`;
    el.itemASelect.add(new Option(label, item.source_id));
    el.itemBSelect.add(new Option(label, item.source_id));
    el.equippedWeaponSelect.add(new Option(label, item.source_id));
  });

  if (unlockedEquipment.length >= 1) {
    el.equippedWeaponSelect.value = unlockedEquipment.some((i) => i.source_id === prevEq)
      ? prevEq
      : unlockedEquipment[0].source_id;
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

async function handleChoice(choice) {
  el.sceneFeedback.className = "scene-feedback hidden";
  const data = await apiPost("/api/game/advance", {
    player_id: appState.player_id,
    scene_id: choice.nextScene,
    target_chapter: choice.targetChapter || null,
    completed_chapter: choice.completedChapter || null,
    choice_label: choice.log || null,
  });
  appState = data.state;
  unlockedEquipment = data.unlocked_equipment;
  renderState();
}

function appendChatMessage(role, content, citations = [], spoilerBlocked = false, chapterSeal = 1) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role === "user" ? "msg-user" : "msg-assistant"}`;

  if (role === "assistant") {
    const header = document.createElement("div");
    header.className = "msg-header";
    header.innerHTML = `<strong>Arcane Chronicle</strong> <span class="badge-emerald-sm">Ch. ${chapterSeal} Seal</span>`;
    wrap.appendChild(header);

    if (spoilerBlocked) {
      const banner = document.createElement("div");
      banner.className = "spoiler-banner";
      banner.textContent = `Spoiler Guardrail Triggered — Content beyond Chapter ${chapterSeal} is sealed.`;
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
  if (!question.trim()) return;
  appendChatMessage("user", question);
  el.chatInput.value = "";
  el.chatSubmitBtn.disabled = true;
  el.chatSubmitBtn.textContent = "Consulting...";

  try {
    const res = await apiPost("/api/copilot/chat", {
      player_id: appState.player_id,
      question,
    });
    appendChatMessage("assistant", res.answer, res.citations, res.spoiler_blocked, res.current_chapter);
  } catch (err) {
    appendChatMessage("assistant", `Error: ${err.message}`, [], false, appState.current_chapter);
  } finally {
    el.chatSubmitBtn.disabled = false;
    el.chatSubmitBtn.textContent = "Ask Co-Pilot";
  }
}

async function runCompare() {
  const itemA = el.itemASelect.value;
  const itemB = el.itemBSelect.value;
  if (!itemA || !itemB) return;

  el.compareBtn.disabled = true;
  el.compareBtn.textContent = "Comparing...";
  el.compareResult.innerHTML = "<p class='compare-placeholder'>Analyzing unlocked specs and Patch v2.4 notes...</p>";

  try {
    const res = await apiPost("/api/copilot/compare", {
      player_id: appState.player_id,
      item_a_id: itemA,
      item_b_id: itemB,
    });

    const rowsHtml = res.rows
      .map(
        (r) =>
          `<tr><td><strong>${r.metric}</strong></td><td>${r.item_a_value}</td><td>${r.item_b_value}</td></tr>`
      )
      .join("");

    const citsHtml = res.citations
      .map((c) => `<span class="citation-pill">${c.source_title} | Ch. ${c.chapter}</span>`)
      .join("");

    el.compareResult.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th>${res.item_a.source_title} (Ch. ${res.item_a.chapter})</th>
            <th>${res.item_b.source_title} (Ch. ${res.item_b.chapter})</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="verdict-grid">
        <div class="verdict-card patch"><strong>Patch v2.4 Impact:</strong> ${res.patch_v24_impact}</div>
        <div class="verdict-card"><strong>Boss Matchup Verdict:</strong> ${res.boss_matchup_verdict}</div>
        <div class="verdict-card synergy"><strong>Synergies:</strong> ${res.synergies}</div>
      </div>
      <div class="citations-row">${citsHtml}</div>
    `;
  } catch (err) {
    el.compareResult.innerHTML = `<p class="compare-placeholder">Comparison error: ${err.message}</p>`;
  } finally {
    el.compareBtn.disabled = false;
    el.compareBtn.textContent = "Compare Loadouts";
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

async function init() {
  setupTabs();

  const [health, stateData] = await Promise.all([
    apiGet("/api/health"),
    apiGet("/api/state"),
  ]);

  el.storagePill.textContent = `KB: ${health.storage.kb_backend} · State: ${health.storage.player_backend}`;
  appState = stateData.state;
  unlockedEquipment = stateData.unlocked_equipment;

  if (appState.chat_history && appState.chat_history.length > 0) {
    appState.chat_history.forEach((m) => {
      appendChatMessage(m.role, m.content, m.citations || [], m.spoiler_blocked, m.chapter_seal || 1);
    });
  }

  renderState();

  el.howToWinBtn.addEventListener("click", () => {
    el.howToWinBox.classList.toggle("hidden");
  });

  el.actAttackBtn.addEventListener("click", () => performPlayerAction("attack"));
  el.actSkillBtn.addEventListener("click", () => performPlayerAction("skill"));
  el.actDodgeBtn.addEventListener("click", () => performPlayerAction("dodge"));
  el.actPotionBtn.addEventListener("click", () => performPlayerAction("potion"));

  el.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuestion(el.chatInput.value);
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelector('.tab-btn[data-tab="chat"]').click();
      sendQuestion(btn.dataset.question);
    });
  });

  el.compareBtn.addEventListener("click", runCompare);

  el.resetBtn.addEventListener("click", async () => {
    const data = await apiPost("/api/game/reset", { player_id: appState.player_id });
    appState = data.state;
    unlockedEquipment = data.unlocked_equipment;
    rpg.bossKey = null;
    rpg.playerHp = rpg.maxHp;
    rpg.stamina = rpg.maxStamina;
    rpg.potions = 2;
    el.sceneFeedback.className = "scene-feedback hidden";
    el.chatMessages.innerHTML = `
      <div class="msg msg-assistant">
        <div class="msg-header">
          <strong>Arcane Chronicle</strong>
          <span class="badge-emerald-sm">Ch. 1 Seal</span>
        </div>
        <p>Adventure reset! Spoiler Seal is back to Chapter 1.</p>
      </div>
    `;
    el.compareResult.innerHTML =
      '<p class="compare-placeholder">Select two unlocked items above and click <strong>Compare Loadouts</strong>.</p>';
    renderState();
  });
}

init().catch((err) => {
  console.error(err);
  el.storagePill.textContent = "Backend connection error";
});
