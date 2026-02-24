import api from './api';

const metricsService = {
  getStats() {
    return api.get('/admin/stats');
  },

  getMetrics() {
    return api.get('/admin/metrics');
  },

  getTimeSeries(params = {}) {
    return api.get('/admin/metrics/time-series', { params });
  },

  getGeo(params = {}) {
    return api.get('/admin/metrics/geo', { params });
  },

  getRecentActivity(params = {}) {
    return api.get('/admin/recent-activity', { params });
  },
};

export default metricsService;
