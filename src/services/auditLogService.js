import api from './api';

const auditLogService = {
  getAll(params = {}) {
    return api.get('/admin/audit-logs', { params });
  },
};

export default auditLogService;
