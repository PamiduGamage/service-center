import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { UserPlus, Edit2, Trash2, Award, Briefcase } from 'lucide-react';
import { sanitizeNameInput, sanitizePhoneInput } from '../utils/formSanitizers';
import { showError, showSuccess, confirmAction } from '../utils/dialogs';

const Technicians = () => {
  const [technicians, setTechnicians] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialty: 'GENERAL',
    experience: 0,
    certifications: '',
    status: 'AVAILABLE'
  });

  const specialties = [
    { value: 'ENGINE', label: 'Engine Specialist' },
    { value: 'TRANSMISSION', label: 'Transmission' },
    { value: 'ELECTRICAL', label: 'Electrical Systems' },
    { value: 'BODYWORK', label: 'Bodywork & Paint' },
    { value: 'GENERAL', label: 'General Maintenance' }
  ];

  const statuses = [
    { value: 'AVAILABLE', label: 'Available', color: '#10b981' },
    { value: 'BUSY', label: 'Busy', color: '#f59e0b' },
    { value: 'ON_LEAVE', label: 'On Leave', color: '#64748b' }
  ];

  const formatApiError = (error, fallback = 'Unknown error') => {
    const messages = error?.response?.data?.errors?.map((item) => item.message).filter(Boolean);
    if (messages?.length) return messages.join('\n');
    return error?.response?.data?.message || error?.message || fallback;
  };

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const fetchTechnicians = async () => {
    try {
      console.log('Fetching technicians...');
      const res = await api.get('/technicians');
      console.log('API Response:', res.data);
      const techniciansList = res.data.data || res.data;
      console.log('Technicians List:', techniciansList);
      setTechnicians((Array.isArray(techniciansList) ? techniciansList : []).filter((tech) => tech?.isActive !== false));
    } catch (e) {
      console.error('Failed to fetch technicians:', e);
      await showError('Error fetching technicians: ' + formatApiError(e));
      setTechnicians([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('Submitting technician form...', form);
      const payload = {
        ...form,
        certifications: form.certifications ? form.certifications.split(',').map(c => c.trim()) : []
      };

      console.log('Payload:', payload);

      if (editing) {
        console.log(`Updating technician ${editing}...`);
        await api.put(`/technicians/${editing}`, payload);
        await showSuccess('Technician updated successfully!');
      } else {
        console.log('Creating new technician...');
        await api.post('/technicians', payload);
        await showSuccess('Technician created successfully!');
      }

      await fetchTechnicians();
      resetForm();
      setShowModal(false);
    } catch (e) {
      console.error('Failed to submit form:', e);
      const errorMsg = formatApiError(e);
      await showError(errorMsg);
    }
  };

  const handleEdit = (tech) => {
    setEditing(tech._id);
    setForm({
      firstName: tech.firstName || '',
      lastName: tech.lastName || '',
      email: tech.email || '',
      phone: tech.phone || '',
      specialty: tech.specialty || 'GENERAL',
      experience: tech.experience || 0,
      certifications: Array.isArray(tech.certifications) ? tech.certifications.join(', ') : '',
      status: tech.status || 'AVAILABLE'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const confirmed = await confirmAction({
      title: 'Delete Technician?',
      text: 'Are you sure you want to delete this technician?',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;
    try {
      console.log(`Deleting technician ${id}...`);
      await api.delete(`/technicians/${id}`);
      console.log('Technician deleted successfully');
      await showSuccess('Technician deleted successfully!');
      setTechnicians((prev) => prev.filter((tech) => tech._id !== id));
      await fetchTechnicians();
    } catch (e) {
      console.error('Failed to delete technician:', e);
      await showError('Failed to delete technician: ' + formatApiError(e));
    }
  };

  const resetForm = () => {
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      specialty: 'GENERAL',
      experience: 0,
      certifications: '',
      status: 'AVAILABLE'
    });
    setEditing(null);
  };

  const getStatusBadge = (status) => {
    let badgeClass = 'status-badge ';
    if (status === 'AVAILABLE') badgeClass += 'status-available';
    else if (status === 'BUSY') badgeClass += 'status-busy';
    else if (status === 'ON_LEAVE') badgeClass += 'status-on-leave';
    
    const statusObj = statuses.find(s => s.value === status);
    return (
      <span className={badgeClass}>
        {statusObj?.label || status}
      </span>
    );
  };

  const getSpecialtyLabel = (specialty) => {
    const spec = specialties.find(s => s.value === specialty);
    return spec?.label || specialty;
  };

  return (
    <div className="technicians-modern">
      <div className="technicians-header">
        <h1>Technicians</h1>
        <button 
          className="btn-add-technician" 
          onClick={() => { resetForm(); setShowModal(true); }}
        >
          <UserPlus size={20} />
          Add Technician
        </button>
      </div>

      <div className="technicians-table-container">
        <table className="technicians-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Specialty</th>
              <th>Experience</th>
              <th>Status</th>
              <th>Assigned Jobs</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {technicians.map(tech => (
              <tr key={tech._id}>
                <td className="name">{tech.firstName} {tech.lastName}</td>
                <td>{tech.email}</td>
                <td>{tech.phone}</td>
                <td>
                  <div className="specialty-badge">
                    <Briefcase size={16} />
                    {getSpecialtyLabel(tech.specialty)}
                  </div>
                </td>
                <td>
                  <div className="experience-badge">
                    <Award size={16} />
                    {tech.experience} years
                  </div>
                </td>
                <td>{getStatusBadge(tech.status)}</td>
                <td className="assigned-jobs">{tech.assignedJobs || 0}</td>
                <td>
                  <div className="technician-actions">
                    <button 
                      className="btn-action-tech edit"
                      onClick={() => handleEdit(tech)}
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      className="btn-action-tech delete"
                      onClick={() => handleDelete(tech._id)}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {technicians.length === 0 && (
          <div className="technicians-empty">
            <p>No technicians found. Add your first technician to get started!</p>
          </div>
        )}
      </div>

      {showModal && (
        <Modal onClose={() => { setShowModal(false); resetForm(); }}>
          <h2>{editing ? 'Edit Technician' : 'Add New Technician'}</h2>
          <form onSubmit={handleSubmit} className="technician-modal-form">
            <div className="form-row">
              <div className="form-group-tech">
                <label>First Name</label>
                <input
                  type="text"
                  placeholder="First Name"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: sanitizeNameInput(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group-tech">
                <label>Last Name</label>
                <input
                  type="text"
                  placeholder="Last Name"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: sanitizeNameInput(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group-tech">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group-tech">
                <label>Phone</label>
                <input
                  type="text"
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                  inputMode="numeric"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <div className="form-row-three">
              <div className="form-group-tech">
                <label>Specialty</label>
                <select
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  required
                >
                  {specialties.map(spec => (
                    <option key={spec.value} value={spec.value}>{spec.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group-tech">
                <label>Experience (years)</label>
                <input
                  type="number"
                  placeholder="Years of experience"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: parseInt(e.target.value) || 0 })}
                  min="0"
                  required
                />
              </div>
              <div className="form-group-tech">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {statuses.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group-tech">
              <label>Certifications (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. ASE Certified, Hybrid Specialist"
                value={form.certifications}
                onChange={(e) => setForm({ ...form, certifications: e.target.value })}
              />
            </div>

            <div className="form-actions-tech">
              <button 
                type="button" 
                className="btn-cancel-tech"
                onClick={() => { setShowModal(false); resetForm(); }}
              >
                Cancel
              </button>
              <button type="submit" className="btn-submit-tech">
                {editing ? 'Update' : 'Create'} Technician
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Technicians;
