import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Loader from '../../components/common/Loader/Loader';
import subscriptionService from '../../services/subscriptionService';
import { formatDate, capitalize } from '../../utils/helpers';
import styles from './Subscriptions.module.css';

export default function Subscriptions() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    price: '',
    duration_days: 30,
    features: '',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await subscriptionService.getPlans();
      const d = res?.data || res;
      setPlans(d?.subscription_plans || d?.plans || d?.data || []);
    } catch (err) {
      setPlans([]);
      setError(err?.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleCreate = async () => {
    try {
      setSaving(true);
      setError('');
      const payload = {
        ...form,
        price: Number(form.price),
        duration_days: Number(form.duration_days),
        features: form.features
          ? form.features.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
      };
      await subscriptionService.createPlan(payload);
      setShowCreate(false);
      setForm({ name: '', slug: '', price: '', duration_days: 30, features: '', is_active: true });
      fetchPlans();
    } catch (err) {
      setError(err?.message || 'Failed to create plan');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (plan) => {
    setEditPlan(plan);
    const features = Array.isArray(plan.features) ? plan.features.join(', ') : (plan.features || '');
    setForm({
      name: plan.name || '',
      slug: plan.slug || '',
      price: plan.price ?? '',
      duration_days: plan.duration_days ?? 30,
      features,
      is_active: plan.is_active ?? true,
    });
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      setError('');
      const payload = {
        ...form,
        price: Number(form.price),
        duration_days: Number(form.duration_days),
        features: form.features
          ? form.features.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
      };
      await subscriptionService.updatePlan(editPlan.id, payload);
      setEditPlan(null);
      setForm({ name: '', slug: '', price: '', duration_days: 30, features: '', is_active: true });
      fetchPlans();
    } catch (err) {
      setError(err?.message || 'Failed to update plan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this plan?')) return;
    try {
      setError('');
      await subscriptionService.destroyPlan(id);
      fetchPlans();
    } catch (err) {
      setError(err?.message || 'Failed to delete plan');
    }
  };

  const columns = [
    { key: 'name', label: 'Plan Name' },
    { key: 'slug', label: 'Slug' },
    {
      key: 'price',
      label: 'Price',
      render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`,
    },
    { key: 'duration_days', label: 'Duration', render: (v) => `${v} days` },
    {
      key: 'features',
      label: 'Features',
      render: (v) => {
        const features = Array.isArray(v) ? v : [];
        return (
          <div className={styles.features}>
            {features.slice(0, 3).map((f, i) => (
              <span key={i} className={styles.featureTag}>{f}</span>
            ))}
            {features.length > 3 && <span className={styles.featureTag}>+{features.length - 3}</span>}
          </div>
        );
      },
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="ghost" onClick={() => handleEdit(row)}>Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => handleDelete(row.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading && plans.length === 0) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}
      <Card title="Subscription Plans">
        <div className={styles.toolbar}>
          <Button onClick={() => setShowCreate(true)}>+ New Plan</Button>
        </div>
        <Table columns={columns} data={plans} loading={loading} emptyMessage="No subscription plans found" />
      </Card>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Subscription Plan">
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Plan Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Premium" />
          </div>
          <div className={styles.formRow}>
            <label>Slug</label>
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="e.g. premium" />
          </div>
          <div className={styles.formRow}>
            <label>Price (₹)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="499" />
          </div>
          <div className={styles.formRow}>
            <label>Duration (days)</label>
            <input type="number" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: e.target.value })} />
          </div>
          <div className={styles.formRow}>
            <label>Features (comma-separated)</label>
            <textarea
              rows={3}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="Priority listing, Featured badge, Analytics"
            />
          </div>
          <Button onClick={handleCreate} disabled={saving || !form.name || !form.price}>
            {saving ? 'Creating...' : 'Create Plan'}
          </Button>
        </div>
      </Modal>

      <Modal open={!!editPlan} onClose={() => { setEditPlan(null); setForm({ name: '', slug: '', price: '', duration_days: 30, features: '', is_active: true }); }} title="Edit Subscription Plan">
        <div className={styles.form}>
          <div className={styles.formRow}>
            <label>Plan Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Premium" />
          </div>
          <div className={styles.formRow}>
            <label>Price (₹)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="499" />
          </div>
          <div className={styles.formRow}>
            <label>Duration (days)</label>
            <input type="number" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: e.target.value })} />
          </div>
          <div className={styles.formRow}>
            <label>Features (comma-separated)</label>
            <textarea
              rows={3}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="Priority listing, Featured badge, Analytics"
            />
          </div>
          <div className={styles.formRow}>
            <label>Status</label>
            <select value={form.is_active ? 'true' : 'false'} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <Button onClick={handleUpdate} disabled={saving || !form.name || !form.price}>
            {saving ? 'Saving...' : 'Update Plan'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
