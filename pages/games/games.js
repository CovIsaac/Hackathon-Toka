Page({
  data: {
    balance: 500,
    gamesPlayed: 12,
    totalWon: 2500,
    streak: 3,
    activeTab: 'games',
    userName: '...'
  },
  async onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);
    const app = getApp();
    if (app.loginPromise) {
      // Esperamos a que termine el login si está en proceso
      await app.loginPromise;
    }
    this.updateUserInfo();
  },
  onShow() {
    this.updateUserInfo();
  },
  updateUserInfo() {
    const app = getApp();
    if (app.globalData.userInfo) {
      // Extraer solo el primer nombre
      const fullName = app.globalData.userInfo.fullName || app.globalData.userInfo.firstName || app.globalData.userInfo.nickName || 'Jugador';
      const firstName = fullName.split(' ')[0];
      this.setData({
        userName: firstName
      });
    } else {
      // Intentar recuperar de storage si el app.js falló
      const cached = my.getStorageSync({ key: 'userData' }).data;
      if (cached && cached.userInfo) {
        const fullName = cached.userInfo.fullName || cached.userInfo.firstName || 'Jugador';
        this.setData({ userName: fullName.split(' ')[0] });
      }
    }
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