import { CONFIG } from './config';

/**
 * Wrapper para my.request que maneja headers globales y conexión con Laravel Proxy.
 */
export const request = (options) => {
  return new Promise((resolve, reject) => {
    const app = getApp();
    const headers = {
      'Content-Type': 'application/json',
      'X-App-Id': CONFIG.APP_ID, // Obligatorio para Toka (lo reenvía Laravel o se usa directo)
      'ngrok-skip-browser-warning': 'true', // Omitir la advertencia HTML de ngrok
      ...options.headers
    };

    // Si tenemos un token de acceso guardado globalmente, lo añadimos
    if (app && app.globalData && app.globalData.accessToken) {
      headers['Authorization'] = `Bearer ${app.globalData.accessToken}`;
    }

    const method = options.method || 'POST';
    const requestConfig = {
      url: `${CONFIG.BASE_URL}${options.url}`,
      method: method,
      headers: headers,
      dataType: 'json',
      success: (res) => {
        // Laravel wrapper
        if (res.data && res.data.success) {
          resolve(res.data);
        } else {
          console.error('Error en API:', res.data ? res.data.message : 'Error desconocido', res);
          reject(res.data);
        }
      },
      fail: (err) => {
        console.error('Error de red/conexión:', err);
        reject(err);
      }
    };

    // No enviar body ('data') en peticiones GET
    if (method.toUpperCase() !== 'GET') {
      requestConfig.data = options.data || {};
    }

    my.request(requestConfig);
  });
};
