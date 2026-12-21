const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Default seed data
const defaultData = {
  accounts: {},
  bets: [],
  clicks: [],
  providersMeta: {
    'Albion Gaming': {
      name: 'Albion Gaming',
      handle: '@albiongaming',
      bio: 'UK-licensed racing & sports betting prototype operator. Best-odds guarantee on all virtual UK race meetings.',
      website: 'www.albiongaming-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#1d4ed8',
      emoji: ''
    },
    'Crown Play': {
      name: 'Crown Play',
      handle: '@crownplayuk',
      bio: 'Competitive fractional odds across horse racing, greyhounds, and weekend football accumulators.',
      website: 'www.crownplay-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#7c3aed',
      emoji: ''
    },
    'Metro Bet': {
      name: 'Metro Bet',
      handle: '@metrobet',
      bio: 'Fast markets, live race cards, and instant test payouts on the National Gambling App network.',
      website: 'www.metrobet-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#0f766e',
      emoji: ''
    },
    'Neon Odds': {
      name: 'Neon Odds',
      handle: '@neonodds',
      bio: 'Modern odds comparison partner featuring daily boosts on eSports, football, and UK tracks.',
      website: 'www.neonodds-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#0284c7',
      emoji: ''
    },
    'NorthStar Bet': {
      name: 'NorthStar Bet',
      handle: '@northstarbet',
      bio: 'Northern UK racing specialist covering Newcastle, York, Sheffield, and Cheltenham.',
      website: 'www.northstarbet-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#ea580c',
      emoji: ''
    },
    'NeonSlots UK': {
      name: 'NeonSlots UK',
      handle: '@neonslotsuk',
      bio: 'Verified NGA feed partner offering weekend promotions and slots demos.',
      website: 'www.neonslots-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#0b5ed7',
      emoji: ''
    },
    'PixelPlay Gaming': {
      name: 'PixelPlay Gaming',
      handle: '@pixelplaygaming',
      bio: 'Premier odds boosts and interactive sportsbook prototype.',
      website: 'www.pixelplay-demo.co.uk',
      banner: '',
      avatar: '',
      accent: '#0f766e',
      emoji: ''
    }
  },
  feed: [
    {
      id: 'ad-1',
      provider: 'NeonSlots UK',
      time: '2h ago',
      likes: 432,
      views: 2100,
      clicks: 168,
      title: 'Weekend Free Spins',
      emoji: '🎰',
      bg: '#0f2942',
      color: '#ffffff',
      createdAt: Date.now() - 7200000
    },
    {
      id: 'ad-2',
      provider: 'PixelPlay Gaming',
      time: '5h ago',
      likes: 890,
      views: 5400,
      clicks: 412,
      title: 'Premier Odds Boost',
      emoji: '⚽',
      bg: '#0f766e',
      color: '#ffffff',
      createdAt: Date.now() - 18000000
    }
  ]
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
    return JSON.parse(JSON.stringify(defaultData));
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!parsed.providersMeta) parsed.providersMeta = defaultData.providersMeta;
    if (!Array.isArray(parsed.clicks)) parsed.clicks = [];
    return parsed;
  } catch (err) {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function slugifyHandle(name) {
  return '@' + String(name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18);
}

function buildProviderProfile(data, name) {
  const registered = Object.values(data.accounts || {}).find(
    (a) => a.role === 'provider' && a.name.toLowerCase() === name.toLowerCase()
  );
  const meta = data.providersMeta[name] || {};
  const profileName = registered ? registered.name : (meta.name || name);
  const safeSlug = profileName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'provider';
  const posts = (data.feed || []).filter((f) => f.provider.toLowerCase() === profileName.toLowerCase());

  return {
    name: profileName,
    handle: (registered && registered.handle) || meta.handle || slugifyHandle(profileName),
    bio: (registered && registered.bio) || meta.bio || '',
    website: (registered && registered.website) || meta.website || `www.${safeSlug}-demo.co.uk`,
    banner: (registered && registered.banner) || meta.banner || '',
    avatar: (registered && registered.avatar) || meta.avatar || '',
    accent: meta.accent || '#0b5ed7',
    emoji: meta.emoji || '',
    joined: registered ? registered.createdAt : '2026-08-01T00:00:00.000Z',
    posts
  };
}

// --- TEST RESET ---
app.post('/api/reset', (req, res) => {
  const freshData = JSON.parse(JSON.stringify(defaultData));
  writeData(freshData);
  res.json({ ok: true });
});

// --- AUTH ---
app.post('/api/register', (req, res) => {
  const { name, email, password, role, companyNumber, licenceRef } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!name || !cleanEmail || !password || !role) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  if (data.accounts[cleanEmail]) {
    return res.status(409).json({ error: 'A test account with that email already exists.' });
  }
  const cleanName = name.trim();
  const safeSlug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'demo';
  const resolvedRole = role === 'provider' ? 'provider' : 'customer';
  const user = {
    name: cleanName,
    email: cleanEmail,
    password,
    role: resolvedRole,
    companyNumber: resolvedRole === 'provider' ? String(companyNumber || '').trim() : '',
    licenceRef: resolvedRole === 'provider' ? String(licenceRef || '').trim() : '',
    balance: resolvedRole === 'customer' ? 25.00 : 0,
    handle: slugifyHandle(cleanName),
    bio: '',
    website: resolvedRole === 'provider' ? `www.${safeSlug}-demo.co.uk` : '',
    banner: '',
    avatar: '',
    createdAt: new Date().toISOString()
  };
  data.accounts[cleanEmail] = user;
  writeData(data);
  res.json({ user });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  const data = readData();
  const user = data.accounts[cleanEmail];
  if (!user) {
    return res.status(404).json({ error: 'No test account found for that email. Please register first.' });
  }
  if (user.password !== password) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  res.json({ user });
});

app.get('/api/accounts', (req, res) => {
  const data = readData();
  const accounts = Object.values(data.accounts || {}).map((u) => ({
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role,
    companyNumber: u.companyNumber || '',
    licenceRef: u.licenceRef || ''
  }));
  res.json({ accounts });
});

// --- ACCOUNT & PROFILE ---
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
      name: fallbackName,
      email: cleanEmail,
      password: password || 'test-restored',
      role: resolvedRole,
      companyNumber: '',
      licenceRef: '',
      balance: resolvedRole === 'provider' ? 0 : 25.00,
      handle: handle || slugifyHandle(fallbackName),
      bio: '',
      website: '',
      banner: '',
      avatar: '',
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
  if (typeof avatar === 'string') user.avatar = avatar;

  writeData(data);
  res.json({ user, restored });
});

app.post('/api/deposit', (req, res) => {
  const { email, amount } = req.body || {};
  const num = Number(amount);
  if (!num || num <= 0 || num > 1000) {
    return res.status(400).json({ error: 'Enter a test deposit between £1 and £1,000.' });
  }
  const data = readData();
  const user = data.accounts[(email || '').toLowerCase()];
  if (!user) return res.status(404).json({ error: 'Account not found.' });

  user.balance = Math.round((Number(user.balance || 0) + num) * 100) / 100;
  writeData(data);
  res.json({ user });
});

// --- BETS ---
app.get('/api/bets/:email', (req, res) => {
  const data = readData();
  const email = req.params.email.toLowerCase();
  res.json({ bets: data.bets.filter(b => b.email === email) });
});

app.post('/api/bets', (req, res) => {
  const { email, category, venue, time, operator, odds, oddsLabel, stake, winner, result, payout } = req.body || {};
  const numStake = Number(stake);
  const data = readData();
  const user = data.accounts[(email || '').toLowerCase()];
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  if (!numStake || numStake <= 0) return res.status(400).json({ error: 'Invalid stake amount.' });
  if (user.balance < numStake) return res.status(400).json({ error: 'Insufficient test balance. Deposit more in My Account.' });

  user.balance = Math.round((user.balance - numStake + (Number(payout) || 0)) * 100) / 100;
  const bet = {
    id: 'bet-' + Date.now(),
    email: user.email,
    category,
    venue,
    time,
    operator,
    odds,
    oddsLabel: oddsLabel || `${odds}x`,
    stake: numStake,
    winner,
    result,
    payout: Number(payout) || 0,
    createdAt: new Date().toISOString()
  };
  data.bets.unshift(bet);
  writeData(data);
  res.json({ bet, user });
});

// --- PROVIDER PROFILES, FEED, CLICKS & STATS ---
app.get('/api/providers/:name', (req, res) => {
  const data = readData();
  const profile = buildProviderProfile(data, decodeURIComponent(req.params.name));
  res.json({ provider: profile });
});

app.post('/api/provider/click', (req, res) => {
  const { operator, source, bestValue } = req.body || {};
  if (!operator) return res.status(400).json({ error: 'Operator is required.' });
  const data = readData();
  const entry = {
    id: 'clk-' + Date.now(),
    operator: String(operator).trim(),
    source: source || 'site',
    bestValue: Boolean(bestValue),
    createdAt: new Date().toISOString()
  };
  data.clicks.unshift(entry);
  writeData(data);
  res.json({ ok: true, entry });
});

app.get('/api/feed', (req, res) => {
  const data = readData();
  res.json({ feed: data.feed });
});

app.post('/api/feed', (req, res) => {
  const { provider, title, emoji, bg, color } = req.body || {};
  if (!provider || !title) {
    return res.status(400).json({ error: 'Provider and title are required.' });
  }
  const data = readData();
  const item = {
    id: 'ad-' + Date.now(),
    provider,
    time: 'Just now',
    likes: 0,
    views: 1,
    clicks: 0,
    title: title.trim(),
    emoji: emoji || '🎰',
    bg: bg || '#0f2942',
    color: color || '#ffffff',
    createdAt: Date.now()
  };
  data.feed.unshift(item);
  writeData(data);
  res.json({ item, feed: data.feed });
});

app.put('/api/feed/:id', (req, res) => {
  const { title, emoji, bg, color } = req.body || {};
  const data = readData();
  const idx = (data.feed || []).findIndex(item => item.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Advert not found.' });

  const item = data.feed[idx];
  if (title && title.trim()) item.title = title.trim();
  if (typeof emoji === 'string' && emoji.trim()) item.emoji = emoji.trim();
  if (typeof bg === 'string' && bg.trim()) item.bg = bg.trim();
  if (typeof color === 'string' && color.trim()) item.color = color.trim();
  item.editedAt = Date.now();

  writeData(data);
  res.json({ item, feed: data.feed });
});

app.get('/api/provider/stats/:name', (req, res) => {
  const data = readData();
  const name = decodeURIComponent(req.params.name);
  const nameLower = name.toLowerCase();

  const myPosts = (data.feed || []).filter(f => (f.provider || '').toLowerCase() === nameLower);
  const myViews = myPosts.reduce((sum, p) => sum + (p.views || 0), 0);
  const myLikes = myPosts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const postClicks = myPosts.reduce((sum, p) => sum + (p.clicks || 0), 0);

  const myClicks = (data.clicks || []).filter(c => (c.operator || '').toLowerCase() === nameLower);
  const outboundClicks = myClicks.length + postClicks;
  const bestValueClicks = myClicks.filter(c => c.bestValue).length;

  const myBets = (data.bets || []).filter(b => (b.operator || '').toLowerCase() === nameLower);
  const conversions = myBets.length;
  const attributedVolume = Math.round(myBets.reduce((sum, b) => sum + (Number(b.stake) || 0), 0) * 100) / 100;
  const estRevShare = Math.round(attributedVolume * 0.08 * 100) / 100;

  const conversionRate = outboundClicks > 0
    ? Math.min(100, Math.round((conversions / outboundClicks) * 1000) / 10)
    : 0;
  const feedCtr = myViews > 0
    ? Math.min(100, Math.round((postClicks / myViews) * 1000) / 10)
    : 0;
  const bestValueShare = myClicks.length > 0
    ? Math.round((bestValueClicks / myClicks.length) * 100)
    : 0;

  res.json({
    postsCount: myPosts.length,
    totalFeedViews: myViews,
    totalFeedLikes: myLikes,
    outboundClicks,
    conversions,
    conversionRate,
    feedCtr,
    attributedVolume,
    estRevShare,
    bestValueShare,
    rgChecksPassed: 100,
    excludedBlocks: 0,
    registeredCustomers: Object.values(data.accounts || {}).filter(a => a.role === 'customer').length
  });
});

app.listen(PORT, () => {
  console.log(`NGA Prototype Server running at http://localhost:${PORT}`);
});
