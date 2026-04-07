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

Page({
  data: {
    balance: 500,
    bet: 10,
    isPlaying: false,
    canPlay: true,
    coinTop: BOARD.startY,
    coinLeft: BOARD.centerX,
    showCoin: false,
    history: [],
    multipliers: [10, 3, 1, 0.5, 1, 3, 10]
  },
  goBack() {
    my.navigateBack();
  },
  playGame() {
    if (this.data.isPlaying || this.data.bet > this.data.balance) return;
    
    // 1. Hide the ball instantly (no animation)
    this.setData({ 
      balance: this.data.balance - this.data.bet,
      isPlaying: true, 
      canPlay: false,
      showCoin: false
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
        
        // Vary the delay between 500-700ms so it feels soft and organic
        const nextDelay = 500 + Math.floor(Math.random() * 200);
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