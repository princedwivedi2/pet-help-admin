import api from './api';

const vetService = {
  getAll(params = {}) {
    return api.get('/admin/vets', { params });
  },

  getOne(uuid) {
    return api.get(`/admin/vets/${uuid}`);
  },

  getUnverified(params = {}) {
    return api.get('/admin/vets/unverified', { params });
  },

  approve(uuid, data = {}) {
    return api.patch(`/admin/vets/${uuid}/approve`, data);
  },

  reject(uuid, data) {
    return api.patch(`/admin/vets/${uuid}/reject`, data);
  },

  verify(uuid, data) {
    return api.put(`/admin/vets/${uuid}/verify`, data);
  },

  suspend(uuid, reason) {
    return api.patch(`/admin/vets/${uuid}/suspend`, { reason });
  },

  reactivate(uuid, reason) {
    return api.patch(`/admin/vets/${uuid}/reactivate`, { reason });
  },

  requestMoreInfo(uuid, reason) {
    return api.patch(`/admin/vets/${uuid}/request-info`, { reason });
  },

  getHistory(uuid) {
    return api.get(`/admin/vets/${uuid}/history`);
  },
};

export default vetService;
