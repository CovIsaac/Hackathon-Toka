import { request } from './request';

function getAppInstance() {
  try {
    return getApp();
  } catch (error) {
    return null;
  }
}

export function getCachedUserData() {
  try {
    const result = my.getStorageSync({ key: 'userData' });
    return result && result.data ? result.data : null;
  } catch (error) {
    return null;
  }
}

function persistUserData(patch) {
  const current = getCachedUserData() || {};
  const next = { ...current, ...patch };

  try {
    my.setStorageSync({ key: 'userData', data: next });
  } catch (error) {
    console.warn('No se pudo persistir userData:', error);
  }

  return next;
}

function setGlobalData(patch) {
  const app = getAppInstance();
  if (!app || !app.globalData) {
    return;
  }

  Object.keys(patch).forEach((key) => {
    app.globalData[key] = patch[key];
  });
}

function normalizeInt(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function settle(promise) {
  try {
    return { status: 'fulfilled', value: await promise };
  } catch (error) {
    return { status: 'rejected', reason: error };
  }
}

export function resolveLaravelUserId() {
  const app = getAppInstance();
  const cached = getCachedUserData();

  return normalizeInt(
    (app && app.globalData && (app.globalData.laravelUserId || app.globalData.userId))
      || (cached && (cached.laravelUserId || (cached.user && cached.user.id)))
  );
}

export function resolveTokaUserId() {
  const app = getAppInstance();
  const cached = getCachedUserData();

  return (
    (app && app.globalData && app.globalData.tokaUserId)
    || (cached && (cached.tokaUserId || cached.userId || (cached.user && cached.user.toka_id)))
    || null
  );
}

export function getDisplayName() {
  const app = getAppInstance();
  const cached = getCachedUserData();
  const userInfo = (app && app.globalData && app.globalData.userInfo) || (cached && cached.userInfo) || {};
  const fullName = userInfo.fullName || userInfo.firstName || userInfo.nickName || 'Jugador';
  return String(fullName).split(' ')[0];
}

export function normalizeBalance(payload) {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  if (typeof payload.balance === 'number') {
    return payload.balance;
  }

  if (typeof payload.coins === 'number') {
    return payload.coins;
  }

  if (payload.user && typeof payload.user.new_balance === 'number') {
    return payload.user.new_balance;
  }

  return null;
}

export function normalizePayout(payload) {
  if (!payload || typeof payload !== 'object') {
    return 0;
  }

  if (payload.game && typeof payload.game.payout === 'number') {
    return payload.game.payout;
  }

  if (typeof payload.prize === 'number') {
    return payload.prize;
  }

  if (typeof payload.collected === 'number') {
    return payload.collected;
  }

  return 0;
}

export function syncBalanceFromPayload(payload) {
  const balance = normalizeBalance(payload);
  if (typeof balance !== 'number') {
    return null;
  }

  setGlobalData({ balance });
  persistUserData({ balance });
  return balance;
}

export async function awaitLogin() {
  const app = getAppInstance();

  if (app && app.loginPromise) {
    try {
      await app.loginPromise;
    } catch (error) {
      console.warn('Login automático no disponible, usando cache si existe.');
    }
  }
}

export async function fetchBalance() {
  const userId = resolveLaravelUserId();
  if (!userId) {
    throw new Error('No hay usuario de Laravel disponible.');
  }

  const response = await request({
    url: `/api/user/${userId}/balance`,
    method: 'GET',
  });

  const balance = normalizeBalance(response);
  const multiplier = typeof response.multiplier === 'number' ? response.multiplier : 1;

  setGlobalData({ balance, multiplier });
  persistUserData({ balance, multiplier });

  return { balance, multiplier, response };
}

export async function fetchStreak() {
  const userId = resolveLaravelUserId();
  if (!userId) {
    throw new Error('No hay usuario de Laravel disponible.');
  }

  const response = await request({
    url: `/api/user/${userId}/streak`,
    method: 'GET',
  });

  const streakCount = typeof response.streak_count === 'number' ? response.streak_count : 0;
  const multiplier = typeof response.multiplier === 'number' ? response.multiplier : 1;

  setGlobalData({ streak: streakCount, multiplier });
  persistUserData({ streak: streakCount, multiplier, lastPlayedAt: response.last_played_at || null });

  return { streakCount, multiplier, lastPlayedAt: response.last_played_at || null, response };
}

export async function fetchHistory() {
  const userId = resolveLaravelUserId();
  if (!userId) {
    throw new Error('No hay usuario de Laravel disponible.');
  }

  const response = await request({
    url: `/api/user/${userId}/history`,
    method: 'GET',
  });

  const history = Array.isArray(response.history) ? response.history : [];
  setGlobalData({ history });
  persistUserData({ history });

  return { history, response };
}

export async function refreshUserSnapshot() {
  const balanceResult = await settle(fetchBalance());
  const streakResult = await settle(fetchStreak());
  const historyResult = await settle(fetchHistory());
  const cached = getCachedUserData() || {};

  return {
    balance: balanceResult.status === 'fulfilled'
      ? balanceResult.value.balance
      : (typeof cached.balance === 'number' ? cached.balance : ((cached.user && cached.user.coins) || 0)),
    multiplier: balanceResult.status === 'fulfilled'
      ? balanceResult.value.multiplier
      : (typeof cached.multiplier === 'number' ? cached.multiplier : 1),
    streakCount: streakResult.status === 'fulfilled'
      ? streakResult.value.streakCount
      : (typeof cached.streak === 'number' ? cached.streak : 0),
    lastPlayedAt: streakResult.status === 'fulfilled'
      ? streakResult.value.lastPlayedAt
      : (cached.lastPlayedAt || null),
    history: historyResult.status === 'fulfilled'
      ? historyResult.value.history
      : (Array.isArray(cached.history) ? cached.history : []),
  };
}
