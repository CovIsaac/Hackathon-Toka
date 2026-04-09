import { request } from '../../utils/request';
import { awaitLogin, fetchBalance, normalizePayout, resolveLaravelUserId, syncBalanceFromPayload } from '../../utils/user-state';

const TIER_META = {
  common: { label: 'Común', className: 'common' },
  uncommon: { label: 'Poco Común', className: 'uncommon' },
  rare: { label: 'Raro', className: 'rare' },
  epic: { label: 'Épico', className: 'epic' },
  legendary: { label: 'Legendario', className: 'legendary' },
};

function getTierMeta(name) {
  return TIER_META[name] || { label: 'Sin suerte', className: '' };
}

Page({
  data: {
    userId: null,
    balance: 0,
    cost: 10,
    phase: 'idle',
    currentTier: 0,
    tierName: '',
    tierClass: '',
    prize: 0,
    chestAnim: '',
    resultProfit: 0,
    tapping: false,
    steps: [],
    stepCursor: 0,
    finalLevel: 0,
    prizeMap: [5, 10, 20, 50, 200],
    finalPrize: 0,
    serverBalance: null,
  },

  onLoad() {
    this.bootstrap();
  },

  onShow() {
    if (this.data.userId && this.data.phase === 'idle') {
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

  async startGame() {
    if (this.data.balance < this.data.cost || this.data.phase !== 'idle' || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Jugando...' });

    try {
      const result = await request({
        url: '/api/rasca/play',
        method: 'POST',
        data: {
          user_id: this.data.userId,
          bet: this.data.cost,
        },
      });

      my.hideLoading();

      const visualData = (result.game && result.game.visual_data) || {};
      const balance = syncBalanceFromPayload(result);

      this.setData({
        balance: typeof balance === 'number' ? balance : this.data.balance,
        phase: 'playing',
        currentTier: 0,
        tierName: '',
        tierClass: '',
        prize: 0,
        chestAnim: '',
        resultProfit: 0,
        tapping: false,
        steps: Array.isArray(visualData.steps) ? visualData.steps : [],
        stepCursor: 0,
        finalLevel: Number(visualData.final_level) || 0,
        prizeMap: Array.isArray(visualData.prize_map) ? visualData.prize_map : this.data.prizeMap,
        finalPrize: normalizePayout(result),
        serverBalance: balance,
      });
    } catch (error) {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    }
  },

  tapChest() {
    if (this.data.phase !== 'playing' || this.data.tapping) {
      return;
    }

    const step = this.data.steps[this.data.stepCursor];
    if (!step) {
      this.finishGame();
      return;
    }

    this.setData({ tapping: true });

    if (step.passed) {
      const meta = getTierMeta(step.name);
      const nextCursor = this.data.stepCursor + 1;

      this.setData({
        currentTier: step.level,
        tierName: meta.label,
        tierClass: meta.className,
        prize: step.raw_payout,
        chestAnim: 'bounce',
        stepCursor: nextCursor,
      });

      setTimeout(() => {
        this.setData({ chestAnim: '', tapping: false });

        if (nextCursor >= this.data.steps.length) {
          this.finishGame();
        }
      }, 600);

      return;
    }

    this.setData({
      chestAnim: 'fail-shake',
      stepCursor: this.data.stepCursor + 1,
    });

    setTimeout(() => {
      this.setData({ chestAnim: '', tapping: false });
      this.finishGame();
    }, 700);
  },

  surrender() {
    if (this.data.phase !== 'playing') {
      return;
    }

    this.finishGame();
  },

  finishGame() {
    const finalPrize = this.data.finalPrize || 0;
    const finalLevelIndex = Math.max(0, this.data.finalLevel - 1);
    const finalStep = this.data.steps[finalLevelIndex];
    const finalMeta = finalStep ? getTierMeta(finalStep.name) : { label: '', className: '' };

    this.setData({
      phase: 'finished',
      chestAnim: '',
      prize: finalPrize,
      balance: typeof this.data.serverBalance === 'number' ? this.data.serverBalance : this.data.balance,
      resultProfit: finalPrize - this.data.cost,
      tierName: this.data.finalLevel > 0 ? finalMeta.label : '',
      tierClass: this.data.finalLevel > 0 ? finalMeta.className : '',
      currentTier: this.data.finalLevel,
    });
  },

  resetGame() {
    this.setData({
      phase: 'idle',
      currentTier: 0,
      tierName: '',
      tierClass: '',
      prize: 0,
      chestAnim: '',
      resultProfit: 0,
      tapping: false,
      steps: [],
      stepCursor: 0,
      finalLevel: 0,
      finalPrize: 0,
      serverBalance: null,
    });

    this.loadBalance();
  },
});
