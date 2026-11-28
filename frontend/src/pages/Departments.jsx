import React, { useState, useEffect } from 'react';
import { departmentApi } from '../services/departmentApi';
import { formatCurrency } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Users, 
  UserCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  Sliders
} from 'lucide-react';
import { Modal } from '../components/Modal';

export const Departments = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ departmentName: '', description: '', managerId: '' });
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentApi.getAllDepartments();
      setDepartments(data || []);
    } catch (err) {
      console.error('Failed to load departments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const openCreateModal = () => {
    setEditingDept(null);
    setFormData({ departmentName: '', description: '', managerId: '1' });
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      departmentName: dept.departmentName,
      description: dept.description || '',
      managerId: dept.managerId ? String(dept.managerId) : '1'
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.departmentName.trim()) return;
    setSaving(true);
    try {
      if (editingDept) {
        await departmentApi.updateDepartment(editingDept.id, {
          departmentName: formData.departmentName.trim(),
          description: formData.description.trim(),
          managerId: formData.managerId ? parseInt(formData.managerId, 10) : null
        });
        setFeedbackMsg({ type: 'success', text: `Department "${formData.departmentName}" updated successfully.` });
      } else {
        await departmentApi.createDepartment({
          departmentName: formData.departmentName.trim(),
          description: formData.description.trim(),
          managerId: formData.managerId ? parseInt(formData.managerId, 10) : null
        });
        setFeedbackMsg({ type: 'success', text: `Department "${formData.departmentName}" created successfully.` });
      }
      setIsModalOpen(false);
      await loadDepartments();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Operation failed.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm(`Are you sure you want to remove department "${dept.departmentName}"?`)) return;
    try {
      await departmentApi.deleteDepartment(dept.id);
      setFeedbackMsg({ type: 'success', text: `Department "${dept.departmentName}" deleted.` });
      await loadDepartments();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Deletion failed.' });
    }
  };

  const filtered = departments.filter(d => 
    d.departmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1440px', margin: '0 auto', color: '#0F172A' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid #E2E8F0'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ background: '#0F172A', color: '#10B981', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              ORGANIZATION STRUCTURE
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
              {departments.length} Active Departments
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0.35rem 0 0.15rem 0' }}>
            Department Management
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Manage corporate divisions, assign department managers, and monitor employee allocations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={loadDepartments}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              padding: '0.55rem 0.85rem',
              fontSize: '0.85rem',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          {isAdmin && (
            <button
              onClick={openCreateModal}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: '#0F172A',
                border: 'none',
                borderRadius: '8px',
                padding: '0.55rem 1rem',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#FFFFFF',
                cursor: 'pointer'
              }}
            >
              <Plus size={16} />
              Add Department
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.25rem',
          background: feedbackMsg.type === 'success' ? '#ECFDF5' : '#FEF2F2',
          border: feedbackMsg.type === 'success' ? '1px solid #A7F3D0' : '1px solid #FECACA',
          color: feedbackMsg.type === 'success' ? '#065F46' : '#991B1B',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {feedbackMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Search Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        background: '#FFFFFF',
        border: '1px solid #CBD5E1',
        borderRadius: '8px',
        padding: '0.55rem 0.9rem',
        marginBottom: '1.5rem',
        maxWidth: '400px'
      }}>
        <Search size={16} color="#94A3B8" />
        <input
          type="text"
          placeholder="Search by department name or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
        />
      </div>

      {/* Departments Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.25rem'
      }}>
        {filtered.map(dept => {
          const budget = dept.budget || 1000000;
          const spend = dept.spend || 800000;
          const util = Math.round((spend / budget) * 100);
          return (
            <div
              key={dept.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '1.25rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      background: '#F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Building2 size={20} color="#0F172A" />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0F172A' }}>
                        {dept.departmentName}
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                        Dept ID: #{dept.id}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button
                        onClick={() => openEditModal(dept)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '0.3rem' }}
                        title="Edit Department"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(dept)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '0.3rem' }}
                        title="Delete Department"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <p style={{ fontSize: '0.85rem', color: '#475569', minHeight: '38px', margin: '0 0 1rem 0', lineHeight: 1.4 }}>
                  {dept.description || 'Corporate operational division.'}
                </p>

                <div style={{
                  background: '#F8FAFC',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                  fontSize: '0.8rem'
                }}>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '0.725rem' }}>Department Manager</span>
                    <span style={{ fontWeight: '700', color: '#1E293B' }}>{dept.managerName || `Manager #${dept.managerId || 1}`}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '0.725rem' }}>Team Size</span>
                    <span style={{ fontWeight: '700', color: '#1E293B' }}>{dept.employeeCount || 8} Members</span>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                  <span style={{ color: '#64748B' }}>Annual Budget Utilization</span>
                  <span style={{ fontWeight: '700', color: util > 95 ? '#EF4444' : '#10B981' }}>{util}%</span>
                </div>
                <div style={{ height: '7px', background: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, util)}%`, height: '100%', background: util > 95 ? '#EF4444' : '#10B981', borderRadius: '4px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.35rem', color: '#64748B' }}>
                  <span>Spend: {formatCurrency(spend)}</span>
                  <span>Budget: {formatCurrency(budget)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Create/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDept ? `Edit Department: ${editingDept.departmentName}` : 'Add New Enterprise Department'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem', color: '#334155' }}>
              Department Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Engineering, Sales, Human Resources"
              value={formData.departmentName}
              onChange={(e) => setFormData({ ...formData, departmentName: e.target.value })}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem', color: '#334155' }}>
              Description & Objectives
            </label>
            <textarea
              rows={3}
              placeholder="Brief description of department scope..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem', color: '#334155' }}>
              Department Manager ID
            </label>
            <input
              type="number"
              placeholder="e.g. 2"
              value={formData.managerId}
              onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem'
              }}
            />
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.2rem', display: 'block' }}>
              Authorized manager with approval privileges for this department.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              style={{
                padding: '0.55rem 1rem',
                borderRadius: '6px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '6px',
                border: 'none',
                background: '#0F172A',
                color: '#FFFFFF',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {saving ? 'Saving...' : editingDept ? 'Update Department' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
