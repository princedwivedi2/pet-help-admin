import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Loader from '../../components/common/Loader/Loader';
import Tabs from '../../components/common/Tabs/Tabs';
import guideService from '../../services/guideService';
import styles from './Guides.module.css';

const TABS = [
  { key: 'guides', label: 'Guides' },
  { key: 'categories', label: 'Categories' },
];

const emptyGuideForm = { title: '', content: '', category_id: '', severity: 'medium', is_published: true };
const emptyCatForm = { name: '', description: '', icon: '' };

export default function Guides() {
  const [tab, setTab] = useState('guides');
  const [guides, setGuides] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showCreateGuide, setShowCreateGuide] = useState(false);
  const [editGuide, setEditGuide] = useState(null);
  const [guideForm, setGuideForm] = useState(emptyGuideForm);

  const [showCreateCat, setShowCreateCat] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [catForm, setCatForm] = useState(emptyCatForm);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [guidesRes, catsRes] = await Promise.allSettled([
        guideService.getAll(),
        guideService.getCategories(),
      ]);
      if (guidesRes.status === 'fulfilled') {
        const d = guidesRes.value?.data || guidesRes.value;
        setGuides(d?.guides?.data || d?.guides || d?.data || []);
      }
      if (catsRes.status === 'fulfilled') {
        const d = catsRes.value?.data || catsRes.value;
        setCategories(d?.categories || d?.data || []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // --- Guide CRUD ---
  const handleCreateGuide = async () => {
    try {
      setSaving(true);
      setError('');
      await guideService.create({ ...guideForm, category_id: Number(guideForm.category_id) });
      setShowCreateGuide(false);
      setGuideForm(emptyGuideForm);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to create guide');
    } finally { setSaving(false); }
  };

  const handleEditGuide = (guide) => {
    setEditGuide(guide);
    setGuideForm({
      title: guide.title || '',
      content: guide.content || '',
      category_id: guide.category_id || guide.emergency_category_id || '',
      severity: guide.severity || 'medium',
      is_published: guide.is_published ?? true,
    });
  };

  const handleUpdateGuide = async () => {
    try {
      setSaving(true);
      setError('');
      await guideService.update(editGuide.id, { ...guideForm, category_id: Number(guideForm.category_id) });
      setEditGuide(null);
      setGuideForm(emptyGuideForm);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to update guide');
    } finally { setSaving(false); }
  };

  const handleDeleteGuide = async (id) => {
    if (!window.confirm('Delete this guide?')) return;
    try {
      await guideService.destroy(id);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to delete guide');
    }
  };

  // --- Category CRUD ---
  const handleCreateCat = async () => {
    try {
      setSaving(true);
      setError('');
      await guideService.createCategory(catForm);
      setShowCreateCat(false);
      setCatForm(emptyCatForm);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to create category');
    } finally { setSaving(false); }
  };

  const handleEditCat = (cat) => {
    setEditCat(cat);
    setCatForm({ name: cat.name || '', description: cat.description || '', icon: cat.icon || '' });
  };

  const handleUpdateCat = async () => {
    try {
      setSaving(true);
      setError('');
      await guideService.updateCategory(editCat.id, catForm);
      setEditCat(null);
      setCatForm(emptyCatForm);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to update category');
    } finally { setSaving(false); }
  };

  const handleDeleteCat = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await guideService.destroyCategory(id);
      fetchData();
    } catch (err) {
      setError(err?.message || 'Failed to delete category');
    }
  };

  const guideColumns = [
    { key: 'title', label: 'Title' },
    {
      key: 'category',
      label: 'Category',
      render: (_, row) => row.category?.name || categories.find(c => c.id === (row.category_id || row.emergency_category_id))?.name || '—',
    },
    { key: 'severity', label: 'Severity', render: (v) => <Badge variant={v === 'critical' ? 'danger' : v === 'high' ? 'warning' : 'default'}>{v || '—'}</Badge> },
    {
      key: 'is_published',
      label: 'Status',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Published' : 'Draft'}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="ghost" onClick={() => handleEditGuide(row)}>Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => handleDeleteGuide(row.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  const catColumns = [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    { key: 'icon', label: 'Icon' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="ghost" onClick={() => handleEditCat(row)}>Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => handleDeleteCat(row.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'guides' && (
        <Card title="Emergency Guides">
          <div className={styles.toolbar}>
            <Button onClick={() => { setGuideForm(emptyGuideForm); setShowCreateGuide(true); }}>+ New Guide</Button>
          </div>
          <Table columns={guideColumns} data={guides} loading={loading} emptyMessage="No guides found" />
        </Card>
      )}

      {tab === 'categories' && (
        <Card title="Guide Categories">
          <div className={styles.toolbar}>
            <Button onClick={() => { setCatForm(emptyCatForm); setShowCreateCat(true); }}>+ New Category</Button>
          </div>
          <Table columns={catColumns} data={categories} loading={loading} emptyMessage="No categories found" />
        </Card>
      )}

      {/* Guide Create/Edit Modals */}
      <Modal open={showCreateGuide || !!editGuide} onClose={() => { setShowCreateGuide(false); setEditGuide(null); setGuideForm(emptyGuideForm); }} title={editGuide ? 'Edit Guide' : 'Create Guide'}>
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Title</label>
            <input value={guideForm.title} onChange={(e) => setGuideForm({ ...guideForm, title: e.target.value })} placeholder="Guide title" />
          </div>
          <div className={styles.formRow}>
            <label>Category</label>
            <select value={guideForm.category_id} onChange={(e) => setGuideForm({ ...guideForm, category_id: e.target.value })}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className={styles.formRow}>
            <label>Severity</label>
            <select value={guideForm.severity} onChange={(e) => setGuideForm({ ...guideForm, severity: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div className={styles.formRow}>
            <label>Content</label>
            <textarea rows={6} value={guideForm.content} onChange={(e) => setGuideForm({ ...guideForm, content: e.target.value })} placeholder="Guide content..." />
          </div>
          <div className={styles.formRow}>
            <label>Status</label>
            <select value={guideForm.is_published ? 'true' : 'false'} onChange={(e) => setGuideForm({ ...guideForm, is_published: e.target.value === 'true' })}>
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
          <Button onClick={editGuide ? handleUpdateGuide : handleCreateGuide} disabled={saving || !guideForm.title}>
            {saving ? 'Saving...' : (editGuide ? 'Update Guide' : 'Create Guide')}
          </Button>
        </div>
      </Modal>

      {/* Category Create/Edit Modals */}
      <Modal open={showCreateCat || !!editCat} onClose={() => { setShowCreateCat(false); setEditCat(null); setCatForm(emptyCatForm); }} title={editCat ? 'Edit Category' : 'Create Category'}>
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Name</label>
            <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="Category name" />
          </div>
          <div className={styles.formRow}>
            <label>Description</label>
            <textarea rows={3} value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} placeholder="Category description" />
          </div>
          <div className={styles.formRow}>
            <label>Icon</label>
            <input value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} placeholder="e.g. 🚑 or icon-name" />
          </div>
          <Button onClick={editCat ? handleUpdateCat : handleCreateCat} disabled={saving || !catForm.name}>
            {saving ? 'Saving...' : (editCat ? 'Update Category' : 'Create Category')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
