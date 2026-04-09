import { request } from './request';

function persistSession(data) {
  try {
    my.setStorageSync({ key: 'userData', data });
  } catch (error) {
    console.warn('No se pudo guardar la sesión:', error);
  }
}

export const AuthService = {
  getAlipayAuthCode(method = 'DigitalIdentity', scopes = ['USER_ID', 'USER_AVATAR', 'USER_NICKNAME']) {
    return new Promise((resolve, reject) => {
      my.call(`getUser${method}AuthCode`, {
        usage: 'Se mostrará en el pop-up de autorización del usuario',
        scopes,
        success: (res) => {
          const code = res.result || res.authCode || res.authcode || res.code;

          if (code) {
            resolve(code);
            return;
          }

          reject('No se recibió authCode en la respuesta de éxito');
        },
        fail: (err) => {
          reject(err);
        },
      });
    });
  },

  async fetchFullProfile(authCodes) {
    try {
      const response = await this.getUserInfo(authCodes);
      return response.data || null;
    } catch (error) {
      console.error('Error al obtener perfil completo:', error);
      return null;
    }
  },

  async login() {
    try {
      const authCodeForLogin = await this.getAlipayAuthCode('DigitalIdentity', ['USER_ID']);
      const response = await request({
        url: '/api/auth/authenticate',
        data: { authcode: authCodeForLogin },
      });

      if (!response.success) {
        throw new Error(response.message || 'No se pudo autenticar al usuario.');
      }

      const app = getApp();
      const laravelUserId = response.user && response.user.id ? response.user.id : null;
      const tokaUserId = response.userId || null;

      app.globalData.accessToken = response.accessToken || null;
      app.globalData.userId = laravelUserId;
      app.globalData.laravelUserId = laravelUserId;
      app.globalData.tokaUserId = tokaUserId;
      app.globalData.balance = response.user && typeof response.user.coins === 'number' ? response.user.coins : 0;

      const codeIdentity = await this.getAlipayAuthCode('DigitalIdentity', ['USER_AVATAR', 'USER_NICKNAME']);
      const codePersonal = await this.getAlipayAuthCode('PersonalInformation', ['USER_NAME']);
      const profile = await this.fetchFullProfile([codeIdentity, codePersonal]);

      app.globalData.userInfo = profile;

      const session = {
        ...response,
        laravelUserId,
        tokaUserId,
        userId: tokaUserId,
        balance: app.globalData.balance,
        userInfo: profile,
      };

      persistSession(session);
      return session;
    } catch (error) {
      console.error('Error en proceso de login:', error);
      throw error;
    }
  },

  async getUserInfo(authCodes) {
    return request({
      url: '/api/auth/info',
      method: 'POST',
      data: {
        authCodes: Array.isArray(authCodes) ? authCodes : [authCodes],
      },
    });
  },
};
