# Script: Aplica sistema de diseno Toka a todas las vistas

$base = "u:\dev-c\githup\Hackathon-Toka"

# ── Navbar reutilizable (blanco, activo azul) ──────────────────────────
$navbar = @'

/* NAVBAR */
.navbar {
  background: #FFFFFF;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 24rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  border-top: 1.5rpx solid #E6E6EB;
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8rpx 28rpx;
}
.nav-item.active .nav-text { color: #1736C8; font-weight: 700; }
.nav-icon { font-size: 40rpx; margin-bottom: 6rpx; opacity: 0.5; }
.nav-item.active .nav-icon { opacity: 1; }
.nav-text { font-size: 22rpx; color: #B8B8C2; }
'@

# ── Header hero reutilizable ──────────────────────────────────────────
$headerGame = @'
/* HEADER JUEGO */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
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
.title {
  font-size: 40rpx;
  font-weight: 700;
  color: #FFFFFF;
}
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
'@

# ──────────────────────────────────────────────────────────────────────
# INDEX
# ──────────────────────────────────────────────────────────────────────
$indexCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { display: flex; flex-direction: column; min-height: 100vh; }
.content { flex: 1; padding-bottom: 120rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 56rpx;
  margin-bottom: 32rpx;
}
.logo-area { display: flex; align-items: center; gap: 16rpx; margin-bottom: 8rpx; }
.logo { font-size: 44rpx; }
.title { font-size: 48rpx; font-weight: 700; color: #FFFFFF; }
.subtitle { display: block; font-size: 26rpx; color: rgba(255,255,255,0.7); }

/* BALANCE CARD */
.balance-card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin: 0 28rpx 28rpx;
  border: 1.5rpx solid #E6E6EB;
}
.balance-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx; }
.balance-label { font-size: 24rpx; color: #4A4A4A; font-weight: 600; }
.balance-icon { font-size: 32rpx; }
.balance-amount { display: block; font-size: 56rpx; font-weight: 800; color: #1736C8; margin-bottom: 24rpx; }
.balance-actions { display: flex; gap: 16rpx; }
.action-btn {
  flex: 1;
  background: rgba(23,54,200,0.07);
  border-radius: 16rpx;
  padding: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  border: 1.5rpx solid rgba(23,54,200,0.15);
}
.action-icon { font-size: 28rpx; }
.action-text { font-size: 26rpx; color: #1736C8; font-weight: 600; }

/* QUICK PLAY */
.quick-play { padding: 0 28rpx; margin-bottom: 28rpx; }
.section-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  letter-spacing: 2rpx;
  margin-bottom: 16rpx;
  text-transform: uppercase;
  font-weight: 600;
}
.play-card {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1.5rpx solid #E6E6EB;
}
.play-info { flex: 1; }
.play-name { display: block; font-size: 32rpx; font-weight: 700; color: #1A1A2E; margin-bottom: 6rpx; }
.play-desc { display: block; font-size: 24rpx; color: #4A4A4A; }
.play-btn-small {
  background: #1736C8;
  border-radius: 14rpx;
  padding: 16rpx 28rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: #FFFFFF;
}

/* STATS GRID */
.stats-grid { padding: 0 28rpx; display: flex; gap: 16rpx; margin-bottom: 28rpx; }
.stat-box {
  flex: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx 12rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}
.stat-box.win { border-color: #22C97B; }
.stat-value { display: block; font-size: 34rpx; font-weight: 700; color: #1A1A2E; margin-bottom: 8rpx; }
.stat-box.win .stat-value { color: #22C97B; }
.stat-label { display: block; font-size: 20rpx; color: #B8B8C2; }

/* NAVBAR */
.navbar {
  background: #FFFFFF;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 24rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: fixed;
  bottom: 0; left: 0; right: 0;
  border-top: 1.5rpx solid #E6E6EB;
}
.nav-item { display: flex; flex-direction: column; align-items: center; padding: 8rpx 28rpx; }
.nav-item.active .nav-text { color: #1736C8; font-weight: 700; }
.nav-icon { font-size: 40rpx; margin-bottom: 6rpx; opacity: 0.5; }
.nav-item.active .nav-icon { opacity: 1; }
.nav-text { font-size: 22rpx; color: #B8B8C2; }
'@
Set-Content -Path "$base\pages\index\index.acss" -Value $indexCss -Encoding UTF8

# ──────────────────────────────────────────────────────────────────────
# GAMES
# ──────────────────────────────────────────────────────────────────────
$gamesCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding-bottom: 120rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}
.title-row { display: flex; align-items: center; }
.title { font-size: 44rpx; font-weight: 700; color: #FFFFFF; }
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

/* GAMES LIST */
.games-section { padding: 0 28rpx; margin-bottom: 32rpx; }
.section-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  letter-spacing: 2rpx;
  margin-bottom: 20rpx;
  text-transform: uppercase;
  font-weight: 600;
}
.games-list { display: flex; flex-direction: column; gap: 16rpx; }
.game-card {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  border: 1.5rpx solid #E6E6EB;
}
.game-card:active { background: #F5F6FA; }
.game-icon-wrapper {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}
.game-icon-wrapper.plinko    { background: rgba(23,54,200,0.10); }
.game-icon-wrapper.rasca     { background: rgba(34,201,123,0.12); }
.game-icon-wrapper.ruleta    { background: rgba(217,106,124,0.12); }
.game-icon-wrapper.hilo      { background: rgba(79,107,235,0.10); }
.game-icon-wrapper.goldentree{ background: rgba(251,188,5,0.12); }
.game-icon { font-size: 44rpx; }
.game-info { flex: 1; }
.game-name { display: block; font-size: 30rpx; font-weight: 700; color: #1A1A2E; margin-bottom: 6rpx; }
.game-desc { display: block; font-size: 24rpx; color: #4A4A4A; }
.game-arrow { font-size: 28rpx; color: #1736C8; font-weight: 700; }

/* STATS */
.stats-summary { padding: 0 28rpx; display: flex; gap: 16rpx; margin-bottom: 32rpx; }
.stat-box {
  flex: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx 16rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}
.stat-box.win { border-color: #22C97B; }
.stat-icon { display: block; font-size: 32rpx; margin-bottom: 8rpx; }
.stat-value { display: block; font-size: 30rpx; font-weight: 700; color: #1A1A2E; }
.stat-box.win .stat-value { color: #22C97B; }
.stat-label { display: block; font-size: 20rpx; color: #B8B8C2; margin-top: 6rpx; }

/* NAVBAR */
.navbar {
  background: #FFFFFF;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 24rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: fixed;
  bottom: 0; left: 0; right: 0;
  border-top: 1.5rpx solid #E6E6EB;
}
.nav-item { display: flex; flex-direction: column; align-items: center; padding: 8rpx 28rpx; }
.nav-item.active .nav-text { color: #1736C8; font-weight: 700; }
.nav-icon { font-size: 40rpx; margin-bottom: 6rpx; opacity: 0.5; }
.nav-item.active .nav-icon { opacity: 1; }
.nav-text { font-size: 22rpx; color: #B8B8C2; }
'@
Set-Content -Path "$base\pages\games\games.acss" -Value $gamesCss -Encoding UTF8

# ──────────────────────────────────────────────────────────────────────
# PREMIOS
# ──────────────────────────────────────────────────────────────────────
$premiosCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding-bottom: 120rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}
.title-row { display: flex; align-items: center; }
.title { font-size: 44rpx; font-weight: 700; color: #FFFFFF; }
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

/* POINTS DISPLAY */
.points-display {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 40rpx;
  margin: 0 28rpx 28rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}
.points-label { display: block; font-size: 26rpx; color: #4A4A4A; margin-bottom: 12rpx; font-weight: 600; }
.points-value { display: block; font-size: 64rpx; font-weight: 800; color: #1736C8; }

/* REWARDS */
.rewards-section { padding: 0 28rpx; margin-bottom: 28rpx; }
.section-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  letter-spacing: 2rpx;
  margin-bottom: 20rpx;
  text-transform: uppercase;
  font-weight: 600;
}
.rewards-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.reward-card {
  width: calc(50% - 8rpx);
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
  box-sizing: border-box;
}
.reward-icon { display: block; font-size: 48rpx; margin-bottom: 12rpx; }
.reward-name { display: block; font-size: 26rpx; font-weight: 600; color: #1A1A2E; margin-bottom: 8rpx; }
.reward-cost { display: block; font-size: 28rpx; font-weight: 700; color: #1736C8; margin-bottom: 16rpx; }
.redeem-btn {
  background: #1736C8;
  border-radius: 12rpx;
  padding: 14rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #FFFFFF;
}

/* HISTORY */
.history-section { padding: 0 28rpx; margin-bottom: 28rpx; }
.history-list {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 8rpx 20rpx;
  border: 1.5rpx solid #E6E6EB;
}
.history-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #E6E6EB;
}
.history-item:last-child { border-bottom: none; }
.history-icon { font-size: 32rpx; }
.history-name { flex: 1; font-size: 26rpx; color: #1A1A2E; font-weight: 500; }
.history-date { font-size: 22rpx; color: #B8B8C2; }

/* NAVBAR */
.navbar {
  background: #FFFFFF;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 24rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: fixed;
  bottom: 0; left: 0; right: 0;
  border-top: 1.5rpx solid #E6E6EB;
}
.nav-item { display: flex; flex-direction: column; align-items: center; padding: 8rpx 28rpx; }
.nav-item.active .nav-text { color: #1736C8; font-weight: 700; }
.nav-icon { font-size: 40rpx; margin-bottom: 6rpx; opacity: 0.5; }
.nav-item.active .nav-icon { opacity: 1; }
.nav-text { font-size: 22rpx; color: #B8B8C2; }
'@
Set-Content -Path "$base\pages\premios\premios.acss" -Value $premiosCss -Encoding UTF8

# ──────────────────────────────────────────────────────────────────────
# TOKAPOINTS
# ──────────────────────────────────────────────────────────────────────
$tokaCss = @'
page {
  background: #F5F6FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
}
.container { padding-bottom: 120rpx; }

/* HEADER */
.header {
  background-color: #1736C8;
  border-bottom-left-radius: 48rpx;
  border-bottom-right-radius: 48rpx;
  padding: 56rpx 32rpx 60rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}
.title-row { display: flex; align-items: center; }
.title { font-size: 44rpx; font-weight: 700; color: #FFFFFF; }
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

/* CURRENT BALANCE */
.current-balance {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 40rpx;
  margin: 0 28rpx 28rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}
.balance-label { display: block; font-size: 26rpx; color: #4A4A4A; margin-bottom: 12rpx; font-weight: 600; }
.balance-value { display: block; font-size: 64rpx; font-weight: 800; color: #1736C8; }

/* PACKAGES */
.packages-section { padding: 0 28rpx; margin-bottom: 28rpx; }
.section-title {
  display: block;
  font-size: 22rpx;
  color: #B8B8C2;
  letter-spacing: 2rpx;
  margin-bottom: 20rpx;
  text-transform: uppercase;
  font-weight: 600;
}
.packages-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.package-card {
  width: calc(50% - 8rpx);
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
  position: relative;
  box-sizing: border-box;
}
.package-card:active { border-color: #1736C8; }
.package-icon { font-size: 48rpx; margin-bottom: 12rpx; }
.package-amount { display: block; font-size: 40rpx; font-weight: 800; color: #1736C8; margin-bottom: 4rpx; }
.package-name { display: block; font-size: 22rpx; color: #B8B8C2; margin-bottom: 12rpx; }
.package-cost { display: block; font-size: 28rpx; font-weight: 700; color: #1A1A2E; }
.badge {
  position: absolute;
  top: -16rpx;
  left: 50%;
  transform: translateX(-50%);
  background: #1736C8;
  color: #FFFFFF;
  font-size: 20rpx;
  font-weight: 600;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  white-space: nowrap;
}
.badge.best { background: #22C97B; }

/* INFO */
.info-section { padding: 0 28rpx; display: flex; gap: 20rpx; margin-bottom: 28rpx; }
.info-card {
  flex: 1;
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  text-align: center;
  border: 1.5rpx solid #E6E6EB;
}
.info-icon { display: block; font-size: 40rpx; margin-bottom: 12rpx; }
.info-title { display: block; font-size: 26rpx; font-weight: 600; color: #1A1A2E; margin-bottom: 6rpx; }
.info-desc { display: block; font-size: 22rpx; color: #4A4A4A; }

/* NAVBAR */
.navbar {
  background: #FFFFFF;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0 24rpx;
  border-radius: 24rpx 24rpx 0 0;
  position: fixed;
  bottom: 0; left: 0; right: 0;
  border-top: 1.5rpx solid #E6E6EB;
}
.nav-item { display: flex; flex-direction: column; align-items: center; padding: 8rpx 28rpx; }
.nav-item.active .nav-text { color: #1736C8; font-weight: 700; }
.nav-icon { font-size: 40rpx; margin-bottom: 6rpx; opacity: 0.5; }
.nav-item.active .nav-icon { opacity: 1; }
.nav-text { font-size: 22rpx; color: #B8B8C2; }
'@
Set-Content -Path "$base\pages\tokapoints\tokapoints.acss" -Value $tokaCss -Encoding UTF8

Write-Host "index, games, premios, tokapoints: OK"
