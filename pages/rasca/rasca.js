const MAX_SCRATCH_PERCENT = 70;

Page({
  data: {
    balance: 500,
    cost: 10,
    hasTicket: false,
    canBuy: true,
    showResult: false,
    resultProfit: 0,
    prize: 0,
    showPrize: false,
    finished: false,
    scratchedPercent: 0,
    scratchStarted: false,
    isScratching: false
  },
  ctx: null,
  canvasWidth: 600,
  canvasHeight: 300,
  touchStartX: 0,
  touchStartY: 0,
  hasStartedScratching: false,
  onCanvasReady(e) {
    const query = my.createSelectorQuery();
    query.select('#scratchCanvas')
      .node()
      .exec((res) => {
        const canvas = res[0].node;
        this.ctx = canvas.getContext('2d');
        const dpr = my.getSystemInfoSync().pixelRatio || 2;
        canvas.width = this.canvasWidth * dpr;
        canvas.height = this.canvasHeight * dpr;
        this.ctx.scale(dpr, dpr);
      });
  },
  goBack() {
    my.navigateBack();
  },
  generatePrize() {
    const prizes = [0, 0, 0, 0, 0, 2, 3, 5, 15];
    const index = Math.floor(Math.random() * prizes.length);
    return prizes[index];
  },
  drawCover() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const dpr = my.getSystemInfoSync().pixelRatio || 2;
    
    ctx.fillStyle = '#5a5a7a';
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
    
    ctx.strokeStyle = '#6d6d8c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * this.canvasWidth;
      const y = Math.random() * this.canvasHeight;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30, y + 30);
      ctx.stroke();
    }
    
    ctx.fillStyle = '#8888a0';
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ARRASÁ PARA RASCAR', this.canvasWidth / 2, this.canvasHeight / 2);
  },
  initCanvas() {
    if (!this.ctx) return;
    const dpr = my.getSystemInfoSync().pixelRatio || 2;
    const canvas = document ? document.getElementById('scratchCanvas') : null;
    if (canvas) {
      canvas.width = this.canvasWidth * dpr;
      canvas.height = this.canvasHeight * dpr;
    }
    this.ctx.scale(dpr, dpr);
    this.drawCover();
  },
  buyTicket() {
    if (this.data.cost > this.data.balance || this.data.hasTicket) return;
    
    const prize = this.generatePrize();
    
    this.setData({
      balance: this.data.balance - this.data.cost,
      hasTicket: true,
      canBuy: false,
      showResult: false,
      resultProfit: 0,
      prize: prize,
      showPrize: false,
      finished: false,
      scratchedPercent: 0,
      scratchStarted: false,
      isScratching: false
    });
    
    setTimeout(() => {
      this.initCanvas();
    }, 100);
  },
  onTouchStart(e) {
    if (!this.data.hasTicket || this.data.finished) return;
    
    this.touchStartX = e.touches[0].pageX;
    this.touchStartY = e.touches[0].pageY;
    this.setData({ isScratching: true });
    
    this.scratchAt(e.touches[0].pageX, e.touches[0].pageY);
  },
  onTouchMove(e) {
    if (!this.data.hasTicket || this.data.finished || !this.data.isScratching) return;
    
    this.scratchAt(e.touches[0].pageX, e.touches[0].pageY);
  },
  onTouchEnd(e) {
    if (!this.data.hasTicket || this.data.finished) return;
    
    this.setData({ isScratching: false });
    this.checkScratchProgress();
  },
  scratchAt(x, y) {
    if (!this.ctx) return;
    
    const query = my.createSelectorQuery();
    query.select('#scratchCanvas')
      .boundingClientRect()
      .exec((res) => {
        if (!res[0]) return;
        
        const rect = res[0];
        const canvasX = x - rect.left;
        const canvasY = y - rect.top;
        
        const ctx = this.ctx;
        ctx.globalCompositeOperation = 'destination-out';
        
        ctx.beginPath();
        ctx.arc(canvasX, canvasY, 25, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.globalCompositeOperation = 'source-over';
        
        if (!this.hasStartedScratching) {
          this.hasStartedScratching = true;
          this.setData({ scratchStarted: true, showPrize: true });
        }
      });
  },
  checkScratchProgress() {
    if (!this.ctx) return;
    
    const dpr = my.getSystemInfoSync().pixelRatio || 2;
    const imageData = this.ctx.getImageData(0, 0, this.canvasWidth * dpr, this.canvasHeight * dpr);
    const data = imageData.data;
    
    let transparentPixels = 0;
    const totalPixels = data.length / 4;
    const sampleRate = 4;
    
    for (let i = 3; i < data.length; i += 4 * sampleRate) {
      if (data[i] === 0) {
        transparentPixels++;
      }
    }
    
    const sampledTotal = totalPixels / sampleRate;
    const percent = Math.round((transparentPixels / sampledTotal) * 100);
    
    this.setData({ scratchedPercent: percent });
    
    if (percent >= MAX_SCRATCH_PERCENT) {
      this.finishScratching();
    }
  },
  finishScratching() {
    if (this.data.finished) return;
    
    this.setData({ finished: true });
    
    setTimeout(() => {
      const profit = this.data.prize - this.data.cost;
      this.setData({
        balance: this.data.balance + this.data.prize,
        hasTicket: false,
        canBuy: true,
        showResult: true,
        resultProfit: profit
      });
    }, 500);
  }
});