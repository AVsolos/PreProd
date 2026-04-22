import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Film,
  ListVideo,
  Wrench,
  Clock,
  Trash2,
  Edit,
  MoreVertical,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProduction } from '../context/ProductionContext';
import useFirestore from '../hooks/useFirestore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Loader';
import { formatDate, getStatusColor, capitalize } from '../utils/helpers';
import styles from './Dashboard.module.css';

const STATUS_OPTIONS = [
  { value: 'pre-production', label: 'Pre-Production' },
  { value: 'production', label: 'Production' },
  { value: 'post-production', label: 'Post-Production' },
  { value: 'completed', label: 'Completed' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const { productions, loading, createProduction, updateProduction, deleteProduction, selectProduction } = useProduction();
  const navigate = useNavigate();

  // Shot and gear counts for stats
  const { documents: allShots } = useFirestore('shots',
    user ? [{ field: 'ownerId', operator: '==', value: user.uid }] : []
  );
  const { documents: allGear } = useFirestore('gear',
    user ? [{ field: 'ownerId', operator: '==', value: user.uid }] : []
  );

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduction, setEditingProduction] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'pre-production' });
  const [formLoading, setFormLoading] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  // Computed stats using useMemo
  const stats = useMemo(() => {
    const totalShots = allShots.length;
    const completedShots = allShots.filter(s => s.status === 'done').length;
    const checkedOutGear = allGear.filter(g => g.status === 'checked-out').length;
    return {
      totalProductions: productions.length,
      totalShots,
      completedShots,
      totalGear: allGear.length,
      checkedOutGear,
      completionRate: totalShots > 0 ? Math.round((completedShots / totalShots) * 100) : 0,
    };
  }, [productions, allShots, allGear]);

  const handleCreate = useCallback(async () => {
    if (!formData.title.trim()) return;
    setFormLoading(true);
    try {
      await createProduction({
        title: formData.title.trim(),
        description: formData.description.trim(),
        status: formData.status,
      });
      setShowCreateModal(false);
      setFormData({ title: '', description: '', status: 'pre-production' });
    } catch (err) {
      console.error('Create error:', err);
    } finally {
      setFormLoading(false);
    }
  }, [formData, createProduction]);

  const handleEdit = useCallback(async () => {
    if (!formData.title.trim() || !editingProduction) return;
    setFormLoading(true);
    try {
      await updateProduction(editingProduction.id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        status: formData.status,
      });
      setShowEditModal(false);
      setEditingProduction(null);
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setFormLoading(false);
    }
  }, [formData, editingProduction, updateProduction]);

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('Are you sure you want to delete this production? This cannot be undone.')) {
      try {
        await deleteProduction(id);
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
    setActiveMenu(null);
  }, [deleteProduction]);

  const openEditModal = useCallback((production) => {
    setEditingProduction(production);
    setFormData({
      title: production.title,
      description: production.description || '',
      status: production.status,
    });
    setShowEditModal(true);
    setActiveMenu(null);
  }, []);

  const openProduction = useCallback((production) => {
    selectProduction(production);
    navigate(`/production/${production.id}/shots`);
  }, [selectProduction, navigate]);

  if (loading) return <PageLoader />;

  return (
    <PageWrapper
      title={`Welcome, ${user?.displayName?.split(' ')[0] || 'Filmmaker'}`}
      subtitle="Here's an overview of your productions"
      actions={
        <Button
          icon={Plus}
          onClick={() => {
            setFormData({ title: '', description: '', status: 'pre-production' });
            setShowCreateModal(true);
          }}
        >
          New Production
        </Button>
      }
    >
      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} data-color="primary">
            <Film size={22} />
          </div>
          <div>
            <p className={styles.statValue}>{stats.totalProductions}</p>
            <p className={styles.statLabel}>Productions</p>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} data-color="info">
            <ListVideo size={22} />
          </div>
          <div>
            <p className={styles.statValue}>{stats.completedShots}/{stats.totalShots}</p>
            <p className={styles.statLabel}>Shots Completed</p>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} data-color="warning">
            <Wrench size={22} />
          </div>
          <div>
            <p className={styles.statValue}>{stats.checkedOutGear}/{stats.totalGear}</p>
            <p className={styles.statLabel}>Gear Checked Out</p>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} data-color="success">
            <Clock size={22} />
          </div>
          <div>
            <p className={styles.statValue}>{stats.completionRate}%</p>
            <p className={styles.statLabel}>Completion Rate</p>
          </div>
        </Card>
      </div>

      {/* Productions Grid */}
      <h2 className={styles.sectionTitle}>Your Productions</h2>
      {productions.length === 0 ? (
        <EmptyState
          icon={Film}
          title="No productions yet"
          description="Create your first production to start managing shot lists and gear."
          action={
            <Button
              icon={Plus}
              onClick={() => setShowCreateModal(true)}
            >
              Create Production
            </Button>
          }
        />
      ) : (
        <div className={styles.productionGrid}>
          {productions.map((prod) => (
            <Card
              key={prod.id}
              hover
              className={styles.productionCard}
              onClick={() => openProduction(prod)}
            >
              <div className={styles.prodHeader}>
                <h3 className={styles.prodTitle}>{prod.title}</h3>
                <div className={styles.prodActions}>
                  <button
                    className={styles.menuBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(activeMenu === prod.id ? null : prod.id);
                    }}
                  >
                    <MoreVertical size={18} />
                  </button>
                  {activeMenu === prod.id && (
                    <div className={styles.menuDropdown} onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => openEditModal(prod)}>
                        <Edit size={14} /> Edit
                      </button>
                      <button className={styles.menuDanger} onClick={() => handleDelete(prod.id)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {prod.description && (
                <p className={styles.prodDesc}>{prod.description}</p>
              )}
              <div className={styles.prodFooter}>
                <Badge variant={getStatusColor(prod.status)} dot>
                  {capitalize(prod.status?.replace('-', ' '))}
                </Badge>
                <span className={styles.prodDate}>
                  {formatDate(prod.createdAt)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Production"
      >
        <div className={styles.modalForm}>
          <Input
            id="prod-title"
            label="Production Title"
            placeholder="e.g., Short Film — Summer 2026"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />
          <Input
            id="prod-desc"
            label="Description (optional)"
            placeholder="Brief description of the project"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
          <Select
            id="prod-status"
            label="Status"
            options={STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={formLoading}>Create Production</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Production"
      >
        <div className={styles.modalForm}>
          <Input
            id="edit-title"
            label="Production Title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />
          <Input
            id="edit-desc"
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
          <Select
            id="edit-status"
            label="Status"
            options={STATUS_OPTIONS}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={handleEdit} loading={formLoading}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default Dashboard;
