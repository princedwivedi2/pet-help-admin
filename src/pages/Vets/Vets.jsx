import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Tabs from '../../components/common/Tabs/Tabs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Pagination from '../../components/common/Pagination/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog/ConfirmDialog';
import Modal from '../../components/common/Modal/Modal';
import FormInput from '../../components/common/FormInput/FormInput';
import vetService from '../../services/vetService';
import { statusVariant, capitalize, formatDate } from '../../utils/helpers';
import styles from './Vets.module.css';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'suspended', label: 'Suspended' },
];

export default function Vets() {
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [filters, setFilters] = useState({ city: '', specialization: '', experience: '' });
  const [confirmAction, setConfirmAction] = useState({
    open: false,
    vet: null,
    action: '',
    reason: '',
  });
  const [historyModal, setHistoryModal] = useState({ open: false, vet: null, history: [] });
  const [detailModal, setDetailModal] = useState({ open: false, loading: false, vet: null, inspection: null, documents: [] });

  const fetchVets = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (activeTab !== 'all') params.status = activeTab;
      if (filters.city) params.city = filters.city;
      if (filters.specialization) params.specialization = filters.specialization;
      if (filters.experience) params.experience = Number(filters.experience);
      const res = await vetService.getAll(params);
      setVets(res.data?.vets || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setVets([]);
      setError(err?.response?.data?.message || 'Failed to load vets');
    } finally {
      setLoading(false);
    }
  }, [activeTab, filters]);

  useEffect(() => {
    fetchVets(1);
  }, [fetchVets]);

  const handleAction = async () => {
    const { vet, action, reason } = confirmAction;
    try {
      if (action === 'approve') {
        await vetService.verify(vet.uuid, { action: 'approve' });
      } else if (action === 'reject') {
        await vetService.verify(vet.uuid, { action: 'reject', reason });
      } else if (action === 'suspend') {
        await vetService.suspend(vet.uuid, reason);
      } else if (action === 'reactivate') {
        await vetService.reactivate(vet.uuid, reason);
      }
      setConfirmAction({ open: false, vet: null, action: '', reason: '' });
      fetchVets(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to perform vet action');
    }
  };

  const handleViewHistory = async (vet) => {
    try {
      const res = await vetService.getHistory(vet.uuid);
      setHistoryModal({
        open: true,
        vet,
        history: res.data?.history || [],
      });
    } catch (err) {
      setHistoryModal({ open: true, vet, history: [] });
      setError(err?.response?.data?.message || 'Failed to load vet history');
    }
  };

  const handleViewDetails = async (vet) => {
    setDetailModal({ open: true, loading: true, vet: null, inspection: null, documents: [] });
    try {
      const res = await vetService.getOne(vet.uuid);
      setDetailModal({
        open: true,
        loading: false,
        vet: res.data?.vet_profile || null,
        inspection: res.data?.inspection || null,
        documents: res.data?.documents || [],
      });
    } catch (err) {
      setDetailModal({ open: true, loading: false, vet: vet || null, inspection: null, documents: [] });
      setError(err?.response?.data?.message || 'Failed to load vet details');
    }
  };

  const openAction = (vet, action) => {
    setConfirmAction({ open: true, vet, action, reason: '' });
  };

  const columns = [
    {
      key: 'vet_name',
      label: 'Vet Name',
      render: (val, row) => (
        <div>
          <div className={styles.vetName}>{val || row.user?.name || '—'}</div>
          <div className={styles.vetClinic}>{row.clinic_name || ''}</div>
        </div>
      ),
    },
    {
      key: 'qualifications',
      label: 'Specializations',
      render: (val, row) => row.specialization || val || '—',
    },
    {
      key: 'city',
      label: 'City',
      render: (val) => val || '—',
    },
    {
      key: 'vet_status',
      label: 'Status',
      render: (val) => (
        <Badge variant={statusVariant(val || 'pending')}>
          {capitalize(val || 'pending')}
        </Badge>
      ),
    },
    {
      key: 'profile_completion_percentage',
      label: 'Profile Completion',
      render: (val) => `${Number(val ?? 0)}%`,
    },
    {
      key: 'created_at',
      label: 'Registered',
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: '',
      width: '200px',
      render: (_, row) => {
        const status = row.vet_status || 'pending';
        return (
          <div className={styles.actions}>
            {status === 'pending' && (
              <>
                <Button size="sm" variant="success" onClick={() => openAction(row, 'approve')}>
                  Approve
                </Button>
                <Button size="sm" variant="danger" onClick={() => openAction(row, 'reject')}>
                  Reject
                </Button>
              </>
            )}
            {status === 'approved' && (
              <Button size="sm" variant="warning" onClick={() => openAction(row, 'suspend')}>
                Suspend
              </Button>
            )}
            {status === 'suspended' && (
              <Button size="sm" variant="success" onClick={() => openAction(row, 'reactivate')}>
                Reactivate
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => handleViewHistory(row)}>
              History
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleViewDetails(row)}>
              Details
            </Button>
          </div>
        );
      },
    },
  ];

  const needsReason = ['reject', 'suspend'].includes(confirmAction.action);
  const confirmMessages = {
    approve: `Approve ${confirmAction.vet?.vet_name || 'this vet'}? They will be able to receive appointments.`,
    reject: `Reject ${confirmAction.vet?.vet_name || 'this vet'}? Please provide a reason.`,
    suspend: `Suspend ${confirmAction.vet?.vet_name || 'this vet'}? They will be deactivated immediately.`,
    reactivate: `Reactivate ${confirmAction.vet?.vet_name || 'this vet'}? Their profile will become active again.`,
  };

  return (
    <div className={styles.page}>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <Tabs tabs={STATUS_TABS} activeTab={activeTab} onChange={setActiveTab} />

      <Card>
        <div className={styles.filterRow}>
          <FormInput
            label="City"
            value={filters.city}
            onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
            placeholder="e.g. New York"
          />
          <FormInput
            label="Specialization"
            value={filters.specialization}
            onChange={(e) => setFilters((prev) => ({ ...prev, specialization: e.target.value }))}
            placeholder="e.g. Emergency"
          />
          <FormInput
            label="Min Experience (Years)"
            type="number"
            min="0"
            value={filters.experience}
            onChange={(e) => setFilters((prev) => ({ ...prev, experience: e.target.value }))}
          />
        </div>
      </Card>

      <Card noPadding>
        <Table columns={columns} data={vets} loading={loading} keyField="uuid" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchVets(p)}
        />
      </Card>

      {/* Action confirmation */}
      <Modal
        isOpen={confirmAction.open}
        onClose={() =>
          setConfirmAction({ open: false, vet: null, action: '', reason: '' })
        }
        title={capitalize(confirmAction.action) + ' Vet'}
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                setConfirmAction({ open: false, vet: null, action: '', reason: '' })
              }
            >
              Cancel
            </Button>
            <Button
              variant={
                confirmAction.action === 'approve' || confirmAction.action === 'reactivate'
                  ? 'success'
                  : 'danger'
              }
              onClick={handleAction}
              disabled={needsReason && !confirmAction.reason.trim()}
            >
              {capitalize(confirmAction.action)}
            </Button>
          </>
        }
      >
        <div className={styles.confirmBody}>
          <p className={styles.confirmMsg}>
            {confirmMessages[confirmAction.action]}
          </p>
          {needsReason && (
            <FormInput
              type="textarea"
              label="Reason"
              name="reason"
              value={confirmAction.reason}
              onChange={(e) =>
                setConfirmAction((prev) => ({ ...prev, reason: e.target.value }))
              }
              placeholder="Enter reason..."
              required
              rows={3}
            />
          )}
        </div>
      </Modal>

      {/* History modal */}
      <Modal
        isOpen={historyModal.open}
        onClose={() => setHistoryModal({ open: false, vet: null, history: [] })}
        title={`Verification History — ${historyModal.vet?.vet_name || ''}`}
      >
        {historyModal.history.length === 0 ? (
          <p className={styles.noHistory}>No verification history found.</p>
        ) : (
          <div className={styles.historyList}>
            {historyModal.history.map((entry, idx) => (
              <div key={idx} className={styles.historyItem}>
                <Badge variant={statusVariant(entry.action)} size="sm">
                  {capitalize(entry.action)}
                </Badge>
                <span className={styles.historyDate}>
                  {formatDate(entry.created_at)}
                </span>
                {entry.reason && (
                  <p className={styles.historyReason}>{entry.reason}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, loading: false, vet: null, inspection: null, documents: [] })}
        title={`Vet Inspection — ${detailModal.vet?.vet_name || detailModal.vet?.clinic_name || ''}`}
      >
        {detailModal.loading ? (
          <p className={styles.noHistory}>Loading vet details...</p>
        ) : !detailModal.vet ? (
          <p className={styles.noHistory}>No details available.</p>
        ) : (
          <div className={styles.inspectBlock}>
            {detailModal.vet?.profile_photo && (
              <div className={styles.inspectPhoto}>
                <img src={detailModal.vet.profile_photo} alt={detailModal.vet.vet_name || 'Vet'} className={styles.vetPhoto} />
              </div>
            )}
            <div className={styles.inspectGrid}>
              <div><strong>Status:</strong> {detailModal.inspection?.verification_status || detailModal.vet?.vet_status || '—'}</div>
              <div><strong>Vet Status:</strong> {detailModal.inspection?.vet_status || detailModal.vet?.vet_status || '—'}</div>
              <div><strong>Availability:</strong> {(detailModal.vet?.availability_status || 'offline').replace('_', ' ')}</div>
              <div><strong>Last Login:</strong> {formatDate(detailModal.inspection?.last_login)}</div>
              <div><strong>Account Created:</strong> {formatDate(detailModal.inspection?.account_created_at)}</div>
              <div><strong>Profile Updated:</strong> {formatDate(detailModal.inspection?.profile_updated_at)}</div>
              <div><strong>City:</strong> {detailModal.inspection?.location?.city || detailModal.vet?.city || '—'}</div>
              <div><strong>Coordinates:</strong> {detailModal.inspection?.location?.latitude ?? '—'}, {detailModal.inspection?.location?.longitude ?? '—'}</div>
              <div><strong>Distance from Center:</strong> {detailModal.inspection?.location?.distance_from_city_center_km != null ? `${detailModal.inspection.location.distance_from_city_center_km} km` : '—'}</div>
              <div><strong>Appointments:</strong> {detailModal.inspection?.stats?.appointments_total ?? 0}</div>
              <div><strong>Total Consultations:</strong> {detailModal.inspection?.stats?.total_consultations ?? 0}</div>
              <div><strong>Ratings:</strong> {detailModal.inspection?.stats?.ratings_average ?? 0} ({detailModal.inspection?.stats?.ratings_count ?? 0})</div>
              <div><strong>SOS Responses:</strong> {detailModal.inspection?.stats?.sos_responses ?? 0}</div>
              <div><strong>Revenue:</strong> Rs {Number(detailModal.inspection?.stats?.revenue_generated || 0).toLocaleString('en-IN')}</div>
              <div><strong>Profile Completion:</strong> {Number(detailModal.inspection?.profile_completion_percentage ?? detailModal.profile_completion_percentage ?? 0)}%</div>
            </div>
            {Array.isArray(detailModal.inspection?.missing_fields) && detailModal.inspection.missing_fields.length > 0 && (
              <div>
                <strong>Missing Fields</strong>
                <div className={styles.docList}>
                  {detailModal.inspection.missing_fields.map((field) => (
                    <span key={field} className={styles.docLink}>{field}</span>
                  ))}
                </div>
              </div>
            )}
            {detailModal.inspection?.location?.map_url && (
              <a className={styles.mapLink} href={detailModal.inspection.location.map_url} target="_blank" rel="noreferrer">
                Open Clinic Location Map
              </a>
            )}
            <div>
              <strong>Verification Documents</strong>
              {detailModal.documents.length === 0 ? (
                <p className={styles.noHistory}>No documents uploaded.</p>
              ) : (
                <div className={styles.docList}>
                  {detailModal.documents.map((doc, idx) => (
                    <a key={`${doc.type}-${idx}`} href={doc.url} target="_blank" rel="noreferrer" className={styles.docLink}>
                      {doc.type}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
