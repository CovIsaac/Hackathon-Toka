const SYMBOLS = [
  { text: '2x', color: '#ef4444', multiplier: 2 },
  { text: '5x', color: '#f97316', multiplier: 5 },
  { text: '10x', color: '#eab308', multiplier: 10 },
  { text: '1x', color: '#22c55e', multiplier: 1 },
  { text: '20x', color: '#3b82f6', multiplier: 20 },
  { text: '50x', color: '#8b5cf6', multiplier: 50 },
  { text: '0x', color: '#6b7280', multiplier: 0 },
  { text: '100x', color: '#ec4899', multiplier: 100 }
];

Page({
  data: {
    balance: 500,
    bet: 10,
    spinning: false,
    canSpin: true,
    reelOffset: 0,
    reelSymbols: [],
    showResult: false,
    resultSymbol: null,
    prizeAmount: 0
  },
  onLoad() {
    this.generateReelSymbols(40);
  },
  generateReelSymbols(count) {
    const reel = [];
    for (let i = 0; i < count; i++) {
      reel.push(SYMBOLS[i % SYMBOLS.length]);
    }
    this.setData({ reelSymbols: reel });
  },
  setBet(e) {
    if (this.data.spinning) return;
    const value = parseInt(e.target.dataset.value);
    if (value <= this.data.balance) {
      this.setData({ bet: value });
    }
  },
  increaseBet() {
    if (this.data.spinning) return;
    const newBet = this.data.bet < this.data.balance ? this.data.bet + 10 : this.data.bet;
    this.setData({ bet: newBet });
  },
  decreaseBet() {
    if (this.data.spinning) return;
    const newBet = this.data.bet > 10 ? this.data.bet - 10 : 10;
    this.setData({ bet: newBet });
  },
  goBack() {
    my.navigateBack();
  },
  spinWheel() {
    if (this.data.spinning || this.data.bet > this.data.balance) return;
    
    // Deduct bet immediately and reset reel directly to 0 (no animation)
    this.setData({ 
      balance: this.data.balance - this.data.bet,
      spinning: false, 
      canSpin: false, 
      reelOffset: 0, 
      showResult: false 
    }, () => {
      // Use short delay to wait for reelOffset=0 to render before reapplying transition
      setTimeout(() => {
        const winIndex = Math.floor(Math.random() * SYMBOLS.length);
        const winSymbol = SYMBOLS[winIndex];
        const symbolHeight = 120;
        
        // Pick element further down to ensure a long spin (set 3: indices 24-31)
        const winPosition = 24 + winIndex;
        // The container displays 3 items. If we offset so winPosition - 1 is at top (translating by -(winPosition - 1) * height),
        // the winPosition item will be in the middle spanning [120, 240], exactly centered at 180.
        const targetOffset = -(winPosition - 1) * symbolHeight;
        
        const prize = winSymbol.multiplier * this.data.bet;
        
        this.setData({ 
          spinning: true,
          reelOffset: targetOffset,
          resultSymbol: winSymbol,
          prizeAmount: prize
        });
        
        // Let the 3000ms transition run fully before showing the result text
        setTimeout(() => {
          this.setData({ showResult: true });
          
          // Display the result for 1.5 seconds, then allow spinning again.
          setTimeout(() => {
            this.setData({
              balance: this.data.balance + prize,
              spinning: false,
              canSpin: true,
              showResult: false
              // We intentionally do not reset reelOffset here so it stays put until the next spin
            });
          }, 1500);
        }, 3000);
      }, 50);
    });
  }
});