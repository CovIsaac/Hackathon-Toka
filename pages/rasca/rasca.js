Page({
  data: {
    balance: 500,
    bet: 50,
    prize: 0,
    revealed: false,
    hasTicket: false,
    canBuy: true,
    showResult: false,
    resultProfit: 0,
    totalTickets: 0,
    wins: 0,
    totalWon: 0,
    prizeEmoji: '❓'
  },
  goBack() {
    my.navigateBack();
  },
  increaseBet() {
    const presets = [25, 50, 100, 200, 500];
    const currentIndex = presets.indexOf(this.data.bet);
    if (currentIndex < presets.length - 1 && presets[currentIndex + 1] <= this.data.balance) {
      this.setData({ bet: presets[currentIndex + 1] });
    }
  },
  decreaseBet() {
    const presets = [25, 50, 100, 200, 500];
    const currentIndex = presets.indexOf(this.data.bet);
    if (currentIndex > 0) {
      this.setData({ bet: presets[currentIndex - 1] });
    }
  },
  getPrizeEmoji() {
    if (this.data.prize === 0) return '💩';
    if (this.data.prize <= 25) return '🪙';
    if (this.data.prize <= 100) return '💵';
    if (this.data.prize <= 250) return '🎁';
    if (this.data.prize <= 500) return '🏆';
    return '💎';
  },
  buyTicket() {
    if (this.data.bet > this.data.balance || this.data.hasTicket) return;
    
    const prizeTable = [
      { prize: 0, weight: 30 },
      { prize: 25, weight: 25 },
      { prize: 50, weight: 20 },
      { prize: 100, weight: 12 },
      { prize: 250, weight: 7 },
      { prize: 500, weight: 4 },
      { prize: 1000, weight: 2 }
    ];
    
    const totalWeight = prizeTable.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    let selectedPrize = 0;
    
    for (const item of prizeTable) {
      random -= item.weight;
      if (random <= 0) {
        selectedPrize = item.prize;
        break;
      }
    }
    
    this.setData({
      balance: this.data.balance - this.data.bet,
      prize: selectedPrize,
      revealed: false,
      hasTicket: true,
      canBuy: false,
      showResult: false,
      prizeEmoji: '❓'
    });
  },
  scratch() {
    if (!this.data.hasTicket || this.data.revealed) return;
    this.revealPrize();
  },
  revealPrize() {
    if (!this.data.hasTicket || this.data.revealed) return;
    
    this.setData({ revealed: true });
    
    setTimeout(() => {
      const profit = this.data.prize - this.data.bet;
      const newBalance = this.data.balance + this.data.prize;
      
      this.setData({
        balance: newBalance,
        hasTicket: false,
        canBuy: true,
        showResult: true,
        resultProfit: profit,
        totalTickets: this.data.totalTickets + 1,
        wins: profit > 0 ? this.data.wins + 1 : this.data.wins,
        totalWon: this.data.totalWon + (profit > 0 ? profit : 0)
      });
    }, 1500);
  }
});