import { request } from '../../utils/request';
import { awaitLogin, fetchBalance, normalizePayout, resolveLaravelUserId, syncBalanceFromPayload } from '../../utils/user-state';

const BOARD = {
  width: 650,
  height: 650,
  slots: 7,
  centerX: 325,
  startY: 30,
  rowStartY: 100,
  rowSpacing: 80,
  pegSpacingX: 45,
  slotsY: 565,
  totalRows: 6,
};

const SLOT_MULTIPLIERS = [4.2, 1.7, 0.8, 0.4, 0.8, 1.7, 4.2];
const SLOT_CLASSES = ['gold', 'blue', 'green', 'gray', 'green', 'blue', 'gold'];

function formatMultiplier(value) {
  return Number.isInteger(value) ? `${value}x` : `${value.toFixed(1)}x`;
}

function buildPegs() {
  const pegs = [];
  for (let row = 0; row < BOARD.totalRows; row += 1) {
    const cols = [];
    for (let col = 0; col <= row; col += 1) {
      cols.push({ hit: false });
    }
    pegs.push(cols);
  }
  return pegs;
}

Page({
  data: {
    userId: null,
    balance: 0,
    bet: 10,
    isPlaying: false,
    canPlay: true,
    coinTop: BOARD.startY,
    coinLeft: BOARD.centerX,
    showCoin: false,
    ballBouncing: false,
    ballTransitionMs: 260,
    ballEasing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    history: [],
    activeSlotIndex: -1,
    slotViews: SLOT_MULTIPLIERS.map((value, index) => ({
      label: formatMultiplier(value),
      className: SLOT_CLASSES[index],
    })),
    pegs: buildPegs(),
  },

  _animationTimers: [],

  onLoad() {
    this.bootstrap();
  },

  onShow() {
    if (this.data.userId) {
      this.loadBalance();
    }
  },

  onHide() {
    this._clearAnimationTimers();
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

  _clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  },

  _getSourceBoard(spline) {
    const source = (spline && spline.board) || {};
    const slots = Math.max(2, Number(source.slots) || BOARD.slots);

    return {
      width: Number(source.width) || 350,
      height: Number(source.height) || 350,
      rows: Math.max(1, Number(source.rows) || BOARD.totalRows),
      slots,
      startX: Number(source.start_x) || 175,
      startY: Number(source.start_y) || 20,
      rowStartY: Number(source.row_start_y) || 50,
      rowSpacing: Number(source.row_spacing) || 40,
      slotY: Number(source.slot_y) || 295,
    };
  },

  _toViewPoint(spline, sourceX, sourceY) {
    const board = this._getSourceBoard(spline);
    return {
      x: (sourceX / board.width) * BOARD.width,
      y: (sourceY / board.height) * BOARD.height,
    };
  },

  _coerceSlotIndex(slotIndex, spline) {
    const board = this._getSourceBoard(spline);
    const raw = Number(slotIndex);
    const fallback = Math.floor(board.slots / 2);
    const safe = Number.isFinite(raw) ? Math.round(raw) : fallback;

    return this._clamp(safe, 0, board.slots - 1);
  },

  _getSlotCenterX(slotIndex, spline) {
    const board = this._getSourceBoard(spline);
    const safeSlot = this._coerceSlotIndex(slotIndex, spline);
    const slotWidth = board.width / board.slots;
    const sourceX = (safeSlot * slotWidth) + (slotWidth / 2);

    return (sourceX / board.width) * BOARD.width;
  },

  _slotIndexToPegCol(slotIndex, rowIndex, spline) {
    if (rowIndex <= 0) {
      return 0;
    }

    const board = this._getSourceBoard(spline);
    const safeSlot = this._coerceSlotIndex(slotIndex, spline);
    const normalized = safeSlot / (board.slots - 1);

    return this._clamp(Math.round(normalized * rowIndex), 0, rowIndex);
  },

  _getStartPoint(spline) {
    const board = this._getSourceBoard(spline);
    return this._toViewPoint(spline, board.startX, board.startY);
  },

  _getSlotY(spline) {
    const board = this._getSourceBoard(spline);
    return this._toViewPoint(spline, 0, board.slotY).y;
  },

  _triggerPegHit(row, col) {
    if (row < 0 || row >= this.data.pegs.length || col < 0 || col >= this.data.pegs[row].length) {
      return;
    }

    const pegs = this.data.pegs.slice();
    pegs[row] = pegs[row].slice();
    pegs[row][col] = { hit: true };
    this.setData({ pegs, ballBouncing: true });

    setTimeout(() => {
      const currentPegs = this.data.pegs.slice();
      if (!currentPegs[row] || !currentPegs[row][col]) {
        return;
      }

      currentPegs[row] = currentPegs[row].slice();
      currentPegs[row][col] = { hit: false };
      this.setData({ pegs: currentPegs, ballBouncing: false });
    }, 180);
  },

  _unlockPlay() {
    this._clearAnimationTimers();
    this.setData({
      isPlaying: false,
      canPlay: true,
      showCoin: false,
      ballBouncing: false,
      activeSlotIndex: -1,
    });
    my.hideLoading();
  },

  _finishRun(serverPrize, serverBalance) {
    this._clearAnimationTimers();
    const profit = serverPrize - this.data.bet;
    const newHistory = [{ profit }, ...this.data.history].slice(0, 5);

    this.setData({
      balance: typeof serverBalance === 'number' ? serverBalance : this.data.balance,
      isPlaying: false,
      canPlay: true,
      showCoin: false,
      ballBouncing: false,
      activeSlotIndex: -1,
      history: newHistory,
      pegs: buildPegs(),
    });
  },

  _queueTimer(callback, delayMs) {
    const timer = setTimeout(() => {
      this._animationTimers = this._animationTimers.filter((item) => item !== timer);
      callback();
    }, delayMs);

    this._animationTimers.push(timer);
    return timer;
  },

  _clearAnimationTimers() {
    this._animationTimers.forEach((timer) => clearTimeout(timer));
    this._animationTimers = [];
  },

  _movementEasingForEvent(eventName) {
    switch (eventName) {
      case 'hit':
        return 'cubic-bezier(0.22, 1, 0.36, 1)';
      case 'slot':
        return 'cubic-bezier(0.18, 0.84, 0.32, 1)';
      default:
        return 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }
  },

  _activateSlot(slotIndex, holdMs = 520) {
    const safeIndex = this._coerceSlotIndex(slotIndex, {});
    this.setData({ activeSlotIndex: safeIndex });
    this._queueTimer(() => {
      if (this.data.activeSlotIndex === safeIndex) {
        this.setData({ activeSlotIndex: -1 });
      }
    }, holdMs);
  },

  async playGame() {
    if (this.data.isPlaying || this.data.bet > this.data.balance || !this.data.userId) {
      return;
    }

    this.setData({ isPlaying: true, canPlay: false, showCoin: false, pegs: buildPegs() });
    my.showLoading({ content: 'Calculando...' });

    try {
      const result = await request({
        url: '/api/plinko/play',
        method: 'POST',
        data: {
          user_id: this.data.userId,
          bet: this.data.bet,
        },
      });

      my.hideLoading();

      const visualData = (result.game && result.game.visual_data) || {};
      const spline = visualData.spline || result.spline || {};
      const finalSlot = typeof visualData.final_slot === 'number' ? visualData.final_slot : result.slot_index;
      const prize = normalizePayout(result);
      const balance = syncBalanceFromPayload(result);
      const startPoint = this._getStartPoint(spline);

      this.setData({
        balance: typeof balance === 'number' ? balance : this.data.balance,
        coinTop: startPoint.y,
        coinLeft: startPoint.x,
        showCoin: true,
      });

      this.playSplineAnimation(spline, finalSlot, prize, balance);
    } catch (error) {
      this._unlockPlay();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('API error:', error);
    }
  },

  playSplineAnimation(spline, finalSlot, serverPrize, serverBalance) {
    const keyframes = Array.isArray(spline.keyframes) ? spline.keyframes : [];

    if (keyframes.length >= 2) {
      this.playKeyframesAnimation(spline, keyframes, serverPrize, serverBalance);
      return;
    }

    this.playLegacySplineAnimation(spline, finalSlot, serverPrize, serverBalance);
  },

  playLegacySplineAnimation(spline, finalSlot, serverPrize, serverBalance) {
    const positions = Array.isArray(spline.positions) ? spline.positions : [];
    const board = this._getSourceBoard(spline);
    const startPoint = this._getStartPoint(spline);
    let stepIndex = 0;
    this._clearAnimationTimers();

    this.setData({
      coinTop: startPoint.y,
      coinLeft: startPoint.x,
      showCoin: true,
      ballTransitionMs: 240,
      ballEasing: this._movementEasingForEvent('move'),
    });

    const animateStep = () => {
      if (stepIndex >= positions.length) {
        const slotCol = this._coerceSlotIndex(finalSlot, spline);
        this._activateSlot(slotCol, 640);

        this.setData({
          coinTop: this._getSlotY(spline),
          coinLeft: this._getSlotCenterX(slotCol, spline),
          ballTransitionMs: 260,
          ballEasing: this._movementEasingForEvent('slot'),
        });

        this._queueTimer(() => this._finishRun(serverPrize, serverBalance), 420);
        return;
      }

      const hitCol = this._coerceSlotIndex(positions[stepIndex], spline);
      if (stepIndex > 0) {
        const rowIndex = stepIndex - 1;
        this._queueTimer(() => {
          this._triggerPegHit(rowIndex, this._slotIndexToPegCol(hitCol, rowIndex, spline));
        }, 210);
      }

      const sourceRowY = board.rowStartY + (stepIndex * board.rowSpacing);
      const rowPoint = this._toViewPoint(spline, 0, sourceRowY);
      this.setData({
        coinTop: rowPoint.y,
        coinLeft: this._getSlotCenterX(hitCol, spline),
        ballTransitionMs: stepIndex === 0 ? 250 : 280,
        ballEasing: this._movementEasingForEvent(stepIndex === 0 ? 'move' : 'hit'),
      });

      stepIndex += 1;
      this._queueTimer(animateStep, stepIndex === 1 ? 300 : 340);
    };

    this._queueTimer(animateStep, 180);
  },

  _normalizeFrames(spline, keyframes) {
    const sourceBoard = this._getSourceBoard(spline);

    return keyframes
      .map((frame) => {
        const tMs = Number(frame.t_ms);
        const x = Number(frame.x);
        const y = Number(frame.y);

        if (!Number.isFinite(tMs) || !Number.isFinite(x) || !Number.isFinite(y)) {
          return null;
        }

        return {
          t_ms: Math.max(0, tMs),
          x: (x / sourceBoard.width) * BOARD.width,
          y: (y / sourceBoard.height) * BOARD.height,
          event: frame.event || 'move',
          row: Number(frame.row),
          col: Number(frame.col),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.t_ms - b.t_ms);
  },

  playKeyframesAnimation(spline, keyframes, serverPrize, serverBalance) {
    const frames = this._normalizeFrames(spline, keyframes);

    if (frames.length < 2) {
      this.playLegacySplineAnimation(spline, spline.final_slot, serverPrize, serverBalance);
      return;
    }

    this._clearAnimationTimers();

    const firstFrame = frames[0];
    this.setData({
      coinTop: firstFrame.y,
      coinLeft: firstFrame.x,
      showCoin: true,
      ballTransitionMs: 160,
      ballEasing: this._movementEasingForEvent(firstFrame.event),
      activeSlotIndex: -1,
    });

    const runSegment = (segmentIndex) => {
      if (segmentIndex >= frames.length - 1) {
        this._queueTimer(() => this._finishRun(serverPrize, serverBalance), 380);
        return;
      }

      const from = frames[segmentIndex];
      const to = frames[segmentIndex + 1];
      const durationMs = Math.max(30, to.t_ms - from.t_ms);
      const easing = this._movementEasingForEvent(to.event);

      this.setData({
        coinTop: to.y,
        coinLeft: to.x,
        ballTransitionMs: durationMs,
        ballEasing: easing,
      });

      if (to.event === 'hit' && Number.isFinite(to.row) && Number.isFinite(to.col)) {
        this._queueTimer(() => {
          this._triggerPegHit(Math.round(to.row), Math.round(to.col));
        }, Math.max(20, durationMs - 42));
      }

      if (to.event === 'slot' && Number.isFinite(spline.final_slot)) {
        this._queueTimer(() => {
          this._activateSlot(spline.final_slot, Math.max(500, durationMs + 220));
        }, Math.max(20, durationMs - 36));
      }

      this._queueTimer(() => runSegment(segmentIndex + 1), durationMs);
    };

    this._queueTimer(() => runSegment(0), 50);
  },
});
