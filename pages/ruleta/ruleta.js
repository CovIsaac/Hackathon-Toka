const SYMBOLS = [
  { text: '20', color: '#ef4444', value: 20 },
  { text: '50', color: '#f97316', value: 50 },
  { text: '100', color: '#eab308', value: 100 },
  { text: '10', color: '#22c55e', value: 10 },
  { text: '200', color: '#3b82f6', value: 200 },
  { text: '500', color: '#8b5cf6', value: 500 },
  { text: '0', color: '#6b7280', value: 0 },
  { text: '1000', color: '#ec4899', value: 1000 }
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
        
        const prize = winSymbol.value;
        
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