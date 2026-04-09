import { AuthService } from './utils/auth';
import { getCachedUserData } from './utils/user-state';

App({
  onLaunch() {
    this.restoreSession();
    this.loginPromise = this.initUser();
  },

  restoreSession() {
    const cached = getCachedUserData();
    if (!cached) {
      return;
    }

    this.globalData.accessToken = cached.accessToken || null;
    this.globalData.userId = cached.laravelUserId || (cached.user && cached.user.id) || null;
    this.globalData.laravelUserId = cached.laravelUserId || (cached.user && cached.user.id) || null;
    this.globalData.tokaUserId = cached.tokaUserId || cached.userId || null;
    this.globalData.userInfo = cached.userInfo || null;
    this.globalData.balance = typeof cached.balance === 'number'
      ? cached.balance
      : ((cached.user && cached.user.coins) || 0);
    this.globalData.streak = typeof cached.streak === 'number' ? cached.streak : 0;
    this.globalData.multiplier = typeof cached.multiplier === 'number' ? cached.multiplier : 1;
    this.globalData.history = Array.isArray(cached.history) ? cached.history : [];
  },

  async initUser() {
    try {
      const userData = await AuthService.login();
      return userData;
    } catch (error) {
      const cached = getCachedUserData();
      if (cached) {
        return cached;
      }

      throw error;
    }
  },

  globalData: {
    accessToken: null,
    userId: null,
    laravelUserId: null,
    tokaUserId: null,
    userInfo: null,
    balance: 0,
    streak: 0,
    multiplier: 1,
    history: [],
  },
});
