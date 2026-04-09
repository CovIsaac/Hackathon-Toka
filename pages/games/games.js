import { awaitLogin, getDisplayName, refreshUserSnapshot } from '../../utils/user-state';

function summarizeHistory(history) {
  const safeHistory = Array.isArray(history) ? history : [];
  return {
    gamesPlayed: safeHistory.length,
    totalWon: safeHistory.reduce((sum, item) => sum + Math.max(0, Number(item.profit) || 0), 0),
  };
}

Page({
  data: {
    balance: 0,
    gamesPlayed: 0,
    totalWon: 0,
    streak: 0,
    activeTab: 'games',
    userName: 'Jugador',
  },

  async onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);
    await awaitLogin();
    await this.refreshPageData();
  },

  async onShow() {
    await this.refreshPageData();
  },

  async refreshPageData() {
    try {
      const snapshot = await refreshUserSnapshot();
      const stats = summarizeHistory(snapshot.history);

      this.setData({
        balance: snapshot.balance,
        streak: snapshot.streakCount,
        gamesPlayed: stats.gamesPlayed,
        totalWon: stats.totalWon,
        userName: getDisplayName(),
      });
    } catch (error) {
      console.error('No se pudo cargar el dashboard:', error);
      this.setData({ userName: getDisplayName() });
    }
  },

  goToGame(e) {
    const game = e.currentTarget.dataset.game;
    my.navigateTo({ url: `/pages/${game}/${game}` });
  },

  navigateTo(e) {
    const page = e.currentTarget.dataset.page;
    if (page === this.data.activeTab) {
      return;
    }

    my.redirectTo({ url: `/pages/${page}/${page}` });
  },
});
