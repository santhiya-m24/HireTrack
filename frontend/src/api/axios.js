import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hiretrack_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const hasToken = localStorage.getItem('hiretrack_token');
      if (hasToken && !error.config.url.includes('/auth/login')) {
        localStorage.removeItem('hiretrack_token');
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Trigger a browser download for an authenticated binary endpoint (e.g. PDF/DOCX resume).
 */
export const downloadAuthorizedFile = async (endpoint, fallbackFilename = 'resume.pdf') => {
  const response = await api.get(endpoint, { responseType: 'blob' });
  const disposition = response.headers['content-disposition'];
  let filename = fallbackFilename;
  if (disposition) {
    const match = disposition.match(/filename="?([^"]+)"?/i);
    if (match && match[1]) {
      filename = match[1];
    }
  }
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default api;
