import api from './api';

const sosService = {
  getAll(params = {}) {
    return api.get('/admin/sos', { params });
  },
};

export default sosService;
