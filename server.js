const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const DEFAULT_OPERATOR_BALANCES = {
  'penumbra bet': 0.00,
  'portmanbet': 0.00,
  'quantstake': 0.00,
  'cypherstake': 0.00,
  'logistake': 0.00
};

const DURATION_MS = {
  '6_months': 183 * 24 * 60 * 60 * 1000,
  '1_year': 365 * 24 * 60 * 60 * 1000,
  '5_years': 5 * 365 * 24 * 60 * 60 * 1000,
  'lifetime': null
};

const defaultData = {
  accounts: {},
  bets: [],
  clicks: [],
  exclusionRegister: [],
  exclusionAuditLog: [],
  pigeonBrain: { seeds: 0, majorityWins: 0, minorityMisses: 0, lastVote: null },
  providersMeta: {
    'Penumbra Bet': { name: 'Penumbra Bet', handle: '@penumbrabet', bio: 'UK-licensed racing & sports betting prototype operator with best-odds guarantees.', website: 'www.PenumbraBet.co.uk', banner: '', avatar: '', accent: '#1d4ed8', emoji: '' },
    'PortmanBet': { name: 'PortmanBet', handle: '@portmanbet', bio: 'Competitive fractional odds across horse racing, greyhounds, and football.', website: 'www.portmanbet.co.uk', banner: '', avatar: '', accent: '#7c3aed', emoji: '' },
    'QuantStake': { name: 'QuantStake', handle: '@quantstake', bio: 'Fast markets, live race cards, and instant test payouts.', website: 'www.quantstake.co.uk', banner: '', avatar: '', accent: '#0f766e', emoji: '' },
    'CypherStake': { name: 'CypherStake', handle: '@cypherstake', bio: 'Modern odds comparison partner featuring daily boosts and 3D arenas.', website: 'www.cypherstake.co.uk', banner: '', avatar: '', accent: '#0284c7', emoji: '' },
    'LogiStake': { name: 'LogiStake', handle: '@logistake', bio: 'Northern UK racing specialist covering Newcastle, York, and Cheltenham.', website: 'www.logistake.co.uk', banner: '', avatar: '', accent: '#ea580c', emoji: '' }
  },
  feed: [
    { id: 'ad-penumbra-1', provider: 'Penumbra Bet', time: '1h ago', likes: 412, views: 2150, clicks: 164, badge: 'BEST ODDS', cta: 'Claim Free Bets', odds: '4/6', dec: 1.67, cat: 'track', subcat: 'horse', venue: 'Ascot', market: 'No.1 Favourite', terms: '18+ Demo • Min £10 stake • NGA No. required', title: 'GET £30 FREE BETS — Best-Odds UK Racing', emoji: '🐎', bg: 'linear-gradient(125deg,#071324 0%,#1d4ed8 58%,#0f4c3a 100%)', color: '#ffffff', createdAt: Date.now() - 3600000 },
    { id: 'ad-portman-1', provider: 'PortmanBet', time: '2h ago', likes: 628, views: 3420, clicks: 248, badge: 'ACCA BOOST', cta: 'Boost Acca', odds: '11/10', dec: 2.10, cat: 'sports', subcat: '', venue: 'Football (Chelsea vs Arsenal)', market: 'Home Side to Win', terms: '18+ Demo • 3+ legs • Simulated boost', title: 'DOUBLE YOUR ACCA — Weekend Football Boost', emoji: '👑', bg: 'linear-gradient(125deg,#0c061a 0%,#5b21b6 62%,#fbbf24 160%)', color: '#ffffff', createdAt: Date.now() - 7200000 },
    { id: 'ad-quant-1', provider: 'QuantStake', time: '3h ago', likes: 389, views: 1980, clicks: 142, badge: 'FAST PAYOUT', cta: 'Bet Now', odds: '6/4', dec: 2.50, cat: 'track', subcat: 'greyhound', venue: 'Romford', market: 'Trap 1 (Rails)', terms: '18+ Demo • Instant test settlement', title: 'TRAP 1 SPECIAL — Instant Payouts & Race Cards', emoji: '⚡', bg: 'linear-gradient(125deg,#141414 0%,#c8102e 65%,#f5b800 165%)', color: '#ffffff', createdAt: Date.now() - 10800000 },
    { id: 'ad-cypher-1', provider: 'CypherStake', time: '4h ago', likes: 754, views: 4180, clicks: 319, badge: 'LIVE ARENA', cta: 'Enter Arena', odds: '4/6', dec: 1.67, cat: 'esport', subcat: '', venue: 'CS2 Arena', market: 'Match Winner (Bo3)', terms: '18+ Demo • Match-winner boost', title: 'PRO BO3 BOOST — Daily eSports & Live Odds', emoji: '🎮', bg: 'linear-gradient(125deg,#070d1a 0%,#0369a1 62%,#38bdf8 160%)', color: '#ffffff', createdAt: Date.now() - 14400000 },
    { id: 'ad-logi-1', provider: 'LogiStake', time: '5h ago', likes: 315, views: 1640, clicks: 118, badge: 'EXTRA PLACE', cta: 'View Special', odds: '5/2', dec: 3.50, cat: 'track', subcat: 'horse', venue: 'York', market: 'No.3 Midfield Shot', terms: '18+ Demo • Extra place terms', title: 'NORTHERN CARD — York & Newcastle Specials', emoji: '⭐', bg: 'linear-gradient(125deg,#18181b 0%,#ea580c 64%,#fbbf24 165%)', color: '#ffffff', createdAt: Date.now() - 18000000 }
  ]
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    writeData(defaultData);
    return JSON.parse(JSON.stringify(defaultData));
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!parsed.providersMeta) parsed.providersMeta = defaultData.providersMeta;
    if (!Array.isArray(parsed.clicks)) parsed.clicks = [];
    if (!Array.isArray(parsed.bets)) parsed.bets = [];
    if (!Array.isArray(parsed.exclusionRegister)) parsed.exclusionRegister = [];
    if (!Array.isArray(parsed.exclusionAuditLog)) parsed.exclusionAuditLog = [];
    if (!parsed.pigeonBrain) parsed.pigeonBrain = { seeds: 0, majorityWins: 0, minorityMisses: 0, lastVote: null };
    if (!parsed.accounts) parsed.accounts = {};
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function writeData(data) {
  const tmpFile = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2));
  fs.renameSync(tmpFile, DATA_FILE);
}

function computeAvatarHash(avatarDataUrl) {
  const raw = String(avatarDataUrl || '').trim();
  if (!raw) return '';
  return 'FACE-' + crypto.createHash('sha256').update(raw).digest('hex').slice(0, 12).toUpperCase();
}

function isEntryExpired(entry) {
  if (!entry || !entry.expiresAt) return false;
  const t = Date.parse(entry.expiresAt);
  return Number.isFinite(t) && Date.now() >= t;
}

function pruneExpiredExclusions(data) {
  let changed = false;
  for (const entry of data.exclusionRegister || []) {
    if (entry.active && isEntryExpired(entry)) {
      entry.active = false;
      entry.expiredAt = new Date().toISOString();
      changed = true;
    }
  }
  return changed;
}

function findExclusionMatch(data, { email = '', ngaCustomerId = '', avatarHash = '' }) {
  pruneExpiredExclusions(data);
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanId = String(ngaCustomerId || '').trim().toUpperCase();
  const cleanHash = String(avatarHash || '').trim().toUpperCase();

  return (data.exclusionRegister || []).find(entry => {
    if (!entry || !entry.active || isEntryExpired(entry)) return false;
    if (cleanEmail && String(entry.email || '').toLowerCase() === cleanEmail) return true;
    if (cleanId && String(entry.ngaCustomerId || '').toUpperCase() === cleanId) return true;
    if (cleanHash && String(entry.avatarHash || '').toUpperCase() === cleanHash) return true;
    return false;
  }) || null;
}

function buildPigeonConsensus(data, { emailHit = false, idHit = false, hashHit = false }) {
  const votes = [
    { bird: 'Bird 1 • Email Radar', vote: emailHit ? 'BLOCK' : 'CLEAR' },
    { bird: 'Bird 2 • NGA Token', vote: idHit ? 'BLOCK' : 'CLEAR' },
    { bird: 'Bird 3 • Face-Hash', vote: hashHit ? 'BLOCK' : 'CLEAR' }
  ];
  const matchSignals = [
    ...(emailHit ? ['Email match'] : []),
    ...(idHit ? ['NGA ID match'] : []),
    ...(hashHit ? ['Face-hash match'] : [])
  ];
  const blockCount = votes.filter(v => v.vote === 'BLOCK').length;
  const majorityVerdict = blockCount >= 2 ? 'BLOCK' : 'CLEAR';
  if (!data.pigeonBrain) data.pigeonBrain = { seeds: 0, majorityWins: 0, minorityMisses: 0, lastVote: null };
  const brainAwardedSeed = majorityVerdict === 'BLOCK';
  if (brainAwardedSeed) {
    data.pigeonBrain.seeds += 1;
    data.pigeonBrain.majorityWins += 1;
  } else {
    data.pigeonBrain.minorityMisses += 1;
  }
  const consensus = {
    majorityVerdict,
    votes,
    signals: matchSignals,
    dissenters: votes.filter(v => v.vote !== majorityVerdict).map(v => v.bird),
    brainAwardedSeed,
    seeds: data.pigeonBrain.seeds
  };
  data.pigeonBrain.lastVote = consensus;
  return { consensus, matchSignals };
}

function appendAuditLog(data, { action, email = '', ngaCustomerId = '', avatarHash = '', scope = 'all_channels', duration = '1_year', matched = false, detail = '' }) {
  const entry = {
    id: 'ex-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    action,
    email: email ? email.replace(/(.{2}).+(@.+)/, '$1***$2') : '',
    ngaCustomerId: ngaCustomerId || '',
    avatarHash: avatarHash || '',
    scope,
    duration,
    matched: Boolean(matched),
    detail,
    createdAt: new Date().toISOString()
  };
  data.exclusionAuditLog.unshift(entry);
  if (data.exclusionAuditLog.length > 100) data.exclusionAuditLog.length = 100;
  return entry;
}

function slugifyHandle(name) {
  return '@' + String(name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18);
}

function normalizeOperatorKey(name) {
  return String(name || '').trim().toLowerCase();
}

function ensureOperatorBalances(user) {
  if (!user.operatorBalances || typeof user.operatorBalances !== 'object') {
    user.operatorBalances = { ...DEFAULT_OPERATOR_BALANCES };
  }
  for (const k of Object.keys(DEFAULT_OPERATOR_BALANCES)) {
    if (typeof user.operatorBalances[k] !== 'number') user.operatorBalances[k] = 0;
  }
  return user.operatorBalances;
}

function generateNgaCustomerId(data) {
  const existing = new Set(Object.values(data.accounts || {}).map(u => String(u.ngaCustomerId || '').toUpperCase()).filter(Boolean));
  let candidate;
  do { candidate = 'NGA-' + Math.floor(100000 + Math.random() * 900000); } while (existing.has(candidate));
  return candidate;
}

function buildProviderProfile(data, name) {
  const registered = Object.values(data.accounts || {}).find(a => a.role === 'provider' && a.name.toLowerCase() === name.toLowerCase());
  const meta = data.providersMeta[name] || {};
  const profileName = registered ? registered.name : (meta.name || name);
  const posts = (data.feed || []).filter(f => f.provider.toLowerCase() === profileName.toLowerCase());
  return {
    name: profileName,
    handle: (registered && registered.handle) || meta.handle || slugifyHandle(profileName),
    bio: (registered && registered.bio) || meta.bio || '',
    website: (registered && registered.website) || meta.website || '',
    verificationStatus: registered ? (registered.verificationStatus || 'verified') : 'verified',
    verificationRef: registered ? (registered.verificationRef || '') : '',
    banner: (registered && registered.banner) || meta.banner || '',
    avatar: (registered && registered.avatar) || meta.avatar || '',
    accent: meta.accent || '#0b5ed7',
    emoji: meta.emoji || '',
    joined: registered ? registered.createdAt : '2026-08-01T00:00:00.000Z',
    posts,
    offers: posts
  };
}

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'national-gambling-app' }));

app.post('/api/reset', (req, res) => {
  writeData(JSON.parse(JSON.stringify(defaultData)));
  res.json({ ok: true });
});

app.get('/api/exclusions', (req, res) => {
  const data = readData();
  if (pruneExpiredExclusions(data)) writeData(data);
  const active = (data.exclusionRegister || []).filter(e => e.active);
  res.json({
    count: active.length,
    entries: active.map(e => ({
      ngaCustomerId: e.ngaCustomerId,
      avatarHash: e.avatarHash || '',
      scope: e.scope || 'all_channels',
      duration: e.duration || '1_year',
      excludedAt: e.excludedAt,
      expiresAt: e.expiresAt || null
    })),
    log: (data.exclusionAuditLog || []).slice(0, 30),
    pigeonBrain: data.pigeonBrain
  });
});

app.get('/api/offers', (req, res) => {
  const data = readData();
  const opFilter = String(req.query.operator || '').trim().toLowerCase();
  const offers = (data.feed || []).filter(f => !opFilter || String(f.provider || '').toLowerCase() === opFilter);
  res.json({ offers });
});

app.post('/api/register', (req, res) => {
  const { name, email, password, role, companyNumber, licenceRef, verificationRef, avatar } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!name || !cleanEmail || !password || !role) return res.status(400).json({ error: 'All fields are required.' });

  const resolvedRole = role === 'provider' ? 'provider' : 'customer';
  const avatarHash = resolvedRole === 'customer' ? computeAvatarHash(avatar) : '';
  if (resolvedRole === 'customer' && !avatarHash) {
    return res.status(400).json({ error: 'Customer registration requires a profile picture (upload, tool, or template).' });
  }

  const data = readData();
  const regMatch = findExclusionMatch(data, { email: cleanEmail, avatarHash });
  if (regMatch) {
    const emailHit = Boolean(regMatch.email && String(regMatch.email).toLowerCase() === cleanEmail);
    const idHit = Boolean(regMatch.ngaCustomerId && data.accounts[cleanEmail]?.ngaCustomerId && String(regMatch.ngaCustomerId).toUpperCase() === String(data.accounts[cleanEmail].ngaCustomerId).toUpperCase());
    const hashHit = Boolean(regMatch.avatarHash && avatarHash && String(regMatch.avatarHash).toUpperCase() === avatarHash);
    const { consensus, matchSignals } = buildPigeonConsensus(data, { emailHit, idHit, hashHit });
    const matchedAccount = Object.values(data.accounts || {}).find(a =>
      (regMatch.email && String(a.email || '').toLowerCase() === String(regMatch.email).toLowerCase()) ||
      (regMatch.ngaCustomerId && String(a.ngaCustomerId || '').toUpperCase() === String(regMatch.ngaCustomerId).toUpperCase())
    );
    const matchReason = emailHit ? 'email match' : 'face-hash match';
    const audit = appendAuditLog(data, {
      action: 'REGISTER_BLOCKED',
      email: cleanEmail,
      ngaCustomerId: regMatch.ngaCustomerId,
      avatarHash,
      scope: regMatch.scope || 'all_channels',
      duration: regMatch.duration || '1_year',
      matched: true,
      detail: `Uh oh — PigeonGate ${consensus.majorityVerdict} (${matchReason} against ${regMatch.ngaCustomerId}).`
    });
    writeData(data);
    return res.status(403).json({
      error: `Uh oh — flagged by NGA Central Routing Hub (${matchReason} on ${regMatch.ngaCustomerId}). Re-registration is blocked.`,
      selfExcluded: true,
      audit,
      consensus,
      matchedAvatar: matchedAccount?.avatar || '',
      matchSignals
    });
  }

  if (data.accounts[cleanEmail]) return res.status(409).json({ error: 'A test account with that email already exists.' });

  const cleanName = name.trim();
  const user = {
    name: cleanName,
    email: cleanEmail,
    password,
    role: resolvedRole,
    ngaCustomerId: resolvedRole === 'customer' ? generateNgaCustomerId(data) : '',
    avatarHash,
    companyNumber: resolvedRole === 'provider' ? String(companyNumber || '').trim() : '',
    licenceRef: resolvedRole === 'provider' ? String(licenceRef || '').trim() : '',
    verificationStatus: resolvedRole === 'provider' ? 'pending_verification' : 'verified',
    verificationRef: resolvedRole === 'provider' ? (String(verificationRef || '').trim() || ('UKGC-' + Math.floor(100000 + Math.random() * 900000))) : '',
    balance: resolvedRole === 'customer' ? 25.00 : 0,
    operatorBalances: resolvedRole === 'customer' ? { ...DEFAULT_OPERATOR_BALANCES } : {},
    selfExcluded: false,
    excludedAt: null,
    exclusionScope: null,
    exclusionDuration: null,
    exclusionExpiresAt: null,
    handle: slugifyHandle(cleanName),
    bio: '',
    website: '',
    banner: '',
    avatar: avatar || '',
    createdAt: new Date().toISOString()
  };
  data.accounts[cleanEmail] = user;
  writeData(data);
  res.json({ user });
});

app.post('/api/provider/verify-demo', (req, res) => {
  const cleanEmail = (req.body?.email || '').trim().toLowerCase();
  const data = readData();
  const user = data.accounts[cleanEmail];
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  user.verificationStatus = 'verified';
  if (!user.verificationRef) user.verificationRef = 'UKGC-' + Math.floor(100000 + Math.random() * 900000);
  writeData(data);
  res.json({ user });
});

app.post('/api/verify-nga-id', (req, res) => {
  const cleanId = String(req.body?.ngaCustomerId || '').trim().toUpperCase();
  if (!cleanId) return res.status(400).json({ valid: false, error: 'Enter your NGA Customer Number (e.g. NGA-123456).' });
  const data = readData();
  const user = Object.values(data.accounts || {}).find(a => a.role === 'customer' && String(a.ngaCustomerId || '').toUpperCase() === cleanId);
  if (!user) return res.status(404).json({ valid: false, error: 'No active NGA customer account found for that number.' });
  const regMatch = findExclusionMatch(data, { email: user.email, ngaCustomerId: user.ngaCustomerId, avatarHash: user.avatarHash });
  const isExcluded = Boolean(user.selfExcluded || regMatch);
  ensureOperatorBalances(user);
  res.json({
    valid: !isExcluded,
    ngaCustomerId: user.ngaCustomerId,
    name: user.name,
    email: user.email,
    balance: Number(user.balance || 0),
    operatorBalances: user.operatorBalances,
    selfExcluded: isExcluded,
    excludedAt: user.excludedAt || regMatch?.excludedAt || null
  });
});

app.get('/api/wallet/:ngaCustomerId', (req, res) => {
  const cleanId = String(req.params.ngaCustomerId || '').trim().toUpperCase();
  const opKey = normalizeOperatorKey(req.query.operator || '');
  const data = readData();
  const user = Object.values(data.accounts || {}).find(a => a.role === 'customer' && String(a.ngaCustomerId || '').toUpperCase() === cleanId);
  if (!user) return res.status(404).json({ error: 'NGA customer account not found.' });
  const opBals = ensureOperatorBalances(user);
  const regMatch = findExclusionMatch(data, { email: user.email, ngaCustomerId: user.ngaCustomerId, avatarHash: user.avatarHash });
  res.json({
    ngaCustomerId: user.ngaCustomerId,
    name: user.name,
    email: user.email,
    balance: opKey ? Number(opBals[opKey] || 0) : Number(user.balance || 0),
    operatorBalances: opBals,
    selfExcluded: Boolean(user.selfExcluded || regMatch),
    excludedAt: user.excludedAt || regMatch?.excludedAt || null,
    exclusionScope: regMatch?.scope || user.exclusionScope || null,
    exclusionExpiresAt: regMatch?.expiresAt || user.exclusionExpiresAt || null
  });
});

app.post('/api/self-exclude', (req, res) => {
  const { email, ngaCustomerId, excluded, duration, scope, avatarHash } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanId = String(ngaCustomerId || '').trim().toUpperCase();
  const data = readData();
  pruneExpiredExclusions(data);

  const user =
    (cleanEmail && data.accounts[cleanEmail]) ||
    Object.values(data.accounts || {}).find(a => a.role === 'customer' && String(a.ngaCustomerId || '').toUpperCase() === cleanId);

  const targetEmail = user ? user.email : cleanEmail;
  const targetId = (user && user.ngaCustomerId) || cleanId;
  const targetHash = String(avatarHash || user?.avatarHash || computeAvatarHash(user?.avatar) || '').trim().toUpperCase();

  if (!targetEmail && !targetId) return res.status(404).json({ error: 'Customer account not found.' });

  const active = Boolean(excluded);
  const chosenDuration = Object.prototype.hasOwnProperty.call(DURATION_MS, duration) ? duration : '1_year';
  const chosenScope = ['all_channels', 'online_only', 'track_only', 'casino_only'].includes(scope) ? scope : 'all_channels';
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiresAt = active && DURATION_MS[chosenDuration] ? new Date(nowMs + DURATION_MS[chosenDuration]).toISOString() : null;

  const accountList = Object.values(data.accounts || {}).filter(a => a.role === 'customer');
  const matches = accountList.filter(a =>
    (targetEmail && a.email === targetEmail) ||
    (targetId && String(a.ngaCustomerId || '').toUpperCase() === targetId) ||
    (targetHash && String(a.avatarHash || computeAvatarHash(a.avatar)).toUpperCase() === targetHash)
  );

  matches.forEach(acc => {
    acc.selfExcluded = active;
    acc.excludedAt = active ? nowIso : null;
    acc.exclusionScope = active ? chosenScope : null;
    acc.exclusionDuration = active ? chosenDuration : null;
    acc.exclusionExpiresAt = expiresAt;
    if (targetHash && !acc.avatarHash) acc.avatarHash = targetHash;
  });

  data.exclusionRegister = (data.exclusionRegister || []).filter(e =>
    !((targetEmail && e.email === targetEmail) ||
      (targetId && String(e.ngaCustomerId || '').toUpperCase() === targetId) ||
      (targetHash && String(e.avatarHash || '').toUpperCase() === targetHash))
  );

  if (active) {
    data.exclusionRegister.unshift({
      email: targetEmail,
      ngaCustomerId: targetId,
      avatarHash: targetHash,
      scope: chosenScope,
      duration: chosenDuration,
      active: true,
      excludedAt: nowIso,
      expiresAt
    });
  }

  const audit = appendAuditLog(data, {
    action: active ? 'HUB_ROUTED_EXCLUSION' : 'EXCLUSION_LIFTED_DEMO',
    email: targetEmail,
    ngaCustomerId: targetId,
    avatarHash: targetHash,
    scope: chosenScope,
    duration: chosenDuration,
    matched: matches.length > 0,
    detail: active
      ? `Scanned ${accountList.length} accounts; matched ${matches.length} (${targetHash || 'no face-hash'}); routed to hub (${chosenScope}, ${chosenDuration}).`
      : 'Demo exclusion lifted.'
  });

  writeData(data);
  res.json({
    user: matches[0] || user || { email: targetEmail, ngaCustomerId: targetId, avatarHash: targetHash, selfExcluded: active, excludedAt: active ? nowIso : null, exclusionScope: chosenScope, exclusionExpiresAt: expiresAt },
    scannedAccounts: accountList.length,
    matchedAccounts: matches.length,
    registerCount: data.exclusionRegister.filter(e => e.active).length,
    pigeonBrain: data.pigeonBrain,
    audit
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  const data = readData();
  const user = data.accounts[cleanEmail];
  if (!user) return res.status(404).json({ error: 'No test account found for that email. Please register first.' });
  if (user.password !== password) return res.status(401).json({ error: 'Incorrect password.' });

  const avatarHash = user.avatarHash || computeAvatarHash(user.avatar);
  const regMatch = findExclusionMatch(data, { email: user.email, ngaCustomerId: user.ngaCustomerId, avatarHash });
  if (user.selfExcluded || regMatch) {
    user.selfExcluded = true;
    const emailHit = Boolean(regMatch?.email && String(regMatch.email).toLowerCase() === user.email);
    const idHit = Boolean(regMatch?.ngaCustomerId && user.ngaCustomerId && String(regMatch.ngaCustomerId).toUpperCase() === String(user.ngaCustomerId).toUpperCase());
    const hashHit = Boolean(regMatch?.avatarHash && avatarHash && String(regMatch.avatarHash).toUpperCase() === avatarHash);
    const { consensus, matchSignals } = buildPigeonConsensus(data, { emailHit, idHit, hashHit });
    const audit = appendAuditLog(data, {
      action: 'LOGIN_FLAGGED',
      email: user.email,
      ngaCustomerId: user.ngaCustomerId,
      avatarHash,
      scope: regMatch?.scope || user.exclusionScope || 'all_channels',
      duration: regMatch?.duration || user.exclusionDuration || '1_year',
      matched: true,
      detail: `Uh oh — PigeonGate ${consensus.majorityVerdict} on sign-in; seeds: ${consensus.seeds}.`
    });
    writeData(data);
    return res.status(403).json({
      error: `Uh oh — account flagged on NGA Self-Exclusion Register (${user.ngaCustomerId || 'ACTIVE'}). Access is locked.`,
      selfExcluded: true,
      audit,
      consensus,
      matchedAvatar: user.avatar || '',
      matchSignals
    });
  }

  let dirty = false;
  if (user.role === 'customer' && !user.ngaCustomerId) { user.ngaCustomerId = generateNgaCustomerId(data); dirty = true; }
  if (user.role === 'customer' && !user.avatarHash && user.avatar) { user.avatarHash = computeAvatarHash(user.avatar); dirty = true; }
  if (user.role === 'customer' && !user.operatorBalances) { ensureOperatorBalances(user); dirty = true; }
  if (dirty) writeData(data);
  res.json({ user });
});

app.get('/api/accounts', (req, res) => {
  const data = readData();
  const accounts = Object.values(data.accounts || {}).map(u => ({
    name: u.name, email: u.email, password: u.password, role: u.role,
    ngaCustomerId: u.ngaCustomerId || '', avatarHash: u.avatarHash || computeAvatarHash(u.avatar),
    companyNumber: u.companyNumber || '', licenceRef: u.licenceRef || '',
    verificationStatus: u.verificationStatus || 'verified',
    selfExcluded: Boolean(u.selfExcluded || findExclusionMatch(data, { email: u.email, ngaCustomerId: u.ngaCustomerId, avatarHash: u.avatarHash }))
  }));
  res.json({ accounts });
});

app.put('/api/account', (req, res) => {
  const { currentEmail, name, newPassword } = req.body || {};
  const data = readData();
  const user = data.accounts[(currentEmail || '').toLowerCase()];
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  if (name && name.trim()) user.name = name.trim();
  if (newPassword && newPassword.trim()) user.password = newPassword.trim();
  writeData(data);
  res.json({ user });
});

app.put('/api/profile', (req, res) => {
  const { email, name, handle, bio, website, banner, avatar, role, password } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  const data = readData();
  let user = data.accounts[cleanEmail];
  let restored = false;

  if (!user) {
    if (!cleanEmail) return res.status(404).json({ error: 'Account not found.' });
    const fallbackName = (name || 'Test User').trim();
    const resolvedRole = role === 'provider' ? 'provider' : 'customer';
    user = {
      name: fallbackName, email: cleanEmail, password: password || 'test-restored', role: resolvedRole,
      ngaCustomerId: resolvedRole === 'customer' ? generateNgaCustomerId(data) : '',
      avatarHash: resolvedRole === 'customer' ? computeAvatarHash(avatar) : '',
      companyNumber: '', licenceRef: '',
      verificationStatus: resolvedRole === 'provider' ? 'pending_verification' : 'verified',
      verificationRef: '', balance: resolvedRole === 'provider' ? 0 : 25.00,
      operatorBalances: resolvedRole === 'customer' ? { ...DEFAULT_OPERATOR_BALANCES } : {},
      selfExcluded: false, excludedAt: null,
      handle: handle || slugifyHandle(fallbackName), bio: '', website: '', banner: '', avatar: avatar || '',
      createdAt: new Date().toISOString()
    };
    data.accounts[cleanEmail] = user;
    restored = true;
  }

  if (name && name.trim()) user.name = name.trim();
  if (typeof handle === 'string') user.handle = handle.trim() || slugifyHandle(user.name);
  if (typeof bio === 'string') user.bio = bio.trim();
  if (typeof website === 'string') user.website = website.trim();
  if (typeof banner === 'string') user.banner = banner;
  if (typeof avatar === 'string') {
    user.avatar = avatar;
    if (user.role === 'customer' && avatar) user.avatarHash = computeAvatarHash(avatar);
  }

  writeData(data);
  res.json({ user, restored });
});

app.post('/api/deposit', (req, res) => {
  const { email, amount } = req.body || {};
  const num = Number(amount);
  if (!num || num <= 0 || num > 1000) return res.status(400).json({ error: 'Enter a test deposit between £1 and £1,000.' });
  const data = readData();
  const user = data.accounts[(email || '').toLowerCase()];
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  user.balance = Math.round((Number(user.balance || 0) + num) * 100) / 100;
  writeData(data);
  res.json({ user });
});

app.get('/api/bets/:email', (req, res) => {
  const data = readData();
  const email = req.params.email.toLowerCase();
  res.json({ bets: data.bets.filter(b => b.email === email) });
});

app.post('/api/bets/record', (req, res) => {
  const body = req.body || {};
  const cleanEmail = String(body.email || '').trim().toLowerCase();
  if (!cleanEmail || !body.operator) return res.status(400).json({ error: 'Email and operator are required.' });
  const data = readData();
  const user = data.accounts[cleanEmail];
  const regMatch = findExclusionMatch(data, { email: cleanEmail, ngaCustomerId: body.ngaCustomerId || user?.ngaCustomerId, avatarHash: user?.avatarHash });
  if ((user && user.selfExcluded) || regMatch) {
    return res.status(403).json({ error: 'Account is self-excluded across all NGA operators.' });
  }
  const opKey = normalizeOperatorKey(body.operator);
  const nextOpBal = Math.max(0, Math.round(Number(body.operatorBalance ?? 0) * 100) / 100);
  if (user && user.role === 'customer') ensureOperatorBalances(user)[opKey] = nextOpBal;

  const bet = {
    id: body.id || ('bet-' + Date.now()), email: cleanEmail,
    ngaCustomerId: (user && user.ngaCustomerId) || body.ngaCustomerId || '',
    category: body.category || 'track', venue: body.venue || '', time: body.time || '',
    operator: String(body.operator).trim(), odds: Number(body.odds) || 2.0,
    oddsLabel: body.oddsLabel || '2.00x', stake: Math.max(1, Number(body.stake) || 5),
    winner: body.winner || body.marketLabel || '', result: body.result === 'Won' ? 'Won' : 'Lost',
    payout: Math.max(0, Number(body.payout) || 0), ledgerScope: 'operator', operatorBalance: nextOpBal,
    createdAt: body.createdAt || new Date().toISOString()
  };
  data.bets.unshift(bet);
  writeData(data);
  res.json({ bet, user: user || null });
});

app.post('/api/bets', (req, res) => {
  const { email, category, venue, time, operator, odds, oddsLabel, stake, winner, result, payout } = req.body || {};
  const numStake = Number(stake);
  const data = readData();
  const user = data.accounts[(email || '').toLowerCase()];
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  if (user.selfExcluded || findExclusionMatch(data, { email: user.email, ngaCustomerId: user.ngaCustomerId, avatarHash: user.avatarHash })) {
    return res.status(403).json({ error: 'Account is self-excluded across all NGA operators.' });
  }
  if (!numStake || numStake <= 0) return res.status(400).json({ error: 'Invalid stake amount.' });
  if (user.balance < numStake) return res.status(400).json({ error: 'Insufficient test balance.' });

  user.balance = Math.round((user.balance - numStake + (Number(payout) || 0)) * 100) / 100;
  const bet = {
    id: 'bet-' + Date.now(), email: user.email, ngaCustomerId: user.ngaCustomerId || '',
    category, venue, time, operator, odds, oddsLabel: oddsLabel || `${odds}x`,
    stake: numStake, winner, result, payout: Number(payout) || 0, ledgerScope: 'hub',
    createdAt: new Date().toISOString()
  };
  data.bets.unshift(bet);
  writeData(data);
  res.json({ bet, user });
});

app.get('/api/providers/:name', (req, res) => {
  const data = readData();
  res.json({ provider: buildProviderProfile(data, decodeURIComponent(req.params.name)) });
});

app.post('/api/provider/click', (req, res) => {
  const { operator, source, bestValue } = req.body || {};
  if (!operator) return res.status(400).json({ error: 'Operator is required.' });
  const data = readData();
  const entry = { id: 'clk-' + Date.now(), operator: String(operator).trim(), source: source || 'site', bestValue: Boolean(bestValue), createdAt: new Date().toISOString() };
  data.clicks.unshift(entry);
  writeData(data);
  res.json({ ok: true, entry });
});

app.get('/api/feed', (req, res) => {
  const data = readData();
  const cleanEmail = String(req.query.email || '').trim().toLowerCase();
  const cleanId = String(req.query.ngaCustomerId || '').trim().toUpperCase();
  const user = (cleanEmail && data.accounts[cleanEmail]) || (cleanId && Object.values(data.accounts || {}).find(a => a.role === 'customer' && String(a.ngaCustomerId || '').toUpperCase() === cleanId));
  if ((user && user.selfExcluded) || findExclusionMatch(data, { email: cleanEmail, ngaCustomerId: cleanId, avatarHash: user?.avatarHash })) {
    return res.json({ feed: [], selfExcluded: true });
  }
  res.json({ feed: data.feed, selfExcluded: false });
});

app.post('/api/feed', (req, res) => {
  const { provider, email, title, emoji, bg, color, badge, cta, odds, dec, cat, subcat, venue, market, terms } = req.body || {};
  if (!provider || !title) return res.status(400).json({ error: 'Provider and title are required.' });
  const data = readData();
  const account = (email && data.accounts[String(email).trim().toLowerCase()]) || Object.values(data.accounts || {}).find(a => a.role === 'provider' && a.name.toLowerCase() === String(provider).trim().toLowerCase());
  if (account && account.verificationStatus && account.verificationStatus !== 'verified') return res.status(403).json({ error: 'Waiting verification.' });
  const item = {
    id: 'ad-' + Date.now(), provider, time: 'Just now', likes: 0, views: 1, clicks: 0,
    title: title.trim(), emoji: emoji || '🎰', bg: bg || 'linear-gradient(125deg,#071324 0%,#0f2942 70%)', color: color || '#ffffff',
    badge: String(badge || 'PROMO').trim(), cta: String(cta || 'Claim Offer').trim(),
    odds: String(odds || '2.00x').trim(), dec: Number(dec) || 2.0,
    cat: String(cat || 'track').trim(), subcat: String(subcat || '').trim(),
    venue: String(venue || 'Ascot').trim(), market: String(market || title.trim()).trim(),
    terms: String(terms || '18+ Demo • NGA No. required').trim(), createdAt: Date.now()
  };
  data.feed.unshift(item);
  writeData(data);
  res.json({ item, feed: data.feed });
});

app.put('/api/feed/:id', (req, res) => {
  const { title, emoji, bg, color, badge, cta, odds, dec, cat, subcat, venue, market, terms } = req.body || {};
  const data = readData();
  const idx = (data.feed || []).findIndex(item => item.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Advert not found.' });
  const item = data.feed[idx];
  if (title && title.trim()) item.title = title.trim();
  if (typeof emoji === 'string' && emoji.trim()) item.emoji = emoji.trim();
  if (typeof bg === 'string' && bg.trim()) item.bg = bg.trim();
  if (typeof color === 'string' && color.trim()) item.color = color.trim();
  if (typeof badge === 'string' && badge.trim()) item.badge = badge.trim();
  if (typeof cta === 'string' && cta.trim()) item.cta = cta.trim();
  if (typeof odds === 'string' && odds.trim()) item.odds = odds.trim();
  if (Number.isFinite(Number(dec))) item.dec = Number(dec);
  if (typeof cat === 'string' && cat.trim()) item.cat = cat.trim();
  if (typeof subcat === 'string') item.subcat = subcat.trim();
  if (typeof venue === 'string' && venue.trim()) item.venue = venue.trim();
  if (typeof market === 'string' && market.trim()) item.market = market.trim();
  if (typeof terms === 'string' && terms.trim()) item.terms = terms.trim();
  item.editedAt = Date.now();
  writeData(data);
  res.json({ item, feed: data.feed });
});

app.get('/api/provider/stats/:name', (req, res) => {
  const data = readData();
  const nameLower = decodeURIComponent(req.params.name).toLowerCase();
  const myPosts = (data.feed || []).filter(f => (f.provider || '').toLowerCase() === nameLower);
  const myViews = myPosts.reduce((s, p) => s + (p.views || 0), 0);
  const myLikes = myPosts.reduce((s, p) => s + (p.likes || 0), 0);
  const postClicks = myPosts.reduce((s, p) => s + (p.clicks || 0), 0);
  const myClicks = (data.clicks || []).filter(c => (c.operator || '').toLowerCase() === nameLower);
  const outboundClicks = myClicks.length + postClicks;
  const bestValueClicks = myClicks.filter(c => c.bestValue).length;
  const myBets = (data.bets || []).filter(b => (b.operator || '').toLowerCase() === nameLower);
  const conversions = myBets.length;
  const attributedVolume = Math.round(myBets.reduce((s, b) => s + (Number(b.stake) || 0), 0) * 100) / 100;
  res.json({
    postsCount: myPosts.length, totalFeedViews: myViews, totalFeedLikes: myLikes, outboundClicks, conversions,
    conversionRate: outboundClicks > 0 ? Math.min(100, Math.round((conversions / outboundClicks) * 1000) / 10) : 0,
    feedCtr: myViews > 0 ? Math.min(100, Math.round((postClicks / myViews) * 1000) / 10) : 0,
    attributedVolume, estRevShare: Math.round(attributedVolume * 0.08 * 100) / 100,
    bestValueShare: myClicks.length > 0 ? Math.round((bestValueClicks / myClicks.length) * 100) : 0,
    rgChecksPassed: 100, excludedBlocks: (data.exclusionAuditLog || []).filter(e => e.matched).length,
    registeredCustomers: Object.values(data.accounts || {}).filter(a => a.role === 'customer').length
  });
});

app.listen(PORT, () => console.log(`NGA Prototype Server running at http://localhost:${PORT}`));
