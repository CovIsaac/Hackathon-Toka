import { CONFIG } from './config';

function appendQuery(url, query) {
  if (!query || typeof query !== 'object') {
    return url;
  }

  const parts = [];
  Object.keys(query).forEach((key) => {
    const value = query[key];
    if (value === undefined || value === null || value === '') {
      return;
    }

    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  });

  if (!parts.length) {
    return url;
  }

  const separator = url.indexOf('?') === -1 ? '?' : '&';
  return `${url}${separator}${parts.join('&')}`;
}

export const request = (options = {}) => {
  return new Promise((resolve, reject) => {
    const app = getApp();
    const method = (options.method || 'POST').toUpperCase();
    const headers = {
      'Content-Type': 'application/json',
      'X-App-Id': CONFIG.APP_ID,
      'ngrok-skip-browser-warning': 'true',
      ...options.headers,
    };

    if (app && app.globalData && app.globalData.accessToken) {
      headers.Authorization = `Bearer ${app.globalData.accessToken}`;
    }

    const query = method === 'GET' ? (options.query || options.data) : options.query;
    const requestConfig = {
      url: appendQuery(`${CONFIG.BASE_URL}${options.url}`, query),
      method,
      headers,
      dataType: 'json',
      success: (res) => {
        const payload = res && res.data ? res.data : null;

        if (options.rawResponse) {
          if (payload && payload.success === false) {
            reject(payload);
            return;
          }

          resolve(payload);
          return;
        }

        if (payload && payload.success) {
          resolve(payload);
          return;
        }

        console.error('Error en API:', payload ? payload.message : 'Error desconocido', res);
        reject(payload || { message: 'Error desconocido' });
      },
      fail: (err) => {
        console.error('Error de red/conexión:', err);
        reject(err);
      },
    };

    if (method !== 'GET') {
      requestConfig.data = options.data || {};
    }

    my.request(requestConfig);
  });
};
