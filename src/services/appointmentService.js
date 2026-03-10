import api from './api';

const appointmentService = {
  getAll(params = {}) {
    return api.get('/admin/appointments', { params });
  },
};

export default appointmentService;
