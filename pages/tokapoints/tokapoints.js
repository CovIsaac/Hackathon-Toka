Page({
  data: {
    balance: 500,
    activeTab: 'tokapoints',
    selectedPackage: null
  },
  onLoad(query) {
    console.info(`Page onLoad with query: ${JSON.stringify(query)}`);
  },
  selectPackage(e) {
    const price = parseInt(e.target.dataset.price);
    const cost = parseFloat(e.target.dataset.cost);
    my.alert({
      title: 'Comprar TokaPoints',
      content: `¿Confirmar compra de ${price} TP por $${cost}?`,
      buttonText: 'Confirmar',
      success: () => {
        this.setData({ balance: this.data.balance + price });
        my.showToast({ content: `¡${price} TP agregados!`, type: 'success' });
      }
    });
  },
  navigateTo(e) {
    const page = e.target.dataset.page;
    my.navigateTo({ url: `/pages/${page}/${page}` });
  }
});