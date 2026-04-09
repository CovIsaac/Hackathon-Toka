import { CONFIG } from '../../utils/config';
import { request } from '../../utils/request';
import { awaitLogin, fetchBalance, resolveLaravelUserId, resolveTokaUserId } from '../../utils/user-state';

Page({
  data: {
    balance: 0,
    activeTab: 'tokapoints',
    selectedPackage: null,
    isProcessing: false,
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

  selectPackage(e) {
    if (this.data.isProcessing) {
      return;
    }

    const coins = parseInt(e.currentTarget.dataset.price, 10);
    const cost = parseFloat(e.currentTarget.dataset.cost);

    my.alert({
      title: 'Comprar TokaCoins',
      content: `¿Confirmar compra de ${coins} TC por $${cost.toFixed(2)}?`,
      buttonText: 'Confirmar',
      success: () => {
        this.processPurchase(coins, cost);
      },
    });
  },

  async processPurchase(coins, cost) {
    const tokaUserId = resolveTokaUserId();
    const laravelUserId = resolveLaravelUserId();

    if (!tokaUserId || !laravelUserId) {
      my.showToast({ content: 'Sesión no disponible', type: 'fail' });
      return;
    }

    this.setData({ isProcessing: true });
    my.showLoading({ content: 'Procesando...' });

    let paymentResponse = null;

    try {
      paymentResponse = await request({
        url: '/api/payment/create',
        method: 'POST',
        rawResponse: true,
        headers: {
          'Alipay-MerchantCode': CONFIG.MERCHANT_CODE,
        },
        data: {
          userId: String(tokaUserId),
          orderTitle: `${coins} TokaCoins`,
          orderAmount: {
            value: cost.toFixed(2),
            currency: 'USD',
          },
        },
      });

      await request({
        url: '/api/debug/coins',
        method: 'POST',
        data: {
          user_id: laravelUserId,
          amount: coins,
        },
      });

      await this.loadBalance();
      my.showToast({ content: `¡${coins} TC agregados!`, type: 'success' });
    } catch (error) {
      const paymentId = paymentResponse && (paymentResponse.paymentId || (paymentResponse.data && paymentResponse.data.paymentId));

      if (paymentId) {
        request({
          url: '/api/payment/close',
          method: 'POST',
          rawResponse: true,
          headers: {
            'Alipay-MerchantCode': CONFIG.MERCHANT_CODE,
          },
          data: { paymentId },
        }).catch((closeError) => {
          console.warn('No se pudo cerrar el pago demo:', closeError);
        });
      }

      my.showToast({ content: (error && error.message) || 'No se pudo completar la compra', type: 'fail' });
      console.error('Payment error:', error);
    } finally {
      my.hideLoading();
      this.setData({ isProcessing: false });
    }
  },

  navigateTo(e) {
    const page = e.currentTarget.dataset.page;
    if (page === this.data.activeTab) {
      return;
    }

    my.redirectTo({ url: `/pages/${page}/${page}` });
  },
});
