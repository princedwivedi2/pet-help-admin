import api from './api';

const guideService = {
  getCategories() {
    return api.get('/admin/guides/categories');
  },
  createCategory(data) {
    return api.post('/admin/guides/categories', data);
  },
  updateCategory(id, data) {
    return api.put(`/admin/guides/categories/${id}`, data);
  },
  destroyCategory(id) {
    return api.delete(`/admin/guides/categories/${id}`);
  },
  getAll(params = {}) {
    return api.get('/admin/guides', { params });
  },
  create(data) {
    return api.post('/admin/guides', data);
  },
  update(id, data) {
    return api.put(`/admin/guides/${id}`, data);
  },
  destroy(id) {
    return api.delete(`/admin/guides/${id}`);
  },
};

export default guideService;
