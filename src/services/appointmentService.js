import api from './api';

const appointmentService = {
  getAll(params = {}) {
    return api.get('/admin/appointments', { params });
  },

  updateStatus(uuid, data) {
    return api.put(`/appointments/${uuid}/status`, data);
  },
};

export default appointmentService;
