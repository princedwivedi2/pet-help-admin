import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Pagination from '../../components/common/Pagination/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog/ConfirmDialog';
import Modal from '../../components/common/Modal/Modal';
import FormInput from '../../components/common/FormInput/FormInput';
import userService from '../../services/userService';
import { ROLES } from '../../utils/constants';
import { formatDate, capitalize } from '../../utils/helpers';
import styles from './Users.module.css';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [selected, setSelected] = useState(null);
  const [roleModal, setRoleModal] = useState({ open: false, user: null, role: '' });

  const fetchUsers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await userService.getAll(params);
      setUsers(res.data?.users || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setUsers([]);
      setError(err?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(1), 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleChangeRole = async () => {
    try {
      await userService.updateRole(roleModal.user.id, roleModal.role);
      setRoleModal({ open: false, user: null, role: '' });
      fetchUsers(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to change user role');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (val, row) => (
        <div className={styles.userCell}>
          <div className={styles.userAvatar}>
            {(row.name || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className={styles.userName}>{row.name}</div>
            <div className={styles.userEmail}>{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (val) => <Badge variant={val === 'admin' ? 'primary' : val === 'vet' ? 'info' : 'default'}>{capitalize(val)}</Badge>,
    },
    {
      key: 'pets_count',
      label: 'Pets',
      render: (val) => val ?? 0,
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: '',
      width: '120px',
      render: (_, row) => (
        <div className={styles.actions}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelected(row)}
          >
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setRoleModal({ open: true, user: row, role: row.role })
            }
          >
            Role
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <div className={styles.toolbar}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search users..."
        />
        <div className={styles.filters}>
          <select
            className={styles.select}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Card noPadding>
        <Table columns={columns} data={users} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchUsers(p)}
        />
      </Card>

      {/* View user modal */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="User Details"
      >
        {selected && (
          <div className={styles.detail}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Name</span>
              <span>{selected.name}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Email</span>
              <span>{selected.email}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Role</span>
              <Badge variant={selected.role === 'admin' ? 'primary' : 'default'}>
                {capitalize(selected.role)}
              </Badge>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Joined</span>
              <span>{formatDate(selected.created_at)}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Pets</span>
              <span>{selected.pets_count ?? 0}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Change role modal */}
      <Modal
        isOpen={roleModal.open}
        onClose={() => setRoleModal({ open: false, user: null, role: '' })}
        title="Change User Role"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRoleModal({ open: false, user: null, role: '' })}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleChangeRole}>
              Update Role
            </Button>
          </>
        }
      >
        {roleModal.user && (
          <div className={styles.roleForm}>
            <p className={styles.roleInfo}>
              Changing role for <strong>{roleModal.user.name}</strong>
            </p>
            <FormInput
              type="select"
              label="New Role"
              name="role"
              value={roleModal.role}
              onChange={(e) =>
                setRoleModal((prev) => ({ ...prev, role: e.target.value }))
              }
              options={ROLES}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
