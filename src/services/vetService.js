import api from './api';

const vetService = {
  getAll(params = {}) {
    return api.get('/admin/vets', { params });
  },

  getUnverified(params = {}) {
    return api.get('/admin/vets/unverified', { params });
  },

  verify(uuid, data) {
    return api.put(`/admin/vets/${uuid}/verify`, data);
  },

  suspend(uuid, reason) {
    return api.put(`/admin/vets/${uuid}/suspend`, { reason });
  },

  reactivate(uuid, reason) {
    return api.put(`/admin/vets/${uuid}/reactivate`, { reason });
  },

  getHistory(uuid) {
    return api.get(`/admin/vets/${uuid}/history`);
  },
};

export default vetService;
