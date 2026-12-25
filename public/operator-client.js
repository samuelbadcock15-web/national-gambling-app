(function (window) {
  const STORAGE_KEY = 'nga_prototype_data_v1';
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

  function readLocalData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { accounts: {}, bets: [], clicks: [], feed: [] };
      const parsed = JSON.parse(raw);
      return {
        accounts: parsed.accounts || {},
        bets: Array.isArray(parsed.bets) ? parsed.bets : [],
        clicks: Array.isArray(parsed.clicks) ? parsed.clicks : [],
        feed: Array.isArray(parsed.feed) ? parsed.feed : []
      };
    } catch {
      return { accounts: {}, bets: [], clicks: [], feed: [] };
    }
  }

  function writeLocalData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  function parseSlipFromUrl() {
    const p = new URLSearchParams(window.location.search);
    const decimalOdds = Number(p.get('decimalOdds')) || 2.0;
    const stake = Number(p.get('stake')) || 5;
    return {
      operator: p.get('name') || '',
      catKey: p.get('cat') || 'track',
      subcatKey: p.get('subcat') || '',
      catLabel: p.get('catLabel') || 'Track Bets',
      venue: p.get('venue') || 'Ascot',
      time: p.get('time') || 'Next Off (2 min)',
      marketLabel: p.get('marketLabel') || 'No.1 Favourite',
      oddsLabel: p.get('oddsLabel') || '4/6',
      decimalOdds,
      stake: Math.max(1, stake),
      offerId: p.get('offerId') || '',
      offerBadge: p.get('offerBadge') || '',
      offerCta: p.get('offerCta') || '',
      offerTitle: p.get('offerTitle') || '',
      offerTerms: p.get('offerTerms') || ''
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
    try {
      const res = await apiRequest('/api/login', 'POST', { email: cleanEmail, password });
      const localAcc = readLocalData().accounts[cleanEmail] || {};
      const user = { ...localAcc, ...res.user };
      writeSession(user);
      return user;
    } catch (err) {
      const data = readLocalData();
      const acc = data.accounts[cleanEmail];
      if (!acc || acc.password !== password) throw err;
      writeSession(acc);
      return acc;
    }
  }

  async function verifyNgaId(ngaCustomerId) {
    const cleanId = String(ngaCustomerId || '').trim().toUpperCase();
    if (!cleanId) {
      throw new Error('Please enter your NGA Customer Number (e.g. NGA-123456).');
    }
    try {
      return await apiRequest('/api/verify-nga-id', 'POST', { ngaCustomerId: cleanId });
    } catch (err) {
      const data = readLocalData();
      const match = Object.values(data.accounts || {}).find(
        (a) => a.role === 'customer' && String(a.ngaCustomerId || '').toUpperCase() === cleanId
      );
      if (!match) throw err;
      const isExcluded = Boolean(match.selfExcluded);
      return {
        valid: !isExcluded,
        ngaCustomerId: match.ngaCustomerId,
        name: match.name,
        email: match.email,
        balance: match.balance,
        selfExcluded: isExcluded,
        excludedAt: match.excludedAt || null
      };
    }
  }

  async function recordOperatorBet({ operator, slip, won, winnerLabel, operatorBalance, operatorBonusBalance }) {
    const session = readSession();
    if (!session || !session.email) {
      throw new Error('Valid NGA credentials required before placing or settling a bet.');
    }

    const stake = Math.max(1, Number(slip.stake) || 5);
    const decimalOdds = Math.max(1.01, Number(slip.decimalOdds) || 2.0);
    const payout = won ? Math.round(stake * decimalOdds * 100) / 100 : 0;
    const result = won ? 'Won' : 'Lost';

    const bet = {
      id: 'bet-' + Date.now(),
      email: session.email.toLowerCase(),
      ngaCustomerId: session.ngaCustomerId || '',
      category: slip.catKey,
      venue: slip.venue,
      time: slip.time,
      operator,
      odds: decimalOdds,
      oddsLabel: slip.oddsLabel,
      stake,
      winner: winnerLabel || slip.marketLabel,
      result,
      payout,
      ledgerScope: 'operator',
      operatorBalance: Number(operatorBalance ?? 0),
      operatorBonusBalance: Number(operatorBonusBalance ?? 0),
      createdAt: new Date().toISOString()
    };

    const data = readLocalData();
    data.bets.unshift(bet);
    writeLocalData(data);

    try {
      await apiRequest('/api/bets/record', 'POST', bet);
    } catch {
      // Local operator ledger remains authoritative when offline or unrouted.
    }

    return { bet, user: session, payout, result };
  }

  async function settleBet({ operator, slip, won, winnerLabel }) {
    const session = readSession();
    if (!session || !session.email) {
      throw new Error('Valid NGA credentials required before placing or settling a bet.');
    }

    const stake = Math.max(1, Number(slip.stake) || 5);
    const decimalOdds = Math.max(1.01, Number(slip.decimalOdds) || 2.0);
    const payout = won ? Math.round(stake * decimalOdds * 100) / 100 : 0;
    const result = won ? 'Won' : 'Lost';

    const payload = {
      email: session.email,
      category: slip.catKey,
      venue: slip.venue,
      time: slip.time,
      operator,
      odds: decimalOdds,
      oddsLabel: slip.oddsLabel,
      stake,
      winner: winnerLabel || slip.marketLabel,
      result,
      payout
    };

    try {
      const res = await apiRequest('/api/bets', 'POST', payload);
      const updatedUser = { ...session, ...res.user };
      writeSession(updatedUser);
      return { bet: res.bet, user: updatedUser, payout, result };
    } catch (err) {
      const data = readLocalData();
      const emailKey = session.email.toLowerCase();
      const localUser = data.accounts[emailKey] || { ...session };
      const currentBal = Number(localUser.balance || 0);
      if (currentBal < stake) throw new Error('Insufficient test balance.');
      localUser.balance = Math.round((currentBal - stake + payout) * 100) / 100;
      data.accounts[emailKey] = localUser;
      const bet = { ...payload, id: 'bet-' + Date.now(), createdAt: new Date().toISOString() };
      data.bets.unshift(bet);
      writeLocalData(data);
      writeSession(localUser);
      return { bet, user: localUser, payout, result };
    }
  }

  function trackClick(operator, source = 'operator_site', bestValue = false) {
    apiRequest('/api/provider/click', 'POST', { operator, source, bestValue }).catch(() => {});
  }

  function returnToNgaApp() {
    window.location.href = '../index.html?return=1';
  }

  function operatorUrl(operatorName, slip = null, offer = null) {
    const key = String(operatorName || '').trim().toLowerCase();
    const file = OPERATOR_SLUGS[key] || 'penumbra-bet.html';
    if (!slip && !offer) return file;
    const params = new URLSearchParams({ name: operatorName });
    if (slip) {
      if (slip.catKey) params.set('cat', slip.catKey);
      if (slip.subcatKey) params.set('subcat', slip.subcatKey);
      if (slip.catLabel) params.set('catLabel', slip.catLabel);
      if (slip.venue) params.set('venue', slip.venue);
      if (slip.time) params.set('time', slip.time);
      if (slip.marketLabel) params.set('marketLabel', slip.marketLabel);
      if (slip.oddsLabel) params.set('oddsLabel', slip.oddsLabel);
      if (slip.decimalOdds !== undefined) params.set('decimalOdds', String(slip.decimalOdds));
      if (slip.stake !== undefined) params.set('stake', String(slip.stake));
    }
    if (offer) {
      if (offer.id) params.set('offerId', offer.id);
      if (offer.badge) params.set('offerBadge', offer.badge);
      if (offer.cta) params.set('offerCta', offer.cta);
      if (offer.title) params.set('offerTitle', offer.title);
      if (offer.terms) params.set('offerTerms', offer.terms);
    }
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
    recordOperatorBet,
    settleBet,
    trackClick,
    returnToNgaApp,
    operatorUrl,
    escapeHtml
  };
})(window);
