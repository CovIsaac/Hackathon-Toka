import { request } from './request';

/**
 * Lógica de autenticación con Alipay y API Toka
 */
export const AuthService = {
  
  /**
   * Obtiene el código de autorización de Alipay según el scope deseado
   */
  getAlipayAuthCode(method = 'DigitalIdentity', scopes = ['USER_ID', 'USER_AVATAR', 'USER_NICKNAME']) {
    return new Promise((resolve, reject) => {
      console.log(`Llamando a getUser${method}AuthCode con scopes:`, scopes);
      my.call(`getUser${method}AuthCode`, {
        usage: 'Se mostrará en el pop-up de autorización del usuario',
        scopes: scopes,
        success: (res) => {
          console.log('Respuesta cruda de Alipay:', JSON.stringify(res));
          
          // Intentar obtener el código de diferentes posibles campos
          // Según el log del usuario, el código viene en 'result'
          const code = res.result || res.authCode || res.authcode || res.code;
          
          if (code) {
            resolve(code);
          } else {
            console.error('La respuesta de Alipay no contiene un código válido:', res);
            reject('No se recibió authCode en la respuesta de éxito');
          }
        },
        fail: (err) => {
          console.error('Fallo en my.call (Alipay):', err);
          reject(err);
        }
      });
    });
  },

  /**
   * Realiza el login completo: Obtiene AuthCode -> Intercambia por JWT
   */
  async login() {
    try {
      // 1. Obtener el código de Alipay
      const authCode = await this.getAlipayAuthCode();
      console.log('AuthCode obtenido:', authCode);

      // 2. Intercambiar por JWT en la API de Toka
      const response = await request({
        url: '/v1/user/authenticate',
        data: { authcode: authCode }
      });

      if (response.success && response.data) {
        // Guardar datos en el objeto global de la App
        const app = getApp();
        app.globalData.accessToken = response.data.accessToken;
        app.globalData.userId = response.data.userId;
        
        // También guardar en storage para persistencia (opcional)
        my.setStorage({
          key: 'userData',
          data: response.data
        });

        return response.data;
      }
    } catch (error) {
      console.error('Error en proceso de login:', error);
      throw error;
    }
  },

  /**
   * Obtiene la información detallada del usuario
   */
  async getUserInfo(authCodes = []) {
    return await request({
      url: '/v1/user/info',
      data: { authCodes }
    });
  }
};
