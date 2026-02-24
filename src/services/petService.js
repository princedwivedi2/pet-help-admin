import api from './api';

const petService = {
  getAll(params = {}) {
    return api.get('/admin/pets', { params });
  },

  getOne(id) {
    return api.get(`/admin/pets/${id}`);
  },
};

export default petService;
