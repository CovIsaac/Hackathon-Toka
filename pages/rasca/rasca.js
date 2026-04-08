const MAX_SCRATCHES = 3;

Page({
  data: {
    balance: 500,
    cost: 10,
    hasTicket: false,
    canBuy: true,
    showResult: false,
    resultProfit: 0,
    cells: [],
    scratchedCount: 0,
    maxScratches: MAX_SCRATCHES,
    totalPrize: 0,
    finished: false
  },
  goBack() {
    my.navigateBack();
  },
  generateCard() {
    // Prize pool — total = 25 TP across 9 cells
    // Expected value of 3 picks = (25/9)*3 = 8.33 TP < 10 TP cost
    // House edge ~17% — sustainable for business
    const prizes = [
      0, 0, 0, 0, 0,
      2, 3, 5, 15
    ];
    // Shuffle
    for (let i = prizes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = prizes[i];
      prizes[i] = prizes[j];
      prizes[j] = temp;
    }
    const cells = prizes.map((prize, index) => ({
      id: index,
      prize: prize,
      scratched: false
    }));
    return cells;
  },
  buyTicket() {
    if (this.data.cost > this.data.balance || this.data.hasTicket) return;
    
    const cells = this.generateCard();
    
    this.setData({
      balance: this.data.balance - this.data.cost,
      hasTicket: true,
      canBuy: false,
      showResult: false,
      resultProfit: 0,
      cells: cells,
      scratchedCount: 0,
      totalPrize: 0,
      finished: false
    });
  },
  scratchCell(e) {
    if (!this.data.hasTicket || this.data.finished) return;
    
    const cellId = parseInt(e.currentTarget.dataset.id);
    const cells = this.data.cells;
    
    if (cells[cellId].scratched) return;
    
    cells[cellId].scratched = true;
    const newCount = this.data.scratchedCount + 1;
    const newTotal = this.data.totalPrize + cells[cellId].prize;
    
    this.setData({
      cells: cells,
      scratchedCount: newCount,
      totalPrize: newTotal
    });
    
    // Used all 3 scratches — reveal remaining cells and show result
    if (newCount >= MAX_SCRATCHES) {
      this.setData({ finished: true });
      
      // Brief pause, then reveal all remaining cells
      setTimeout(() => {
        const revealedCells = this.data.cells.map(cell => ({
          ...cell,
          scratched: true
        }));
        this.setData({ cells: revealedCells });
      }, 400);
      
      // Show final result
      setTimeout(() => {
        const profit = newTotal - this.data.cost;
        this.setData({
          balance: this.data.balance + newTotal,
          hasTicket: false,
          canBuy: true,
          showResult: true,
          resultProfit: profit
        });
      }, 1200);
    }
  }
});