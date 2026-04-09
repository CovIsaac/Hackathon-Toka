import { CONFIG } from './config';

/**
 * Wrapper para my.request que maneja headers globales y errores comunes de la API Toka.
 */
export const request = (options) => {
  return new Promise((resolve, reject) => {
    const app = getApp();
    const headers = {
      'Content-Type': 'application/json',
      'X-App-Id': CONFIG.APP_ID, // Obligatorio para todas las peticiones
      ...options.headers
    };

    // Si tenemos un token de acceso guardado globalmente, lo añadimos
    if (app && app.globalData && app.globalData.accessToken) {
      headers['Authorization'] = `Bearer ${app.globalData.accessToken}`;
    }

    my.request({
      url: `${CONFIG.BASE_URL}${options.url}`,
      method: options.method || 'POST',
      data: options.data || {},
      headers: headers,
      dataType: 'json',
      success: (res) => {
        if (res.data && res.data.success) {
          resolve(res.data);
        } else {
          console.error('Error en API Toka:', res.data ? res.data.message : 'Error desconocido');
          reject(res.data);
        }
      },
      fail: (err) => {
        console.error('Error de red/conexión:', err);
        reject(err);
      }
    });
  });
};
