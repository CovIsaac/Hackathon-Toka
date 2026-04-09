import { AuthService } from './utils/auth';

App({
  onLaunch(options) {
    console.info('App onLaunch');
    // Intentar login automático al iniciar
    this.initUser();
  },
  
  async initUser() {
    try {
      const userData = await AuthService.login();
      console.log('Usuario autenticado correctamente:', userData);
    } catch (err) {
      console.error('No se pudo autenticar al usuario:', err);
    }
  },

  onShow(options) {
  },

  globalData: {
    accessToken: null,
    userId: null
  }
});
