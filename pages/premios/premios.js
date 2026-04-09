import { awaitLogin, fetchBalance } from '../../utils/user-state';

Page({
  data: {
    balance: 0,
    activeTab: 'premios',
  },

  async onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);
    await awaitLogin();
    await this.loadBalance();
  },

  async onShow() {
    await this.loadBalance();
  },

  async loadBalance() {
    try {
      const result = await fetchBalance();
      this.setData({ balance: result.balance });
    } catch (error) {
      console.error('No se pudo cargar el balance:', error);
    }
  },

  redeem(e) {
    const cost = parseInt(e.currentTarget.dataset.cost, 10);

    if (this.data.balance < cost) {
      my.alert({
        title: 'Saldo insuficiente',
        content: `Necesitas ${cost} TC para canjear este premio`,
      });
      return;
    }

    my.alert({
      title: 'Canje no disponible',
      content: 'El catálogo ya usa tu balance real, pero el canje todavía no está habilitado en la demo.',
    });
  },

  navigateTo(e) {
    const page = e.currentTarget.dataset.page;
    if (page === this.data.activeTab) {
      return;
    }

    my.redirectTo({ url: `/pages/${page}/${page}` });
  },
});
