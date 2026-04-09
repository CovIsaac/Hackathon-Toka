import { AuthService } from './utils/auth';

App({
  onLaunch(options) {
    console.info('App onLaunch');
    // Guardar la promesa globalmente para que otras páginas la puedan esperar
    this.loginPromise = this.initUser();
  },
  
  async initUser() {
    try {
      const userData = await AuthService.login();
      console.log('Usuario autenticado correctamente:', userData);
      return userData; // Retornar la data es clave aquí
    } catch (err) {
      console.error('No se pudo autenticar al usuario:', err);
      throw err;
    }
  },

  onShow(options) {
  },

  globalData: {
    accessToken: null,
    userId: null,
    userInfo: null
  }
});
