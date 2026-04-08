// Layout constants (must match plinko.acss exactly)
// Container: 650rpx wide x 650rpx tall
// Pyramid margin-top: 60rpx
// Each peg row: 80rpx tall (center of row = 60 + row*80 + 40 = 100 + row*80)
// Row 0 center Y = 100rpx, Row 5 center Y = 500rpx
// Slots top = 560rpx
// Horizontal center = 325rpx
// Peg gap = 66rpx, peg width = 24rpx → center-to-center = 90rpx
// Each left/right bounce moves half a peg spacing = 45rpx

const BOARD = {
  centerX: 325,
  startY: 30,       // above first row
  rowStartY: 100,    // center of first peg row (60 margin + 40 half-row)
  rowSpacing: 80,    // each row is 80rpx tall
  bounceX: 45,       // half of peg-to-peg distance (~90rpx)
  slotsY: 565,       // just above the slots
  totalRows: 6
};

// Build the initial pegs array: row r has (r+1) pegs
function buildPegs() {
  const pegs = [];
  for (let r = 0; r < BOARD.totalRows; r++) {
    const row = [];
    for (let c = 0; c <= r; c++) {
      row.push({ hit: false });
    }
    pegs.push(row);
  }
  return pegs;
}

Page({
  data: {
    balance: 500,
    bet: 10,
    isPlaying: false,
    canPlay: true,
    coinTop: BOARD.startY,
    coinLeft: BOARD.centerX,
    showCoin: false,
    ballBouncing: false,
    history: [],
    multipliers: [10, 3, 1, 0.5, 1, 3, 10],
    pegs: buildPegs()
  },

  goBack() {
    my.navigateBack();
  },

  // Light up the peg at [row][col] briefly
  _triggerPegHit(row, col) {
    const pegs = this.data.pegs;
    pegs[row][col] = { hit: true };
    this.setData({ pegs, ballBouncing: true });

    setTimeout(() => {
      const pegs2 = this.data.pegs;
      pegs2[row][col] = { hit: false };
      this.setData({ pegs: pegs2, ballBouncing: false });
    }, 280);
  },

  playGame() {
    if (this.data.isPlaying || this.data.bet > this.data.balance) return;

    // 1. Hide the ball instantly and reset pegs
    this.setData({
      balance: this.data.balance - this.data.bet,
      isPlaying: true,
      canPlay: false,
      showCoin: false,
      pegs: buildPegs()
    });

    // 2. Teleport to top while hidden, then reveal after a tick
    setTimeout(() => {
      this.setData({ coinTop: BOARD.startY, coinLeft: BOARD.centerX });
      setTimeout(() => {
        this.setData({ showCoin: true });
      }, 50);
    }, 50);

    let currentStep = 0;
    let currentLeft = BOARD.centerX;
    let rightDrops = 0;

    const dropStep = () => {
      if (currentStep < BOARD.totalRows) {
        // ── Trigger peg hit for the peg we're about to hit ──
        const hitCol = rightDrops; // column = number of right drops so far
        this._triggerPegHit(currentStep, hitCol);

        // ── Random bounce decision ──
        const goRight = Math.random() > 0.5;
        if (goRight) {
          rightDrops++;
          currentLeft += BOARD.bounceX;
        } else {
          currentLeft -= BOARD.bounceX;
        }

        const currentTop = BOARD.rowStartY + (currentStep * BOARD.rowSpacing);
        this.setData({ coinTop: currentTop, coinLeft: currentLeft });
        currentStep++;

        const nextDelay = 480 + Math.floor(Math.random() * 160);
        setTimeout(dropStep, nextDelay);
      } else {
        // Final drop into the slot
        this.setData({ coinTop: BOARD.slotsY });

        setTimeout(() => {
          const slotIndex = rightDrops;
          const multiplier = this.data.multipliers[slotIndex];
          const winnings = Math.floor(this.data.bet * multiplier);
          const profit = winnings - this.data.bet;

          const newHistory = [{ profit }, ...this.data.history].slice(0, 5);

          this.setData({
            balance: this.data.balance + winnings,
            isPlaying: false,
            canPlay: true,
            showCoin: false,
            history: newHistory
          });
        }, 500);
      }
    };

    // Start the first drop after the ball has appeared at the top
    setTimeout(dropStep, 400);
  }
});