import api from './api';

const subscriptionService = {
  getPlans(params = {}) {
    return api.get('/admin/subscription-plans', { params });
  },
  createPlan(data) {
    return api.post('/admin/subscription-plans', data);
  },
  updatePlan(id, data) {
    return api.put(`/admin/subscription-plans/${id}`, data);
  },
  destroyPlan(id) {
    return api.delete(`/admin/subscription-plans/${id}`);
  },
};

export default subscriptionService;
