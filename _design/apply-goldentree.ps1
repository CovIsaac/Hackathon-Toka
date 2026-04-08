# Script: Aplica estilos Toka a goldentree conservando animaciones del arbol

$base = "u:\dev-c\githup\Hackathon-Toka"

$goldCss = @'
/* SISTEMA DE DISENO - GOLDEN TREE
   Header y controles: estilo Toka
   Tree area: conservado oscuro (canvas del juego) */

page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}

.container {
  padding: 0 28rpx 48rpx;
}

/* ── HEADER ──────────────────────────────────────── */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  margin: 0 -28rpx 24rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.coin-icon { font-size: 32rpx; }

.balance-amount { font-size: 30rpx; font-weight: 700; color: #FFFFFF; }

/* ── EVENT BANNER ─────────────────────────────────
   Conservado en rojo urgente (alerta funcional del juego) */
.event-banner {
  background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #7f1d1d 100%);
  border-radius: 20rpx;
  padding: 22rpx 24rpx 18rpx;
  margin-bottom: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  border: 1.5rpx solid rgba(239,83,80,0.6);
  animation: bannerPulse 2s ease-in-out infinite;
}

@keyframes bannerPulse {
  0%, 100% { box-shadow: 0 0 20rpx rgba(239,83,80,0.25); }
  50%       { box-shadow: 0 0 50rpx rgba(239,83,80,0.5); }
}

.event-main-row { display: flex; align-items: center; gap: 16rpx; }

.event-icon-wrap {
  width: 72rpx; height: 72rpx;
  background: rgba(0,0,0,0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1rpx solid rgba(255,255,255,0.1);
}

.event-emoji { font-size: 38rpx; }
.event-info { flex: 1; }
.event-name { display: block; font-size: 30rpx; font-weight: 800; color: #fff; }
.event-hint { display: block; font-size: 22rpx; color: rgba(255,255,255,0.65); margin-top: 4rpx; }

.event-action-btn {
  background: #fff;
  border-radius: 14rpx;
  padding: 14rpx 22rpx;
  flex-shrink: 0;
}
.event-action-text { font-size: 22rpx; font-weight: 900; color: #991b1b; letter-spacing: 2rpx; }

.event-timer-row { display: flex; align-items: center; gap: 12rpx; }
.event-timer-bar-bg {
  flex: 1; height: 10rpx;
  background: rgba(0,0,0,0.35);
  border-radius: 5rpx; overflow: hidden;
}
.event-timer-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #facc15);
  border-radius: 5rpx;
  transition: width 1s linear;
}
.event-timer-bar-fill.urgent {
  background: linear-gradient(90deg, #ef4444, #fb923c);
  animation: urgentFlash 0.5s ease-in-out infinite;
}
@keyframes urgentFlash { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

.event-timer-text { font-size: 22rpx; font-weight: 800; color: rgba(255,255,255,0.75); min-width: 52rpx; text-align: right; }
.event-timer-text.urgent { color: #fb923c; animation: urgentFlash 0.5s ease-in-out infinite; }

/* ── TREE AREA ────────────────────────────────────
   Canvas oscuro del juego: conservado intacto */
.tree-area {
  background: linear-gradient(180deg, #071210 0%, #0d2218 50%, #112a18 100%);
  border-radius: 28rpx;
  padding: 20rpx 24rpx 16rpx;
  margin-bottom: 20rpx;
  border: 1.5rpx solid rgba(74,222,128,0.15);
  position: relative;
  overflow: hidden;
}

/* Ambient glow */
.ambient-glow {
  position: absolute;
  border-radius: 50%;
  left: 50%;
  top: 80rpx;
  transform: translateX(-50%);
  opacity: 0;
  pointer-events: none;
}
.ambient-glow.stage-2, .ambient-glow.stage-3 {
  width: 200rpx; height: 140rpx;
  background: radial-gradient(ellipse, rgba(74,222,128,0.08) 0%, transparent 70%);
  opacity: 1;
}
.ambient-glow.stage-4, .ambient-glow.stage-5 {
  width: 240rpx; height: 160rpx;
  background: radial-gradient(ellipse, rgba(34,197,94,0.12) 0%, transparent 70%);
  opacity: 1;
}
.ambient-glow.stage-6 {
  width: 260rpx; height: 180rpx;
  background: radial-gradient(ellipse, rgba(22,163,74,0.15) 0%, transparent 70%);
  opacity: 1;
}
.ambient-glow.stage-7 {
  width: 280rpx; height: 200rpx;
  background: radial-gradient(ellipse, rgba(234,179,8,0.18) 0%, rgba(34,197,94,0.06) 60%, transparent 80%);
  opacity: 1;
}
.ambient-glow.stage-8 {
  width: 310rpx; height: 220rpx;
  background: radial-gradient(ellipse, rgba(253,224,71,0.25) 0%, rgba(234,179,8,0.1) 60%, transparent 80%);
  opacity: 1;
  animation: glowPulse 3s ease-in-out infinite;
}
.ambient-glow.stage-9 {
  width: 340rpx; height: 240rpx;
  background: radial-gradient(ellipse, rgba(255,255,255,0.15) 0%, rgba(253,224,71,0.3) 40%, rgba(234,179,8,0.1) 70%, transparent 90%);
  opacity: 1;
  animation: glowPulse 2s ease-in-out infinite;
}
@keyframes glowPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }

/* Stage badge row */
.stage-badge-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14rpx; }
.stage-badge { background: rgba(255,255,255,0.06); border: 1rpx solid rgba(255,255,255,0.1); border-radius: 20rpx; padding: 8rpx 20rpx; }
.stage-badge-text { font-size: 22rpx; font-weight: 700; color: rgba(255,255,255,0.55); letter-spacing: 1rpx; }

/* Gen indicator */
.gen-indicator { display: flex; align-items: center; gap: 10rpx; border-radius: 20rpx; padding: 8rpx 18rpx; }
.gen-indicator.active  { background: rgba(74,222,128,0.12); border: 1rpx solid rgba(74,222,128,0.3); }
.gen-indicator.paused  { background: rgba(239,68,68,0.1);  border: 1rpx solid rgba(239,68,68,0.25); }
.gen-pulse { width: 12rpx; height: 12rpx; border-radius: 50%; flex-shrink: 0; }
.gen-indicator.active .gen-pulse { background: #4ade80; box-shadow: 0 0 8rpx #4ade80; animation: pulseDot 1.5s ease-in-out infinite; }
.gen-indicator.paused .gen-pulse { background: #ef4444; }
@keyframes pulseDot { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } }
.gen-text { font-size: 21rpx; font-weight: 700; color: rgba(255,255,255,0.8); }

/* Tree scene */
.tree-scene {
  height: 220rpx;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 14rpx;
}

/* Sparkles */
.sparkle { position: absolute; border-radius: 50%; opacity: 0; pointer-events: none; }
.sparkle.sp1.stage-7, .sparkle.sp1.stage-8, .sparkle.sp1.stage-9 {
  width: 10rpx; height: 10rpx; top: 50rpx; left: 32%;
  background: #ffd700; box-shadow: 0 0 10rpx #ffd700, 0 0 20rpx rgba(255,215,0,0.5);
  animation: floatUp 2.8s ease-in-out 0s infinite;
}
.sparkle.sp2.stage-7, .sparkle.sp2.stage-8, .sparkle.sp2.stage-9 {
  width: 7rpx; height: 7rpx; top: 68rpx; left: 62%;
  background: #fff7a0; box-shadow: 0 0 8rpx #ffd700;
  animation: floatUp 2.4s ease-in-out 0.9s infinite;
}
.sparkle.sp3.stage-8, .sparkle.sp3.stage-9 {
  width: 13rpx; height: 13rpx; top: 38rpx; left: 22%;
  background: #ffd700; box-shadow: 0 0 14rpx #ffd700, 0 0 28rpx rgba(255,215,0,0.4);
  animation: floatUp 3.2s ease-in-out 1.6s infinite;
}
.sparkle.sp4.stage-9 {
  width: 6rpx; height: 6rpx; top: 58rpx; left: 70%;
  background: #fffde7; box-shadow: 0 0 8rpx #ffd700;
  animation: floatUp 2s ease-in-out 0.4s infinite;
}
@keyframes floatUp {
  0%   { transform: translateY(0) scale(0); opacity: 0; }
  15%  { transform: translateY(-8rpx) scale(1); opacity: 1; }
  75%  { transform: translateY(-70rpx) scale(0.7); opacity: 0.5; }
  100% { transform: translateY(-100rpx) scale(0); opacity: 0; }
}

/* Tree wrapper */
.tree-wrapper { display: flex; flex-direction: column; align-items: center; position: relative; transition: all 0.6s ease; }

/* Seed */
.seed-wrap { display: flex; flex-direction: column; align-items: center; gap: 8rpx; margin-bottom: 16rpx; }
.seed-emoji { font-size: 70rpx; }
.seed-label { font-size: 20rpx; color: rgba(255,255,255,0.4); letter-spacing: 2rpx; }

/* Sprout */
.sprout-wrap { display: flex; flex-direction: column; align-items: center; margin-bottom: 14rpx; }
.sprout-leaves { display: flex; gap: 4rpx; margin-bottom: -4rpx; }
.sprout-leaf { width: 30rpx; height: 44rpx; background: radial-gradient(circle at 50% 30%, #86efac 0%, #22c55e 100%); border-radius: 50% 50% 50% 0; }
.sprout-leaf.left  { transform: rotate(-30deg); }
.sprout-leaf.right { transform: rotate(30deg) scaleX(-1); }
.sprout-stem { width: 7rpx; height: 42rpx; background: linear-gradient(180deg, #65a30d 0%, #3f6212 100%); border-radius: 4rpx; }

/* Grown tree (stages 2-6) */
.grown-tree { display: flex; flex-direction: column; align-items: center; }
.tri-top, .tri-mid, .tri-bot { width: 0; height: 0; margin-bottom: -12rpx; }
.tri-top.stage-2 { border-left: 32rpx solid transparent; border-right: 32rpx solid transparent; border-bottom: 52rpx solid #4ade80; filter: drop-shadow(0 -3rpx 8rpx rgba(74,222,128,0.45)); }
.tri-top.stage-3 { border-left: 40rpx solid transparent; border-right: 40rpx solid transparent; border-bottom: 64rpx solid #22c55e; filter: drop-shadow(0 -3rpx 10rpx rgba(34,197,94,0.4)); }
.tri-top.stage-4 { border-left: 48rpx solid transparent; border-right: 48rpx solid transparent; border-bottom: 76rpx solid #16a34a; filter: drop-shadow(0 -3rpx 12rpx rgba(22,163,74,0.4)); }
.tri-top.stage-5 { border-left: 56rpx solid transparent; border-right: 56rpx solid transparent; border-bottom: 86rpx solid #15803d; filter: drop-shadow(0 -3rpx 14rpx rgba(21,128,61,0.4)); }
.tri-top.stage-6 { border-left: 62rpx solid transparent; border-right: 62rpx solid transparent; border-bottom: 96rpx solid #166534; filter: drop-shadow(0 -3rpx 16rpx rgba(22,101,52,0.4)); }
.tri-mid.stage-3 { border-left: 48rpx solid transparent; border-right: 48rpx solid transparent; border-bottom: 42rpx solid #4ade80; }
.tri-mid.stage-4 { border-left: 58rpx solid transparent; border-right: 58rpx solid transparent; border-bottom: 54rpx solid #22c55e; }
.tri-mid.stage-5 { border-left: 68rpx solid transparent; border-right: 68rpx solid transparent; border-bottom: 64rpx solid #16a34a; }
.tri-mid.stage-6 { border-left: 78rpx solid transparent; border-right: 78rpx solid transparent; border-bottom: 74rpx solid #15803d; }
.tri-bot.stage-4 { border-left: 68rpx solid transparent; border-right: 68rpx solid transparent; border-bottom: 44rpx solid #4ade80; }
.tri-bot.stage-5 { border-left: 80rpx solid transparent; border-right: 80rpx solid transparent; border-bottom: 54rpx solid #22c55e; }
.tri-bot.stage-6 { border-left: 92rpx solid transparent; border-right: 92rpx solid transparent; border-bottom: 62rpx solid #16a34a; }
.trunk { border-radius: 3rpx 3rpx 0 0; background: linear-gradient(180deg, #92400e 0%, #451a03 100%); }
.trunk.stage-2 { width: 9rpx;  height: 18rpx; }
.trunk.stage-3 { width: 11rpx; height: 22rpx; }
.trunk.stage-4 { width: 14rpx; height: 26rpx; }
.trunk.stage-5 { width: 16rpx; height: 30rpx; }
.trunk.stage-6 { width: 19rpx; height: 34rpx; }

/* Golden tree (stages 7-9) */
.golden-tree { display: flex; flex-direction: column; align-items: center; position: relative; }
.gold-halo { position: absolute; border-radius: 50%; left: 50%; pointer-events: none; }
.gold-halo.stage-7 { width: 120rpx; height: 120rpx; top: -10rpx; margin-left: -60rpx; border: 2rpx solid rgba(253,224,71,0.3); box-shadow: 0 0 18rpx rgba(253,224,71,0.2); animation: haloRotate 8s linear infinite; }
.gold-halo.stage-8 { width: 152rpx; height: 152rpx; top: -18rpx; margin-left: -76rpx; border: 2.5rpx solid rgba(253,224,71,0.4); box-shadow: 0 0 26rpx rgba(253,224,71,0.3); animation: haloRotate 6s linear infinite; }
.gold-halo.stage-9 { width: 188rpx; height: 188rpx; top: -26rpx; margin-left: -94rpx; border: 3rpx solid rgba(255,255,255,0.45); box-shadow: 0 0 36rpx rgba(253,224,71,0.5), 0 0 70rpx rgba(253,224,71,0.2); animation: haloRotate 4s linear infinite; }
@keyframes haloRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

.gold-tri-top, .gold-tri-mid, .gold-tri-bot { width: 0; height: 0; margin-bottom: -12rpx; }
.gold-tri-top.stage-7 { border-left: 58rpx solid transparent; border-right: 58rpx solid transparent; border-bottom: 90rpx solid #d97706; filter: drop-shadow(0 -4rpx 14rpx rgba(251,191,36,0.55)); }
.gold-tri-top.stage-8 { border-left: 66rpx solid transparent; border-right: 66rpx solid transparent; border-bottom: 100rpx solid #b45309; filter: drop-shadow(0 -5rpx 18rpx rgba(253,224,71,0.7)); }
.gold-tri-top.stage-9 { border-left: 72rpx solid transparent; border-right: 72rpx solid transparent; border-bottom: 110rpx solid #ca8a04; filter: drop-shadow(0 -6rpx 26rpx rgba(255,255,255,0.8)); animation: goldShimmer 2s ease-in-out infinite; }
@keyframes goldShimmer { 0%, 100% { filter: drop-shadow(0 -6rpx 26rpx rgba(255,255,255,0.7)); } 50% { filter: drop-shadow(0 -6rpx 40rpx rgba(255,255,255,1)); } }
.gold-tri-mid.stage-7 { border-left: 70rpx solid transparent; border-right: 70rpx solid transparent; border-bottom: 72rpx solid #f59e0b; }
.gold-tri-mid.stage-8 { border-left: 80rpx solid transparent; border-right: 80rpx solid transparent; border-bottom: 82rpx solid #d97706; }
.gold-tri-mid.stage-9 { border-left: 88rpx solid transparent; border-right: 88rpx solid transparent; border-bottom: 90rpx solid #eab308; }
.gold-tri-bot.stage-7 { border-left: 82rpx solid transparent; border-right: 82rpx solid transparent; border-bottom: 58rpx solid #fbbf24; }
.gold-tri-bot.stage-8 { border-left: 94rpx solid transparent; border-right: 94rpx solid transparent; border-bottom: 66rpx solid #f59e0b; }
.gold-tri-bot.stage-9 { border-left: 104rpx solid transparent; border-right: 104rpx solid transparent; border-bottom: 74rpx solid #fcd34d; }
.gold-trunk { border-radius: 4rpx 4rpx 0 0; }
.gold-trunk.stage-7 { width: 20rpx; height: 38rpx; background: linear-gradient(180deg, #92400e 0%, #451a03 100%); box-shadow: 0 0 10rpx rgba(251,191,36,0.3); }
.gold-trunk.stage-8 { width: 22rpx; height: 42rpx; background: linear-gradient(180deg, #d97706 0%, #92400e 100%); box-shadow: 0 0 16rpx rgba(253,224,71,0.4); }
.gold-trunk.stage-9 { width: 26rpx; height: 48rpx; background: linear-gradient(180deg, #ffd700 0%, #d97706 50%, #92400e 100%); box-shadow: 0 0 24rpx rgba(253,224,71,0.6); }

/* Coin leaves stage-9 */
.coin-leaf { position: absolute; font-size: 26rpx; animation: coinFloat 3s ease-in-out infinite; }
.coin-leaf.cl1 { top: 8rpx;  left: 10%; animation-delay: 0s; }
.coin-leaf.cl2 { top: 44rpx; right: 8%; animation-delay: 1s; }
.coin-leaf.cl3 { top: 24rpx; left: 32%; animation-delay: 2s; }
@keyframes coinFloat { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-14rpx) rotate(6deg); } }

/* Ground shadow */
.tree-ground { width: 200rpx; height: 14rpx; border-radius: 50%; background: radial-gradient(ellipse, rgba(74,222,128,0.3) 0%, transparent 70%); margin-top: 4rpx; }
.tree-ground.stage-7, .tree-ground.stage-8 { background: radial-gradient(ellipse, rgba(251,191,36,0.4) 0%, transparent 70%); width: 230rpx; }
.tree-ground.stage-9 { background: radial-gradient(ellipse, rgba(253,224,71,0.6) 0%, rgba(255,255,255,0.1) 40%, transparent 70%); width: 260rpx; animation: groundGlow 2s ease-in-out infinite; }
@keyframes groundGlow { 0%, 100% { opacity: 1; } 50% { opacity: 0.65; } }

/* Stage name */
.stage-name-row { text-align: center; margin-bottom: 14rpx; }
.stage-name { display: block; font-size: 36rpx; font-weight: 900; color: #ffd700; letter-spacing: 1rpx; }

/* Progress bar */
.progress-section { margin-bottom: 4rpx; }
.progress-header { display: flex; justify-content: space-between; margin-bottom: 10rpx; }
.progress-next { font-size: 22rpx; color: rgba(255,255,255,0.45); }
.progress-time { font-size: 22rpx; font-weight: 700; color: rgba(255,255,255,0.6); }
.progress-bar-bg { width: 100%; height: 14rpx; background: rgba(255,255,255,0.07); border-radius: 7rpx; overflow: hidden; }
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #22c55e 0%, #86efac 60%, #ffd700 100%);
  border-radius: 7rpx;
  transition: width 1s ease;
  position: relative;
  overflow: hidden;
}
.progress-shine {
  position: absolute; top: 0; left: -100%; width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
  animation: shineSweep 2.5s ease-in-out infinite;
}
@keyframes shineSweep { 0% { left: -100%; } 100% { left: 200%; } }
.progress-pct { display: block; font-size: 20rpx; color: rgba(255,255,255,0.35); text-align: right; margin-top: 6rpx; }

.max-badge { text-align: center; padding: 12rpx; background: rgba(255,215,0,0.08); border-radius: 14rpx; border: 1rpx solid rgba(255,215,0,0.25); }
.max-text { font-size: 28rpx; font-weight: 900; color: #ffd700; letter-spacing: 4rpx; }

/* ── BANK SECTION ─────────────────────────────────
   Ahora: card blanca estilo Toka */
.bank-section {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border: 1.5rpx solid #E6E6EB;
}

.bank-header { margin-bottom: 12rpx; }

.bank-label {
  display: block;
  font-size: 20rpx;
  font-weight: 700;
  color: #B8B8C2;
  text-transform: uppercase;
  letter-spacing: 3rpx;
}

.bank-display { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }

.bank-amount-block { display: flex; flex-direction: column; }

.bank-amount { font-size: 52rpx; font-weight: 900; color: #1736C8; line-height: 1; }

.bank-unit { font-size: 20rpx; color: #B8B8C2; margin-top: 4rpx; font-weight: 600; }

.cobrar-btn {
  background: #1736C8;
  border-radius: 18rpx;
  padding: 18rpx 28rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.cobrar-btn.disabled { background: #F3F3F6; }
.cobrar-icon { font-size: 28rpx; }
.cobrar-text { font-size: 24rpx; font-weight: 700; color: #FFFFFF; letter-spacing: 1rpx; }
.cobrar-btn.disabled .cobrar-text  { color: #B8B8C2; }
.cobrar-btn.disabled .cobrar-icon  { opacity: 0.3; }

.commission-info {
  background: #F5F6FA;
  border-radius: 14rpx;
  padding: 14rpx 18rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  border: 1.5rpx solid #E6E6EB;
}
.commission-row { display: flex; justify-content: space-between; align-items: center; }
.commission-label { font-size: 22rpx; color: #4A4A4A; }
.commission-net  { font-size: 24rpx; font-weight: 800; color: #22C97B; }
.commission-fee  { font-size: 22rpx; font-weight: 600; color: #D96A7C; }

/* ── ACTION ROW (REGAR) ──────────────────────────── */
.action-row { margin-bottom: 16rpx; }

.regar-btn {
  background: #1736C8;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
}
.regar-btn.disabled { background: #F3F3F6; }
.regar-emoji { font-size: 38rpx; }
.regar-info { display: flex; flex-direction: column; gap: 4rpx; }
.regar-text { font-size: 28rpx; font-weight: 700; color: #FFFFFF; }
.regar-hint { font-size: 21rpx; color: rgba(255,255,255,0.7); }
.regar-btn.disabled .regar-text  { color: #B8B8C2; }
.regar-btn.disabled .regar-hint  { color: #B8B8C2; }
.regar-btn.disabled .regar-emoji { opacity: 0.3; }

/* ── STATS ROW ───────────────────────────────────── */
.stats-row { display: flex; gap: 14rpx; }

.stat-card {
  flex: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 20rpx 16rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}

.stat-icon { display: block; font-size: 32rpx; margin-bottom: 8rpx; }

.stat-val { display: block; font-size: 34rpx; font-weight: 900; color: #1736C8; }

.stat-lbl { display: block; font-size: 20rpx; color: #B8B8C2; margin-top: 6rpx; }
'@

Set-Content -Path "$base\pages\goldentree\goldentree.acss" -Value $goldCss -Encoding UTF8
Write-Host "goldentree.acss: OK"
