import { request } from '../../utils/request';
import { awaitLogin, normalizePayout, resolveLaravelUserId, syncBalanceFromPayload } from '../../utils/user-state';

const EVENT_META = {
  drought: { emoji: '🌵', actionLabel: 'Regar el árbol' },
  plague: { emoji: '🐛', actionLabel: 'Fumigar' },
  storm: { emoji: '⛈️', actionLabel: 'Proteger' },
  leaves: { emoji: '🍂', actionLabel: 'Podar' },
};

function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Number(totalSeconds) || 0);

  if (seconds >= 3600) {
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}min`;
  }

  if (seconds >= 60) {
    return `${Math.floor(seconds / 60)}min ${seconds % 60}s`;
  }

  return `${seconds}s`;
}

function decorateEvent(event) {
  if (!event) {
    return null;
  }

  const meta = EVENT_META[event.id] || { emoji: '⚠️', actionLabel: 'Resolver' };
  return {
    ...event,
    emoji: meta.emoji,
    actionLabel: meta.actionLabel,
    remaining_seconds: Number(event.remaining_seconds) || 0,
  };
}

function extractState(payload) {
  return (payload && (payload.state || (payload.game && payload.game.visual_data))) || {};
}

Page({
  data: {
    userId: null,
    balance: 0,
    stage: 0,
    stageName: 'Semilla',
    stageRate: 1,
    growthSeconds: 0,
    bankedTP: 0,
    totalGenerated: 0,
    eventsAttended: 0,
    activeEvent: null,
    progressPercent: 0,
    nextStageName: 'MAX',
    timeToNext: '0s',
    secondsToNextStage: 0,
    isMaxStage: false,
    canCobrar: false,
    canRegar: false,
    generating: false,
    commissionTP: 0,
    commissionLabel: 'Comisión (20%)',
    netTP: 0,
    eventTimer: 0,
    extraPauseSeconds: 0,
    waterCost: 30,
  },

  _timer: null,
  _tickCount: 0,
  _syncInFlight: false,

  onLoad() {
    this.bootstrap();
  },

  onShow() {
    if (this.data.userId) {
      this.loadState();
      this.startTimer();
    }
  },

  onHide() {
    this.stopTimer();
  },

  async bootstrap() {
    await awaitLogin();
    const userId = resolveLaravelUserId();
    this.setData({ userId });
    await this.loadState();
    this.startTimer();
  },

  startTimer() {
    this.stopTimer();
    this._timer = setInterval(() => this.tickLocalState(), 1000);
  },

  stopTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  },

  tickLocalState() {
    const updates = {};

    if (this.data.eventTimer > 0) {
      updates.eventTimer = this.data.eventTimer - 1;
      if (this.data.activeEvent) {
        updates.activeEvent = {
          ...this.data.activeEvent,
          remaining_seconds: updates.eventTimer,
        };
      }
    }

    if (this.data.extraPauseSeconds > 0) {
      updates.extraPauseSeconds = this.data.extraPauseSeconds - 1;
    }

    if (this.data.generating && this.data.secondsToNextStage > 0) {
      updates.secondsToNextStage = this.data.secondsToNextStage - 1;
      updates.timeToNext = formatDuration(updates.secondsToNextStage);
    }

    if (Object.keys(updates).length) {
      this.setData(updates);
    }

    this._tickCount += 1;
    if (this._tickCount % 10 === 0) {
      this.loadState(true);
    }
  },

  applyState(payload) {
    const state = extractState(payload);
    const activeEvent = decorateEvent(state.active_event || null);
    const commissionPercent = state.banked_tp > 0
      ? Math.round((Number(state.commission_tp || 0) / Number(state.banked_tp || 1)) * 100)
      : 20;
    const balance = syncBalanceFromPayload(payload);

    this.setData({
      balance: typeof balance === 'number' ? balance : this.data.balance,
      stage: Number(state.stage) || 0,
      stageName: state.stage_name || 'Semilla',
      stageRate: Number(state.stage_rate) || 1,
      growthSeconds: Number(state.growth_seconds) || 0,
      bankedTP: Number(state.banked_tp) || 0,
      totalGenerated: Number(state.total_generated) || 0,
      eventsAttended: Number(state.events_attended) || 0,
      activeEvent,
      progressPercent: Number(state.progress_percent) || 0,
      nextStageName: state.next_stage_name || 'MAX',
      timeToNext: formatDuration(Number(state.seconds_to_next_stage) || 0),
      secondsToNextStage: Number(state.seconds_to_next_stage) || 0,
      isMaxStage: !!state.is_max_stage,
      canCobrar: (Number(state.banked_tp) || 0) >= 1,
      canRegar: (typeof balance === 'number' ? balance : this.data.balance) >= (Number(state.water_cost) || 0) && !activeEvent,
      generating: !!state.generating,
      commissionTP: Number(state.commission_tp) || 0,
      commissionLabel: `Comisión (${commissionPercent}%)`,
      netTP: Number(state.net_tp) || 0,
      eventTimer: activeEvent ? Number(activeEvent.remaining_seconds) || 0 : 0,
      extraPauseSeconds: Number(state.extra_pause_seconds) || 0,
      waterCost: Number(state.water_cost) || 30,
    });
  },

  async loadState(silent = false) {
    if (!this.data.userId || this._syncInFlight) {
      return;
    }

    this._syncInFlight = true;
    if (!silent) {
      my.showLoading({ content: 'Sincronizando...' });
    }

    try {
      const payload = await request({
        url: '/api/goldentree/state',
        method: 'GET',
        data: { user_id: this.data.userId },
      });

      this.applyState(payload);
    } catch (error) {
      console.error('No se pudo sincronizar GoldenTree:', error);
      if (!silent) {
        my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      }
    } finally {
      this._syncInFlight = false;
      if (!silent) {
        my.hideLoading();
      }
    }
  },

  cobrar() {
    if (!this.data.canCobrar || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Cobrando...' });

    request({
      url: '/api/goldentree/collect',
      method: 'POST',
      data: { user_id: this.data.userId },
    }).then((payload) => {
      my.hideLoading();
      this.applyState(payload);
      const collected = normalizePayout(payload);
      my.showToast({ content: `+${collected} TC`, type: 'success' });
    }).catch((error) => {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('GoldenTree collect error:', error);
    });
  },

  regar() {
    if (!this.data.canRegar || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Regando...' });

    request({
      url: '/api/goldentree/water',
      method: 'POST',
      data: { user_id: this.data.userId },
    }).then((payload) => {
      my.hideLoading();
      this.applyState(payload);
      my.showToast({ content: 'Árbol regado', type: 'success' });
    }).catch((error) => {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('GoldenTree water error:', error);
    });
  },

  atenderEvento() {
    if (!this.data.activeEvent || !this.data.userId) {
      return;
    }

    my.showLoading({ content: 'Resolviendo...' });

    request({
      url: '/api/goldentree/resolve-event',
      method: 'POST',
      data: {
        user_id: this.data.userId,
        event_id: this.data.activeEvent.id,
      },
    }).then((payload) => {
      my.hideLoading();
      this.applyState(payload);
      my.showToast({ content: 'Evento resuelto', type: 'success' });
    }).catch((error) => {
      my.hideLoading();
      my.showToast({ content: (error && error.message) || 'Error de conexión', type: 'fail' });
      console.error('GoldenTree resolve event error:', error);
    });
  },
});
