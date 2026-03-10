import api from './api';

const adBannerService = {
  getAll(params = {}) {
    return api.get('/admin/ad-banners', { params });
  },
  create(data) {
    return api.post('/admin/ad-banners', data);
  },
  update(uuid, data) {
    return api.put(`/admin/ad-banners/${uuid}`, data);
  },
  destroy(uuid) {
    return api.delete(`/admin/ad-banners/${uuid}`);
  },
};

export default adBannerService;
