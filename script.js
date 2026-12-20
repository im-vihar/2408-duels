const SIZE = 4;
const GAP = 2.5;
const CELL = (100 - GAP * (SIZE - 1)) / SIZE;
const STEP = CELL + GAP;

const boardEl = document.getElementById('board');
const cellsEl = document.getElementById('cells');
const tilesEl = document.getElementById('tiles');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const bestStat = document.getElementById('best-stat');
const overlayEl = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const overlayBtn = document.getElementById('overlay-btn');
const overlaySeriesEl = document.getElementById('overlay-series');
const rematchBtn = document.getElementById('rematch-btn');
const rematchStatusEl = document.getElementById('rematch-status');
const rematchCountdownEl = document.getElementById('rematch-countdown');
const lobbyRematchEl = document.getElementById('lobby-rematch');
const lobbyRematchText = document.getElementById('lobby-rematch-text');
const lobbyRematchBtn = document.getElementById('lobby-rematch-btn');
const rematchToast = document.getElementById('rematch-toast');
const rematchToastName = document.getElementById('rematch-toast-name');
const rematchToastText = document.getElementById('rematch-toast-text');
const rematchAcceptBtn = document.getElementById('rematch-accept');
const rematchDeclineBtn = document.getElementById('rematch-decline');
const countdownEl = document.getElementById('countdown');
const countdownNumberEl = document.getElementById('countdown-number');
const rivalStat = document.getElementById('rival-stat');
const rivalScoreEl = document.getElementById('rival-score');
const newGameBtn = document.getElementById('new-game');
const duelBtn = document.getElementById('duel-btn');
const duelPanel = document.getElementById('duel-panel');
const duelBackdrop = document.getElementById('duel-backdrop');
const duelDrawerQuery = window.matchMedia('(max-width: 1080px)');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const lobbyStatus = document.getElementById('lobby-status');
const lobbyIdentityBtn = document.getElementById('lobby-identity');
const identityFlagEl = document.getElementById('identity-flag');
const identityNameEl = document.getElementById('identity-name');
const playerList = document.getElementById('player-list');
const lobbyHint = document.getElementById('lobby-hint');
const lobbyView = document.getElementById('lobby-view');
const chatView = document.getElementById('chat-view');
const chatTitle = document.getElementById('chat-title');
const chatStatus = document.getElementById('chat-status');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatBtn = document.getElementById('chat-btn');
const nameInput = document.getElementById('name-input');
const inviteToast = document.getElementById('invite-toast');
const inviteNameEl = document.getElementById('invite-name');
const inviteAcceptBtn = document.getElementById('invite-accept');
const inviteDeclineBtn = document.getElementById('invite-decline');
const inactivityWarningEl = document.getElementById('inactivity-warning');
const inactivityWarningTitleEl = document.getElementById('inactivity-warning-title');
const inactivityWarningTextEl = document.getElementById('inactivity-warning-text');
const rivalInactiveModal = document.getElementById('rival-inactive-modal');
const rivalInactiveWaitBtn = document.getElementById('rival-inactive-wait');
const rivalInactiveWinBtn = document.getElementById('rival-inactive-win');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const settingsClose = document.getElementById('settings-close');
const resetBtn = document.getElementById('reset-data');
const themeDarkBtn = document.getElementById('theme-dark');
const themeLightBtn = document.getElementById('theme-light');
const flagPickers = Array.from(document.querySelectorAll('.flag-picker')).map((root, index) => ({
  root,
  id: 'flag-picker-' + index,
  trigger: root.querySelector('.flag-trigger'),
  menu: root.querySelector('.flag-menu'),
  search: root.querySelector('.flag-search'),
  options: root.querySelector('.flag-options'),
  preview: root.querySelector('.flag-preview'),
  items: [],
  activeIndex: -1
}));
const flagNotes = Array.from(document.querySelectorAll('.flag-note'));
const nameModal = document.getElementById('name-modal');
const onboardNameInput = document.getElementById('onboard-name');
const nameSuggestionEl = document.getElementById('name-suggestion');
const nameAnotherBtn = document.getElementById('name-another');
const nameSaveBtn = document.getElementById('name-save');
const nameErrorEl = document.getElementById('name-error');
const settingsNameErrorEl = document.getElementById('settings-name-error');
const { contains: containsProfanity, censor: censorProfanity } = window.ProfanityFilter;

const LOBBY_ID = 'duel-2408-lobby';
const INACTIVITY_WARNING_MS = 25000;
const INACTIVITY_MS = 30000;
const INACTIVITY_RESPONSE_MS = 5000;
const INACTIVITY_CHECK_MS = 250;
const ACTIVITY_HEARTBEAT_MS = 2000;
const ACTIVITY_SEND_GAP_MS = 1000;
const COUNTDOWN_MS = 3200;
const GO_HOLD_MS = 550;
const REMATCH_COUNTDOWN_MS = 3000;
const REMATCH_REQUEST_MS = 30000;

const DIRS = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1]
};

const KEYS = {
  arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right'
};

let grid;
let tiles;
let score;
let best = +localStorage.getItem('2048-best') || 0;
let busy = false;
let won = false;
let rng = Math.random;
let gen = 0;

let myPeer = null;
let myId = null;
const savedName = loadName();
const hasSavedName = Boolean(savedName);
let myName = savedName || 'player';

let manualCountry = cleanCountry(readStored('2048-flag'));
let autoCountry = cleanCountry(readStored('2048-flag-auto'));
let myCountry = manualCountry || autoCountry;
let currentTheme = loadTheme();

let lobbyPeer = null;
let isLobbyHost = false;
let lobbyConn = null;
let lobbyOnline = false;
let lobbyUsers = new Map();
let roster = [];
let playerRows = new Map();
let playerEmptyEl = null;
let identityCountry;
let lobbyPingTimer = null;
let rejoinTimer = null;
let lobbyNameTimer = null;
let presenceStarted = false;

let conn = null;
let isHost = false;
let duelActive = false;
let duelEnded = false;
let duelStarting = false;
let countdownActive = false;
let countdownTimer = null;
let countdownHideTimer = null;
let rivalScore = 0;
let rivalName = 'rival';
let rivalBest = null;
let bestPushTimer = null;
let myWins = 0;
let rivalWins = 0;
let myRematchVote = false;
let rivalRematchVote = false;
let rematchPhase = 'none'; // none | voting | countdown | starting | unavailable
let rematchTimer = null;
let rematchEndsAt = 0;
let rematchNote = '';
let pendingRematchSeed = null;
let rivalId = null;
let atHome = false;
let rivalAtHome = false;
let rivalUnavailable = false;
let sessionCleanEnd = false;
let chatHistory = [];
let chatHistoryFor = null;
let rematchRequestTimer = null;
let rematchToastTimer = null;
let lastChatSentAt = 0;
let lastChatReceivedAt = 0;
let inactivityTimer = null;
let lastLocalActivityAt = 0;
let lastRivalActivityAt = 0;
let lastActivitySentAt = 0;
let inactivityWarningShown = false;
let inactivityPending = false;
let inactivityPendingSince = 0;
let rivalInactivePromptOpen = false;

let sentInvite = null;
let inviteTimer = null;
let pendingInvite = null;
let pendingInviteTimer = null;
let expectedDuelPeer = null;
let duelConnectTimer = null;
let inviteToastTimer = null;
let notificationSeq = 0;
let inviteNotificationSeq = 0;
let rematchNotificationSeq = 0;
let rematchNotificationKey = '';

const modalTimers = new WeakMap();
const MODAL_LEAVE_MS = 200;

bestEl.textContent = best;

const blank = () => [...Array(SIZE)].map(() => Array(SIZE).fill(null));

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAME_TAKEN_ON_LOAD = 'someone took your username while you were gone. pick a new one.';

function cleanName(value) {
  const s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, 16);
  return s || 'player';
}

function nameKey(value) {
  return cleanName(value).toLowerCase();
}

function cleanBest(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(10000000, Math.floor(n));
}

function bestSuffix(value) {
  const b = cleanBest(value);
  return b ? ' (' + b + ')' : '';
}

function bestTitle(value) {
  const b = cleanBest(value);
  return b ? "this user's best score played was " + b : '';
}

function renderChatTitle() {
  chatTitle.textContent = rivalName + bestSuffix(rivalBest);
  const title = bestTitle(rivalBest);
  if (title) chatTitle.title = title;
  else chatTitle.removeAttribute('title');
}

function isNameTakenByOther(value, excludeId = myId) {
  const key = nameKey(value);
  return roster.some((u) => u && u.id !== excludeId && nameKey(u.name) === key);
}

function nameTakenByEarlierPlayer(value) {
  if (!myId) return false;
  const key = nameKey(value);
  const myIndex = roster.findIndex((u) => u && u.id === myId);
  if (myIndex < 0) return roster.some((u) => u && u.id !== myId && nameKey(u.name) === key);
  return roster.slice(0, myIndex).some((u) => u && nameKey(u.name) === key);
}

function filterName(value) {
  const name = cleanName(value);
  return containsProfanity(name) ? censorProfanity(name) : name;
}

function loadName() {
  const saved = readStored('2048-name');
  if (!saved) return '';
  const name = cleanName(saved);
  if (/^player \d{3}$/i.test(name)) return '';
  if (containsProfanity(name)) return '';
  return name;
}

function readStored(key) {
  try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
}

function cleanCountry(value) {
  const s = String(value == null ? '' : value).trim().toLowerCase();
  return /^[a-z]{2}$/.test(s) ? s : '';
}

const COUNTRY_CODES = ('ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et eu fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um un us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw').split(' ');

let regionNames = null;
try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}

function countryName(code) {
  const c = cleanCountry(code);
  if (!c) return '';
  try {
    if (regionNames) {
      const name = regionNames.of(c.toUpperCase());
      if (name && name.toUpperCase() !== c.toUpperCase()) return name;
    }
  } catch (e) {}
  return c.toUpperCase();
}

const COUNTRIES = COUNTRY_CODES
  .map((code) => ({ code, name: countryName(code) }))
  .sort((a, b) => a.name.localeCompare(b.name));

const COUNTRY_SEARCH_ALIASES = {
  ae: ['uae'],
  cd: ['drc', 'dr congo', 'congo kinshasa'],
  cg: ['congo brazzaville'],
  ci: ['ivory coast'],
  cv: ['cape verde'],
  cz: ['czech republic'],
  gb: ['uk', 'great britain', 'britain', 'england'],
  kp: ['north korea'],
  kr: ['korea'],
  md: ['moldova'],
  mk: ['macedonia'],
  mm: ['burma'],
  ps: ['palestine'],
  sz: ['swaziland'],
  tl: ['east timor'],
  tr: ['turkey'],
  tw: ['taiwan'],
  us: ['usa', 'america', 'united states of america'],
  va: ['vatican'],
  vn: ['vietnam']
};

function normalizeCountryQuery(value) {
  return String(value == null ? '' : value)
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const SEARCH_COUNTRIES = COUNTRIES.map((country) => {
  const searchKey = normalizeCountryQuery(country.name);
  const aliases = (COUNTRY_SEARCH_ALIASES[country.code] || []).map(normalizeCountryQuery);
  return { ...country, searchKey, searchWords: searchKey.split(' '), aliases };
});

function loadTheme() {
  try {
    const saved = localStorage.getItem('2048-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) {}
  return 'dark';
}

function applyTheme(theme, persist) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = currentTheme;
  if (persist) {
    try { localStorage.setItem('2048-theme', currentTheme); } catch (e) {}
  }
  themeDarkBtn.classList.toggle('active', currentTheme === 'dark');
  themeLightBtn.classList.toggle('active', currentTheme === 'light');
  themeDarkBtn.setAttribute('aria-pressed', String(currentTheme === 'dark'));
  themeLightBtn.setAttribute('aria-pressed', String(currentTheme === 'light'));
}

function flagUrl(code) {
  return 'https://flagcdn.com/w40/' + code + '.png';
}

function makeFlagImg(code) {
  const img = document.createElement('img');
  img.className = 'flag';
  img.src = flagUrl(code);
  img.alt = '';
  img.loading = 'lazy';
  img.addEventListener('error', () => img.remove());
  return img;
}

function searchCountries(query) {
  const q = normalizeCountryQuery(query);
  if (!q) return SEARCH_COUNTRIES;
  const matches = [];
  for (const country of SEARCH_COUNTRIES) {
    let rank = -1;
    if (country.code === q) rank = 0;
    else if (country.aliases.includes(q)) rank = 1;
    else if (country.searchKey === q) rank = 2;
    else if (country.searchKey.startsWith(q)) rank = 3;
    else if (country.searchWords.some((word) => word.startsWith(q))) rank = 4;
    else if (country.aliases.some((alias) => alias.startsWith(q))) rank = 5;
    else if (country.searchKey.includes(q)) rank = 6;
    else if (country.aliases.some((alias) => alias.includes(q))) rank = 7;
    if (rank >= 0) matches.push({ country, rank });
  }
  matches.sort((a, b) => a.rank - b.rank || a.country.name.localeCompare(b.country.name));
  return matches.map((match) => match.country);
}

function setActiveFlagOption(picker, index, scroll) {
  const optionEls = picker.options.querySelectorAll('.flag-option');
  if (!optionEls.length) {
    picker.activeIndex = -1;
    picker.search.removeAttribute('aria-activedescendant');
    return;
  }
  picker.activeIndex = ((index % optionEls.length) + optionEls.length) % optionEls.length;
  optionEls.forEach((optionEl, i) => optionEl.classList.toggle('active', i === picker.activeIndex));
  const activeEl = optionEls[picker.activeIndex];
  picker.search.setAttribute('aria-activedescendant', activeEl.id);
  if (scroll) activeEl.scrollIntoView({ block: 'nearest' });
}

function renderFlagOptions(picker) {
  const q = normalizeCountryQuery(picker.search.value);
  const countries = searchCountries(q);
  const entries = [];
  if (!q) {
    entries.push({
      code: '',
      name: 'auto (from your ip)',
      flagCode: autoCountry,
      codeLabel: 'auto'
    });
  }
  for (const country of countries) {
    entries.push({
      code: country.code,
      name: country.name,
      flagCode: country.code,
      codeLabel: country.code
    });
  }

  picker.items = entries.map((entry) => entry.code);
  picker.options.textContent = '';

  if (!entries.length) {
    picker.activeIndex = -1;
    picker.search.removeAttribute('aria-activedescendant');
    const empty = document.createElement('p');
    empty.className = 'flag-option-empty';
    empty.textContent = 'no countries found';
    picker.options.appendChild(empty);
    return;
  }

  picker.activeIndex = Math.min(Math.max(picker.activeIndex, 0), entries.length - 1);

  entries.forEach((entry, index) => {
    const selected = entry.code ? manualCountry === entry.code : !manualCountry;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'flag-option' + (selected ? ' selected' : '');
    button.id = picker.id + '-opt-' + (entry.code || 'auto');
    button.tabIndex = -1;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(selected));
    button.dataset.code = entry.code;

    const flagSlot = document.createElement('span');
    flagSlot.className = 'flag-option-flag';
    if (entry.flagCode) {
      flagSlot.appendChild(makeFlagImg(entry.flagCode));
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'flag-option-empty-flag';
      flagSlot.appendChild(placeholder);
    }

    const nameEl = document.createElement('span');
    nameEl.className = 'flag-option-name';
    nameEl.textContent = entry.name;

    const codeEl = document.createElement('span');
    codeEl.className = 'flag-option-code';
    codeEl.textContent = entry.codeLabel;

    button.append(flagSlot, nameEl, codeEl);
    button.addEventListener('click', () => {
      const code = entry.code;
      closeFlagPicker(picker, true);
      chooseFlag(code);
    });
    button.addEventListener('mouseenter', () => setActiveFlagOption(picker, index, false));
    picker.options.appendChild(button);
  });

  setActiveFlagOption(picker, picker.activeIndex, false);
}

function closeFlagPicker(picker, restoreFocus) {
  if (!picker.menu.classList.contains('hidden')) {
    picker.menu.classList.add('hidden');
    picker.trigger.setAttribute('aria-expanded', 'false');
    picker.search.removeAttribute('aria-activedescendant');
  }
  if (restoreFocus) picker.trigger.focus({ preventScroll: true });
}

function closeFlagPickers(except) {
  for (const picker of flagPickers) {
    if (picker !== except) closeFlagPicker(picker, false);
  }
}

function openFlagPicker(picker) {
  closeFlagPickers(picker);
  picker.root.classList.remove('drop-up');
  picker.search.value = '';
  picker.activeIndex = 0;
  renderFlagOptions(picker);
  picker.options.style.maxHeight = '';
  picker.menu.classList.remove('hidden');
  picker.trigger.setAttribute('aria-expanded', 'true');

  const rect = picker.trigger.getBoundingClientRect();
  const menuRect = picker.menu.getBoundingClientRect();
  const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 8);
  const spaceAbove = Math.max(0, rect.top - 8);
  if (spaceBelow < menuRect.height && spaceAbove > spaceBelow) {
    picker.root.classList.add('drop-up');
  }
  const available = picker.root.classList.contains('drop-up') ? spaceAbove : spaceBelow;
  if (menuRect.height > available) {
    const optionsHeight = picker.options.getBoundingClientRect().height;
    const otherHeight = menuRect.height - optionsHeight;
    picker.options.style.maxHeight = Math.max(40, Math.floor(available - otherHeight)) + 'px';
  }

  picker.search.focus({ preventScroll: true });
  picker.search.select();
}

function updateFlagUI() {
  const autoName = autoCountry ? countryName(autoCountry) : '';
  const currentLabel = manualCountry
    ? countryName(manualCountry)
    : autoName ? 'auto, ' + autoName : 'auto';

  for (const picker of flagPickers) {
    picker.preview.textContent = '';
    if (myCountry) picker.preview.appendChild(makeFlagImg(myCountry));
    picker.trigger.title = 'flag: ' + currentLabel;
    picker.trigger.setAttribute('aria-label', 'choose flag: ' + currentLabel);
    if (!picker.menu.classList.contains('hidden')) renderFlagOptions(picker);
  }

  let note = '';
  if (manualCountry) note = 'You can always change this in the settings menu';
  for (const el of flagNotes) el.textContent = note;
  renderIdentity();
}

function renderIdentity() {
  const name = myName || 'player';
  identityNameEl.textContent = name + bestSuffix(best);
  const ownTitle = bestTitle(best);
  if (ownTitle) lobbyIdentityBtn.title = ownTitle;
  else lobbyIdentityBtn.removeAttribute('title');
  if (identityCountry !== myCountry) {
    identityCountry = myCountry;
    identityFlagEl.textContent = '';
    identityFlagEl.classList.toggle('hidden', !myCountry);
    if (myCountry) identityFlagEl.appendChild(makeFlagImg(myCountry));
  }
  const place = myCountry ? countryName(myCountry) + ' ' : '';
  lobbyIdentityBtn.setAttribute('aria-label', 'you are ' + place + name + ', edit username');
}

function focusNameAtEnd(input) {
  input.focus({ preventScroll: true });
  const end = input.value.length;
  input.setSelectionRange(end, end);
}

function fetchJson(url, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal, cache: 'no-store' })
    .then((res) => {
      if (!res.ok) throw new Error('request failed');
      return res.json();
    })
    .finally(() => clearTimeout(timer));
}

async function detectCountry() {
  const sources = [
    () => fetchJson('https://ipwho.is/', 6000).then((d) => cleanCountry(d && d.country_code)),
    () => fetchJson('https://get.geojs.io/v1/ip/country.json', 6000).then((d) => cleanCountry(d && d.country_code))
  ];

  for (const source of sources) {
    try {
      const code = await source();
      if (!code) continue;
      autoCountry = code;
      try { localStorage.setItem('2048-flag-auto', autoCountry); } catch (e) {}
      if (!manualCountry && myCountry !== autoCountry) {
        myCountry = autoCountry;
        updateFlagUI();
        pushProfile();
      } else {
        updateFlagUI();
      }
      return;
    } catch (e) {}
  }

  updateFlagUI();
}

function chooseFlag(value) {
  manualCountry = cleanCountry(value);
  try {
    if (manualCountry) localStorage.setItem('2048-flag', manualCountry);
    else localStorage.removeItem('2048-flag');
  } catch (e) {}
  myCountry = manualCountry || autoCountry;
  updateFlagUI();
  pushProfile();
}

function pushProfile() {
  if (isLobbyHost) {
    const self = lobbyUsers.get(myId);
    if (self) {
      self.name = myName;
      self.country = myCountry;
      self.best = cleanBest(best);
    }
    broadcastRoster();
  } else if (lobbyOnline && lobbyConn && lobbyConn.open) {
    lobbySend({ type: 'profile', name: myName, country: myCountry, best: cleanBest(best) });
  }

  const mine = roster.find((u) => u.id === myId);
  if (mine) {
    mine.name = myName;
    mine.country = myCountry;
    mine.best = cleanBest(best);
    renderPlayers();
  }
}

const NAME_ADJECTIVES = ['Swift', 'Silent', 'Cosmic', 'Frosty', 'Lucky', 'Rapid', 'Brave', 'Neon', 'Mellow', 'Pixel', 'Turbo', 'Mossy', 'Sunny', 'Clever', 'Nimble', 'Bold', 'Zesty', 'Royal', 'Dusty', 'Jolly', 'Calm', 'Epic', 'Fuzzy', 'Glowing', 'Hidden', 'Iron', 'Lunar', 'Magic', 'Noble', 'Quiet', 'Solar', 'Tiny', 'Velvet', 'Wild'];
const NAME_NOUNS = ['Fox', 'Panda', 'Falcon', 'Otter', 'Tiger', 'Comet', 'Koala', 'Raven', 'Moose', 'Penguin', 'Badger', 'Dragon', 'Robot', 'Cactus', 'Wizard', 'Turtle', 'Bison', 'Gecko', 'Moth', 'Yeti', 'Heron', 'Lynx', 'Orca', 'Puma', 'Rhino', 'Sparrow', 'Yak', 'Crab', 'Dolphin', 'Eagle', 'Frog', 'Hawk', 'Newt', 'Owl', 'Pine', 'Quail', 'Seal', 'Toad', 'Wasp', 'Wolf'];
let lastSuggestion = '';

function makeGamertag() {
  let tag = '';
  do {
    const adj = NAME_ADJECTIVES[Math.floor(Math.random() * NAME_ADJECTIVES.length)];
    const noun = NAME_NOUNS[Math.floor(Math.random() * NAME_NOUNS.length)];
    const num = Math.floor(10 + Math.random() * 90);
    tag = adj + noun + num;
  } while (tag === lastSuggestion || containsProfanity(tag));
  lastSuggestion = tag;
  return tag;
}

function setSuggestion(tag) {
  nameSuggestionEl.textContent = tag;
  onboardNameInput.value = tag;
  nameErrorEl.textContent = '';
}

function openNamePrompt() {
  setSuggestion(makeGamertag());
  closeFlagPickers();
  openModal(nameModal);
  setTimeout(() => {
    if (isModalOpen(nameModal)) focusNameAtEnd(onboardNameInput);
  }, 0);
}

function promptTakenName() {
  if (!nameModal.classList.contains('hidden')) return;
  onboardNameInput.value = myName;
  nameErrorEl.textContent = NAME_TAKEN_ON_LOAD;
  closeFlagPickers();
  openModal(nameModal);
  setTimeout(() => {
    if (isModalOpen(nameModal)) focusNameAtEnd(onboardNameInput);
  }, 0);
}

function checkNameTaken() {
  if (!lobbyOnline || !myId || !nameTakenByEarlierPlayer(myName)) return;
  if (nameModal.classList.contains('hidden') === false) return;
  if (!settingsModal.classList.contains('hidden')) {
    if (isModalOpen(settingsModal)) {
      settingsNameErrorEl.textContent = NAME_TAKEN_ON_LOAD;
      nameInput.value = myName;
      focusNameAtEnd(nameInput);
    }
    return;
  }
  promptTakenName();
}

function validateOnboardName(focusOnError) {
  const raw = onboardNameInput.value.trim();
  let error = '';
  if (!raw) error = 'enter a username.';
  else if (containsProfanity(raw)) error = 'pick a cleaner username.';
  else if (isNameTakenByOther(raw)) {
    error = nameKey(raw) === nameKey(myName) && nameTakenByEarlierPlayer(raw)
      ? NAME_TAKEN_ON_LOAD
      : 'that username is taken.';
  }
  nameErrorEl.textContent = error;
  if (error && focusOnError) focusNameAtEnd(onboardNameInput);
  return !error;
}

function finishOnboarding() {
  if (!isModalOpen(nameModal)) return;
  if (!validateOnboardName(true)) return;
  const raw = onboardNameInput.value.trim();
  myName = cleanName(raw);
  renderIdentity();
  nameErrorEl.textContent = '';
  try { localStorage.setItem('2048-name', myName); } catch (e) {}
  nameInput.value = myName;
  closeFlagPickers();
  closeModal(nameModal);
  initPresence();
  pushProfile();
}

function flash(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function paint(t) {
  const len = String(t.value).length;
  t.el.textContent = t.value;
  t.el.dataset.value = t.value;
  t.el.classList.toggle('len-3', len === 3);
  t.el.classList.toggle('len-4', len === 4);
  t.el.classList.toggle('len-5', len > 4);
}

function spawn(value, r, c) {
  const el = document.createElement('div');
  el.className = 'tile new';
  tilesEl.appendChild(el);
  const t = { value, el };
  el.style.left = c * STEP + '%';
  el.style.top = r * STEP + '%';
  paint(t);
  grid[r][c] = t;
  tiles.push(t);
}

function randomTile() {
  const open = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) open.push([r, c]);
    }
  }
  if (!open.length) return;
  const [r, c] = open[Math.floor(rng() * open.length)];
  spawn(rng() < 0.9 ? 2 : 4, r, c);
}

function movesLeft() {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const t = grid[r][c];
      if (!t) return true;
      if (c < SIZE - 1 && grid[r][c + 1] && grid[r][c + 1].value === t.value) return true;
      if (r < SIZE - 1 && grid[r + 1][c] && grid[r + 1][c].value === t.value) return true;
    }
  }
  return false;
}

function show(title, text, label, fn) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayBtn.textContent = label;
  overlayBtn.className = 'btn';
  overlaySeriesEl.classList.add('hidden');
  rematchBtn.classList.add('hidden');
  rematchStatusEl.classList.add('hidden');
  rematchCountdownEl.classList.add('hidden');
  overlayBtn.onclick = () => {
    overlayEl.classList.add('hidden');
    fn();
  };
  overlayEl.classList.remove('hidden');
}

function check() {
  if (!won && tiles.some((t) => t.value >= 2048)) {
    won = true;
    if (duelActive && !duelEnded) {
      sendState({ won: true });
      endDuel('win', 'you reached 2048 first.');
      return;
    }
    show('you win', '2048. nice.', 'keep going', () => {});
    return;
  }
  if (!movesLeft()) {
    if (duelActive && !duelEnded) {
      sendState({ over: true });
      endDuelOnPoints(true);
      return;
    }
    show('game over', 'score: ' + score, 'try again', startGame);
  }
}

function updateBestScore() {
  if (score <= best) return;
  best = score;
  bestEl.textContent = best;
  try { localStorage.setItem('2048-best', best); } catch (e) {}
  renderIdentity();
  clearTimeout(bestPushTimer);
  bestPushTimer = setTimeout(() => {
    pushProfile();
    send({ type: 'best', best: cleanBest(best) });
  }, 800);
  if (duelActive && !duelEnded) {
    bestStat.classList.remove('hidden');
    flash(bestStat, 'bump');
  }
}

function slide(dir) {
  if (countdownActive || busy || !overlayEl.classList.contains('hidden')) return;

  const [dr, dc] = DIRS[dir];
  const prev = grid;
  grid = blank();
  tiles.forEach((t) => { t.merged = false; });

  const rows = dr === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];
  const cols = dc === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];

  let moved = false;
  let gained = 0;
  const gone = [];

  for (const r of rows) {
    for (const c of cols) {
      const t = prev[r][c];
      if (!t) continue;

      let nr = r;
      let nc = c;
      let eaten = false;

      while (true) {
        const tr = nr + dr;
        const tc = nc + dc;
        if (tr < 0 || tr >= SIZE || tc < 0 || tc >= SIZE) break;

        const other = grid[tr][tc];
        if (other) {
          if (other.value === t.value && !other.merged) {
            other.merged = true;
            other.value *= 2;
            paint(other);
            flash(other.el, 'merged');
            gained += other.value;
            t.el.style.left = tc * STEP + '%';
            t.el.style.top = tr * STEP + '%';
            gone.push(t);
            moved = true;
            eaten = true;
          }
          break;
        }

        nr = tr;
        nc = tc;
      }

      if (eaten) continue;

      if (nr !== r || nc !== c) moved = true;
      grid[nr][nc] = t;
      t.el.style.left = nc * STEP + '%';
      t.el.style.top = nr * STEP + '%';
    }
  }

  if (!moved) return;

  busy = true;

  if (gained) {
    score += gained;
    scoreEl.textContent = score;
    flash(scoreEl, 'bump');
    updateBestScore();
  }

  const myGen = gen;
  setTimeout(() => {
    if (myGen !== gen) return;
    gone.forEach((t) => t.el.remove());
    tiles = tiles.filter((t) => !gone.includes(t));
    randomTile();
    tiles.forEach((t) => { t.merged = false; });
    busy = false;
    if (duelEnded) {
      busy = true;
      return;
    }
    sendState();
    check();
  }, 100);
}

function start() {
  gen++;
  grid = blank();
  tiles = [];
  score = 0;
  won = busy = false;
  scoreEl.textContent = '0';
  tilesEl.innerHTML = '';
  overlayEl.classList.add('hidden');
  randomTile();
  randomTile();
}

function startGame() {
  if (duelActive || atHome) exitDuel();
  bestStat.classList.remove('hidden');
  rng = Math.random;
  start();
}

function send(msg) {
  if (conn && conn.open) conn.send(msg);
}

function cleanChatText(text) {
  const clean = String(text || '').trim().slice(0, 300);
  return clean ? censorProfanity(clean) : '';
}

function addChatMessage(who, text, record = true) {
  if (record) {
    chatHistory.push({ who, text });
    if (chatHistory.length > 200) chatHistory.shift();
  }
  const row = document.createElement('p');
  row.className = 'chat-message' + (who === 'you' ? ' mine' : '');
  const name = document.createElement('span');
  name.className = 'chat-name';
  name.textContent = who;
  const body = document.createElement('span');
  body.className = 'chat-text';
  body.textContent = text;
  row.append(name, body);
  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderChatHistory() {
  chatMessages.textContent = '';
  for (const m of chatHistory) addChatMessage(m.who, m.text, false);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showChat() {
  renderChatHistory();
  renderChatTitle();
  chatStatus.textContent = duelEnded ? 'duel over. chat still open.' : 'dueling';
  lobbyView.classList.add('hidden');
  chatView.classList.remove('hidden');
  duelPanel.setAttribute('aria-label', 'chat with ' + rivalName);
}

function hideChat() {
  chatView.classList.add('hidden');
  lobbyView.classList.remove('hidden');
  duelPanel.setAttribute('aria-label', 'available players for duels');
  chatInput.value = '';
}

function sendState(extra) {
  if (!duelActive || duelEnded) return;
  send({ type: 'state', score, best: cleanBest(best), ...(extra || {}) });
}

function sendActivity(force) {
  if (countdownActive || !duelActive || duelEnded) return;
  const now = Date.now();
  if (!force && now - lastActivitySentAt < ACTIVITY_SEND_GAP_MS) return;
  lastActivitySentAt = now;
  send({ type: 'activity', idle: Math.max(0, now - lastLocalActivityAt) });
}

function showInactivityWarning(title, text) {
  if (inactivityWarningTitleEl.textContent !== title) inactivityWarningTitleEl.textContent = title;
  if (inactivityWarningTextEl.textContent !== text) inactivityWarningTextEl.textContent = text;
  if (inactivityWarningEl.classList.contains('hidden')) {
    inactivityWarningEl.classList.remove('hidden');
    inactivityWarningShown = true;
  }
}

function hideInactivityWarning() {
  inactivityWarningShown = false;
  if (!inactivityWarningEl.classList.contains('hidden')) inactivityWarningEl.classList.add('hidden');
}

function hideRivalInactivePrompt(immediate) {
  rivalInactivePromptOpen = false;
  if (immediate) {
    const pending = modalTimers.get(rivalInactiveModal);
    if (pending) {
      clearTimeout(pending);
      modalTimers.delete(rivalInactiveModal);
    }
    rivalInactiveModal.classList.add('hidden');
    rivalInactiveModal.classList.remove('closing');
    return;
  }
  closeModal(rivalInactiveModal);
}

function showRivalInactivePrompt() {
  if (rivalInactivePromptOpen || !duelActive || duelEnded) return;
  rivalInactivePromptOpen = true;
  openModal(rivalInactiveModal);
  rivalInactiveWaitBtn.focus({ preventScroll: true });
}

function stopInactivityTracking() {
  if (inactivityTimer) clearInterval(inactivityTimer);
  inactivityTimer = null;
  inactivityWarningShown = false;
  inactivityPending = false;
  inactivityPendingSince = 0;
  hideInactivityWarning();
  hideRivalInactivePrompt(true);
}

function startInactivityTracking() {
  stopInactivityTracking();
  const now = Date.now();
  lastLocalActivityAt = now;
  lastRivalActivityAt = now;
  lastActivitySentAt = now;
  inactivityTimer = setInterval(tickInactivity, INACTIVITY_CHECK_MS);
}

function markSelfInactive(now) {
  if (inactivityPending) return;
  inactivityPending = true;
  inactivityPendingSince = now;
  send({ type: 'inactive' });
}

function forfeitInactive() {
  if (!duelActive || duelEnded) return;
  send({ type: 'forfeit', reason: 'inactive' });
  endDuel('lose', 'you were inactive.');
}

function resumeAfterInactiveWait() {
  if (!duelActive || duelEnded) return;
  const now = Date.now();
  inactivityPending = false;
  inactivityPendingSince = 0;
  lastLocalActivityAt = now;
  lastRivalActivityAt = now;
  lastActivitySentAt = now;
  hideInactivityWarning();
  hideRivalInactivePrompt();
  send({ type: 'activity', idle: 0 });
}

function claimInactiveWin() {
  if (!duelActive || duelEnded) return;
  send({ type: 'inactive-win' });
  endDuel('win', 'rival went inactive.');
}

function waitForInactiveRival() {
  if (!duelActive || duelEnded) return;
  lastRivalActivityAt = Date.now();
  hideRivalInactivePrompt();
  send({ type: 'inactive-wait' });
}

function noteActivity() {
  if (countdownActive || !duelActive || duelEnded) return;
  const now = Date.now();
  const returning = inactivityPending || now - lastLocalActivityAt >= INACTIVITY_WARNING_MS;
  lastLocalActivityAt = now;
  if (inactivityPending) {
    inactivityPending = false;
    inactivityPendingSince = 0;
  }
  if (inactivityWarningShown || returning) hideInactivityWarning();
  sendActivity(returning);
}

function tickInactivity() {
  if (countdownActive || !duelActive || duelEnded) return;
  const now = Date.now();
  const idle = now - lastLocalActivityAt;

  if (!inactivityPending && idle >= INACTIVITY_MS) markSelfInactive(now);
  if (inactivityPending) {
    if (now - inactivityPendingSince >= INACTIVITY_RESPONSE_MS) {
      forfeitInactive();
      return;
    }
    const left = Math.max(0, Math.ceil((inactivityPendingSince + INACTIVITY_RESPONSE_MS - now) / 1000));
    showInactivityWarning("you're inactive", `waiting on your rival. forfeiting in ${left}s.`);
  } else if (idle >= INACTIVITY_WARNING_MS) {
    const left = Math.max(0, Math.ceil((lastLocalActivityAt + INACTIVITY_MS - now) / 1000));
    showInactivityWarning('still there?', `move your mouse or press any key within ${left}s or you forfeit.`);
  } else if (inactivityWarningShown) {
    hideInactivityWarning();
  }

  if (!rivalInactivePromptOpen && now - lastRivalActivityAt >= INACTIVITY_MS) showRivalInactivePrompt();
  if (now - lastActivitySentAt >= ACTIVITY_HEARTBEAT_MS) sendActivity(true);
}

function setLobbyStatus(text) {
  const state = text === 'online' ? 'online' : text.startsWith('could not') ? 'error' : 'connecting';
  duelPanel.dataset.state = state;
  const online = state === 'online';
  const wasOnline = !lobbyIdentityBtn.classList.contains('hidden');
  lobbyIdentityBtn.classList.toggle('hidden', !online);
  lobbyStatus.classList.toggle('hidden', online);
  if (online) {
    renderIdentity();
    if (wasOnline && lobbyStatus.textContent === 'online') return;
    lobbyStatus.textContent = 'online';
    flash(lobbyIdentityBtn, 'bump');
    return;
  }
  if (!wasOnline && lobbyStatus.textContent === text) return;
  lobbyStatus.textContent = text;
  flash(lobbyStatus, 'bump');
}

function setLobbyHint(text) {
  if (lobbyHint.textContent === text) return;
  lobbyHint.textContent = text;
  flash(lobbyHint, 'bump');
}

function openModal(modal) {
  const pending = modalTimers.get(modal);
  if (pending) {
    clearTimeout(pending);
    modalTimers.delete(modal);
  }
  modal.classList.remove('hidden', 'closing');
  void modal.offsetWidth;
}

function closeModal(modal) {
  if (modal.classList.contains('hidden') || modal.classList.contains('closing')) return;
  const pending = modalTimers.get(modal);
  if (pending) clearTimeout(pending);
  modal.classList.add('closing');
  modalTimers.set(modal, setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('closing');
    modalTimers.delete(modal);
  }, prefersReducedMotion.matches ? 10 : MODAL_LEAVE_MS));
}

function isModalOpen(modal) {
  return !modal.classList.contains('hidden') && !modal.classList.contains('closing');
}

function getPlayerEmptyText() {
  return lobbyOnline
    ? 'no one else here yet. open it in another tab, or share it.'
    : 'looking for players...';
}

function syncPlayerEmpty(show) {
  if (show) {
    if (!playerEmptyEl) {
      playerEmptyEl = document.createElement('p');
      playerEmptyEl.className = 'player-empty';
      playerList.appendChild(playerEmptyEl);
    } else if (!playerEmptyEl.isConnected) {
      playerList.appendChild(playerEmptyEl);
    }
    const text = getPlayerEmptyText();
    if (playerEmptyEl.textContent !== text) playerEmptyEl.textContent = text;
  } else if (playerEmptyEl && playerEmptyEl.isConnected) {
    playerEmptyEl.remove();
  }
}

function createPlayerRow(id) {
  const row = document.createElement('div');
  row.className = 'player-row';
  row.dataset.playerId = id;

  const nameWrap = document.createElement('span');
  nameWrap.className = 'player-name';

  const indexEl = document.createElement('span');
  indexEl.className = 'player-index';
  indexEl.setAttribute('aria-hidden', 'true');

  const label = document.createElement('span');
  label.className = 'player-label';

  const bestEl2 = document.createElement('span');
  bestEl2.className = 'player-best';

  nameWrap.append(indexEl, label, bestEl2);

  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.type = 'button';
  btn.addEventListener('click', () => {
    const user = roster.find((u) => u.id === id);
    if (user && user.id !== myId) inviteUser(user);
  });

  row.append(nameWrap, btn);
  row.addEventListener('animationend', (e) => {
    if (e.target !== row || e.animationName !== 'player-in') return;
    row.classList.remove('entering');
    row.style.removeProperty('--enter-delay');
  });

  return {
    id, row, nameWrap, indexEl, label, bestEl: bestEl2, btn,
    name: '',
    best: null,
    flagCode: null,
    leaving: false,
    leaveTimer: null,
    leaveAnim: null,
    leaveToken: 0,
    flipAnim: null
  };
}

function cancelEntryFlip(entry) {
  if (!entry.flipAnim) return;
  try { entry.flipAnim.cancel(); } catch (e) {}
  entry.flipAnim = null;
}

function updatePlayerRow(entry, user, index) {
  const shortcut = index < 9 ? String(index + 1) : '';
  if (entry.indexEl.textContent !== shortcut) entry.indexEl.textContent = shortcut;
  entry.indexEl.classList.toggle('hidden', !shortcut);
  if (shortcut) entry.btn.setAttribute('aria-keyshortcuts', shortcut);
  else entry.btn.removeAttribute('aria-keyshortcuts');

  const country = user.country || '';
  if (entry.flagCode !== country) {
    entry.flagCode = country;
    const oldFlag = entry.nameWrap.querySelector('.flag');
    if (oldFlag) oldFlag.remove();
    if (country) {
      const flag = makeFlagImg(country);
      flag.classList.add('flag-in');
      entry.nameWrap.insertBefore(flag, entry.label);
    }
  }

  if (entry.name !== user.name) {
    const hadName = entry.name !== '';
    entry.name = user.name;
    entry.label.textContent = user.name;
    if (hadName) flash(entry.label, 'name-change');
  }

  const userBest = cleanBest(user.best);
  if (entry.best !== userBest) {
    entry.best = userBest;
    entry.bestEl.textContent = userBest ? '(' + userBest + ')' : '';
  }
  const title = bestTitle(userBest);
  if (title) entry.nameWrap.title = title;
  else entry.nameWrap.removeAttribute('title');

  const isTarget = Boolean(sentInvite && sentInvite.id === user.id);
  const label = isTarget ? 'invitation sent' : 'invite';
  if (entry.btn.textContent !== label) {
    entry.btn.textContent = label;
    if (isTarget) flash(entry.btn, 'sent-pop');
  }
  entry.btn.classList.toggle('is-sent', isTarget);
  entry.btn.disabled = Boolean(sentInvite) || duelActive || duelStarting || !lobbyOnline;
  entry.btn.setAttribute('aria-label', isTarget ? 'invite sent to ' + user.name : 'invite ' + user.name + ' to a duel');
}

function finishPlayerLeave(id, entry, token) {
  if (entry.leaveToken !== token) return;
  entry.row.remove();
  if (playerRows.get(id) === entry) playerRows.delete(id);
}

function cancelPlayerLeave(entry) {
  entry.leaveToken += 1;
  clearTimeout(entry.leaveTimer);
  entry.leaveTimer = null;
  if (entry.leaveAnim) {
    try { entry.leaveAnim.cancel(); } catch (e) {}
    entry.leaveAnim = null;
  }
  entry.row.classList.remove('leaving');
  entry.leaving = false;
}

function startPlayerLeave(id, entry) {
  if (entry.leaving) return;
  entry.leaving = true;
  entry.leaveToken += 1;
  cancelEntryFlip(entry);
  const token = entry.leaveToken;
  entry.row.classList.remove('entering');
  entry.row.style.removeProperty('--enter-delay');
  entry.row.classList.add('leaving');
  entry.indexEl.classList.add('hidden');
  entry.btn.disabled = true;

  const style = getComputedStyle(entry.row);
  const from = {
    height: entry.row.offsetHeight + 'px',
    marginBottom: style.marginBottom,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    borderTopWidth: style.borderTopWidth,
    borderBottomWidth: style.borderBottomWidth,
    opacity: 1,
    transform: 'translateX(0)'
  };
  const out = { ...from, opacity: 0, transform: 'translateX(16px)', offset: 0.55 };
  const to = {
    height: '0px',
    marginBottom: '0px',
    paddingTop: '0px',
    paddingBottom: '0px',
    borderTopWidth: '0px',
    borderBottomWidth: '0px',
    opacity: 0,
    transform: 'translateX(16px)'
  };
  if (entry.row.animate && !prefersReducedMotion.matches) {
    entry.leaveAnim = entry.row.animate([from, out, to], {
      duration: 260,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
    entry.leaveTimer = setTimeout(() => finishPlayerLeave(id, entry, token), 280);
  } else {
    entry.leaveTimer = setTimeout(() => finishPlayerLeave(id, entry, token), 0);
  }
}

function markPlayerEntering(entry, index) {
  entry.row.classList.remove('entering');
  entry.row.style.setProperty('--enter-delay', Math.min(index, 6) * 35 + 'ms');
  void entry.row.offsetWidth;
  entry.row.classList.add('entering');
}

function lobbyPlayers() {
  return roster
    .filter((user) => user.id !== myId)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function renderPlayers() {
  const sorted = lobbyPlayers();
  const activeIds = new Set(sorted.map((user) => user.id));

  const beforeRects = new Map();
  for (const [id, entry] of playerRows) {
    if (!entry.leaving && entry.row.isConnected) {
      beforeRects.set(id, entry.row.getBoundingClientRect());
    }
  }
  for (const entry of playerRows.values()) cancelEntryFlip(entry);

  for (const [id, entry] of playerRows) {
    if (activeIds.has(id) || entry.leaving) continue;
    if (!entry.row.isConnected) {
      playerRows.delete(id);
      continue;
    }
    startPlayerLeave(id, entry);
  }

  syncPlayerEmpty(sorted.length === 0);

  const activeEntries = [];
  const entering = [];
  for (const [index, user] of sorted.entries()) {
    let entry = playerRows.get(user.id);
    let fresh = false;
    if (!entry) {
      entry = createPlayerRow(user.id);
      playerRows.set(user.id, entry);
      fresh = true;
    } else if (entry.leaving) {
      cancelPlayerLeave(entry);
      fresh = true;
    } else if (!entry.row.isConnected) {
      fresh = true;
    }
    updatePlayerRow(entry, user, index);
    activeEntries.push(entry);
    if (fresh) entering.push(entry);
  }

  const activeSet = new Set(activeEntries);
  let anchor = null;
  for (const [id, entry] of playerRows) {
    if (!activeSet.has(id) && entry.leaving && entry.row.isConnected) {
      anchor = entry.row;
      break;
    }
  }
  if (!anchor && playerEmptyEl && playerEmptyEl.isConnected) anchor = playerEmptyEl;

  for (const entry of activeEntries) {
    playerList.insertBefore(entry.row, anchor);
  }
  if (playerEmptyEl && playerEmptyEl.isConnected) playerList.appendChild(playerEmptyEl);

  entering.forEach((entry, index) => markPlayerEntering(entry, index));

  if (!prefersReducedMotion.matches) {
    for (const [id, before] of beforeRects) {
      const entry = playerRows.get(id);
      if (!entry || entry.leaving || !entry.row.isConnected) continue;
      if (entry.row.classList.contains('entering') || !entry.row.animate) continue;
      const after = entry.row.getBoundingClientRect();
      const dy = before.top - after.top;
      if (Math.abs(dy) < 1) continue;
      const anim = entry.row.animate(
        [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      entry.flipAnim = anim;
      anim.finished.then(() => {
        if (entry.flipAnim === anim) entry.flipAnim = null;
      }).catch(() => {});
    }
  }
}

function updateName(value) {
  const candidate = cleanName(value);
  if (containsProfanity(candidate) || isNameTakenByOther(candidate)) return false;
  myName = candidate;
  renderIdentity();
  try { localStorage.setItem('2048-name', myName); } catch (e) {}
  clearTimeout(lobbyNameTimer);
  lobbyNameTimer = setTimeout(pushProfile, 200);
  return true;
}

function settingsNameProblem(value) {
  const candidate = cleanName(value);
  if (containsProfanity(candidate)) return 'pick a cleaner username.';
  if (isNameTakenByOther(candidate)) return 'that username is taken.';
  return '';
}

function validateSettingsName(focusOnError) {
  const error = settingsNameProblem(nameInput.value);
  settingsNameErrorEl.textContent = error;
  if (error && focusOnError) focusNameAtEnd(nameInput);
  return !error;
}

function broadcastRoster() {
  const users = [...lobbyUsers.entries()].map(([id, u]) => ({
    id,
    name: u.name,
    country: u.country || '',
    best: cleanBest(u.best)
  }));
  for (const [id, u] of lobbyUsers) {
    if (id === myId) {
      roster = users;
      renderPlayers();
    } else if (u.conn && u.conn.open) {
      u.conn.send({ type: 'roster', users });
    }
  }
}

function deliverTo(userId, msg) {
  if (userId === myId) {
    onLobbyMessage(msg);
    return;
  }
  const u = lobbyUsers.get(userId);
  if (u && u.conn && u.conn.open) u.conn.send(msg);
}

function routeLobby(fromId, msg) {
  if (!isLobbyHost) return;
  const from = lobbyUsers.get(fromId);
  if (!from) return;

  if (msg.type === 'profile') {
    if (typeof msg.name === 'string') from.name = filterName(msg.name);
    if (typeof msg.country === 'string') from.country = cleanCountry(msg.country);
    if ('best' in msg) from.best = cleanBest(msg.best);
    broadcastRoster();
    return;
  }

  if (msg.type === 'invite') {
    const toId = String(msg.to || '');
    const target = lobbyUsers.get(toId);
    if (!target || toId === fromId) {
      deliverTo(fromId, { type: 'declined', from: toId, reason: 'offline' });
      return;
    }
    deliverTo(toId, { type: 'invite', from: fromId, fromName: from.name, fromBest: cleanBest(from.best) });
    return;
  }

  if (msg.type === 'accept' || msg.type === 'decline' || msg.type === 'cancel') {
    const toId = String(msg.to || '');
    if (!lobbyUsers.has(toId)) return;
    const type = msg.type === 'accept' ? 'accept' : msg.type === 'cancel' ? 'cancel' : 'declined';
    deliverTo(toId, { type, from: fromId });
  }
}

function lobbySend(msg) {
  if (isLobbyHost) routeLobby(myId, msg);
  else if (lobbyConn && lobbyConn.open) lobbyConn.send(msg);
}

function acceptLobbyClient(c) {
  let userId = null;

  c.on('data', (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'hello') {
      const id = String(c.peer || '').slice(0, 64);
      if (!id) return;
      if (userId && userId !== id) {
        const prev = lobbyUsers.get(userId);
        if (prev && prev.conn === c) lobbyUsers.delete(userId);
      }
      userId = id;
      const existing = lobbyUsers.get(id);
      if (existing && existing.conn && existing.conn !== c) {
        try { existing.conn.close(); } catch (e) {}
      }
      lobbyUsers.set(id, {
        name: filterName(msg.name),
        country: cleanCountry(msg.country),
        best: cleanBest(msg.best),
        conn: c,
        lastSeen: Date.now()
      });
      broadcastRoster();
      return;
    }
    if (!userId) return;
    const user = lobbyUsers.get(userId);
    if (!user) return;
    user.lastSeen = Date.now();
    routeLobby(userId, msg);
  });

  const drop = () => {
    if (userId) {
      const user = lobbyUsers.get(userId);
      if (user && user.conn === c) {
        lobbyUsers.delete(userId);
        if (isLobbyHost) broadcastRoster();
      }
    }
  };

  c.on('close', drop);
  c.on('error', drop);
}

function onLobbyLost() {
  const old = lobbyConn;
  lobbyConn = null;
  if (old) { try { old.close(); } catch (e) {} }
  clearInterval(lobbyPingTimer);
  lobbyPingTimer = null;
  lobbyOnline = false;
  roster = [];
  clearPendingInvite();
  clearInviteTimer();
  sentInvite = null;
  renderPlayers();
  setLobbyStatus('connecting...');
  setLobbyHint('');
  scheduleRejoin();
}

function scheduleRejoin() {
  clearTimeout(rejoinTimer);
  rejoinTimer = setTimeout(() => {
    if (lobbyConn || isLobbyHost) return;
    ensureLobby();
  }, 700 + Math.random() * 900);
}

function connectToLobbyHost() {
  if (!myPeer || !myPeer.open || !myId || isLobbyHost) {
    scheduleRejoin();
    return;
  }
  setLobbyStatus('connecting...');
  let c;
  try {
    c = myPeer.connect(LOBBY_ID, { reliable: true });
  } catch (e) {
    scheduleRejoin();
    return;
  }
  lobbyConn = c;

  const openTimer = setTimeout(() => {
    if (lobbyConn === c && !lobbyOnline) onLobbyLost();
  }, 6000);

  c.on('open', () => {
    if (lobbyConn !== c) return;
    clearTimeout(openTimer);
    lobbyOnline = true;
    setLobbyStatus('online');
    c.send({ type: 'hello', id: myId, name: myName, country: myCountry, best: cleanBest(best) });
    clearInterval(lobbyPingTimer);
    lobbyPingTimer = setInterval(() => {
      if (lobbyConn && lobbyConn.open) lobbyConn.send({ type: 'ping' });
    }, 10000);
  });

  c.on('data', onLobbyMessage);
  c.on('close', () => {
    clearTimeout(openTimer);
    if (lobbyConn === c) onLobbyLost();
  });
  c.on('error', () => {
    clearTimeout(openTimer);
    if (lobbyConn === c) onLobbyLost();
  });
}

function ensureLobby() {
  if (!myPeer || !myId || isLobbyHost || lobbyConn) return;
  clearTimeout(rejoinTimer);
  setLobbyStatus('connecting...');

  let p;
  try {
    p = new Peer(LOBBY_ID, { debug: 1 });
  } catch (e) {
    connectToLobbyHost();
    return;
  }

  let settled = false;
  const fail = (err) => {
    if (settled) {
      if (lobbyPeer === p) {
        lobbyPeer = null;
        isLobbyHost = false;
        lobbyOnline = false;
        lobbyUsers = new Map();
        roster = [];
        renderPlayers();
        setLobbyStatus('connecting...');
        try { p.destroy(); } catch (e) {}
        scheduleRejoin();
      }
      return;
    }
    settled = true;
    if (lobbyPeer === p) lobbyPeer = null;
    try { p.destroy(); } catch (e) {}
    if (err && err.type === 'unavailable-id') connectToLobbyHost();
    else scheduleRejoin();
  };

  p.on('open', () => {
    if (settled || !myPeer || !myId) return;
    settled = true;
    lobbyPeer = p;
    isLobbyHost = true;
    lobbyOnline = true;
    lobbyUsers = new Map([[myId, {
      name: myName,
      country: myCountry,
      best: cleanBest(best),
      conn: null,
      lastSeen: Date.now()
    }]]);
    setLobbyStatus('online');
    broadcastRoster();
  });

  p.on('connection', (c) => {
    if (lobbyPeer !== p || !isLobbyHost) {
      try { c.close(); } catch (e) {}
      return;
    }
    acceptLobbyClient(c);
  });

  p.on('error', (err) => fail(err));

  p.on('disconnected', () => {
    if (lobbyPeer === p && !p.destroyed) {
      try { p.reconnect(); } catch (e) {}
    }
  });
}

function initPresence() {
  if (presenceStarted) return;
  presenceStarted = true;
  if (typeof Peer === 'undefined') {
    setLobbyStatus('could not load peerjs');
    return;
  }
  const p = new Peer({ debug: 1 });
  myPeer = p;

  p.on('open', (id) => {
    if (myPeer !== p) return;
    myId = id;
    ensureLobby();
  });

  p.on('connection', (c) => {
    if (c.metadata && c.metadata.duel) handleIncomingDuel(c);
    else { try { c.close(); } catch (e) {} }
  });

  p.on('error', (err) => {
    if (myPeer !== p) return;
    if (err.type === 'peer-unavailable' && String(err.message).includes(LOBBY_ID)) {
      if (!isLobbyHost && lobbyConn) onLobbyLost();
    } else if (err.type === 'peer-unavailable' && duelStarting && !duelActive &&
               expectedDuelPeer && String(err.message).includes(expectedDuelPeer)) {
      failDuelConnect();
    }
  });
}

function clearInviteTimer() {
  clearTimeout(inviteTimer);
  inviteTimer = null;
}

function clearPendingInvite() {
  clearTimeout(pendingInviteTimer);
  pendingInviteTimer = null;
  pendingInvite = null;
  hideInviteToast();
}

function failDuelConnect() {
  if (!duelStarting || duelActive) return;
  clearTimeout(duelConnectTimer);
  duelConnectTimer = null;
  const old = conn;
  conn = null;
  duelStarting = false;
  expectedDuelPeer = null;
  if (old) { try { old.close(); } catch (e) {} }
  setLobbyHint('could not connect.');
  renderPlayers();
}

function showInviteToast() {
  inviteNotificationSeq = ++notificationSeq;
  clearTimeout(inviteToastTimer);
  inviteToastTimer = null;
  inviteToast.classList.remove('hidden', 'closing');
  void inviteToast.offsetWidth;
}

function hideInviteToast() {
  if (inviteToast.classList.contains('hidden') || inviteToast.classList.contains('closing')) return;
  clearTimeout(inviteToastTimer);
  inviteToast.classList.add('closing');
  inviteToastTimer = setTimeout(() => {
    inviteToast.classList.add('hidden');
    inviteToast.classList.remove('closing');
    inviteToastTimer = null;
  }, prefersReducedMotion.matches ? 10 : 200);
}

function inviteUser(user) {
  if (duelActive || duelStarting || sentInvite) return;
  if (!lobbyOnline) {
    setLobbyHint('not connected to the lobby yet.');
    return;
  }
  sentInvite = { id: user.id, name: user.name };
  setLobbyHint('waiting for ' + user.name + '...');
  renderPlayers();
  lobbySend({ type: 'invite', to: user.id });
  clearInviteTimer();
  inviteTimer = setTimeout(() => {
    if (sentInvite && sentInvite.id === user.id) {
      sentInvite = null;
      lobbySend({ type: 'cancel', to: user.id });
      setLobbyHint(user.name + ' did not respond.');
      renderPlayers();
    }
  }, 30000);
}

function acceptPendingInvite() {
  if (!pendingInvite) return;
  const inv = pendingInvite;
  clearPendingInvite();
  if (duelActive || duelStarting) {
    lobbySend({ type: 'decline', to: inv.from });
    return;
  }
  endSessionUnavailable();
  duelStarting = true;
  rivalName = inv.name || 'rival';
  rivalBest = cleanBest(inv.best);
  rivalId = inv.from;
  expectedDuelPeer = inv.from;
  lobbySend({ type: 'accept', to: inv.from });
  closeDuelPanel();
  renderPlayers();
  clearTimeout(duelConnectTimer);
  duelConnectTimer = setTimeout(() => {
    if (duelStarting && !duelActive) failDuelConnect();
  }, 10000);
}

function declinePendingInvite() {
  if (!pendingInvite) return;
  const inv = pendingInvite;
  clearPendingInvite();
  lobbySend({ type: 'decline', to: inv.from });
}

function onInviteAccepted(fromId) {
  if (!sentInvite || sentInvite.id !== fromId) return;
  clearInviteTimer();
  rivalName = sentInvite.name || 'rival';
  const rivalUser = roster.find((u) => u.id === fromId);
  rivalBest = rivalUser ? cleanBest(rivalUser.best) : null;
  endSessionUnavailable();
  rivalId = fromId;
  sentInvite = null;
  setLobbyHint('');
  renderPlayers();
  startDirectDuel(fromId);
  renderPlayers();
}

function onLobbyMessage(msg) {
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'roster' && Array.isArray(msg.users)) {
    roster = msg.users
      .filter((u) => u && typeof u.id === 'string')
      .map((u) => ({ id: u.id, name: filterName(u.name), country: cleanCountry(u.country), best: cleanBest(u.best) }));
    if (pendingInvite && !roster.some((u) => u.id === pendingInvite.from)) {
      clearPendingInvite();
    }
    if (rivalId && conn && !duelActive && roster.some((u) => u.id === myId) &&
        !roster.some((u) => u.id === rivalId)) {
      onRivalGone();
    }
    if (rivalId) {
      const rivalUser = roster.find((u) => u.id === rivalId);
      if (rivalUser && cleanBest(rivalUser.best) !== rivalBest) {
        rivalBest = cleanBest(rivalUser.best);
        renderChatTitle();
      }
    }
    renderPlayers();
    checkNameTaken();
    return;
  }

  if (msg.type === 'invite') {
    const fromId = String(msg.from || '');
    if (!fromId || fromId === myId) return;
    if (sentInvite && sentInvite.id === fromId) {
      // Cross-invites: lower peer id hosts. Higher id drops its own
      // invite and takes the incoming one, so only one duel starts.
      if (String(myId) < fromId) {
        lobbySend({ type: 'decline', to: fromId });
        return;
      }
      clearInviteTimer();
      sentInvite = null;
      setLobbyHint('');
    }
    if (duelActive || duelStarting || pendingInvite) {
      lobbySend({ type: 'decline', to: fromId });
      return;
    }
    pendingInvite = { from: fromId, name: filterName(msg.fromName), best: cleanBest(msg.fromBest) };
    inviteNameEl.textContent = pendingInvite.name + bestSuffix(pendingInvite.best);
    const inviteTitle = bestTitle(pendingInvite.best);
    if (inviteTitle) inviteNameEl.title = inviteTitle;
    else inviteNameEl.removeAttribute('title');
    showInviteToast();
    clearTimeout(pendingInviteTimer);
    pendingInviteTimer = setTimeout(() => {
      if (pendingInvite && pendingInvite.from === fromId) clearPendingInvite();
    }, 30000);
    return;
  }

  if (msg.type === 'accept') {
    if (msg.from) onInviteAccepted(String(msg.from));
    return;
  }

  if (msg.type === 'cancel') {
    if (pendingInvite && pendingInvite.from === String(msg.from)) {
      clearPendingInvite();
    }
    return;
  }

  if (msg.type === 'declined') {
    if (sentInvite && sentInvite.id === String(msg.from)) {
      const who = sentInvite.name;
      clearInviteTimer();
      sentInvite = null;
      setLobbyHint(msg.reason === 'offline' ? who + ' is offline.' : who + ' declined.');
      renderPlayers();
    }
  }
}

function handleIncomingDuel(c) {
  if (duelActive || conn || !duelStarting || c.peer !== expectedDuelPeer) {
    try { c.close(); } catch (e) {}
    return;
  }
  conn = c;
  rivalId = c.peer;
  c.on('data', handleData);
  c.on('close', () => {
    if (conn !== c) return;
    if (!duelActive) failDuelConnect();
    else onConnClose();
  });
  c.on('error', () => {
    if (conn !== c) return;
    if (!duelActive) failDuelConnect();
    else onConnClose();
  });
}

function startDirectDuel(targetId) {
  if (duelActive || duelStarting || !myPeer || !myPeer.open) return;
  duelStarting = true;
  expectedDuelPeer = targetId;
  const c = myPeer.connect(targetId, { reliable: true, metadata: { duel: true } });
  conn = c;
  let opened = false;
  clearTimeout(duelConnectTimer);
  duelConnectTimer = setTimeout(() => {
    if (conn === c && !opened) failDuelConnect();
  }, 10000);

  c.on('open', () => {
    if (conn !== c) return;
    opened = true;
    clearTimeout(duelConnectTimer);
    duelConnectTimer = null;
    const seed = Math.floor(Math.random() * 0xFFFFFFFF) >>> 0;
    c.send({ type: 'start', seed, delayMs: COUNTDOWN_MS, best: cleanBest(best) });
    startDuel(seed, true, COUNTDOWN_MS);
  });

  c.on('data', handleData);

  const fail = () => {
    if (conn !== c) return;
    if (!opened) {
      failDuelConnect();
    } else {
      onConnClose();
    }
  };
  c.on('close', fail);
  c.on('error', fail);
}


function handleData(msg) {
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'start' && !isHost && !duelActive) {
    if ('best' in msg) rivalBest = cleanBest(msg.best);
    send({ type: 'best', best: cleanBest(best) });
    const delayMs = Math.min(10000, Math.max(0, Number(msg.delayMs) || COUNTDOWN_MS));
    startDuel(Number(msg.seed) >>> 0, false, delayMs);
    return;
  }
  if (msg.type === 'best') {
    const b = cleanBest(msg.best);
    if (b !== rivalBest) {
      rivalBest = b;
      renderChatTitle();
    }
    return;
  }
  if (msg.type === 'rematch') {
    onRematchVote(msg.vote);
    return;
  }
  if (msg.type === 'rematch-go') {
    onRematchGo(msg);
    return;
  }
  if (msg.type === 'rematch-ready') {
    onRematchReady();
    return;
  }
  if (msg.type === 'rematch-declined') {
    onRematchDeclined(msg.reason);
    return;
  }
  if (msg.type === 'presence') {
    if (msg.state === 'home') {
      rivalAtHome = true;
      if (duelEnded) renderRematch();
    }
    return;
  }
  if (msg.type === 'rematch-unavailable' || msg.type === 'leave') {
    sessionCleanEnd = true;
    if (duelActive && !duelEnded) endDuel('win', 'rival forfeited.');
    rivalUnavailable = true;
    rematchUnavailable('rival unavailable. no rematch.');
    return;
  }
  if (msg.type === 'chat' && (duelActive || atHome)) {
    const now = Date.now();
    if (now - lastChatReceivedAt < 500) return;
    const text = cleanChatText(msg.text);
    if (!text) return;
    lastChatReceivedAt = now;
    addChatMessage(rivalName, text);
    if (atHome) setLobbyHint('new message from ' + rivalName + '.');
    return;
  }
  if (msg.type === 'activity' && duelActive) {
    const now = Date.now();
    const idle = Math.max(0, Number(msg.idle) || 0);
    lastRivalActivityAt = now - idle;
    if (rivalInactivePromptOpen && idle < INACTIVITY_MS) hideRivalInactivePrompt();
    return;
  }
  if (msg.type === 'inactive' && duelActive && !duelEnded) {
    showRivalInactivePrompt();
    return;
  }
  if (msg.type === 'inactive-wait' && duelActive && !duelEnded) {
    resumeAfterInactiveWait();
    return;
  }
  if (msg.type === 'inactive-win' && duelActive && !duelEnded) {
    endDuel('lose', 'rival took the win after you went inactive.');
    return;
  }
  if (msg.type === 'forfeit' && duelActive && !duelEnded) {
    endDuel('win', msg.reason === 'inactive' ? 'rival went inactive.' : 'rival forfeited.');
    return;
  }
  if (msg.type === 'state' && duelActive) {
    if (typeof msg.score === 'number' && !duelEnded) {
      rivalScore = msg.score;
      rivalScoreEl.textContent = rivalScore;
    }
    if ('best' in msg && cleanBest(msg.best) !== rivalBest) {
      rivalBest = cleanBest(msg.best);
      renderChatTitle();
    }
    if (msg.won && !duelEnded) endDuel('lose', 'rival reached 2048 first.');
    else if (msg.over && !duelEnded) endDuelOnPoints(false);
  }
}

function onConnClose() {
  if (!duelActive && !atHome) return;
  cancelCountdown();
  if (duelEnded || atHome) {
    if (sessionCleanEnd) {
      conn = null;
      renderRematch();
      return;
    }
    onRivalGone();
    return;
  }
  duelEnded = true;
  busy = true;
  chatStatus.textContent = 'rival disconnected.';
  stopInactivityTracking();
  show('duel ended', 'rival disconnected.', 'go to lobby', () => {
    goHome();
  });
}

function startDuel(seed, host, delayMs, isRematch) {
  if (chatHistoryFor !== rivalId) {
    chatHistory = [];
    chatHistoryFor = rivalId;
  }
  atHome = false;
  rivalAtHome = false;
  rivalUnavailable = false;
  sessionCleanEnd = false;
  hideRematchToast();
  resetRematch(!isRematch);
  clearTimeout(duelConnectTimer);
  duelConnectTimer = null;
  expectedDuelPeer = null;
  isHost = host;
  duelActive = true;
  duelEnded = false;
  duelStarting = false;
  rivalScore = 0;
  rivalScoreEl.textContent = '0';
  rivalStat.classList.remove('hidden');
  newGameBtn.classList.add('hidden');
  bestStat.classList.add('hidden');
  document.body.classList.add('in-duel');
  duelBtn.textContent = 'leave duel';
  duelPanel.classList.remove('attention');
  showChat();
  send({ type: 'best', best: cleanBest(best) });
  if (isDuelDrawerMode()) closeDuelPanel();
  renderPlayers();
  rng = mulberry32(seed);
  start();
  beginCountdown(delayMs);
}

function beginCountdown(delayMs) {
  delayMs = Math.min(10000, Math.max(0, Number(delayMs) || COUNTDOWN_MS));
  cancelCountdown();
  countdownActive = true;
  busy = true;
  chatStatus.textContent = 'starting...';
  countdownEl.classList.remove('hidden', 'leaving');
  const endsAt = performance.now() + delayMs;
  let shown = '';
  const tick = () => {
    const remaining = endsAt - performance.now();
    if (remaining <= 0) {
      finishCountdown();
      return;
    }
    const label = String(Math.min(3, Math.ceil(remaining / (COUNTDOWN_MS / 3))));
    if (label !== shown) {
      shown = label;
      countdownNumberEl.textContent = label;
      countdownNumberEl.classList.remove('go');
      flash(countdownNumberEl, 'pop');
    }
    countdownTimer = setTimeout(tick, Math.min(50, remaining));
  };
  tick();
}

function finishCountdown() {
  countdownTimer = null;
  countdownActive = false;
  countdownNumberEl.textContent = 'go!';
  countdownNumberEl.classList.add('go');
  flash(countdownNumberEl, 'pop');
  countdownEl.classList.add('leaving');
  countdownHideTimer = setTimeout(() => {
    countdownHideTimer = null;
    countdownEl.classList.add('hidden');
    countdownEl.classList.remove('leaving');
  }, GO_HOLD_MS);
  if (!duelActive || duelEnded) return;
  busy = false;
  chatStatus.textContent = (myWins || rivalWins)
    ? 'dueling · series ' + myWins + '-' + rivalWins
    : 'dueling';
  startInactivityTracking();
  sendState();
}

function cancelCountdown() {
  if (countdownTimer) clearTimeout(countdownTimer);
  if (countdownHideTimer) clearTimeout(countdownHideTimer);
  countdownTimer = null;
  countdownHideTimer = null;
  countdownActive = false;
  countdownEl.classList.add('hidden');
  countdownEl.classList.remove('leaving');
}


// Rematch: both vote on the end screen, then a 3s withdraw window there.
// After that the host sends the seed and the guest acks before the host
// starts, so a last-second withdraw cancels instead of desyncing. The
// fresh board then uses the normal 3-2-1 countdown.
function clearRematchTimer() {
  if (rematchTimer) clearInterval(rematchTimer);
  rematchTimer = null;
  rematchEndsAt = 0;
}

function sessionLive() {
  return Boolean(conn && conn.open && rivalId);
}

function hideRematchToast() {
  clearTimeout(rematchToastTimer);
  rematchToastTimer = null;
  rematchToast.classList.add('hidden');
  rematchToast.classList.remove('closing');
}

function clearRematchRequestTimer() {
  clearTimeout(rematchRequestTimer);
  rematchRequestTimer = null;
}

// A lone vote is a request: it expires after 30s, like duel invites.
function syncRematchTimers() {
  if (myRematchVote && !rivalRematchVote && rematchPhase === 'voting') {
    if (!rematchRequestTimer) {
      rematchRequestTimer = setTimeout(() => {
        rematchRequestTimer = null;
        if (!myRematchVote || rivalRematchVote || rematchPhase !== 'voting') return;
        myRematchVote = false;
        send({ type: 'rematch', vote: false });
        rematchNote = 'rematch request expired.';
        renderRematch();
      }, REMATCH_REQUEST_MS);
    }
  } else {
    clearRematchRequestTimer();
  }
  if (atHome && rivalRematchVote && !myRematchVote && rematchPhase === 'voting') {
    if (!rematchToastTimer) {
      rematchToastTimer = setTimeout(() => {
        rematchToastTimer = null;
        if (atHome && rivalRematchVote && !myRematchVote && rematchPhase === 'voting') {
          declineRematch('expired');
        }
      }, REMATCH_REQUEST_MS);
    }
  } else if (rematchPhase !== 'voting') {
    clearTimeout(rematchToastTimer);
    rematchToastTimer = null;
  }
}

function resetRematch(clearSeries) {
  clearRematchTimer();
  clearRematchRequestTimer();
  myRematchVote = false;
  rivalRematchVote = false;
  rematchPhase = 'none';
  rematchNote = '';
  pendingRematchSeed = null;
  if (clearSeries) {
    myWins = 0;
    rivalWins = 0;
  }
  renderRematch();
}

function renderRematch() {
  const votes = (myRematchVote ? 1 : 0) + (rivalRematchVote ? 1 : 0);
  const showUi = duelActive && duelEnded && rematchPhase !== 'none';
  overlaySeriesEl.classList.toggle('hidden', !showUi);
  rematchBtn.classList.toggle('hidden', !showUi);
  rematchStatusEl.classList.toggle('hidden', !showUi);

  // Lobby row: rematch from the home page (covers both-home too).
  const showLobby = atHome && sessionLive() && !rivalUnavailable &&
    (rematchPhase === 'voting' || rematchPhase === 'countdown' || rematchPhase === 'starting');
  lobbyRematchEl.classList.toggle('hidden', !showLobby);
  if (showLobby) {
    lobbyRematchText.textContent = 'series · you ' + myWins + ' - ' + rivalWins + ' ' + rivalName +
      (rematchNote ? ' · ' + rematchNote : '');
    lobbyRematchBtn.disabled = rematchPhase === 'starting';
    lobbyRematchBtn.setAttribute('aria-pressed', String(myRematchVote));
    lobbyRematchBtn.textContent = rematchPhase === 'starting' ? 'starting... · 2/2'
      : rematchPhase === 'countdown' ? 'cancel rematch · 2/2'
      : myRematchVote ? 'waiting for rival · 1/2'
      : 'rematch ' + rivalName + ' · ' + votes + '/2';
  }

  // Mini notification when the rival asks while we are home.
  const showToast = atHome && sessionLive() && !rivalUnavailable &&
    ((rematchPhase === 'voting' && rivalRematchVote && !myRematchVote) ||
     rematchPhase === 'countdown' || rematchPhase === 'starting');
  rematchToast.classList.toggle('hidden', !showToast);
  const notificationKey = !showToast ? ''
    : rematchPhase === 'countdown' ? 'countdown'
    : rematchPhase === 'voting' && rivalRematchVote && !myRematchVote ? 'voting'
    : '';
  if (notificationKey && notificationKey !== rematchNotificationKey) {
    rematchNotificationSeq = ++notificationSeq;
  }
  rematchNotificationKey = notificationKey;
  if (showToast) {
    rematchToastName.textContent = rivalName;
    if (rematchPhase === 'countdown') {
      const left = Math.max(1, Math.ceil((rematchEndsAt - Date.now()) / 1000));
      rematchToastText.textContent = 'rematch starting in ' + left + '...';
      rematchAcceptBtn.classList.add('hidden');
      rematchDeclineBtn.textContent = 'cancel (n)';
    } else if (rematchPhase === 'starting') {
      rematchToastText.textContent = 'starting the rematch...';
      rematchAcceptBtn.classList.add('hidden');
      rematchDeclineBtn.textContent = 'cancel (n)';
      rematchDeclineBtn.disabled = true;
    } else {
      rematchToastText.textContent = 'wants a rematch · series ' + myWins + '-' + rivalWins;
      rematchAcceptBtn.classList.remove('hidden');
      rematchDeclineBtn.textContent = 'decline (n)';
      rematchDeclineBtn.disabled = false;
    }
  }

  syncRematchTimers();
  if (!showUi) {
    rematchCountdownEl.classList.add('hidden');
    return;
  }
  overlaySeriesEl.textContent = 'series · you ' + myWins + ' - ' + rivalWins + ' ' + rivalName;
  rematchBtn.setAttribute('aria-pressed', String(myRematchVote));
  rematchCountdownEl.classList.toggle('hidden', rematchPhase !== 'countdown');

  if (rematchPhase === 'unavailable') {
    rematchBtn.disabled = true;
    rematchBtn.textContent = 'rematch · ' + votes + '/2';
    rematchStatusEl.textContent = rematchNote || 'rival unavailable. no rematch.';
  } else if (rematchPhase === 'starting') {
    rematchBtn.disabled = true;
    rematchBtn.textContent = 'starting... · 2/2';
    rematchStatusEl.textContent = 'starting the rematch...';
  } else if (rematchPhase === 'countdown') {
    const remaining = rematchEndsAt - Date.now();
    rematchBtn.disabled = false;
    rematchBtn.textContent = 'cancel rematch · 2/2';
    rematchCountdownEl.textContent = remaining > 0
      ? String(Math.ceil(remaining / 1000))
      : '...';
    rematchStatusEl.textContent = 'both agreed. tap cancel rematch if you changed your mind.';
  } else {
    rematchBtn.disabled = false;
    if (myRematchVote) {
      rematchBtn.textContent = 'waiting for rival · 1/2';
      rematchStatusEl.textContent = rematchNote ||
        (rivalAtHome ? rivalName + ' is on the home page. they got a notification.' : 'you agreed. tap again to withdraw.');
    } else if (rivalRematchVote) {
      rematchBtn.textContent = 'rematch · 1/2';
      rematchStatusEl.textContent = rematchNote || rivalName + ' wants a rematch.';
    } else {
      rematchBtn.textContent = 'rematch · 0/2';
      rematchStatusEl.textContent = rematchNote ||
        (rivalAtHome ? rivalName + ' went home. rematch will notify them.' : 'rematch if you both want one.');
    }
  }
}

function beginRematchCountdown() {
  if (rematchPhase === 'countdown' || rematchPhase === 'starting') return;
  rematchPhase = 'countdown';
  rematchNote = '';
  rematchEndsAt = Date.now() + REMATCH_COUNTDOWN_MS;
  clearInterval(rematchTimer);
  rematchTimer = setInterval(tickRematchCountdown, 100);
  chatStatus.textContent = 'rematch agreed...';
  renderRematch();
}

function tickRematchCountdown() {
  if (rematchPhase !== 'countdown') {
    clearRematchTimer();
    return;
  }
  if (rematchEndsAt - Date.now() > 0) {
    renderRematch();
    return;
  }
  clearRematchTimer();
  if (!isHost) {
    // Guest waits for the host's rematch-go. Withdrawing is still
    // allowed until it arrives; the host then cancels on our vote.
    renderRematch();
    return;
  }
  rematchPhase = 'starting';
  pendingRematchSeed = Math.floor(Math.random() * 0xFFFFFFFF) >>> 0;
  send({ type: 'rematch-go', seed: pendingRematchSeed, delayMs: COUNTDOWN_MS });
  renderRematch();
}

function cancelRematchCountdown(note) {
  clearRematchTimer();
  rematchPhase = 'voting';
  pendingRematchSeed = null;
  rematchNote = note || '';
  chatStatus.textContent = 'duel over. chat still open.';
  renderRematch();
}

function toggleRematchVote() {
  if (!duelEnded || !sessionLive() || rivalUnavailable) return;
  if (rematchPhase === 'none' || rematchPhase === 'unavailable' ||
      rematchPhase === 'starting') return;
  if (rematchPhase === 'countdown') {
    myRematchVote = false;
    send({ type: 'rematch', vote: false });
    cancelRematchCountdown('you cancelled the rematch.');
    return;
  }
  myRematchVote = !myRematchVote;
  rematchNote = '';
  send({ type: 'rematch', vote: myRematchVote });
  if (myRematchVote && rivalRematchVote) beginRematchCountdown();
  else renderRematch();
}

function onRematchVote(vote) {
  if (!duelEnded || !sessionLive()) return;
  if (rematchPhase === 'none' || rematchPhase === 'unavailable') return;
  vote = Boolean(vote);
  if (vote === rivalRematchVote) return; // duplicate, ignore
  const wasCountingDown = rematchPhase === 'countdown' || rematchPhase === 'starting';
  rivalRematchVote = vote;
  rematchNote = '';
  if (!vote && wasCountingDown) {
    cancelRematchCountdown('rival cancelled the rematch.');
    return;
  }
  if (vote && myRematchVote) beginRematchCountdown();
  else renderRematch();
}

function onRematchGo(msg) {
  if (isHost || !duelEnded || !sessionLive()) return;
  if (!myRematchVote || !rivalRematchVote) {
    // We withdrew while the host was starting. Tell them again so
    // they cancel instead of starting alone.
    send({ type: 'rematch', vote: false });
    if (rematchPhase === 'countdown') cancelRematchCountdown('you cancelled the rematch.');
    return;
  }
  const delayMs = Math.min(10000, Math.max(0, Number(msg.delayMs) || COUNTDOWN_MS));
  send({ type: 'rematch-ready' });
  startDuel(Number(msg.seed) >>> 0, false, delayMs, true);
}

function onRematchReady() {
  if (!isHost || rematchPhase !== 'starting' || pendingRematchSeed === null) return;
  const seed = pendingRematchSeed;
  pendingRematchSeed = null;
  startDuel(seed, true, COUNTDOWN_MS, true);
}

function rematchUnavailable(note) {
  if (!duelEnded && !atHome) return;
  clearRematchTimer();
  rematchPhase = 'unavailable';
  pendingRematchSeed = null;
  rematchNote = note;
  myRematchVote = false;
  rivalRematchVote = false;
  clearRematchRequestTimer();
  hideRematchToast();
  chatStatus.textContent = 'rival unavailable.';
  if (atHome) setLobbyHint(note);
  renderRematch();
}

function onRematchDeclined(reason) {
  if (!duelEnded) return;
  myRematchVote = false;
  clearRematchRequestTimer();
  rematchNote = reason === 'expired'
    ? 'rematch request expired.'
    : rivalName + ' declined the rematch.';
  if (atHome) setLobbyHint(rematchNote);
  renderRematch();
}

function declineRematch(reason) {
  if (rematchPhase === 'countdown') {
    toggleRematchVote();
    return;
  }
  rivalRematchVote = false;
  rematchNote = '';
  send({ type: 'rematch-declined', reason: reason || 'declined' });
  hideRematchToast();
  renderRematch();
}

function acceptRematch() {
  if (!atHome || !rivalRematchVote || myRematchVote) return;
  myRematchVote = true;
  rematchNote = '';
  send({ type: 'rematch', vote: true });
  beginRematchCountdown();
}

// Rival closed the tab / vanished: session and chat history are gone.
function onRivalGone() {
  const wasHome = atHome;
  sessionCleanEnd = true;
  rivalUnavailable = true;
  rematchUnavailable('rival unavailable. no rematch.');
  chatHistory = [];
  chatHistoryFor = null;
  chatMessages.textContent = '';
  const old = conn;
  conn = null;
  if (old) { try { old.close(); } catch (e) {} }
  if (wasHome) {
    atHome = false;
    duelEnded = false;
    busy = false;
    renderPlayers();
  }
  renderRematch();
}

// End the kept-alive session because we entered solo / another duel.
// Chat history stays for a later re-duel with the same rival.
function endSessionUnavailable() {
  if (!conn && !atHome) return;
  if (sessionLive()) {
    try { conn.send({ type: 'rematch-unavailable' }); } catch (e) {}
  }
  sessionCleanEnd = true;
  atHome = false;
  rivalAtHome = false;
  const old = conn;
  conn = null;
  if (old) { try { old.close(); } catch (e) {} }
  resetRematch(false);
  hideRematchToast();
  renderRematch();
}

// Go to the home page after a duel, keeping the connection (and chat)
// alive so the rival can still ask for a rematch by notification.
function goHome() {
  if (!duelActive || !duelEnded) return;
  atHome = true;
  duelActive = false;
  overlayEl.classList.add('hidden');
  busy = true;
  rivalStat.classList.add('hidden');
  bestStat.classList.remove('hidden');
  newGameBtn.classList.remove('hidden');
  document.body.classList.remove('in-duel');
  hideChat();
  duelBtn.textContent = 'duels';
  send({ type: 'presence', state: 'home' });
  renderPlayers();
  renderRematch();
  if (isDuelDrawerMode()) openDuelPanel();
}

rematchBtn.addEventListener('click', toggleRematchVote);
lobbyRematchBtn.addEventListener('click', toggleRematchVote);
rematchAcceptBtn.addEventListener('click', acceptRematch);
rematchDeclineBtn.addEventListener('click', () => declineRematch());

// Someone ran out of moves. Duel ends now, more points wins.
function endDuelOnPoints(iDied) {
  const dead = iDied ? 'no moves left.' : 'rival ran out of moves.';
  if (score > rivalScore) {
    endDuel('win', dead + ' you win on points, ' + score + ' to ' + rivalScore + '.');
  } else if (score < rivalScore) {
    endDuel('lose', dead + ' rival wins on points, ' + rivalScore + ' to ' + score + '.');
  } else {
    endDuel('draw', dead + ' tied on points, ' + score + ' each.');
  }
}

function endDuel(result, text) {
  if (duelEnded) return;
  cancelCountdown();
  duelEnded = true;
  if (result === 'win') myWins++;
  else if (result === 'lose') rivalWins++;
  myRematchVote = false;
  rivalRematchVote = false;
  rematchPhase = 'voting';
  rematchNote = '';
  chatStatus.textContent = 'duel over. chat still open.';
  busy = true;
  stopInactivityTracking();
  show(
    result === 'win' ? 'you win' : result === 'draw' ? 'draw' : 'you lose',
    text,
    'go to lobby',
    () => {
      goHome();
    }
  );
  overlayBtn.classList.add('ghost');
  renderRematch();
}

function exitDuel() {
  cancelCountdown();
  stopInactivityTracking();
  if (duelActive && conn && conn.open && !duelEnded) {
    try { conn.send({ type: 'forfeit' }); } catch (e) {}
  }
  // Entering solo / leaving for good: rival's rematch button goes away.
  endSessionUnavailable();
  resetRematch(true);
  duelActive = false;
  duelEnded = false;
  duelStarting = false;
  isHost = false;
  expectedDuelPeer = null;
  clearTimeout(duelConnectTimer);
  duelConnectTimer = null;
  rivalScore = 0;
  rivalScoreEl.textContent = '0';
  rivalStat.classList.add('hidden');
  bestStat.classList.remove('hidden');
  newGameBtn.classList.remove('hidden');
  document.body.classList.remove('in-duel');
  hideChat();
  duelBtn.textContent = 'duels';
  if (isDuelDrawerMode()) closeDuelPanel();
  renderPlayers();
}

function leaveDuel() {
  exitDuel();
  startGame();
}

function isDuelDrawerMode() {
  return duelDrawerQuery.matches;
}

function openDuelPanel() {
  if (isDuelDrawerMode()) {
    duelPanel.classList.add('open');
    duelBackdrop.classList.add('open');
    duelPanel.removeAttribute('inert');
    duelBtn.setAttribute('aria-expanded', 'true');
    const closeBtn = duelPanel.querySelector('.duel-close');
    if (closeBtn) closeBtn.focus();
  } else {
    flash(duelPanel, 'attention');
  }
}

function closeDuelPanel(immediate) {
  duelPanel.classList.remove('open');
  duelBackdrop.classList.remove('open');
  if (isDuelDrawerMode()) {
    duelPanel.setAttribute('inert', '');
    duelBtn.setAttribute('aria-expanded', 'false');
  }
  if (immediate) void duelPanel.offsetWidth;
}

function syncDuelPanelForViewport() {
  if (isDuelDrawerMode()) {
    duelPanel.classList.remove('attention');
    closeDuelPanel(true);
  } else {
    duelPanel.classList.remove('open');
    duelBackdrop.classList.remove('open');
    duelPanel.removeAttribute('inert');
    duelBtn.removeAttribute('aria-expanded');
  }
}

function resetSavedData() {
  if (!window.confirm('delete all saved data and reload?')) return;
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('2048-')) localStorage.removeItem(key);
    }
  } catch (e) {}
  location.reload();
}

function openSettingsModal(focusName) {
  nameInput.value = myName;
  settingsNameErrorEl.textContent = '';
  closeFlagPickers();
  updateFlagUI();
  openModal(settingsModal);
  if (focusName === true) focusNameAtEnd(nameInput);
}

function closeSettingsModal() {
  closeFlagPickers();
  closeModal(settingsModal);
  settingsNameErrorEl.textContent = '';
}

function tryCloseSettingsModal() {
  if (!validateSettingsName(true)) return;
  updateName(nameInput.value);
  closeSettingsModal();
}

function isTypingTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
  ));
}

function anyModalVisible() {
  return [settingsModal, nameModal, rivalInactiveModal]
    .some((modal) => !modal.classList.contains('hidden'));
}

// Whichever accept/decline notification appeared most recently wins y/n.
function topNotification() {
  const inviteShowing = Boolean(pendingInvite) &&
    !inviteToast.classList.contains('hidden') &&
    !inviteToast.classList.contains('closing');
  const rematchShowing = atHome && sessionLive() && !rivalUnavailable &&
    !rematchToast.classList.contains('hidden') &&
    ((rematchPhase === 'voting' && rivalRematchVote && !myRematchVote) ||
     rematchPhase === 'countdown');
  if (inviteShowing && rematchShowing) {
    return inviteNotificationSeq > rematchNotificationSeq ? 'invite' : 'rematch';
  }
  if (inviteShowing) return 'invite';
  if (rematchShowing) return 'rematch';
  return null;
}

function lobbyListVisible() {
  if (duelActive || duelStarting) return false;
  if (lobbyView.classList.contains('hidden') ||
      !chatView.classList.contains('hidden')) return false;
  if (isDuelDrawerMode() && !duelPanel.classList.contains('open')) return false;
  return true;
}

function handleShortcutKey(e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (isTypingTarget(e.target) || anyModalVisible()) return false;

  const key = e.key.toLowerCase();
  if (key === 'y' || key === 'n') {
    const top = topNotification();
    if (!top) return false;
    e.preventDefault();
    if (top === 'invite') {
      if (key === 'y') acceptPendingInvite();
      else declinePendingInvite();
    } else if (key === 'y') {
      // During the rematch countdown there is no accept left to press;
      // swallow y so it cannot fall through to an older notification.
      if (rematchPhase === 'voting') acceptRematch();
    } else {
      declineRematch();
    }
    return true;
  }

  if (/^[1-9]$/.test(key) && lobbyListVisible()) {
    const user = lobbyPlayers()[Number(key) - 1];
    if (!user) return false;
    e.preventDefault();
    inviteUser(user);
    return true;
  }

  return false;
}

document.addEventListener('keydown', (e) => {
  if (!nameModal.classList.contains('hidden')) {
    if (e.key === 'Escape' && isModalOpen(nameModal)) {
      e.preventDefault();
      finishOnboarding();
    }
    return;
  }
  if (rivalInactivePromptOpen) return;
  if (e.key === 'Escape') {
    if (!settingsModal.classList.contains('hidden')) {
      e.preventDefault();
      if (isModalOpen(settingsModal)) tryCloseSettingsModal();
      return;
    }
    if (isDuelDrawerMode() && duelPanel.classList.contains('open')) {
      e.preventDefault();
      closeDuelPanel();
      duelBtn.focus();
      return;
    }
  }
  if (handleShortcutKey(e)) return;
  if (isDuelDrawerMode() && duelPanel.classList.contains('open')) return;
  if (!settingsModal.classList.contains('hidden')) return;
  if (e.target instanceof HTMLInputElement) return;
  const dir = KEYS[e.key.toLowerCase()];
  if (!dir) return;
  e.preventDefault();
  slide(dir);
});

newGameBtn.addEventListener('click', () => {
  if (duelActive) leaveDuel();
  else startGame();
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if ((!duelActive && !atHome) || !conn || !conn.open) return;
  const now = Date.now();
  if (now - lastChatSentAt < 500) return;
  const text = cleanChatText(chatInput.value);
  if (!text) return;
  lastChatSentAt = now;
  send({ type: 'chat', text });
  addChatMessage('you', text);
  chatInput.value = '';
});

chatBtn.addEventListener('click', () => {
  if (!duelActive) return;
  if (duelPanel.classList.contains('open')) closeDuelPanel();
  else openDuelPanel();
});

duelBtn.addEventListener('click', () => {
  if (duelActive) {
    leaveDuel();
    return;
  }
  if (isDuelDrawerMode()) {
    if (duelPanel.classList.contains('open')) closeDuelPanel();
    else openDuelPanel();
  } else {
    openDuelPanel();
  }
});

nameInput.addEventListener('input', () => {
  const candidate = cleanName(nameInput.value);
  settingsNameErrorEl.textContent = '';
  updateName(nameInput.value);
  if (!containsProfanity(candidate) && isNameTakenByOther(candidate)) {
    settingsNameErrorEl.textContent = 'that username is taken.';
  }
});
nameInput.addEventListener('blur', () => {
  if (settingsModal.classList.contains('hidden')) return;
  validateSettingsName(false);
});
nameInput.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (!validateSettingsName(true)) return;
  updateName(nameInput.value);
});
document.getElementById('duel-close').addEventListener('click', () => {
  closeDuelPanel();
  duelBtn.focus();
});

duelBackdrop.addEventListener('click', () => {
  closeDuelPanel();
  duelBtn.focus();
});

syncDuelPanelForViewport();
if (duelDrawerQuery.addEventListener) duelDrawerQuery.addEventListener('change', syncDuelPanelForViewport);
else if (duelDrawerQuery.addListener) duelDrawerQuery.addListener(syncDuelPanelForViewport);

settingsBtn.addEventListener('click', openSettingsModal);
lobbyIdentityBtn.addEventListener('click', () => openSettingsModal(true));
settingsClose.addEventListener('click', tryCloseSettingsModal);
resetBtn.addEventListener('click', resetSavedData);
rivalInactiveWaitBtn.addEventListener('click', waitForInactiveRival);
rivalInactiveWinBtn.addEventListener('click', claimInactiveWin);
document.addEventListener('pointermove', noteActivity, { passive: true });
document.addEventListener('pointerdown', noteActivity, { passive: true });
document.addEventListener('keydown', noteActivity, true);

settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) tryCloseSettingsModal();
});

themeDarkBtn.addEventListener('click', () => applyTheme('dark', true));
themeLightBtn.addEventListener('click', () => applyTheme('light', true));
for (const picker of flagPickers) {
  picker.trigger.addEventListener('click', () => {
    if (picker.menu.classList.contains('hidden')) openFlagPicker(picker);
    else closeFlagPicker(picker, true);
  });
  picker.search.addEventListener('input', () => {
    picker.activeIndex = 0;
    renderFlagOptions(picker);
  });
  picker.search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      if (!picker.items.length) return;
      setActiveFlagOption(picker, picker.activeIndex + (e.key === 'ArrowDown' ? 1 : -1), true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (picker.activeIndex < 0) return;
      const code = picker.items[picker.activeIndex];
      if (code === undefined) return;
      closeFlagPicker(picker, true);
      chooseFlag(code);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeFlagPicker(picker, true);
    } else if (e.key === 'Tab') {
      closeFlagPicker(picker, false);
    }
  });
}

document.addEventListener('pointerdown', (e) => {
  for (const picker of flagPickers) {
    if (!picker.menu.classList.contains('hidden') && !picker.root.contains(e.target)) {
      closeFlagPicker(picker, false);
    }
  }
});

nameSaveBtn.addEventListener('click', finishOnboarding);
nameAnotherBtn.addEventListener('click', () => {
  setSuggestion(makeGamertag());
  onboardNameInput.focus();
  onboardNameInput.select();
});
nameSuggestionEl.addEventListener('click', () => {
  setSuggestion(makeGamertag());
  onboardNameInput.focus();
  onboardNameInput.select();
});
onboardNameInput.addEventListener('input', () => {
  nameErrorEl.textContent = '';
});
onboardNameInput.addEventListener('blur', (e) => {
  if (nameModal.classList.contains('hidden')) return;
  if (e.relatedTarget === nameAnotherBtn || e.relatedTarget === nameSuggestionEl || e.relatedTarget === nameSaveBtn) return;
  validateOnboardName(false);
});
onboardNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    finishOnboarding();
  }
});

inviteAcceptBtn.addEventListener('click', acceptPendingInvite);
inviteDeclineBtn.addEventListener('click', declinePendingInvite);

// Mobile swipe: fire as soon as the swipe is clear, not on release,
// so moves feel instant. One tracked finger, taps do nothing, and
// touches starting on buttons/inputs are left alone so they still tap.
let swipeTouch = null;

function swipeDirection(dx, dy) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < 24) return null;
  // Diagonal-ish swipes wait for a clearer direction instead of guessing.
  if (Math.max(ax, ay) < Math.min(ax, ay) * 1.15) return null;
  if (ax > ay) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

boardEl.addEventListener('touchstart', (e) => {
  if (swipeTouch || e.touches.length !== 1) return;
  if (e.target.closest('button, input, a, select, textarea')) return;
  const t = e.touches[0];
  swipeTouch = { id: t.identifier, x: t.clientX, y: t.clientY, fired: false };
}, { passive: true });

boardEl.addEventListener('touchmove', (e) => {
  if (!swipeTouch) return;
  // Board owns the gesture: no page scroll or pull-to-refresh fighting it.
  e.preventDefault();
  if (swipeTouch.fired) return;
  const t = [...e.touches].find((touch) => touch.identifier === swipeTouch.id);
  if (!t) return;
  const dir = swipeDirection(t.clientX - swipeTouch.x, t.clientY - swipeTouch.y);
  if (dir) {
    swipeTouch.fired = true;
    slide(dir);
  }
}, { passive: false });

function endSwipe(e) {
  if (!swipeTouch) return;
  const t = [...e.changedTouches].find((touch) => touch.identifier === swipeTouch.id);
  if (!t) return;
  // Quick flicks that never produced a move event still count.
  if (!swipeTouch.fired && e.type === 'touchend') {
    const dir = swipeDirection(t.clientX - swipeTouch.x, t.clientY - swipeTouch.y);
    if (dir) slide(dir);
  }
  swipeTouch = null;
}

boardEl.addEventListener('touchend', endSwipe);
boardEl.addEventListener('touchcancel', endSwipe);

for (let r = 0; r < SIZE; r++) {
  for (let c = 0; c < SIZE; c++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.cssText = `left:${c * STEP}%;top:${r * STEP}%;width:${CELL}%;height:${CELL}%`;
    cellsEl.appendChild(cell);
  }
}

setInterval(() => {
  if (!isLobbyHost) return;
  const now = Date.now();
  let changed = false;
  for (const [id, u] of lobbyUsers) {
    if (id === myId) continue;
    if (now - u.lastSeen > 45000) {
      lobbyUsers.delete(id);
      try { u.conn.close(); } catch (e) {}
      changed = true;
    }
  }
  if (changed) broadcastRoster();
}, 10000);

applyTheme(currentTheme, false);
updateFlagUI();
nameInput.value = myName;
start();
detectCountry();
if (hasSavedName) initPresence();
else openNamePrompt();