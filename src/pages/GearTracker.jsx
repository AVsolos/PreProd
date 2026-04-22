import { useState, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Plus,
  Search,
  ArrowLeft,
  Trash2,
  Edit,
  Battery,
  BatteryLow,
  BatteryFull,
  BatteryMedium,
  BatteryCharging,
  Camera,
  Lightbulb,
  Mic,
  Wrench,
  LayoutGrid,
  List,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useFirestore from '../hooks/useFirestore';
import useDebounce from '../hooks/useDebounce';
import PageWrapper from '../components/layout/PageWrapper';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Loader';
import { getStatusColor, capitalize } from '../utils/helpers';
import styles from './GearTracker.module.css';

const CATEGORY_OPTIONS = [
  { value: 'camera', label: 'Camera' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'audio', label: 'Audio' },
  { value: 'grip', label: 'Grip & Support' },
];

const GEAR_STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'checked-out', label: 'Checked Out' },
  { value: 'maintenance', label: 'Maintenance' },
];

const EMPTY_GEAR = {
  name: '',
  category: 'camera',
  status: 'available',
  checkedOutBy: '',
  batteryLevel: 100,
  notes: '',
};

const getCategoryIcon = (category) => {
  const icons = {
    camera: Camera,
    lighting: Lightbulb,
    audio: Mic,
    grip: Wrench,
  };
  return icons[category] || Wrench;
};

const getBatteryIcon = (level) => {
  if (level <= 20) return BatteryLow;
  if (level <= 50) return BatteryMedium;
  if (level <= 80) return Battery;
  return BatteryFull;
};

const getBatteryColor = (level) => {
  if (level <= 20) return 'var(--color-danger)';
  if (level <= 50) return 'var(--color-warning)';
  return 'var(--color-success)';
};

const GearTracker = () => {
  const { id: productionId } = useParams();
  const { user } = useAuth();
  const {
    documents: gear,
    loading,
    add,
    update,
    remove,
  } = useFirestore('gear', [
    { field: 'productionId', operator: '==', value: productionId },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGear, setEditingGear] = useState(null);
  const [formData, setFormData] = useState(EMPTY_GEAR);
  const [formLoading, setFormLoading] = useState(false);

  // Filter gear using useMemo
  const filteredGear = useMemo(() => {
    let result = [...gear];

    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(
        (g) =>
          g.name?.toLowerCase().includes(query) ||
          g.checkedOutBy?.toLowerCase().includes(query) ||
          g.notes?.toLowerCase().includes(query)
      );
    }

    if (filterCategory) {
      result = result.filter((g) => g.category === filterCategory);
    }

    if (filterStatus) {
      result = result.filter((g) => g.status === filterStatus);
    }

    return result;
  }, [gear, debouncedSearch, filterCategory, filterStatus]);

  // Stats using useMemo
  const gearStats = useMemo(() => ({
    total: gear.length,
    available: gear.filter((g) => g.status === 'available').length,
    checkedOut: gear.filter((g) => g.status === 'checked-out').length,
    maintenance: gear.filter((g) => g.status === 'maintenance').length,
    lowBattery: gear.filter((g) => g.batteryLevel <= 20).length,
  }), [gear]);

  const handleAdd = useCallback(async () => {
    if (!formData.name.trim()) return;
    setFormLoading(true);
    try {
      await add({
        ...formData,
        batteryLevel: parseInt(formData.batteryLevel) || 100,
        productionId,
        ownerId: user.uid,
      });
      setShowAddModal(false);
      setFormData(EMPTY_GEAR);
    } catch (err) {
      console.error('Error adding gear:', err);
    } finally {
      setFormLoading(false);
    }
  }, [formData, productionId, user, add]);

  const handleUpdate = useCallback(async () => {
    if (!editingGear || !formData.name.trim()) return;
    setFormLoading(true);
    try {
      await update(editingGear.id, {
        ...formData,
        batteryLevel: parseInt(formData.batteryLevel) || 100,
      });
      setEditingGear(null);
      setFormData(EMPTY_GEAR);
    } catch (err) {
      console.error('Error updating gear:', err);
    } finally {
      setFormLoading(false);
    }
  }, [editingGear, formData, update]);

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('Delete this gear item?')) {
      try {
        await remove(id);
      } catch (err) {
        console.error('Error deleting gear:', err);
      }
    }
  }, [remove]);

  const handleCheckout = useCallback(async (gearItem) => {
    if (gearItem.status === 'checked-out') {
      // Check in
      await update(gearItem.id, { status: 'available', checkedOutBy: '' });
    } else {
      // Check out to current user
      await update(gearItem.id, {
        status: 'checked-out',
        checkedOutBy: user.displayName || user.email,
      });
    }
  }, [update, user]);

  const openEditModal = useCallback((item) => {
    setEditingGear(item);
    setFormData({
      name: item.name || '',
      category: item.category || 'camera',
      status: item.status || 'available',
      checkedOutBy: item.checkedOutBy || '',
      batteryLevel: item.batteryLevel ?? 100,
      notes: item.notes || '',
    });
  }, []);

  if (loading) return <PageLoader />;

  return (
    <PageWrapper
      title="Gear Tracker"
      subtitle={`${gearStats.total} items · ${gearStats.available} available · ${gearStats.checkedOut} checked out`}
      actions={
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Link to="/dashboard">
            <Button variant="ghost" icon={ArrowLeft} size="sm">Back</Button>
          </Link>
          <Button icon={Plus} onClick={() => {
            setFormData(EMPTY_GEAR);
            setShowAddModal(true);
          }}>
            Add Gear
          </Button>
        </div>
      }
    >
      {/* Quick Stats */}
      <div className={styles.quickStats}>
        <div className={styles.qs} data-color="success">
          <span className={styles.qsValue}>{gearStats.available}</span>
          <span className={styles.qsLabel}>Available</span>
        </div>
        <div className={styles.qs} data-color="warning">
          <span className={styles.qsValue}>{gearStats.checkedOut}</span>
          <span className={styles.qsLabel}>Checked Out</span>
        </div>
        <div className={styles.qs} data-color="danger">
          <span className={styles.qsValue}>{gearStats.maintenance}</span>
          <span className={styles.qsLabel}>In Maintenance</span>
        </div>
        {gearStats.lowBattery > 0 && (
          <div className={styles.qs} data-color="danger">
            <BatteryLow size={16} />
            <span className={styles.qsValue}>{gearStats.lowBattery}</span>
            <span className={styles.qsLabel}>Low Battery</span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <Input
            id="gear-search"
            icon={Search}
            placeholder="Search gear..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <Select
            id="filter-category"
            options={CATEGORY_OPTIONS}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            placeholder="Category"
          />
          <Select
            id="filter-gear-status"
            options={GEAR_STATUS_OPTIONS}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            placeholder="Status"
          />
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewActive : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewActive : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Gear Items */}
      {filteredGear.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No gear items"
          description="Add equipment to start tracking your gear inventory."
          action={
            <Button icon={Plus} onClick={() => setShowAddModal(true)}>
              Add First Item
            </Button>
          }
        />
      ) : (
        <div className={viewMode === 'grid' ? styles.gearGrid : styles.gearList}>
          {filteredGear.map((item) => {
            const CategoryIcon = getCategoryIcon(item.category);
            const BattIcon = getBatteryIcon(item.batteryLevel);
            return (
              <Card key={item.id} hover className={styles.gearCard}>
                <div className={styles.gearHeader}>
                  <div className={styles.gearCategory} data-cat={item.category}>
                    <CategoryIcon size={18} />
                  </div>
                  <Badge variant={getStatusColor(item.status)} dot size="sm">
                    {capitalize(item.status?.replace('-', ' '))}
                  </Badge>
                </div>

                <h3 className={styles.gearName}>{item.name}</h3>
                <p className={styles.gearCategoryLabel}>{capitalize(item.category)}</p>

                {/* Battery Level */}
                <div className={styles.batterySection}>
                  <BattIcon size={16} style={{ color: getBatteryColor(item.batteryLevel) }} />
                  <div className={styles.batteryBar}>
                    <div
                      className={styles.batteryFill}
                      style={{
                        width: `${item.batteryLevel}%`,
                        background: getBatteryColor(item.batteryLevel),
                      }}
                    />
                  </div>
                  <span className={styles.batteryPercent}>{item.batteryLevel}%</span>
                </div>

                {/* Checked out by */}
                {item.checkedOutBy && (
                  <div className={styles.checkedOutBy}>
                    <UserCheck size={14} />
                    <span>{item.checkedOutBy}</span>
                  </div>
                )}

                {item.notes && (
                  <p className={styles.gearNotes}>{item.notes}</p>
                )}

                {/* Actions */}
                <div className={styles.gearActions}>
                  <Button
                    variant={item.status === 'checked-out' ? 'secondary' : 'primary'}
                    size="sm"
                    icon={item.status === 'checked-out' ? UserX : UserCheck}
                    onClick={() => handleCheckout(item)}
                    disabled={item.status === 'maintenance'}
                  >
                    {item.status === 'checked-out' ? 'Check In' : 'Check Out'}
                  </Button>
                  <button className={styles.iconBtn} onClick={() => openEditModal(item)} title="Edit">
                    <Edit size={15} />
                  </button>
                  <button
                    className={`${styles.iconBtn} ${styles.iconDanger}`}
                    onClick={() => handleDelete(item.id)}
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Gear Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Gear"
      >
        <div className={styles.gearForm}>
          <Input
            id="gear-name"
            label="Equipment Name"
            placeholder="e.g., Sony A7III, Aputure 300d"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
          <Select
            id="gear-category"
            label="Category"
            options={CATEGORY_OPTIONS}
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
          />
          <Select
            id="gear-status"
            label="Status"
            options={GEAR_STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <Input
            id="gear-battery"
            label="Battery Level (%)"
            type="number"
            placeholder="100"
            value={formData.batteryLevel}
            onChange={(e) => setFormData(prev => ({ ...prev, batteryLevel: e.target.value }))}
          />
          <Input
            id="gear-notes"
            label="Notes (optional)"
            placeholder="Serial number, special instructions, etc."
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdd} loading={formLoading}>Add Gear</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Gear Modal */}
      <Modal
        isOpen={!!editingGear}
        onClose={() => setEditingGear(null)}
        title="Edit Gear"
      >
        <div className={styles.gearForm}>
          <Input
            id="edit-gear-name"
            label="Equipment Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
          <Select
            id="edit-gear-category"
            label="Category"
            options={CATEGORY_OPTIONS}
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
          />
          <Select
            id="edit-gear-status"
            label="Status"
            options={GEAR_STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <Input
            id="edit-gear-battery"
            label="Battery Level (%)"
            type="number"
            value={formData.batteryLevel}
            onChange={(e) => setFormData(prev => ({ ...prev, batteryLevel: e.target.value }))}
          />
          <Input
            id="edit-gear-checked"
            label="Checked Out By"
            value={formData.checkedOutBy}
            onChange={(e) => setFormData(prev => ({ ...prev, checkedOutBy: e.target.value }))}
          />
          <Input
            id="edit-gear-notes"
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setEditingGear(null)}>Cancel</Button>
            <Button onClick={handleUpdate} loading={formLoading}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default GearTracker;
