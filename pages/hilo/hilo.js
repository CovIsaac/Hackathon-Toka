import { request } from '../../utils/request';
import { awaitLogin, fetchBalance, normalizePayout, resolveLaravelUserId, syncBalanceFromPayload } from '../../utils/user-state';

const SUITS_BY_COLOR = {
  red: ['\u2665', '\u2666'],
  black: ['\u2660', '\u2663'],
};

function decorateCard(card) {
  if (!card) {
    return null;
  }

  const color = card.color === 'red' ? 'red' : 'black';
  const candidates = SUITS_BY_COLOR[color];
  const suit = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ...card,
    color,
    suit,
  };
}

Page({
  data: {
    userId: null,
    balance: 0,
    cost: 10,
    roundId: null,
    isPlaying: false,
    currentCard: null,
    nextCard: null,
    streak: 0,
    currentMultiplier: 1,
    potentialWin: 10,
    higherMult: 0,
    lowerMult: 0,
    canHigher: false,
    canLower: false,
    showResult: false,
    resultWin: false,
    resultAmount: 0,
    flipping: false,
    resultMessage: '',
  },

  onLoad() {
    this.bootstrap();
  },

  onShow() {
    if (this.data.userId && !this.data.isPlaying) {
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

  startGame() {
    if (this.data.isPlaying || this.data.cost > this.data.balance || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Repartiendo...' });

    request({
      url: '/api/hilo/start',
      method: 'POST',
      data: {
        user_id: this.data.userId,
        bet: this.data.cost,
      },
    }).then((result) => {
      my.hideLoading();
      const balance = syncBalanceFromPayload(result);
      const multiplier = result.game && typeof result.game.multiplier === 'number' ? result.game.multiplier : 1;

      this.setData({
        balance: typeof balance === 'number' ? balance : this.data.balance,
        roundId: result.round_id,
        isPlaying: true,
        currentCard: decorateCard(result.current_card),
        nextCard: null,
        streak: result.streak || 0,
        currentMultiplier: multiplier,
        potentialWin: result.potential_payout || this.data.cost,
        higherMult: result.higher_multiplier || 0,
        lowerMult: result.lower_multiplier || 0,
        canHigher: !!result.can_higher,
        canLower: !!result.can_lower,
        showResult: false,
        flipping: false,
        resultMessage: '',
      });
    }).catch((error) => {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    });
  },

  guess(e) {
    if (!this.data.isPlaying || this.data.flipping || !this.data.roundId) {
      return;
    }

    const direction = e.currentTarget.dataset.direction;
    const isAllowed = direction === 'higher' ? this.data.canHigher : this.data.canLower;
    if (!isAllowed) {
      return;
    }

    this.setData({ flipping: true, showResult: false, resultMessage: '' });

    request({
      url: '/api/hilo/guess',
      method: 'POST',
      data: {
        user_id: this.data.userId,
        direction,
      },
    }).then((result) => {
      const nextCard = decorateCard(result.next_card || null);
      const balance = syncBalanceFromPayload(result);

      setTimeout(() => {
        if (result.won) {
          const multiplier = result.game && typeof result.game.multiplier === 'number' ? result.game.multiplier : this.data.currentMultiplier;

          this.setData({
            balance: typeof balance === 'number' ? balance : this.data.balance,
            currentCard: decorateCard(result.current_card || nextCard),
            nextCard: null,
            streak: result.streak || 0,
            currentMultiplier: multiplier,
            potentialWin: result.potential_payout || this.data.potentialWin,
            higherMult: result.higher_multiplier || 0,
            lowerMult: result.lower_multiplier || 0,
            canHigher: !!result.can_higher,
            canLower: !!result.can_lower,
            flipping: false,
          });

          return;
        }

        this.setData({
          balance: typeof balance === 'number' ? balance : this.data.balance,
          currentCard: nextCard || this.data.currentCard,
          nextCard: null,
          roundId: null,
          isPlaying: false,
          flipping: false,
          showResult: true,
          resultWin: false,
          resultAmount: this.data.cost,
          resultMessage: `¡Perdiste ${this.data.cost} TC!`,
          canHigher: false,
          canLower: false,
        });
      }, 800);
    }).catch((error) => {
      this.setData({ flipping: false });
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    });
  },

  cashOut() {
    if (!this.data.isPlaying || this.data.streak < 1 || this.data.flipping || !this.data.roundId) {
      return;
    }

    request({
      url: '/api/hilo/cashout',
      method: 'POST',
      data: {
        user_id: this.data.userId,
      },
    }).then((result) => {
      const prize = normalizePayout(result);
      const balance = syncBalanceFromPayload(result);
      const multiplier = result.game && typeof result.game.multiplier === 'number' ? result.game.multiplier : this.data.currentMultiplier;

      this.setData({
        balance: typeof balance === 'number' ? balance : this.data.balance,
        roundId: null,
        isPlaying: false,
        showResult: true,
        resultWin: true,
        resultAmount: prize,
        resultMessage: `¡Ganaste ${prize} TC!`,
        currentCard: decorateCard(result.current_card || this.data.currentCard),
        currentMultiplier: multiplier,
        potentialWin: prize,
        canHigher: false,
        canLower: false,
      });
    }).catch((error) => {
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    });
  },
});
