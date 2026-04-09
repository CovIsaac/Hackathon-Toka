Page({
  data: {
    balance: 500,
    gamesPlayed: 12,
    winRate: 75,
    maxWin: 2500,
    activeTab: 'index'
  },
  onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);
  },
  goToGame(e) {
    const game = e.currentTarget.dataset.game;
    my.navigateTo({ url: `/pages/${game}/${game}` });
  },
  navigateTo(e) {
    const page = e.currentTarget.dataset.page;
    if (page === this.data.activeTab) return;
    my.redirectTo({ url: `/pages/${page}/${page}` });
  }
});