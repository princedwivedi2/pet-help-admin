import api from './api';

const petService = {
  getAll(params = {}) {
    return api.get('/admin/pets', { params });
  },
};

export default petService;
