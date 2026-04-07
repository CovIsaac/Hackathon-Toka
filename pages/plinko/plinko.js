Page({
  data: {
    balance: 500,
    bet: 10,
    isPlaying: false,
    canPlay: true,
    coinPosition: 50,
    tubeFill: 100,
    history: [],
    multipliers: [25, 5, 2, 10, 2, 5, 25]
  },
  setBet(e) {
    const value = parseInt(e.target.dataset.value);
    if (value <= this.data.balance) {
      this.setData({ bet: value });
    }
  },
  increaseBet() {
    const newBet = this.data.bet < this.data.balance ? this.data.bet + 10 : this.data.bet;
    this.setData({ bet: newBet });
  },
  decreaseBet() {
    const newBet = this.data.bet > 10 ? this.data.bet - 10 : 10;
    this.setData({ bet: newBet });
  },
  goBack() {
    my.navigateBack();
  },
  playGame() {
    if (this.data.isPlaying || this.data.bet > this.data.balance) return;
    
    this.setData({ 
      isPlaying: true, 
      canPlay: false,
      tubeFill: 0,
      coinPosition: 40 + Math.random() * 20
    });
    
    let position = this.data.coinPosition;
    const interval = setInterval(() => {
      position += (Math.random() - 0.5) * 10;
      position = Math.max(10, Math.min(90, position));
      this.setData({ coinPosition: position });
    }, 100);
    
    setTimeout(() => {
      clearInterval(interval);
      const slotIndex = Math.floor(Math.random() * this.data.multipliers.length);
      const multiplier = this.data.multipliers[slotIndex];
      const winnings = Math.floor(this.data.bet * multiplier);
      const profit = winnings - this.data.bet;
      const newBalance = this.data.balance + profit;
      
      const newHistory = [{ profit }, ...this.data.history].slice(0, 5);
      
      this.setData({
        balance: newBalance,
        isPlaying: false,
        canPlay: true,
        tubeFill: 100,
        history: newHistory
      });
    }, 2500);
  },
  dropBall() {
    this.playGame();
  }
});