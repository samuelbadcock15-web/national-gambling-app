(function (window) {
  const SESSION_KEY = 'nga_remembered_user_v1';

  const OPERATOR_SLUGS = {
    'penumbra bet': 'penumbra-bet.html',
    'portmanbet': 'portmanbet.html',
    'quantstake': 'quantstake.html',
    'cypherstake': 'cypherstake.html',
    'logistake': 'logistake.html'
  };

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : null;
    } catch {
      return null;
    }
  }

  function writeSession(user) {
    try {
      if (!user) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch {}
  }

  function parseSlipFromUrl() {
    const p = new URLSearchParams(window.location.search);
    const decimalOdds = Number(p.get('decimalOdds')) || 2.0;
    const stake = Number(p.get('stake')) || 5;
    return {
      operator: p.get('name') || '',
      catKey: p.get('cat') || 'track',
      catLabel: p.get('catLabel') || 'Track Bets',
      venue: p.get('venue') || 'Ascot',
      time: p.get('time') || 'Next Off (2 min)',
      marketLabel: p.get('marketLabel') || 'No.1 Favourite',
      oddsLabel: p.get('oddsLabel') || '4/6',
      decimalOdds,
      stake: Math.max(1, stake)
    };
  }

  async function apiRequest(url, method = 'GET', body = null) {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error('Non-JSON response from NGA server.');
    }
    if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
    return json;
  }

  async function loginWithNga(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const res = await apiRequest('/api/login', 'POST', { email: cleanEmail, password });
    writeSession(res.user);
    return res.user;
  }

  async function verifyNgaId(ngaCustomerId) {
    const cleanId = String(ngaCustomerId || '').trim().toUpperCase();
    if (!cleanId) {
      throw new Error('Please enter your NGA Customer Number (e.g. NGA-123456).');
    }
    const res = await apiRequest('/api/verify-nga-id', 'POST', { ngaCustomerId: cleanId });
    const session = readSession() || {};
    writeSession({ ...session, ...res });
    return res;
  }

  async function refreshWallet(ngaCustomerId) {
    const cleanId = String(ngaCustomerId || '').trim().toUpperCase();
    if (!cleanId) return null;
    const wallet = await apiRequest('/api/wallet/' + encodeURIComponent(cleanId), 'GET');
    const session = readSession() || {};
    writeSession({ ...session, ...wallet });
    return wallet;
  }

  async function setSelfExclusion({ email, ngaCustomerId, excluded }) {
    const res = await apiRequest('/api/self-exclude', 'POST', { email, ngaCustomerId, excluded });
    const session = readSession() || {};
    if (res.user) writeSession({ ...session, ...res.user });
    return res.user;
  }

  async function settleBet({ operator, slip, won, winnerLabel }) {
    const session = readSession();
    if (!session || !session.email) {
      throw new Error('Valid NGA credentials required before placing or settling a bet.');
    }
    if (session.selfExcluded) {
      throw new Error('Self-excluded: this NGA account is locked across all operators.');
    }

    const stake = Math.max(1, Number(slip.stake) || 5);
    const decimalOdds = Math.max(1.01, Number(slip.decimalOdds) || 2.0);
    const settledWon = Boolean(won);
    const payout = settledWon ? Math.round(stake * decimalOdds * 100) / 100 : 0;

    const payload = {
      email: session.email,
      ngaCustomerId: session.ngaCustomerId || '',
      category: slip.catKey,
      venue: slip.venue,
      time: slip.time,
      operator,
      odds: decimalOdds,
      oddsLabel: slip.oddsLabel,
      stake,
      winner: winnerLabel || slip.marketLabel,
      won: settledWon
    };

    const res = await apiRequest('/api/bets', 'POST', payload);
    const updatedUser = { ...session, ...res.user };
    writeSession(updatedUser);
    return { bet: res.bet, user: updatedUser, payout, result: res.bet.result };
  }

  function trackClick(operator, source = 'operator_site', bestValue = false) {
    apiRequest('/api/provider/click', 'POST', { operator, source, bestValue }).catch(() => {});
  }

  function returnToNgaApp() {
    window.location.href = '../index.html?return=1';
  }

  function operatorUrl(operatorName, slip = null) {
    const key = String(operatorName || '').trim().toLowerCase();
    const file = OPERATOR_SLUGS[key] || 'penumbra-bet.html';
    if (!slip) return file;
    const params = new URLSearchParams({
      name: operatorName,
      cat: slip.catKey,
      catLabel: slip.catLabel,
      venue: slip.venue,
      time: slip.time,
      marketLabel: slip.marketLabel,
      oddsLabel: slip.oddsLabel,
      decimalOdds: String(slip.decimalOdds),
      stake: String(slip.stake)
    });
    return `${file}?${params.toString()}`;
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  window.NgaOperatorClient = {
    readSession,
    writeSession,
    parseSlipFromUrl,
    loginWithNga,
    verifyNgaId,
    refreshWallet,
    setSelfExclusion,
    settleBet,
    trackClick,
    returnToNgaApp,
    operatorUrl,
    escapeHtml
  };
})(window);
