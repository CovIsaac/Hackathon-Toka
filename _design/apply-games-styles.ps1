# Script: Aplica estilos Toka a plinko, hilo y ruleta

$base = "u:\dev-c\githup\Hackathon-Toka"

# ──────────────────────────────────────────────────────────────────────
# PLINKO
# ──────────────────────────────────────────────────────────────────────
$plinkoCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding: 0 0 40rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28rpx;
}
.title-row { display: flex; align-items: center; gap: 20rpx; }
.back-btn {
  font-size: 38rpx;
  color: #FFFFFF;
  font-weight: 500;
  background: rgba(255,255,255,0.15);
  border-radius: 18rpx;
  padding: 10rpx 20rpx;
}
.title { font-size: 40rpx; font-weight: 700; color: #FFFFFF; }
.balance {
  background: rgba(255,255,255,0.18);
  border-radius: 32rpx;
  padding: 14rpx 22rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  border: 1.5rpx solid rgba(255,255,255,0.3);
}
.coin-icon { font-size: 30rpx; }
.balance-amount { font-size: 28rpx; font-weight: 700; color: #FFFFFF; }

/* GAME BOARD */
.game-board {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 20rpx;
  margin: 0 28rpx 24rpx;
  border: 1.5rpx solid #E6E6EB;
}

/* Board container */
.plinko-container {
  width: 650rpx;
  height: 650rpx;
  margin: 0 auto 20rpx;
  position: relative;
  background: #1A1A2E;
  border-radius: 20rpx;
  border: 1.5rpx solid #E6E6EB;
  overflow: hidden;
}

/* Peg pyramid */
.plinko-pyramid {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60rpx;
}
.plinko-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 66rpx;
  height: 80rpx;
  width: 100%;
}

/* Pegs */
.peg {
  width: 20rpx;
  height: 20rpx;
  background: radial-gradient(circle at 35% 35%, #fff 0%, #ccc 50%, #888 100%);
  border-radius: 50%;
  box-shadow: 0 0 10rpx rgba(255,255,255,0.6), 0 2rpx 6rpx rgba(0,0,0,0.4);
  transition: transform 0.25s ease-out, box-shadow 0.25s ease-out, background 0.25s ease-out;
}
.peg.hit {
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #4F6BEB 40%, #1736C8 100%);
  transform: scale(1.9);
  box-shadow:
    0 0 0rpx 6rpx rgba(23,54,200,0.35),
    0 0 28rpx 8rpx rgba(79,107,235,0.6),
    0 0 50rpx 12rpx rgba(23,54,200,0.3);
  transition: transform 0.08s ease-out, box-shadow 0.08s ease-out, background 0.08s ease-out;
}

/* Prize slots */
.slots-row {
  position: absolute;
  bottom: 20rpx;
  left: 10rpx;
  right: 10rpx;
  display: flex;
  justify-content: space-between;
  gap: 6rpx;
}
.slot {
  flex: 1;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  box-sizing: border-box;
}
.slot.gold  { background: linear-gradient(180deg, #4F6BEB 0%, #1736C8 100%); }
.slot.blue  { background: linear-gradient(180deg, #4fc3f7 0%, #0288d1 100%); }
.slot.green { background: linear-gradient(180deg, #22C97B 0%, #15a863 100%); }
.slot.gray  { background: linear-gradient(180deg, #B8B8C2 0%, #8a8a96 100%); }
.slot.red   { background: linear-gradient(180deg, #D96A7C 0%, #b5495a 100%); }
.slot.purple{ background: linear-gradient(180deg, #ab47bc 0%, #7b1fa2 100%); }
.slot-multi { font-size: 22rpx; font-weight: 800; color: #fff; }

/* Ball */
.ball {
  position: absolute;
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #c9d4ff 0%, #4F6BEB 35%, #1736C8 65%, #0f2490 100%);
  box-shadow: 0 0 20rpx rgba(79,107,235,0.9), 0 0 40rpx rgba(23,54,200,0.4), 0 3rpx 6rpx rgba(0,0,0,0.5);
  z-index: 20;
  transform: translate(-50%, -50%) scale(1);
  transition:
    top 0.42s cubic-bezier(0.4, 0.0, 0.6, 1.0),
    left 0.42s cubic-bezier(0.25, 0.46, 0.45, 0.94),
    transform 0.15s ease-out,
    opacity 0.15s ease;
  opacity: 0;
  pointer-events: none;
}
.ball.visible { opacity: 1; }
.ball.bouncing {
  transform: translate(-50%, -50%) scaleX(1.35) scaleY(0.72);
  transition:
    top 0.42s cubic-bezier(0.4, 0.0, 0.6, 1.0),
    left 0.42s cubic-bezier(0.25, 0.46, 0.45, 0.94),
    transform 0.08s ease-out,
    opacity 0.15s ease;
}

/* CONTROLS */
.controls { padding: 0 28rpx; margin-bottom: 24rpx; }
.play-btn {
  background: #1736C8;
  border-radius: 20rpx;
  padding: 32rpx;
  text-align: center;
}
.play-btn.disabled { background: #F3F3F6; }
.play-btn.disabled .play-text { color: #B8B8C2; }
.play-text { font-size: 30rpx; font-weight: 600; color: #FFFFFF; letter-spacing: 0.5rpx; }

/* HISTORY */
.history-panel {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin: 0 28rpx;
  border: 1.5rpx solid #E6E6EB;
}
.history-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  margin-bottom: 20rpx;
  text-transform: uppercase;
  letter-spacing: 2rpx;
  font-weight: 600;
}
.history-list { display: flex; gap: 16rpx; }
.history-item {
  flex: 1;
  background: #F5F6FA;
  border-radius: 12rpx;
  padding: 16rpx;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  border: 1.5rpx solid #E6E6EB;
}
.history-item.win { border-color: #22C97B; }
.history-item.lose { border-color: #D96A7C; }
.history-emoji { font-size: 32rpx; }
.history-amount { font-size: 24rpx; font-weight: 600; color: #1A1A2E; }
.history-item.win .history-amount { color: #22C97B; }
.history-item.lose .history-amount { color: #D96A7C; }
'@
Set-Content -Path "$base\pages\plinko\plinko.acss" -Value $plinkoCss -Encoding UTF8

# ──────────────────────────────────────────────────────────────────────
# HILO
# ──────────────────────────────────────────────────────────────────────
$hiloCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding: 0 0 40rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28rpx;
}
.title-row { display: flex; align-items: center; gap: 20rpx; }
.back-btn {
  font-size: 38rpx;
  color: #FFFFFF;
  background: rgba(255,255,255,0.15);
  border-radius: 18rpx;
  padding: 10rpx 20rpx;
}
.title { font-size: 40rpx; font-weight: 700; color: #FFFFFF; }
.balance {
  background: rgba(255,255,255,0.18);
  border-radius: 32rpx;
  padding: 14rpx 22rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  border: 1.5rpx solid rgba(255,255,255,0.3);
}
.coin-icon { font-size: 30rpx; }
.balance-amount { font-size: 28rpx; font-weight: 700; color: #FFFFFF; }

/* GAME AREA */
.game-area {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 30rpx;
  margin: 0 28rpx 24rpx;
  border: 1.5rpx solid #E6E6EB;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* STREAK BAR */
.streak-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 30rpx;
  background: #F5F6FA;
  border-radius: 20rpx;
  padding: 14rpx 24rpx;
  border: 1.5rpx solid #E6E6EB;
  width: 100%;
  box-sizing: border-box;
}
.streak-label { font-size: 22rpx; color: #B8B8C2; text-transform: uppercase; letter-spacing: 2rpx; font-weight: 600; }
.streak-dots { display: flex; gap: 8rpx; flex: 1; }
.streak-dot { width: 16rpx; height: 16rpx; border-radius: 50%; background: #E6E6EB; }
.streak-dot.filled { background: #1736C8; }
.streak-count { font-size: 28rpx; font-weight: 800; color: #1736C8; }

/* CARD */
.card-area { margin-bottom: 30rpx; }
.playing-card {
  width: 300rpx;
  height: 420rpx;
  background: #FFFFFF;
  border-radius: 20rpx;
  border: 2rpx solid #E6E6EB;
  box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: transform 0.3s ease;
}
.playing-card.flip { animation: cardFlip 0.8s ease; }
@keyframes cardFlip {
  0%   { transform: rotateY(0deg) scale(1); }
  50%  { transform: rotateY(90deg) scale(0.9); }
  100% { transform: rotateY(0deg) scale(1); }
}
.playing-card.red .card-rank,
.playing-card.red .card-suit-big { color: #D96A7C; }
.playing-card.black .card-rank,
.playing-card.black .card-suit-big { color: #1A1A2E; }
.card-rank { font-size: 40rpx; font-weight: 900; position: absolute; }
.card-rank.top { top: 20rpx; left: 24rpx; }
.card-rank.bottom { bottom: 20rpx; right: 24rpx; transform: rotate(180deg); }
.card-suit-big { font-size: 120rpx; line-height: 120rpx; }

/* Placeholder */
.card-placeholder {
  width: 300rpx;
  height: 420rpx;
  background: #F5F6FA;
  border-radius: 20rpx;
  border: 2rpx dashed #E6E6EB;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}
.placeholder-text { font-size: 80rpx; }
.placeholder-hint { font-size: 24rpx; color: #B8B8C2; }

/* MULTIPLIER PANEL */
.multiplier-panel {
  width: 100%;
  background: #F5F6FA;
  border-radius: 16rpx;
  padding: 20rpx 28rpx;
  border: 1.5rpx solid #E6E6EB;
  box-sizing: border-box;
}
.mult-row { display: flex; justify-content: space-between; align-items: center; }
.mult-row.sub { margin-top: 8rpx; }
.mult-label { font-size: 24rpx; color: #4A4A4A; }
.mult-value { font-size: 32rpx; font-weight: 800; color: #1736C8; }
.mult-row.sub .mult-value { font-size: 26rpx; color: #B8B8C2; }

/* ACTION BUTTONS */
.actions { display: flex; gap: 16rpx; margin: 0 28rpx 24rpx; align-items: stretch; }
.guess-btn {
  flex: 1;
  border-radius: 20rpx;
  padding: 24rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}
.guess-btn.higher { background: #22C97B; }
.guess-btn.lower  { background: #D96A7C; }
.guess-btn.disabled { background: #F3F3F6; }
.guess-btn.disabled .guess-arrow,
.guess-btn.disabled .guess-label { color: #B8B8C2; }
.guess-arrow { font-size: 36rpx; font-weight: 900; color: #fff; }
.guess-label { font-size: 22rpx; font-weight: 700; color: #fff; letter-spacing: 2rpx; }
.guess-mult {
  font-size: 20rpx;
  font-weight: 600;
  color: rgba(255,255,255,0.85);
  background: rgba(0,0,0,0.15);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}
.cashout-btn {
  flex: 1;
  background: #1736C8;
  border-radius: 20rpx;
  padding: 24rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}
.cashout-btn.disabled { background: #F3F3F6; }
.cashout-btn.disabled .cashout-amount,
.cashout-btn.disabled .cashout-label { color: #B8B8C2; }
.cashout-amount { font-size: 28rpx; font-weight: 900; color: #fff; }
.cashout-label { font-size: 20rpx; font-weight: 700; color: rgba(255,255,255,0.8); letter-spacing: 2rpx; }

/* CONTROLS / START */
.controls { padding: 0 28rpx; margin-bottom: 24rpx; }
.start-btn {
  background: #1736C8;
  border-radius: 20rpx;
  padding: 32rpx;
  text-align: center;
}
.start-text { font-size: 30rpx; font-weight: 600; color: #FFFFFF; }

/* RESULT PANEL */
.result-panel {
  background: #FFFFFF;
  border-radius: 20rpx;
  border: 1.5rpx solid #E6E6EB;
  padding: 28rpx 32rpx;
  margin-top: 20rpx;
  display: none;
  align-items: center;
  gap: 20rpx;
}
.result-panel.show { display: flex; }
.result-emoji { font-size: 48rpx; }
.result-msg { font-size: 32rpx; font-weight: 700; }
.result-msg.win  { color: #22C97B; }
.result-msg.lose { color: #D96A7C; }
'@
Set-Content -Path "$base\pages\hilo\hilo.acss" -Value $hiloCss -Encoding UTF8

# ──────────────────────────────────────────────────────────────────────
# RULETA
# ──────────────────────────────────────────────────────────────────────
$ruletaCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding: 0 0 40rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28rpx;
}
.title-row { display: flex; align-items: center; gap: 20rpx; }
.back-btn {
  font-size: 38rpx;
  color: #FFFFFF;
  background: rgba(255,255,255,0.15);
  border-radius: 18rpx;
  padding: 10rpx 20rpx;
}
.title { font-size: 40rpx; font-weight: 700; color: #FFFFFF; }
.balance {
  background: rgba(255,255,255,0.18);
  border-radius: 32rpx;
  padding: 14rpx 22rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  border: 1.5rpx solid rgba(255,255,255,0.3);
}
.coin-icon { font-size: 30rpx; }
.balance-amount { font-size: 28rpx; font-weight: 700; color: #FFFFFF; }

/* GAME BOARD */
.game-board {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 30rpx;
  margin: 0 28rpx 24rpx;
  border: 1.5rpx solid #E6E6EB;
  display: flex;
  justify-content: center;
}
.slot-container {
  position: relative;
  width: 350rpx;
  height: 960rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.slot-machine {
  position: relative;
  width: 400rpx;
  height: 950rpx;
  background: #1A1A2E;
  border-radius: 20rpx;
  overflow: hidden;
  border: 6rpx solid #1736C8;
  box-shadow: 0 0 30rpx rgba(23,54,200,0.25);
}
.reel-wrapper { width: 100%; height: 100%; overflow: hidden; position: relative; }
.reel { display: flex; flex-direction: column; }
.reel.spinning { transition: transform 5s cubic-bezier(0.05, 0.9, 0.1, 1); }
.reel-symbol {
  width: 350rpx;
  height: 320rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 4rpx solid rgba(255,255,255,0.05);
  box-sizing: border-box;
}
.sym-text { font-size: 40rpx; font-weight: 900; color: #fff; }
.slot-overlay {
  position: absolute;
  left: 0; right: 0;
  height: 60rpx;
  z-index: 5;
  pointer-events: none;
}
.slot-overlay.top    { top: 0;    background: linear-gradient(to bottom, #1A1A2E, transparent); }
.slot-overlay.bottom { bottom: 0; background: linear-gradient(to top,   #1A1A2E, transparent); }
.slot-line {
  position: absolute;
  top: 50%;
  left: -10rpx; right: -10rpx;
  height: 0;
  transform: translateY(-50%);
  z-index: 10;
}
.slot-line::before, .slot-line::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 0; height: 0;
  transform: translateY(-50%);
  border-top: 20rpx solid transparent;
  border-bottom: 20rpx solid transparent;
}
.slot-line::before {
  left: 0;
  border-right: 30rpx solid #4F6BEB;
  filter: drop-shadow(0 0 10rpx #4F6BEB);
  transform: translateY(-50%) rotate(180deg);
}
.slot-line::after {
  right: 0;
  border-left: 30rpx solid #4F6BEB;
  filter: drop-shadow(0 0 10rpx #4F6BEB);
  transform: translateY(-50%) rotate(180deg);
}

/* CONTROLS */
.controls {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 30rpx;
  margin: 0 28rpx 24rpx;
  border: 1.5rpx solid #E6E6EB;
}
.bet-control { margin-bottom: 24rpx; }
.control-label {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  margin-bottom: 16rpx;
  text-transform: uppercase;
  letter-spacing: 2rpx;
  font-weight: 600;
}
.bet-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  margin-bottom: 20rpx;
}
.bet-btn {
  width: 70rpx; height: 70rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  font-weight: 700;
}
.bet-btn.minus { background: #D96A7C; color: #fff; }
.bet-btn.plus  { background: #22C97B; color: #fff; }
.bet-display {
  background: #F5F6FA;
  border-radius: 16rpx;
  padding: 16rpx 40rpx;
  border: 1.5rpx solid #E6E6EB;
}
.bet-amount { font-size: 36rpx; font-weight: 700; color: #1A1A2E; }
.bet-presets { display: flex; justify-content: center; gap: 16rpx; }
.preset-btn {
  background: #F3F3F6;
  color: #B8B8C2;
  border-radius: 12rpx;
  padding: 12rpx 24rpx;
  font-size: 26rpx;
  font-weight: 600;
}
.preset-btn.active { background: #1736C8; color: #fff; }

.spin-btn {
  background: #1736C8;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}
.spin-btn.disabled { background: #F3F3F6; }
.spin-btn.disabled .spin-text { color: #B8B8C2; }
.spin-icon { font-size: 36rpx; }
.spin-text { font-size: 30rpx; font-weight: 600; color: #FFFFFF; }

/* RESULTS */
.results-panel {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin: 0 28rpx;
  border: 1.5rpx solid #E6E6EB;
}
.panel-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  margin-bottom: 20rpx;
  text-transform: uppercase;
  letter-spacing: 2rpx;
  font-weight: 600;
}
.results-grid { display: flex; gap: 16rpx; }
.result-item {
  flex: 1;
  background: #F5F6FA;
  border-radius: 12rpx;
  padding: 16rpx;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  border: 1.5rpx solid #E6E6EB;
}
.result-item.win  { border-color: #22C97B; }
.result-item.lose { border-color: #D96A7C; }
.result-emoji { font-size: 28rpx; }
.result-profit { font-size: 24rpx; font-weight: 600; color: #1A1A2E; }
.result-item.win .result-profit  { color: #22C97B; }
.result-item.lose .result-profit { color: #D96A7C; }

/* WIN POPUP */
.win-popup {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0);
  width: 560rpx;
  height: 160rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
  opacity: 0;
  transition: all 0.3s ease;
  box-shadow: 0 0 50rpx rgba(0,0,0,0.3), 0 0 80rpx rgba(23,54,200,0.2);
  border: 3rpx solid rgba(255,255,255,0.25);
}
.win-popup.show {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
  animation: winPulse 0.6s ease infinite;
}
.win-text {
  font-size: 72rpx;
  font-weight: 900;
  color: #fff;
  text-shadow: 0 2rpx 12rpx rgba(0,0,0,0.3);
  white-space: nowrap;
}
@keyframes winPulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50%       { transform: translate(-50%, -50%) scale(1.08); }
}

/* ANIMATIONS */
.spin-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: #1A1A2E;
  align-items: center;
  justify-content: center;
  z-index: 15;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}
.spin-overlay.show { opacity: 1; animation: spinFade 2.5s ease infinite; }
.spin-overlay .spin-text { font-size: 80rpx; animation: spinIcon 0.3s linear infinite; }
@keyframes spinIcon { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
@keyframes spinFade { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
@keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-2rpx); } 75% { transform: translateX(2rpx); } }
.reel.blur { filter: blur(4rpx); animation: shake 0.1s infinite; }
'@
Set-Content -Path "$base\pages\ruleta\ruleta.acss" -Value $ruletaCss -Encoding UTF8

Write-Host "plinko, hilo, ruleta: OK"
