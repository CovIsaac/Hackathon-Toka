import { request } from '../../utils/request';
import { awaitLogin, fetchBalance, normalizePayout, resolveLaravelUserId, syncBalanceFromPayload } from '../../utils/user-state';

const SYMBOLS = [
  { text: '0', color: '#131313', value: 0 },
  { text: '2', color: '#51aa5f', value: 2 },
  { text: '5', color: '#80c2dc', value: 5 },
  { text: '8', color: '#3388c6', value: 8 },
  { text: '10', color: '#dd6860', value: 10 },
  { text: '12', color: '#e37d6b', value: 12 },
  { text: '15', color: '#22345a', value: 15 },
  { text: '24', color: '#c29706', value: 24 },
];

Page({
  data: {
    userId: null,
    balance: 0,
    bet: 10,
    spinning: false,
    canSpin: true,
    reelOffset: 0,
    reelSymbols: [],
    showResult: false,
    resultSymbol: null,
    resultColor: '#131313',
    prizeAmount: 0,
  },

  onLoad() {
    this.generateReelSymbols(40);
    this.bootstrap();
  },

  onShow() {
    if (this.data.userId) {
      this.loadBalance();
    }
  },

  async bootstrap() {
    await awaitLogin();
    const userId = resolveLaravelUserId();
    this.setData({ userId });
    await this.loadBalance();
  },

  async loadBalance() {
    try {
      const result = await fetchBalance();
      this.setData({ balance: result.balance });
    } catch (error) {
      console.error('Error loading balance', error);
    }
  },

  generateReelSymbols(count) {
    const reel = [];
    for (let index = 0; index < count; index += 1) {
      reel.push(SYMBOLS[index % SYMBOLS.length]);
    }
    this.setData({ reelSymbols: reel });
  },

  spinWheel() {
    if (this.data.spinning || this.data.bet > this.data.balance || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Girando...' });

    request({
      url: '/api/ruleta/play',
      method: 'POST',
      data: {
        user_id: this.data.userId,
        bet: this.data.bet,
      },
    }).then((result) => {
      my.hideLoading();

      const visualData = (result.game && result.game.visual_data) || {};
      const winIndex = typeof visualData.win_index === 'number' ? visualData.win_index : result.win_index;
      const winSymbol = SYMBOLS[winIndex] || SYMBOLS[0];
      const prize = normalizePayout(result);
      const balance = syncBalanceFromPayload(result);
      const symbolHeight = 240;
      const winPosition = 24 + winIndex;
      const targetOffset = -(winPosition - 1) * symbolHeight;

      this.setData({
        balance: typeof balance === 'number' ? balance : this.data.balance,
        spinning: false,
        canSpin: false,
        reelOffset: 0,
        showResult: false,
      }, () => {
        setTimeout(() => {
          this.setData({
            spinning: true,
            reelOffset: targetOffset,
            resultSymbol: winSymbol,
            resultColor: visualData.result_color || winSymbol.color,
            prizeAmount: prize,
          });

          setTimeout(() => {
            this.setData({ showResult: true });

            setTimeout(() => {
              this.setData({
                balance: typeof balance === 'number' ? balance : this.data.balance,
                spinning: false,
                canSpin: true,
                showResult: false,
              });
            }, 1500);
          }, 5000);
        }, 50);
      });
    }).catch((error) => {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    });
  },
});
