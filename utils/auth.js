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

  async fetchFullProfile(authCodes) {
    try {
      // Usamos los nuevos access tokens obtenidos para recuperar la información del usuario
      const response = await this.getUserInfo(authCodes);
      return response.data;
    } catch (error) {
      console.error('Error al obtener perfil completo:', error);
      return null;
    }
  },

  /**
   * Realiza el login completo: Obtiene AuthCode -> Intercambia por JWT -> Intenta traer perfil con códigos frescos
   */
  async login() {
    try {
      // 1. Obtener el código de Alipay para autenticación (Identity - USER_ID)
      // Como el código es OTP (One Time Password), al usarlo en authenticate muere.
      const authCodeForLogin = await this.getAlipayAuthCode('DigitalIdentity', ['USER_ID']);
      
      // 2. Intercambiar por JWT (Backend Laravel proxy maneja Toka)
      const response = await request({
        url: '/api/auth/authenticate',
        data: { authcode: authCodeForLogin }
      });

      if (response.success) {
        const app = getApp();
        app.globalData.accessToken = response.accessToken;
        app.globalData.userId = response.userId;
        
        // 3. Generar NUEVOS códigos para pedir el perfil (porque el anterior ya se usó)
        // Pedimos uno para Identidad y otro para Información Personal para tener todos los campos
        console.log('Generando nuevos códigos para el perfil...');
        
        const codeIdentity = await this.getAlipayAuthCode('DigitalIdentity', ['USER_AVATAR', 'USER_NICKNAME']);
        const codePersonal = await this.getAlipayAuthCode('PersonalInformation', ['USER_NAME']);
        
        const profile = await this.fetchFullProfile([codeIdentity, codePersonal]);
        
        if (profile) {
          app.globalData.userInfo = profile;
        }

        my.setStorage({
          key: 'userData',
          data: { ...response, userInfo: profile }
        });

        return { ...response, userInfo: profile };
      }
    } catch (error) {
      console.error('Error en proceso de login:', error);
      throw error;
    }
  },

  /**
   * Obtiene la información detallada del usuario enviando el arreglo de códigos nuevos
   */
  async getUserInfo(authCodes) {
    return await request({
      url: '/api/auth/info',
      method: 'POST',
      data: {
        authCodes: Array.isArray(authCodes) ? authCodes : [authCodes]
      }
    });
  }
};
