import api from './api';

const communityService = {
  // Topics
  getTopics(params = {}) {
    return api.get('/community/topics', { params });
  },
  createTopic(data) {
    return api.post('/admin/community/topics', data);
  },
  updateTopic(uuid, data) {
    return api.put(`/admin/community/topics/${uuid}`, data);
  },

  // Posts
  getPosts(params = {}) {
    return api.get('/admin/community/posts', { params });
  },
  toggleLock(uuid) {
    return api.put(`/admin/community/posts/${uuid}/lock`);
  },
  toggleVisibility(uuid) {
    return api.put(`/admin/community/posts/${uuid}/toggle-visibility`);
  },
  deletePost(uuid) {
    return api.delete(`/admin/community/posts/${uuid}`);
  },

  // Reports
  getReports(params = {}) {
    return api.get('/admin/community/reports', { params });
  },
  reviewReport(uuid, data) {
    return api.put(`/admin/community/reports/${uuid}`, data);
  },

  // Alias used by Community.jsx and Reports.jsx
  resolveReport(uuid, data) {
    return api.put(`/admin/community/reports/${uuid}`, data);
  },
};

export default communityService;
