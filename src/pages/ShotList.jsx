import { useState, useMemo, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit,
  Check,
  X,
  ArrowLeft,
  Sun,
  Moon,
  Home,
  Trees,
  GripVertical,
  ListVideo,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useFirestore from '../hooks/useFirestore';
import useDebounce from '../hooks/useDebounce';
import PageWrapper from '../components/layout/PageWrapper';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Loader';
import { getStatusColor, capitalize } from '../utils/helpers';
import styles from './ShotList.module.css';

const TYPE_OPTIONS = [
  { value: 'INT', label: 'Interior (INT)' },
  { value: 'EXT', label: 'Exterior (EXT)' },
];

const TIME_OPTIONS = [
  { value: 'DAY', label: 'Day' },
  { value: 'NIGHT', label: 'Night' },
  { value: 'DAWN', label: 'Dawn' },
  { value: 'DUSK', label: 'Dusk' },
];

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

const EMPTY_SHOT = {
  sceneNumber: '',
  shotNumber: '',
  type: 'INT',
  timeOfDay: 'DAY',
  description: '',
  notes: '',
  status: 'pending',
};

const ShotList = () => {
  const { id: productionId } = useParams();
  const { user } = useAuth();
  const {
    documents: shots,
    loading,
    add,
    update,
    remove,
  } = useFirestore('shots', [
    { field: 'productionId', operator: '==', value: productionId },
  ], 'order');

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [filterType, setFilterType] = useState('');
  const [filterTime, setFilterTime] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingShot, setEditingShot] = useState(null);
  const [formData, setFormData] = useState(EMPTY_SHOT);
  const [formLoading, setFormLoading] = useState(false);

  // Ref for scroll
  const listRef = useRef(null);

  // Filter and sort shots using useMemo
  const filteredShots = useMemo(() => {
    let result = [...shots];

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(
        (s) =>
          s.description?.toLowerCase().includes(query) ||
          s.sceneNumber?.toString().includes(query) ||
          s.notes?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (filterType) {
      result = result.filter((s) => s.type === filterType);
    }

    // Time filter
    if (filterTime) {
      result = result.filter((s) => s.timeOfDay === filterTime);
    }

    // Status filter
    if (filterStatus) {
      result = result.filter((s) => s.status === filterStatus);
    }

    return result;
  }, [shots, debouncedSearch, filterType, filterTime, filterStatus]);

  // Stats using useMemo
  const shotStats = useMemo(() => {
    const total = shots.length;
    const done = shots.filter((s) => s.status === 'done').length;
    const inProgress = shots.filter((s) => s.status === 'in-progress').length;
    return { total, done, inProgress, pending: total - done - inProgress };
  }, [shots]);

  const handleAdd = useCallback(async () => {
    if (!formData.description.trim()) return;
    setFormLoading(true);
    try {
      await add({
        ...formData,
        productionId,
        ownerId: user.uid,
        order: shots.length,
      });
      setShowAddModal(false);
      setFormData(EMPTY_SHOT);
    } catch (err) {
      console.error('Error adding shot:', err);
    } finally {
      setFormLoading(false);
    }
  }, [formData, productionId, user, shots.length, add]);

  const handleUpdate = useCallback(async () => {
    if (!editingShot || !formData.description.trim()) return;
    setFormLoading(true);
    try {
      await update(editingShot.id, formData);
      setEditingShot(null);
      setFormData(EMPTY_SHOT);
    } catch (err) {
      console.error('Error updating shot:', err);
    } finally {
      setFormLoading(false);
    }
  }, [editingShot, formData, update]);

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('Delete this shot?')) {
      try {
        await remove(id);
      } catch (err) {
        console.error('Error deleting shot:', err);
      }
    }
  }, [remove]);

  const handleStatusToggle = useCallback(async (shot) => {
    const statusCycle = { pending: 'in-progress', 'in-progress': 'done', done: 'pending' };
    try {
      await update(shot.id, { status: statusCycle[shot.status] });
    } catch (err) {
      console.error('Error updating status:', err);
    }
  }, [update]);

  const openEditModal = useCallback((shot) => {
    setEditingShot(shot);
    setFormData({
      sceneNumber: shot.sceneNumber || '',
      shotNumber: shot.shotNumber || '',
      type: shot.type || 'INT',
      timeOfDay: shot.timeOfDay || 'DAY',
      description: shot.description || '',
      notes: shot.notes || '',
      status: shot.status || 'pending',
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setFilterType('');
    setFilterTime('');
    setFilterStatus('');
  }, []);

  const hasActiveFilters = filterType || filterTime || filterStatus || searchQuery;

  if (loading) return <PageLoader />;

  return (
    <PageWrapper
      title="Shot List"
      subtitle={`${shotStats.total} shots · ${shotStats.done} completed · ${shotStats.inProgress} in progress`}
      actions={
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Link to="/dashboard">
            <Button variant="ghost" icon={ArrowLeft} size="sm">
              Back
            </Button>
          </Link>
          <Button icon={Plus} onClick={() => {
            setFormData(EMPTY_SHOT);
            setShowAddModal(true);
          }}>
            Add Shot
          </Button>
        </div>
      }
    >
      {/* Progress Bar */}
      <div className={styles.progressSection}>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${shotStats.total > 0 ? (shotStats.done / shotStats.total) * 100 : 0}%` }}
          />
        </div>
        <span className={styles.progressLabel}>
          {shotStats.total > 0 ? Math.round((shotStats.done / shotStats.total) * 100) : 0}% complete
        </span>
      </div>

      {/* Filters */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <Input
            id="shot-search"
            icon={Search}
            placeholder="Search shots..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <Select
            id="filter-type"
            options={TYPE_OPTIONS}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            placeholder="Type"
          />
          <Select
            id="filter-time"
            options={TIME_OPTIONS}
            value={filterTime}
            onChange={(e) => setFilterTime(e.target.value)}
            placeholder="Time"
          />
          <Select
            id="filter-status"
            options={STATUS_OPTIONS}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            placeholder="Status"
          />
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} icon={X}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Shot Table */}
      <div className={styles.tableWrapper} ref={listRef}>
        {filteredShots.length === 0 ? (
          <EmptyState
            icon={ListVideo}
            title={hasActiveFilters ? 'No shots match your filters' : 'No shots yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Add your first shot to start building your shot list.'
            }
            action={
              !hasActiveFilters && (
                <Button icon={Plus} onClick={() => setShowAddModal(true)}>
                  Add First Shot
                </Button>
              )
            }
          />
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thNarrow}>#</th>
                <th className={styles.thNarrow}>Scene</th>
                <th className={styles.thNarrow}>Shot</th>
                <th className={styles.thNarrow}>Type</th>
                <th className={styles.thNarrow}>Time</th>
                <th>Description</th>
                <th className={styles.thNarrow}>Status</th>
                <th className={styles.thActions}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredShots.map((shot, index) => (
                <tr key={shot.id} className={`${styles.row} ${shot.status === 'done' ? styles.rowDone : ''}`}>
                  <td className={styles.cellIndex}>
                    <GripVertical size={14} className={styles.gripIcon} />
                    {index + 1}
                  </td>
                  <td className={styles.cellMono}>{shot.sceneNumber || '—'}</td>
                  <td className={styles.cellMono}>{shot.shotNumber || '—'}</td>
                  <td>
                    <span className={`${styles.typeTag} ${shot.type === 'EXT' ? styles.typeExt : ''}`}>
                      {shot.type === 'INT' ? <Home size={12} /> : <Trees size={12} />}
                      {shot.type}
                    </span>
                  </td>
                  <td>
                    <span className={styles.timeTag}>
                      {shot.timeOfDay === 'NIGHT' ? <Moon size={12} /> : <Sun size={12} />}
                      {shot.timeOfDay}
                    </span>
                  </td>
                  <td className={styles.cellDesc}>
                    <span>{shot.description}</span>
                    {shot.notes && <span className={styles.shotNotes}>{shot.notes}</span>}
                  </td>
                  <td>
                    <button
                      className={styles.statusBtn}
                      onClick={() => handleStatusToggle(shot)}
                      title="Click to cycle status"
                    >
                      <Badge variant={getStatusColor(shot.status)} dot size="sm">
                        {capitalize(shot.status?.replace('-', ' '))}
                      </Badge>
                    </button>
                  </td>
                  <td className={styles.cellActions}>
                    <button
                      className={styles.actionBtn}
                      onClick={() => openEditModal(shot)}
                      title="Edit"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      className={`${styles.actionBtn} ${styles.actionDanger}`}
                      onClick={() => handleDelete(shot.id)}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Shot Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Shot"
        size="lg"
      >
        <div className={styles.shotForm}>
          <div className={styles.formRow}>
            <Input
              id="shot-scene"
              label="Scene #"
              placeholder="1"
              value={formData.sceneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, sceneNumber: e.target.value }))}
            />
            <Input
              id="shot-number"
              label="Shot #"
              placeholder="A"
              value={formData.shotNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, shotNumber: e.target.value }))}
            />
            <Select
              id="shot-type"
              label="Type"
              options={TYPE_OPTIONS}
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            />
            <Select
              id="shot-time"
              label="Time of Day"
              options={TIME_OPTIONS}
              value={formData.timeOfDay}
              onChange={(e) => setFormData(prev => ({ ...prev, timeOfDay: e.target.value }))}
            />
          </div>
          <Input
            id="shot-desc"
            label="Description"
            placeholder="e.g., Wide establishing shot of the rooftop"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
          <Input
            id="shot-notes"
            label="Notes (optional)"
            placeholder="Additional notes, lens, camera movement, etc."
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          />
          <Select
            id="shot-status"
            label="Status"
            options={STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdd} loading={formLoading}>Add Shot</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Shot Modal */}
      <Modal
        isOpen={!!editingShot}
        onClose={() => setEditingShot(null)}
        title="Edit Shot"
        size="lg"
      >
        <div className={styles.shotForm}>
          <div className={styles.formRow}>
            <Input
              id="edit-scene"
              label="Scene #"
              value={formData.sceneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, sceneNumber: e.target.value }))}
            />
            <Input
              id="edit-shot-number"
              label="Shot #"
              value={formData.shotNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, shotNumber: e.target.value }))}
            />
            <Select
              id="edit-type"
              label="Type"
              options={TYPE_OPTIONS}
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            />
            <Select
              id="edit-time"
              label="Time of Day"
              options={TIME_OPTIONS}
              value={formData.timeOfDay}
              onChange={(e) => setFormData(prev => ({ ...prev, timeOfDay: e.target.value }))}
            />
          </div>
          <Input
            id="edit-desc"
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
          <Input
            id="edit-notes"
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          />
          <Select
            id="edit-status"
            label="Status"
            options={STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setEditingShot(null)}>Cancel</Button>
            <Button onClick={handleUpdate} loading={formLoading}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default ShotList;
