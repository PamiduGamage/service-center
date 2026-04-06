import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Wrench, User, Car, DollarSign, Clock, CheckCircle, AlertCircle, XCircle, Plus, Edit, Trash2, ArrowRight, FileText, Play, Pause, Package, CheckSquare, Search, Filter, Calendar, TrendingUp, Award, Activity } from 'lucide-react';
import { showError, showSuccess, confirmAction, showInfo } from '../utils/dialogs';

const JobCards = () => {
  const [jobs, setJobs] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState({ bookingId: '', vehicleReg: '', laborCost: '', technicianId: '', notes: '' });
  const [editForm, setEditForm] = useState({ technicianId: '', laborCost: '', notes: '', status: '' });
  const [filter, setFilter] = useState('ALL');
  const [creating, setCreating] = useState(false);
  const [bookingNumber, setBookingNumber] = useState('');
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [viewMode, setViewMode] = useState('kanban');
  const [searchQuery, setSearchQuery] = useState('');

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  useEffect(() => {
    fetchJobs();
    fetchTechnicians();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/job-cards');
      setJobs(res.data.data || res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const res = await api.get('/technicians/available');
      const technicianList = res.data.data || res.data || [];
      if (Array.isArray(technicianList) && technicianList.length > 0) {
        setTechnicians(technicianList);
        return;
      }

      const fallbackRes = await api.get('/technicians');
      const fallbackList = fallbackRes.data.data || fallbackRes.data || [];
      const availableTechnicians = (Array.isArray(fallbackList) ? fallbackList : []).filter(
        (tech) =>
          tech?.isActive !== false &&
          (!tech?.status || ['AVAILABLE', 'active', 'Active'].includes(tech.status))
      );
      setTechnicians(availableTechnicians);
    } catch (e) {
      setTechnicians([]);
    }
  };

  const openCreate = () => {
    setForm({ bookingId: '', vehicleReg: '', laborCost: '', technicianId: '', notes: '' });
    setBookingNumber('');
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      // Don't send empty string for technicianId - send null/undefined instead
      const payload = { ...form };
      if (!payload.technicianId) delete payload.technicianId;
      
      console.log('Submitting job card:', payload);
      await api.post('/job-cards', payload);
      await fetchJobs();
      setModalOpen(false);
      setForm({ bookingId: '', vehicleReg: '', laborCost: '', technicianId: '', notes: '' });
      await showSuccess('Job card created successfully!');
    } catch (e) {
      console.error('Job card creation error:', e);
      await showError(e);
    }
    setCreating(false);
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setEditForm({
      technicianId: job.technicianId?._id || '',
      laborCost: job.laborCost || '',
      notes: job.notes || '',
      status: job.status || 'PENDING'
    });
    setEditModalOpen(true);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      // Don't send empty string for technicianId - send null/undefined instead
      const payload = { ...editForm };
      if (!payload.technicianId) delete payload.technicianId;
      
      console.log('Updating job card:', payload);
      await api.put(`/job-cards/${editingJob._id}`, payload);
      await fetchJobs();
      setEditModalOpen(false);
      setEditingJob(null);
      await showSuccess('Job card updated successfully!');
    } catch (e) {
      console.error('Job card update error:', e);
      await showError(e);
    }
  };

  const deleteJob = async (id) => {
    const confirmed = await confirmAction({
      title: 'Delete Job Card?',
      text: 'Delete job card?',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;
    try {
      await api.delete(`/job-cards/${id}`);
      await fetchJobs();
    } catch (e) {
      await showError(e);
    }
  };

  const updateStatus = async (jobId, newStatus) => {
    try {
      await api.put(`/job-cards/${jobId}`, { status: newStatus });
      await fetchJobs();
    } catch (e) {
      await showError(e);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'PENDING': return <Clock className="job-status-icon pending" />;
      case 'IN_PROGRESS': return <Play className="job-status-icon in-progress" />;
      case 'WAITING_PARTS': return <Package className="job-status-icon waiting" />;
      case 'COMPLETED': return <CheckCircle className="job-status-icon completed" />;
      case 'CLOSED': return <CheckSquare className="job-status-icon closed" />;
      default: return <AlertCircle className="job-status-icon" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return '#f59e0b';
      case 'IN_PROGRESS': return '#3b82f6';
      case 'WAITING_PARTS': return '#8b5cf6';
      case 'COMPLETED': return '#10b981';
      case 'CLOSED': return '#64748b';
      default: return '#94a3b8';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'PENDING': return 'Pending';
      case 'IN_PROGRESS': return 'In Progress';
      case 'WAITING_PARTS': return 'Waiting Parts';
      case 'COMPLETED': return 'Completed';
      case 'CLOSED': return 'Closed';
      default: return status;
    }
  };

  const filteredJobs = jobs.filter(j => {
    if (filter !== 'ALL' && j.status !== filter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        j.jobCardNumber?.toLowerCase().includes(query) ||
        j.vehicleId?.registrationNumber?.toLowerCase().includes(query) ||
        `${j.technicianId?.firstName} ${j.technicianId?.lastName}`.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: jobs.length,
    pending: jobs.filter(j => j.status === 'PENDING').length,
    inProgress: jobs.filter(j => j.status === 'IN_PROGRESS').length,
    waitingParts: jobs.filter(j => j.status === 'WAITING_PARTS').length,
    completed: jobs.filter(j => j.status === 'COMPLETED').length,
    revenue: jobs.filter(j => j.status === 'COMPLETED').reduce((sum, j) => sum + (j.laborCost || 0), 0)
  };

  const kanbanColumns = [
    { status: 'PENDING', title: 'Pending', icon: Clock, color: '#f59e0b' },
    { status: 'IN_PROGRESS', title: 'In Progress', icon: Play, color: '#3b82f6' },
    { status: 'WAITING_PARTS', title: 'Waiting Parts', icon: Package, color: '#8b5cf6' },
    { status: 'COMPLETED', title: 'Completed', icon: CheckCircle, color: '#10b981' }
  ];

  return (
    <div className="jobcards-modern">
      {/* Header */}
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">
            <Wrench className="page-icon" />
            Job Cards
          </h1>
          <p className="page-subtitle">Track and manage service jobs</p>
        </div>
        <button className="btn-modern btn-primary" onClick={openCreate}>
          <Plus size={20} />
          New Job Card
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid-modern">
        <div className="stat-card-modern stat-blue">
          <div className="stat-icon-wrapper">
            <Wrench size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Jobs</p>
            <h3 className="stat-value">{stats.total}</h3>
            <p className="stat-trend">
              <Activity size={14} />
              <span>All time</span>
            </p>
          </div>
        </div>

        <div className="stat-card-modern stat-orange">
          <div className="stat-icon-wrapper">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Pending</p>
            <h3 className="stat-value">{stats.pending}</h3>
            <p className="stat-trend">
              <AlertCircle size={14} />
              <span>Awaiting start</span>
            </p>
          </div>
        </div>

        <div className="stat-card-modern stat-purple">
          <div className="stat-icon-wrapper">
            <Play size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">In Progress</p>
            <h3 className="stat-value">{stats.inProgress}</h3>
            <p className="stat-trend">
              <TrendingUp size={14} />
              <span>Active jobs</span>
            </p>
          </div>
        </div>
      </div>

      {/* View Mode Toggle & Filters */}
      <div className="controls-bar-modern">
        <div className="view-toggle-modern">
          <button 
            className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`}
            onClick={() => setViewMode('kanban')}
          >
            <FileText size={18} />
            Kanban
          </button>
          <button 
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <Filter size={18} />
            List
          </button>
        </div>

        <div className="search-box-modern">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search job cards, vehicles, technicians..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group-modern">
          <Filter size={18} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select-modern">
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="WAITING_PARTS">Waiting Parts</option>
            <option value="COMPLETED">Completed</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="kanban-board-modern">
          {kanbanColumns.map(column => {
            const columnJobs = filteredJobs.filter(j => j.status === column.status);
            const Icon = column.icon;
            
            return (
              <div key={column.status} className="kanban-column">
                <div className="kanban-column-header" style={{ borderTopColor: column.color }}>
                  <div className="column-title">
                    <Icon size={20} style={{ color: column.color }} />
                    <span>{column.title}</span>
                  </div>
                  <span className="column-count">{columnJobs.length}</span>
                </div>

                <div className="kanban-column-body">
                  {columnJobs.length > 0 ? (
                    columnJobs.map(job => (
                      <div key={job._id} className="kanban-card">
                        <div className="kanban-card-header">
                          <span className="job-number">{job.jobCardNumber}</span>
                          <div className="card-actions-mini">
                            <button className="btn-icon-mini" onClick={() => openEdit(job)} title="Edit">
                              <Edit size={14} />
                            </button>
                            <button className="btn-icon-mini delete" onClick={() => deleteJob(job._id)} title="Delete">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="kanban-card-body">
                          <div className="card-info-item">
                            <Car size={16} />
                            <span className="info-text">{job.vehicleId?.registrationNumber || '-'}</span>
                          </div>

                          {job.technicianId && (
                            <div className="card-info-item">
                              <User size={16} />
                              <span className="info-text">
                                {`${job.technicianId.firstName || ''} ${job.technicianId.lastName || ''}`}
                              </span>
                            </div>
                          )}

                          <div className="card-info-item">
                            <DollarSign size={16} />
                            <span className="info-value">{formatLKR(job.laborCost || 0)}</span>
                          </div>

                          {job.notes && (
                            <div className="card-notes">
                              <FileText size={14} />
                              <span>{job.notes.substring(0, 50)}{job.notes.length > 50 ? '...' : ''}</span>
                            </div>
                          )}
                        </div>

                        <div className="kanban-card-footer">
                          <span className="card-date">
                            <Clock size={12} />
                            {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '-'}
                          </span>

                          {column.status !== 'COMPLETED' && (
                            <div className="status-actions">
                              {column.status === 'PENDING' && (
                                <button 
                                  className="btn-status-action start"
                                  onClick={() => updateStatus(job._id, 'IN_PROGRESS')}
                                  title="Start Job"
                                >
                                  <Play size={12} />
                                </button>
                              )}
                              {column.status === 'IN_PROGRESS' && (
                                <>
                                  <button 
                                    className="btn-status-action waiting"
                                    onClick={() => updateStatus(job._id, 'WAITING_PARTS')}
                                    title="Mark Waiting for Parts"
                                  >
                                    <Package size={12} />
                                  </button>
                                  <button 
                                    className="btn-status-action complete"
                                    onClick={() => updateStatus(job._id, 'COMPLETED')}
                                    title="Mark Completed"
                                  >
                                    <CheckCircle size={12} />
                                  </button>
                                </>
                              )}
                              {column.status === 'WAITING_PARTS' && (
                                <button 
                                  className="btn-status-action resume"
                                  onClick={() => updateStatus(job._id, 'IN_PROGRESS')}
                                  title="Resume Work"
                                >
                                  <Play size={12} />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="kanban-empty">
                      <Icon size={32} style={{ color: column.color, opacity: 0.3 }} />
                      <p>No jobs in {column.title.toLowerCase()}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="jobs-list-modern">
          {filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <div key={job._id} className="job-list-card">
                <div className="job-list-left">
                  <div className="job-list-status" style={{ background: `${getStatusColor(job.status)}20` }}>
                    {getStatusIcon(job.status)}
                  </div>
                  <div className="job-list-info">
                    <h4 className="job-list-number">{job.jobCardNumber}</h4>
                    <div className="job-list-details">
                      <span className="detail-item">
                        <Car size={14} />
                        {job.vehicleId?.registrationNumber || '-'}
                      </span>
                      {job.technicianId && (
                        <span className="detail-item">
                          <User size={14} />
                          {`${job.technicianId.firstName || ''} ${job.technicianId.lastName || ''}`}
                        </span>
                      )}
                      <span className="detail-item">
                        <Clock size={14} />
                        {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '-'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="job-list-right">
                  <div className="job-list-cost">{formatLKR(job.laborCost || 0)}</div>
                  <span 
                    className="job-list-status-badge" 
                    style={{ 
                      background: `${getStatusColor(job.status)}20`, 
                      color: getStatusColor(job.status) 
                    }}
                  >
                    {getStatusLabel(job.status)}
                  </span>
                  <div className="job-list-actions">
                    <button className="btn-icon-modern btn-edit" onClick={() => openEdit(job)}>
                      <Edit size={16} />
                    </button>
                    <button className="btn-icon-modern btn-delete" onClick={() => deleteJob(job._id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state-large">
              <Wrench size={64} />
              <h3>No job cards found</h3>
              <p>Create a new job card to get started</p>
              <button className="btn-modern btn-primary" onClick={openCreate}>
                <Plus size={20} />
                Create Job Card
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={modalOpen} title="Create New Job Card" onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="jobcard-form-modern">
          <div className="form-section-modern">
            <h4 className="form-section-title">Load from Booking (Optional)</h4>
            <div className="booking-load-group">
              <input 
                className="form-input-modern"
                placeholder="Enter booking number (e.g., W123)" 
                value={bookingNumber} 
                onChange={(e) => setBookingNumber(e.target.value)} 
              />
              <button 
                type="button" 
                className="btn-modern btn-secondary" 
                onClick={async () => {
                  if (!bookingNumber) {
                    await showInfo('Enter booking number', 'Booking Number Required');
                    return;
                  }
                  try {
                    setLoadingBooking(true);
                    const res = await api.get(`/service-bookings/number/${encodeURIComponent(bookingNumber)}`);
                    const b = res.data.data || res.data;
                    setForm(prev => ({
                      ...prev, 
                      bookingId: b._id, 
                      vehicleReg: b.vehicleId?.registrationNumber || '', 
                      laborCost: b.estimatedCost ?? ''
                    }));
                    await showSuccess('Booking loaded successfully!');
                  } catch (err) {
                    await showError(err.response?.data?.message || 'Booking not found');
                  } finally { 
                    setLoadingBooking(false); 
                  }
                }}
                disabled={loadingBooking}
              >
                {loadingBooking ? 'Loading...' : 'Load Booking'}
              </button>
            </div>
          </div>

          <div className="form-divider"></div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <Car size={18} />
              Vehicle Registration
            </label>
            <input 
              className="form-input-modern"
              placeholder="e.g., ABC-1234" 
              value={form.vehicleReg} 
              onChange={(e) => setForm({ ...form, vehicleReg: e.target.value })} 
              required
            />
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <DollarSign size={18} />
              Labor Cost (LKR)
            </label>
            <input 
              className="form-input-modern"
              type="number" 
              step="0.01" 
              placeholder="0.00"
              value={form.laborCost} 
              onChange={(e) => setForm({ ...form, laborCost: e.target.value })} 
              disabled={!!form.bookingId}
            />
            {form.bookingId && (
              <p className="form-hint">Loaded from booking estimate</p>
            )}
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <User size={18} />
              Assign Technician
            </label>
            <select 
              className="form-select-modern"
              value={form.technicianId} 
              onChange={(e) => setForm({ ...form, technicianId: e.target.value })}
            >
              <option value="">Select technician</option>
              {technicians.map(tech => (
                <option key={tech._id} value={tech._id}>
                  {tech.firstName} {tech.lastName} - {tech.specialty}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <FileText size={18} />
              Notes
            </label>
            <textarea 
              className="form-textarea-modern"
              placeholder="Add notes or special instructions..."
              rows={4}
              value={form.notes} 
              onChange={(e) => setForm({ ...form, notes: e.target.value })} 
            />
          </div>

          <div className="form-actions-modern">
            <button type="button" className="btn-modern btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-modern btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Job Card'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal open={editModalOpen} title="Edit Job Card" onClose={() => { setEditModalOpen(false); setEditingJob(null); }}>
        <form onSubmit={submitEdit} className="jobcard-form-modern">
          {editingJob && (
            <div className="edit-job-header">
              <h4>Job Card: {editingJob.jobCardNumber}</h4>
              <div className="edit-job-details">
                <span>
                  <Car size={14} />
                  {editingJob.vehicleId?.registrationNumber || '-'}
                </span>
                <span>
                  <Calendar size={14} />
                  {editingJob.createdAt ? new Date(editingJob.createdAt).toLocaleDateString() : '-'}
                </span>
              </div>
            </div>
          )}

          <div className="form-group-modern">
            <label className="form-label-modern">
              <User size={18} />
              Technician
            </label>
            <select 
              className="form-select-modern"
              value={editForm.technicianId} 
              onChange={(e) => setEditForm({ ...editForm, technicianId: e.target.value })}
            >
              <option value="">Select technician</option>
              {technicians.map(tech => (
                <option key={tech._id} value={tech._id}>
                  {tech.firstName} {tech.lastName} - {tech.specialty}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <DollarSign size={18} />
              Labor Cost (LKR)
            </label>
            <input 
              className="form-input-modern"
              type="number" 
              step="0.01" 
              value={editForm.laborCost} 
              onChange={(e) => setEditForm({ ...editForm, laborCost: e.target.value })} 
            />
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <Activity size={18} />
              Status
            </label>
            <select 
              className="form-select-modern"
              value={editForm.status} 
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING_PARTS">Waiting Parts</option>
              <option value="COMPLETED">Completed</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <FileText size={18} />
              Notes
            </label>
            <textarea 
              className="form-textarea-modern"
              rows={4}
              value={editForm.notes} 
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} 
            />
          </div>

          <div className="form-actions-modern">
            <button type="button" className="btn-modern btn-secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-modern btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobCards;
