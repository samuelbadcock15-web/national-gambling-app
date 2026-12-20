const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Default seed data
const defaultData = {
  accounts: {}, // email -> { name, email, password, role, balance, createdAt }
  bets: [],     // { id, email, category, venue, time, operator, odds, stake, winner, result, createdAt }
  feed: [
    {
      id: 'ad-1',
      provider: 'NeonSlots UK',
      time: '2h ago',
      likes: 432,
      views: 2100,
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
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// --- AUTH ---
app.post('/api/register', (req, res) => {
  const { name, email, password, role } = req.body || {};
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!name || !cleanEmail || !password || !role) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  if (data.accounts[cleanEmail]) {
    return res.status(409).json({ error: 'A test account with that email already exists.' });
  }
  const user = {
    name: name.trim(),
    email: cleanEmail,
    password,
    role: role === 'provider' ? 'provider' : 'customer',
    balance: role === 'customer' ? 25.00 : 0, // Starting test credit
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

// TEST-MODE ONLY: list saved test accounts for the "Forgot login details?" overlay
app.get('/api/accounts', (req, res) => {
  const data = readData();
  const accounts = Object.values(data.accounts || {}).map((u) => ({
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role
  }));
  res.json({ accounts });
});

// --- CUSTOMER ACCOUNT ---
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
  const { email, category, venue, time, operator, odds, stake, winner, result, payout } = req.body || {};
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

// --- PROVIDER FEED & STATS ---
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

app.get('/api/provider/stats/:name', (req, res) => {
  const data = readData();
  const name = req.params.name;
  const myPosts = data.feed.filter(f => f.provider === name);
  const myViews = myPosts.reduce((sum, p) => sum + (p.views || 0), 0);
  const now = new Date();
  const betsThisMonth = data.bets.filter(b => {
    const d = new Date(b.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalWagered = betsThisMonth.reduce((sum, b) => sum + (Number(b.stake) || 0), 0);

  res.json({
    postsCount: myPosts.length,
    totalFeedViews: myViews,
    betsThisMonth: betsThisMonth.length,
    totalWagered: Math.round(totalWagered * 100) / 100,
    registeredCustomers: Object.values(data.accounts).filter(a => a.role === 'customer').length
  });
});

app.listen(PORT, () => {
  console.log(`NGA Prototype Server running at http://localhost:${PORT}`);
});
