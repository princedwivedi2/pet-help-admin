import api from './api';

const reviewService = {
  getFlagged(params = {}) {
    return api.get('/admin/reviews/flagged', { params });
  },
  resolve(uuid) {
    return api.put(`/admin/reviews/${uuid}/resolve`);
  },
  dismiss(uuid) {
    return api.put(`/admin/reviews/${uuid}/dismiss`);
  },
  destroy(uuid) {
    return api.delete(`/admin/reviews/${uuid}`);
  },
};

export default reviewService;
