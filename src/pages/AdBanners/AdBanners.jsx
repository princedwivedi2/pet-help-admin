import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Loader from '../../components/common/Loader/Loader';
import adBannerService from '../../services/adBannerService';
import { formatDate, statusVariant, capitalize } from '../../utils/helpers';
import styles from './AdBanners.module.css';

export default function AdBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [form, setForm] = useState({ title: '', image_url: '', link_url: '', position: 'home_top', is_active: true, starts_at: '', ends_at: '' });
  const [saving, setSaving] = useState(false);

  const fetchBanners = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adBannerService.getAll();
      const d = res?.data || res;
      setBanners(d?.ad_banners || d?.banners || d?.data || []);
    } catch (err) {
      setBanners([]);
      setError(err?.message || 'Failed to load banners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleCreate = async () => {
    try {
      setSaving(true);
      setError('');
      await adBannerService.create(form);
      setShowCreate(false);
      setForm({ title: '', image_url: '', link_url: '', position: 'home_top', is_active: true, starts_at: '', ends_at: '' });
      fetchBanners();
    } catch (err) {
      setError(err?.message || 'Failed to create banner');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (banner) => {
    setEditBanner(banner);
    setForm({
      title: banner.title || '',
      image_url: banner.image_url || '',
      link_url: banner.link_url || '',
      position: banner.position || 'home_top',
      is_active: banner.is_active ?? true,
      starts_at: banner.starts_at ? banner.starts_at.split('T')[0] : '',
      ends_at: banner.ends_at ? banner.ends_at.split('T')[0] : '',
    });
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      setError('');
      await adBannerService.update(editBanner.uuid, form);
      setEditBanner(null);
      setForm({ title: '', image_url: '', link_url: '', position: 'home_top', is_active: true, starts_at: '', ends_at: '' });
      fetchBanners();
    } catch (err) {
      setError(err?.message || 'Failed to update banner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (uuid) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      setError('');
      await adBannerService.destroy(uuid);
      fetchBanners();
    } catch (err) {
      setError(err?.message || 'Failed to delete banner');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'position', label: 'Position', render: (v) => capitalize(v || '') },
    {
      key: 'is_active',
      label: 'Status',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'image_url',
      label: 'Preview',
      render: (v) => v ? <img src={v} alt="" className={styles.preview} /> : '—',
    },
    { key: 'starts_at', label: 'Starts', render: (v) => formatDate(v) },
    { key: 'ends_at', label: 'Ends', render: (v) => formatDate(v) },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="ghost" onClick={() => handleEdit(row)}>Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => handleDelete(row.uuid)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading && banners.length === 0) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}
      <Card title="Ad Banners">
        <div className={styles.toolbar}>
          <Button onClick={() => setShowCreate(true)}>+ New Banner</Button>
        </div>
        <Table columns={columns} data={banners} loading={loading} emptyMessage="No banners found" />
      </Card>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Ad Banner">
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Banner title" />
          </div>
          <div className={styles.formRow}>
            <label>Image URL</label>
            <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className={styles.formRow}>
            <label>Link URL</label>
            <input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className={styles.formRow}>
            <label>Position</label>
            <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
              <option value="home_top">Home Top</option>
              <option value="home_bottom">Home Bottom</option>
              <option value="search_results">Search Results</option>
              <option value="sos_screen">SOS Screen</option>
            </select>
          </div>
          <div className={styles.formRow}>
            <label>Start Date</label>
            <input type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          </div>
          <div className={styles.formRow}>
            <label>End Date</label>
            <input type="date" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
          </div>
          <Button onClick={handleCreate} disabled={saving || !form.title}>
            {saving ? 'Creating...' : 'Create Banner'}
          </Button>
        </div>
      </Modal>

      <Modal open={!!editBanner} onClose={() => { setEditBanner(null); setForm({ title: '', image_url: '', link_url: '', position: 'home_top', is_active: true, starts_at: '', ends_at: '' }); }} title="Edit Ad Banner">
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Banner title" />
          </div>
          <div className={styles.formRow}>
            <label>Image URL</label>
            <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className={styles.formRow}>
            <label>Link URL</label>
            <input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className={styles.formRow}>
            <label>Position</label>
            <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
              <option value="home_top">Home Top</option>
              <option value="home_bottom">Home Bottom</option>
              <option value="search_results">Search Results</option>
              <option value="sos_screen">SOS Screen</option>
            </select>
          </div>
          <div className={styles.formRow}>
            <label>Active</label>
            <select value={form.is_active ? 'true' : 'false'} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div className={styles.formRow}>
            <label>Start Date</label>
            <input type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          </div>
          <div className={styles.formRow}>
            <label>End Date</label>
            <input type="date" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
          </div>
          <Button onClick={handleUpdate} disabled={saving || !form.title}>
            {saving ? 'Saving...' : 'Update Banner'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
