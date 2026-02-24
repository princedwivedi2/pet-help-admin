import api from './api';

const blogService = {
  // Categories
  getCategories(params = {}) {
    return api.get('/admin/blog/categories', { params });
  },
  createCategory(data) {
    return api.post('/admin/blog/categories', data);
  },
  updateCategory(uuid, data) {
    return api.put(`/admin/blog/categories/${uuid}`, data);
  },
  deleteCategory(uuid) {
    return api.delete(`/admin/blog/categories/${uuid}`);
  },

  // Posts
  getPosts(params = {}) {
    return api.get('/admin/blog/posts', { params });
  },
  getPost(uuid) {
    return api.get(`/admin/blog/posts/${uuid}`);
  },
  createPost(data) {
    return api.post('/admin/blog/posts', data);
  },
  updatePost(uuid, data) {
    return api.put(`/admin/blog/posts/${uuid}`, data);
  },
  deletePost(uuid) {
    return api.delete(`/admin/blog/posts/${uuid}`);
  },
  togglePublish(uuid) {
    return api.put(`/admin/blog/posts/${uuid}/toggle-publish`);
  },

  // Comments
  getPostComments(uuid, params = {}) {
    return api.get(`/admin/blog/posts/${uuid}/comments`, { params });
  },
  approveComment(uuid) {
    return api.put(`/admin/blog/comments/${uuid}/approve`);
  },
  deleteComment(uuid) {
    return api.delete(`/admin/blog/comments/${uuid}`);
  },

  // Tags
  getTags(params = {}) {
    return api.get('/admin/blog/tags', { params });
  },
  createTag(data) {
    return api.post('/admin/blog/tags', data);
  },
};

export default blogService;
