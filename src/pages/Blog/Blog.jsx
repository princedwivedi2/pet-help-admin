import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Tabs from '../../components/common/Tabs/Tabs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import FormInput from '../../components/common/FormInput/FormInput';
import ConfirmDialog from '../../components/common/ConfirmDialog/ConfirmDialog';
import Pagination from '../../components/common/Pagination/Pagination';
import blogService from '../../services/blogService';
import { formatDate, capitalize } from '../../utils/helpers';
import styles from './Blog.module.css';

const TABS = [
  { key: 'posts', label: 'Posts' },
  { key: 'categories', label: 'Categories' },
  { key: 'tags', label: 'Tags' },
];

export default function Blog() {
  const [activeTab, setActiveTab] = useState('posts');

  return (
    <div className={styles.page}>
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      {activeTab === 'posts' && <PostsPanel />}
      {activeTab === 'categories' && <CategoriesPanel />}
      {activeTab === 'tags' && <TagsPanel />}
    </div>
  );
}

/* ─── Posts ─── */
function PostsPanel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [deleteId, setDeleteId] = useState(null);

  const fetchPosts = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await blogService.getPosts({ page, per_page: 15 });
      setPosts(res.data?.posts || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setPosts([]);
      setError(err?.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const handleDelete = async () => {
    try {
      await blogService.deletePost(deleteId);
      setDeleteId(null);
      fetchPosts(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete post');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Title',
      render: (val) => <span className={styles.postTitle}>{val}</span>,
    },
    {
      key: 'category',
      label: 'Category',
      render: (val) => val?.name || '—',
    },
    {
      key: 'author',
      label: 'Author',
      render: (val) => val?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge variant={val === 'published' ? 'success' : 'warning'}>
          {capitalize(val || 'draft')}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      render: (_, row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDeleteId(row.uuid)}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <Card noPadding>
        <Table columns={columns} data={posts} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchPosts(p)}
        />
      </Card>
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        variant="danger"
        confirmText="Delete"
      />
    </>
  );
}

/* ─── Categories ─── */
function CategoriesPanel() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModal, setEditModal] = useState({ open: false, category: null });
  const [form, setForm] = useState({ name: '', description: '' });
  const [deleteId, setDeleteId] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await blogService.getCategories();
      setCategories(res.data?.categories || []);
    } catch (err) {
      setCategories([]);
      setError(err?.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreate = () => {
    setForm({ name: '', description: '' });
    setEditModal({ open: true, category: null });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '' });
    setEditModal({ open: true, category: cat });
  };

  const handleSave = async () => {
    try {
      if (editModal.category) {
        await blogService.updateCategory(editModal.category.uuid, form);
      } else {
        await blogService.createCategory(form);
      }
      setEditModal({ open: false, category: null });
      fetchCategories();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async () => {
    try {
      await blogService.deleteCategory(deleteId);
      setDeleteId(null);
      fetchCategories();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete category');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description', render: (val) => val || '—' },
    {
      key: 'posts_count',
      label: 'Posts',
      render: (val) => val ?? 0,
    },
    {
      key: 'actions',
      label: '',
      width: '140px',
      render: (_, row) => (
        <div className={styles.actions}>
          <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteId(row.uuid)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <div className={styles.panelHeader}>
        <Button variant="primary" size="sm" onClick={openCreate}>
          Add Category
        </Button>
      </div>
      <Card noPadding>
        <Table columns={columns} data={categories} loading={loading} keyField="id" />
      </Card>

      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, category: null })}
        title={editModal.category ? 'Edit Category' : 'New Category'}
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setEditModal({ open: false, category: null })}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!form.name.trim()}>
              {editModal.category ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <div className={styles.form}>
          <FormInput
            label="Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <FormInput
            type="textarea"
            label="Description"
            name="description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={3}
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Delete this category? Posts in this category will be uncategorized."
        variant="danger"
        confirmText="Delete"
      />
    </>
  );
}

/* ─── Tags ─── */
function TagsPanel() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await blogService.getTags();
      setTags(res.data?.tags || []);
    } catch (err) {
      setTags([]);
      setError(err?.response?.data?.message || 'Failed to load tags');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const columns = [
    { key: 'name', label: 'Tag Name' },
    {
      key: 'posts_count',
      label: 'Posts',
      render: (val) => val ?? 0,
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (val) => formatDate(val),
    },
  ];

  return (
    <>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <Card noPadding>
        <Table columns={columns} data={tags} loading={loading} keyField="id" />
      </Card>
    </>
  );
}
