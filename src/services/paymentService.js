import api from './api';

const paymentService = {
  getRevenue(params = {}) {
    return api.get('/admin/revenue', { params });
  },
  getPayments(params = {}) {
    return api.get('/admin/payments', { params });
  },
  getPendingPayouts(params = {}) {
    return api.get('/admin/payouts/pending', { params });
  },
};

export default paymentService;
