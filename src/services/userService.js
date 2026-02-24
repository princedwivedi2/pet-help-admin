import api from './api';

const userService = {
  getAll(params = {}) {
    return api.get('/admin/users', { params });
  },

  updateRole(id, role) {
    return api.put(`/admin/users/${id}/role`, { role });
  },
};

export default userService;
