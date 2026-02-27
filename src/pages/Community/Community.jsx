import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Tabs from '../../components/common/Tabs/Tabs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog/ConfirmDialog';
import Pagination from '../../components/common/Pagination/Pagination';
import communityService from '../../services/communityService';
import { statusVariant, capitalize, formatDate, truncate } from '../../utils/helpers';
import styles from './Community.module.css';

const TABS = [
  { key: 'topics', label: 'Topics' },
  { key: 'posts', label: 'Posts' },
  { key: 'reports', label: 'Reports' },
];

export default function Community() {
  const [activeTab, setActiveTab] = useState('topics');

  return (
    <div className={styles.page}>
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      {activeTab === 'topics' && <TopicsPanel />}
      {activeTab === 'posts' && <PostsPanel />}
      {activeTab === 'reports' && <ReportsPanel />}
    </div>
  );
}

/* ─── Topics ─── */
function TopicsPanel() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });

  const fetchTopics = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await communityService.getTopics({ page, per_page: 15 });
      setTopics(res.data?.topics || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setTopics([]);
      setError(err?.response?.data?.message || 'Failed to load topics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopics(1);
  }, [fetchTopics]);

  const columns = [
    {
      key: 'name',
      label: 'Topic',
      render: (val) => <span className={styles.topicTitle}>{val}</span>,
    },
    {
      key: 'author',
      label: 'Author',
      render: (val) => val?.name || '—',
    },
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
      <Table columns={columns} data={topics} loading={loading} keyField="id" />
      <Pagination
        currentPage={pagination.current_page}
        totalPages={pagination.last_page}
        onPageChange={(p) => fetchTopics(p)}
      />
    </Card>
    </>
  );
}

/* ─── Posts ─── */
function PostsPanel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  const fetchPosts = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await communityService.getPosts({ page, per_page: 15 });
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
      await communityService.deletePost(deleteConfirm.id);
      setDeleteConfirm({ open: false, id: null });
      fetchPosts(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete post');
    }
  };

  const columns = [
    {
      key: 'content',
      label: 'Content',
      render: (val) => truncate(val, 80),
    },
    {
      key: 'user',
      label: 'Author',
      render: (val) => val?.name || '—',
    },
    {
      key: 'topic',
      label: 'Topic',
      render: (val) => val?.name || '—',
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
          onClick={() => setDeleteConfirm({ open: true, id: row.uuid })}
        >
          Remove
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
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Remove Post"
        message="Remove this community post? This action cannot be undone."
        variant="danger"
        confirmText="Remove"
      />
    </>
  );
}

/* ─── Reports ─── */
function ReportsPanel() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [selected, setSelected] = useState(null);

  const fetchReports = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await communityService.getReports({ page, per_page: 15 });
      setReports(res.data?.reports || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setReports([]);
      setError(err?.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(1);
  }, [fetchReports]);

  const handleResolve = async (reportUuid, action) => {
    try {
      const status = action === 'remove_content' ? 'reviewed' : 'dismissed';
      await communityService.reviewReport(reportUuid, { status });
      setSelected(null);
      fetchReports(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to resolve report');
    }
  };

  const columns = [
    {
      key: 'reason',
      label: 'Reason',
      render: (val) => truncate(val, 60),
    },
    {
      key: 'user',
      label: 'Reporter',
      render: (val) => val?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge variant={val === 'resolved' ? 'success' : val === 'dismissed' ? 'default' : 'warning'}>
          {capitalize(val || 'pending')}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Filed',
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      render: (_, row) => (
        <Button variant="ghost" size="sm" onClick={() => setSelected(row)}>
          Review
        </Button>
      ),
    },
  ];

  return (
    <>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <Card noPadding>
        <Table columns={columns} data={reports} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchReports(p)}
        />
      </Card>

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Review Report"
        footer={
          selected && selected.status === 'pending' ? (
            <div className={styles.modalActions}>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleResolve(selected.uuid, 'remove_content')}
              >
                Remove Content
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleResolve(selected.uuid, 'dismiss')}
              >
                Dismiss
              </Button>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className={styles.reportDetail}>
            <div className={styles.reportRow}>
              <span className={styles.reportLabel}>Reporter</span>
              <span>{selected.user?.name || '—'}</span>
            </div>
            <div className={styles.reportRow}>
              <span className={styles.reportLabel}>Reason</span>
              <span>{selected.reason}</span>
            </div>
            <div className={styles.reportRow}>
              <span className={styles.reportLabel}>Status</span>
              <Badge
                variant={
                  selected.status === 'resolved'
                    ? 'success'
                    : selected.status === 'dismissed'
                    ? 'default'
                    : 'warning'
                }
              >
                {capitalize(selected.status)}
              </Badge>
            </div>
            <div className={styles.reportRow}>
              <span className={styles.reportLabel}>Filed</span>
              <span>{formatDate(selected.created_at)}</span>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
