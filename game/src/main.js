// The Last Train from Emberwick — a complete point and click game.
// One scene, three hotspots, a three-step puzzle: key -> trunk -> punch -> ticket -> conductor.
// All art is original (AI-painted for this game); sounds are synthesized with WebAudio.

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // start | trunk | conductor | end — poses the game for screenshots

// ---------- sound (synthesized, no audio files) ----------
let audioCtx = null;
let soundOn = true;
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!soundOn) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* audio is a garnish; a game with no sound still plays */ }
}
const sfxClick = () => tone(880, 0.07, 'sine', 0.05);
const sfxOpen = () => { tone(523, 0.12, 'triangle', 0.07); tone(659, 0.12, 'triangle', 0.07, 0.09); tone(784, 0.2, 'triangle', 0.07, 0.18); };
const sfxBad = () => tone(180, 0.15, 'sawtooth', 0.04);
const sfxWin = () => {
  tone(392, 0.25, 'triangle', 0.08); tone(523, 0.25, 'triangle', 0.08, 0.2);
  tone(659, 0.4, 'triangle', 0.08, 0.4); tone(1046, 0.5, 'sine', 0.05, 0.65);
};

// ---------- items ----------
const ITEMS = {
  key: {
    name: 'Brass Key',
    desc: 'A small brass key, warm from your pocket.',
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="14" cy="14" r="8" fill="none" stroke="#e8c96a" stroke-width="4"/><path d="M20 20 L40 40 M34 34 l6 -2 M30 30 l6 -2" stroke="#e8c96a" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
  },
  ticket: {
    name: 'Torn Ticket',
    desc: 'Your ticket — torn clean in half. No conductor would accept this.',
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 14 h32 v8 a4 4 0 0 0 0 8 v8 H8 v-8 a4 4 0 0 0 0 -8 z" fill="#e8dcc0" stroke="#8a6d2f" stroke-width="2"/><line x1="24" y1="14" x2="24" y2="38" stroke="#b0402e" stroke-width="2" stroke-dasharray="3 3"/><circle cx="16" cy="26" r="1.8" fill="#8a6d2f"/><circle cx="32" cy="26" r="1.8" fill="#8a6d2f"/></svg>`,
  },
  punched: {
    name: 'Punched Ticket',
    desc: 'Whole again — two neat holes, straight and true.',
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 14 h32 v8 a4 4 0 0 0 0 8 v8 H8 v-8 a4 4 0 0 0 0 -8 z" fill="#ffe9ad" stroke="#8a6d2f" stroke-width="2"/><circle cx="20" cy="26" r="3" fill="#1a2230"/><circle cx="29" cy="26" r="3" fill="#1a2230"/></svg>`,
  },
  punch: {
    name: 'Ticket Punch',
    desc: "The conductor's punch — heavy brass. It could make a torn ticket whole.",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="14" rx="4" fill="#c9a86a" stroke="#8a6d2f" stroke-width="2"/><circle cx="17" cy="17" r="3" fill="#1a2230"/><path d="M38 24 L44 40 M14 24 L8 40" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
};

// ---------- state ----------
const state = {
  trunkOpen: false,
  hasPunch: false,
  ticketPunched: false,
  won: false,
  selected: null, // item id or null
  inventory: ['key', 'ticket'],
  talkedToBram: false,
  readBooth: false,
};

const OBJECTIVES = [
  'Objective: find a way to make your ticket whole.',
  "Objective: find the conductor's punch — locked in the old trunk.",
  'Objective: use the punch on your torn ticket.',
  'Objective: show the punched ticket to Conductor Bram.',
  'Objective: all aboard!',
];
function objectiveStep() {
  if (state.won) return 4;
  if (state.ticketPunched) return 3;
  if (state.hasPunch) return 2;
  if (state.talkedToBram || state.readBooth) return 1;
  return 0;
}
function refreshObjective() { $('objective').textContent = OBJECTIVES[objectiveStep()]; }

// ---------- dialogue (typewriter; instant in shot mode) ----------
let typingTimer = null;
let fullLine = '';
function showDialogue(speaker, text, who = 'bram') {
  $('speaker').textContent = speaker;
  const portrait = $('portrait');
  portrait.style.display = '';
  portrait.classList.toggle('narration', who !== 'bram');
  if (who !== 'bram') portrait.style.opacity = '0.55'; else portrait.style.opacity = '1';
  fullLine = text;
  const el = $('dlgText');
  clearInterval(typingTimer);
  if (SHOT) { el.textContent = text; return; }
  el.textContent = '';
  let i = 0;
  typingTimer = setInterval(() => {
    i += 1;
    el.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(typingTimer);
  }, 14);
}
function finishLine() {
  clearInterval(typingTimer);
  $('dlgText').textContent = fullLine;
}
$('dialogueBox').addEventListener('click', finishLine);

// ---------- inventory ----------
function renderInventory() {
  const slots = $('slots');
  slots.innerHTML = '';
  state.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const b = document.createElement('button');
    b.className = 'slot' + (state.selected === id ? ' selected' : '');
    b.setAttribute('aria-label', item.name + (state.selected === id ? ' (selected)' : ''));
    b.innerHTML = `${item.svg}<span class="slot-name">${item.name}</span><br><span class="slot-key">${i + 1}</span>`;
    b.title = item.desc;
    slots.appendChild(b);
  });
  for (let i = state.inventory.length; i < 3; i++) {
    const d = document.createElement('div');
    d.className = 'slot empty';
    d.innerHTML = `<span class="slot-name">&nbsp;</span>`;
    slots.appendChild(d);
  }
  // selected-item line: names what you are holding and what to do with it
  $('selLine').textContent = state.selected
    ? `${ITEMS[state.selected].name} — click something to use it`
    : 'Click an item to pick it up.';
}
function selectItem(id) {
  state.selected = id;
  renderInventory();
  if (id) {
    sfxClick();
    showDialogue('Wren — you', ITEMS[id].desc, 'wren');
  }
}

// ---------- hotspots ----------
function markDone(id) { $(id).classList.add('done'); }

function onBooth() {
  sfxClick();
  state.readBooth = true;
  refreshObjective();
  if (!state.trunkOpen && !state.hasPunch) {
    showDialogue('Wren — you', 'The booth is shuttered. A note is pinned to it: "ONE TICKET LEFT — ask the conductor. And mind the trunk; it bites."', 'wren');
  } else {
    showDialogue('Wren — you', 'The booth stays shuttered. Whoever worked here left in a hurry — the ledger is still open on yesterday.', 'wren');
  }
}

function onConductor() {
  sfxClick();
  if (state.won) {
    showDialogue('Bram — Conductor', 'All aboard, miss. Mind the step — the last train waits for no one, but tonight it waited for you.', 'bram');
    return;
  }
  if (state.selected === 'punched') {
    winGame();
    return;
  }
  if (state.selected === 'ticket') {
    showDialogue('Bram — Conductor', 'Half a ticket? I can\'t punch what\'s already torn, miss. My punch is in the old trunk — if you\'ve the key to it.', 'bram');
    return;
  }
  if (state.selected) {
    showDialogue('Bram — Conductor', 'That\'s not a ticket, miss. Show me a whole one and I\'ll show you a train.', 'bram');
    sfxBad();
    return;
  }
  state.talkedToBram = true;
  refreshObjective();
  if (!state.ticketPunched) {
    showDialogue('Bram — Conductor', 'Last train leaves at midnight, and you\'re holding half a ticket. My punch is in the trunk over there — but it\'s locked, and the key... well. That\'s your problem, not mine.', 'bram');
  } else {
    showDialogue('Bram — Conductor', 'A whole ticket, is it? Let me see it, then. Hold it out, miss.', 'bram');
  }
}

function onTrunk() {
  sfxClick();
  if (state.trunkOpen) {
    showDialogue('Wren — you', 'Empty now, save for a smell of cedar and old rain.', 'wren');
    return;
  }
  if (state.selected === 'key') {
    state.trunkOpen = true;
    state.hasPunch = true;
    state.inventory.push('punch');
    state.selected = null;
    $('trunkGlow').hidden = false;
    markDone('hs-trunk');
    renderInventory();
    refreshObjective();
    sfxOpen();
    showDialogue('Wren — you', 'The key turns with a soft click. Inside, wrapped in oilcloth: the conductor\'s ticket punch.', 'wren');
    return;
  }
  if (state.selected) {
    showDialogue('Wren — you', 'That won\'t open it. The lock wants a small brass key.', 'wren');
    sfxBad();
    return;
  }
  showDialogue('Wren — you', 'Locked tight. A small brass key would open it — and it smells of cedar inside.', 'wren');
}

// using the punch on the ticket happens inside the inventory
function onSlotUse(itemId) {
  if (state.selected === 'punch' && itemId === 'ticket' && !state.ticketPunched) {
    state.ticketPunched = true;
    state.inventory[state.inventory.indexOf('ticket')] = 'punched';
    state.selected = 'punched';
    renderInventory();
    refreshObjective();
    sfxOpen();
    showDialogue('Wren — you', 'You line up the torn halves and squeeze the punch. Two neat holes, straight and true. Whole again.', 'wren');
    return true;
  }
  return false;
}

// ---------- win / restart ----------
function winGame() {
  state.won = true;
  state.selected = null;
  // puzzle done: only the whole ticket is left to show — the key and punch are put away
  state.inventory = ['punched'];
  renderInventory();
  refreshObjective();
  $('boardText').textContent = 'NOW BOARDING · PLATFORM 1 · 23:47';
  $('board').classList.add('boarding');
  markDone('hs-conductor');
  sfxWin();
  showDialogue('Bram — Conductor', 'Well now. Two neat holes, straight and true. That\'s a whole ticket, miss. All aboard — the last train is waiting.', 'bram');
  setTimeout(() => { $('winOverlay').hidden = false; }, SHOT ? 0 : 1600);
}
function restart() {
  Object.assign(state, { trunkOpen: false, hasPunch: false, ticketPunched: false, won: false, selected: null, inventory: ['key', 'ticket'], talkedToBram: false, readBooth: false });
  $('trunkGlow').hidden = true;
  $('winOverlay').hidden = true;
  $('helpOverlay').hidden = true;
  $('boardText').textContent = '23:47 · THE LAST TRAIN · ON TIME';
  $('board').classList.remove('boarding');
  document.querySelectorAll('.hotspot').forEach((h) => h.classList.remove('done'));
  renderInventory();
  refreshObjective();
  showDialogue('Bram — Conductor', 'Last train leaves at midnight, and you\'re holding half a ticket. Best hurry, miss.', 'bram');
}

// ---------- wiring ----------
$('hs-booth').addEventListener('click', onBooth);
$('hs-conductor').addEventListener('click', onConductor);
$('hs-trunk').addEventListener('click', onTrunk);
$('againBtn').addEventListener('click', restart);
$('restartBtn').addEventListener('click', restart);
$('helpBtn').addEventListener('click', () => { $('helpOverlay').hidden = false; sfxClick(); });
$('closeHelpBtn').addEventListener('click', () => { $('helpOverlay').hidden = true; sfxClick(); });
$('soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  $('soundBtn').innerHTML = soundOn ? '&#128266;' : '&#128263;';
  if (soundOn) sfxClick();
});
$('slots').addEventListener('click', (e) => {
  const slot = e.target.closest('.slot');
  if (!slot || slot.classList.contains('empty')) return;
  const idx = [...$('slots').children].indexOf(slot);
  const id = state.inventory[idx];
  if (!id) return;
  // clicking an item while another is selected tries to use them together
  if (state.selected && state.selected !== id) {
    if (!onSlotUse(id)) {
      sfxBad();
      showDialogue('Wren — you', 'Those two don\'t go together.', 'wren');
    }
    return;
  }
  selectItem(state.selected === id ? null : id);
});

// keyboard: 1-3 select items, Esc deselects, Enter/Space finishes a line, R restarts
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '3') {
    const id = state.inventory[Number(e.key) - 1];
    if (id) selectItem(state.selected === id ? null : id);
  } else if (e.key === 'Escape') {
    if (!$('helpOverlay').hidden) $('helpOverlay').hidden = true;
    else selectItem(null);
  } else if (e.key === 'Enter' || e.key === ' ') {
    if ($('dlgText').textContent.length < fullLine.length) { finishLine(); e.preventDefault(); }
  } else if (e.key.toLowerCase() === 'r') restart();
});

// ---------- boot / screenshot poses ----------
renderInventory();
refreshObjective();
if (SHOT === 'trunk') {
  state.trunkOpen = true; state.hasPunch = true; state.talkedToBram = true; state.readBooth = true;
  state.inventory = ['key', 'ticket', 'punch'];
  $('trunkGlow').hidden = false;
  markDone('hs-trunk');
  renderInventory(); refreshObjective();
  showDialogue('Wren — you', 'The key turns with a soft click. Inside, wrapped in oilcloth: the conductor\'s ticket punch.', 'wren');
} else if (SHOT === 'conductor') {
  state.trunkOpen = true; state.hasPunch = true; state.ticketPunched = true; state.talkedToBram = true; state.readBooth = true;
  state.inventory = ['key', 'punched', 'punch'];
  state.selected = 'punched';
  $('trunkGlow').hidden = false;
  markDone('hs-trunk');
  renderInventory(); refreshObjective();
  showDialogue('Wren — you', 'Whole again — two neat holes, straight and true. Show it to Bram.', 'wren');
} else if (SHOT === 'end') {
  state.trunkOpen = true; state.hasPunch = true; state.ticketPunched = true; state.won = true;
  state.talkedToBram = true; state.readBooth = true;
  state.inventory = ['punched'];
  $('trunkGlow').hidden = false;
  markDone('hs-trunk'); markDone('hs-conductor');
  $('boardText').textContent = 'NOW BOARDING · PLATFORM 1 · 23:47';
  $('board').classList.add('boarding');
  $('winOverlay').hidden = false;
  renderInventory(); refreshObjective();
  showDialogue('Bram — Conductor', 'Well now. Two neat holes, straight and true. That\'s a whole ticket, miss. All aboard — the last train is waiting.', 'bram');
} else {
  showDialogue('Bram — Conductor', 'Last train leaves at midnight, and you\'re holding half a ticket. Best hurry, miss.', 'bram');
}
