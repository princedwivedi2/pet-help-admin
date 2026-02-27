import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Pagination from '../../components/common/Pagination/Pagination';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import petService from '../../services/petService';
import { formatDate } from '../../utils/helpers';
import styles from './Pets.module.css';

export default function Pets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });

  const fetchPets = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (search) params.search = search;
      const res = await petService.getAll(params);
      setPets(res.data?.pets || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setPets([]);
      setError(err?.response?.data?.message || 'Failed to load pets');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchPets(1), 300);
    return () => clearTimeout(timer);
  }, [fetchPets]);

  const columns = [
    {
      key: 'name',
      label: 'Pet Name',
      render: (val) => <span className={styles.petName}>{val}</span>,
    },
    {
      key: 'species',
      label: 'Species',
      render: (val) => (
        <Badge variant="default" size="sm">
          {val || '—'}
        </Badge>
      ),
    },
    {
      key: 'breed',
      label: 'Breed',
      render: (val) => val || '—',
    },
    {
      key: 'user',
      label: 'Owner',
      render: (val) => val?.name || '—',
    },
    {
      key: 'age',
      label: 'Age',
      render: (val, row) => {
        if (val) return val;
        if (row.birth_date) {
          const birth = new Date(row.birth_date);
          const years = Math.floor((Date.now() - birth) / (365.25 * 24 * 60 * 60 * 1000));
          return years > 0 ? `${years}y` : '<1y';
        }
        return '—';
      },
    },
    {
      key: 'created_at',
      label: 'Registered',
      render: (val) => formatDate(val),
    },
  ];

  return (
    <div className={styles.page}>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <div className={styles.toolbar}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search pets..."
        />
      </div>
      <Card noPadding>
        <Table columns={columns} data={pets} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchPets(p)}
        />
      </Card>
    </div>
  );
}
