import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import api from '../services/api';

const JobCards = () => {
  const [jobs, setJobs] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ bookingId:'', vehicleReg:'', technicianId:'', notes:'', laborCost: '' });
  const [bookingNumber, setBookingNumber] = useState('');
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState('PENDING');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({ technicianId:'', laborCost:'', notes:'', status:'' });
  
  useEffect(()=>{
    fetchJobs();
    fetchTechnicians();
  },[]);

  const fetchJobs = async ()=>{
    try{ const res = await api.get('/job-cards'); setJobs(res.data.data || res.data); }catch(e){ setJobs([]); }
  };

  const fetchTechnicians = async ()=>{
    try{ const res = await api.get('/technicians?activeOnly=true'); setTechnicians(res.data.data || res.data); }catch(e){ setTechnicians([]); }
  };

  

  const openCreate = () => { setForm({ bookingId:'', vehicleReg:'', technicianId:'', notes:'', laborCost: '' }); setBookingNumber(''); setModalOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.vehicleReg || form.vehicleReg.trim().length === 0) { alert('Vehicle registration is required'); return; }
    try {
      setCreating(true);
      const payload = {
        bookingId: form.bookingId || undefined,
        vehicleRegNumber: form.vehicleReg,
        technicianId: form.technicianId || undefined,
        notes: form.notes || undefined,
        laborCost: form.laborCost !== '' ? Number(form.laborCost) : undefined,
      };
      await api.post('/job-cards', payload);
      await fetchJobs();
      setModalOpen(false);
    } catch (e) { alert(e.response?.data?.message || e.message); } finally { setCreating(false); }
  };

  const markDone = async (id) => {
    if (!window.confirm('Mark job as COMPLETED?')) return;
    try{ await api.put(`/job-cards/${id}`, { status: 'COMPLETED' }); await fetchJobs(); }catch(e){ alert(e.response?.data?.message || e.message); }
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setEditForm({
      technicianId: job.technicianId?._id || '',
      laborCost: job.laborCost || '',
      notes: job.notes || '',
      status: job.status || '',
    });
    setEditModalOpen(true);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editingJob) return;
    try{
      const payload = {
        technicianId: editForm.technicianId || undefined,
        laborCost: editForm.laborCost !== '' ? Number(editForm.laborCost) : undefined,
        notes: editForm.notes || undefined,
        status: editForm.status || undefined,
      };
      await api.put(`/job-cards/${editingJob._id}`, payload);
      await fetchJobs();
      setEditModalOpen(false);
      setEditingJob(null);
    }catch(e){ alert(e.response?.data?.message || e.message); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete job card? This cannot be undone.')) return;
    try{ await api.delete(`/job-cards/${id}`); await fetchJobs(); }catch(e){ alert(e.response?.data?.message || e.message); }
  };

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  return (
    <>
      <div>
      <h1>Job Cards</h1>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:12 }}>
        <button className="btn" onClick={openCreate}>Create Job Card</button>
      </div>

      <Modal open={modalOpen} title="Create Job Card" onClose={()=>setModalOpen(false)}>
        <form onSubmit={submit} style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', width:'100%' }}>
            <input placeholder="Booking Number (e.g. W123)" value={bookingNumber} onChange={(e)=>setBookingNumber(e.target.value)} />
            <button type="button" className="btn" onClick={async ()=>{
              if (!bookingNumber) return alert('Enter booking number');
              try{
                setLoadingBooking(true);
                const res = await api.get(`/service-bookings/number/${encodeURIComponent(bookingNumber)}`);
                const b = res.data.data || res.data;
                setForm(prev => ({...prev, bookingId: b._id, vehicleReg: b.vehicleId?.registrationNumber || '', laborCost: b.estimatedCost ?? ''}));
                alert('Booking loaded');
              }catch(err){
                alert(err.response?.data?.message || 'Booking not found');
              }finally{ setLoadingBooking(false); }
            }}>{loadingBooking ? 'Loading...' : 'Load'}</button>
          </div>
          <input placeholder="Booking ID (optional)" value={form.bookingId} onChange={(e)=>setForm({...form, bookingId:e.target.value})} />
          <input placeholder="Vehicle Registration (e.g. ABC123)" value={form.vehicleReg} onChange={(e)=>setForm({...form, vehicleReg:e.target.value})} />
          <input placeholder="Labor Cost (LKR)" type="number" step="0.01" value={form.laborCost} onChange={(e)=>setForm({...form, laborCost: e.target.value})} disabled={!!form.bookingId} />
          {form.bookingId && <div style={{ color:'#64748b', fontSize:12 }}>Loaded from booking estimate</div>}
          <select value={form.technicianId} onChange={(e)=>setForm({...form, technicianId:e.target.value})}>
            <option value="">Select Technician (optional)</option>
            {technicians.map(tech => (
              <option key={tech._id} value={tech._id}>
                {tech.firstName} {tech.lastName} - {tech.specialty}
              </option>
            ))}
          </select>
          <input placeholder="Notes" value={form.notes} onChange={(e)=>setForm({...form, notes:e.target.value})} />
          <div style={{ width:'100%', display:'flex', justifyContent:'flex-end' }}>
            <button className="btn" type="submit">{creating ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <div style={{ display:'flex', gap:8, marginBottom:12 }}>
        <button className={`btn ${filter==='ALL' ? 'active' : ''}`} onClick={()=>setFilter('ALL')}>All</button>
        <button className={`btn ${filter==='PENDING' ? 'active' : ''}`} onClick={()=>setFilter('PENDING')}>Pending</button>
        <button className={`btn ${filter==='IN_PROGRESS' ? 'active' : ''}`} onClick={()=>setFilter('IN_PROGRESS')}>In Progress</button>
        <button className={`btn ${filter==='WAITING_PARTS' ? 'active' : ''}`} onClick={()=>setFilter('WAITING_PARTS')}>Waiting Parts</button>
        <button className={`btn ${filter==='COMPLETED' ? 'active' : ''}`} onClick={()=>setFilter('COMPLETED')}>Completed</button>
      </div>

      {filter !== 'COMPLETED' ? (
        <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap:12 }}>
          {(jobs.filter(j=> filter==='ALL' ? true : j.status===filter)).map(j=> (
            <div key={j._id} className="card">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontWeight:800 }}>{j.jobCardNumber}</div>
                  <div style={{ color:'#64748b' }}>{j.createdAt ? new Date(j.createdAt).toLocaleString() : ''}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:18, fontWeight:800 }}>{j.vehicleId ? j.vehicleId.registrationNumber : '-'}</div>
                  <div style={{ color:'#64748b' }}>{j.technicianId ? `${j.technicianId.firstName || ''} ${j.technicianId.lastName || ''}` : '-'}</div>
                </div>
              </div>
              <hr style={{ margin:'12px 0' }} />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ color:'#64748b' }}>{j.status}</div>
                <div>
                  <div style={{ fontWeight:700 }}>{formatLKR(j.laborCost || 0)}</div>
                  <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:8 }}>
                    <button className="btn" onClick={()=>openEdit(j)} style={{ background:'transparent', color:'#2563eb' }}>Edit</button>
                    <button className="btn" onClick={()=>deleteJob(j._id)} style={{ background:'transparent', color:'#dc2626' }}>Delete</button>
                    {j.status !== 'COMPLETED' && j.status !== 'CLOSED' && (
                      <button className="btn" onClick={()=>markDone(j._id)} style={{ background:'transparent', color:'#059669' }}>Mark Done</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Job #</th>
                <th>Date</th>
                <th>Vehicle</th>
                <th>Technician</th>
                <th>Labor</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.filter(j=> j.status === 'COMPLETED').map(j => (
                <tr key={j._id}>
                  <td style={{ fontFamily:'monospace' }}>{j.jobCardNumber}</td>
                  <td>{j.completedAt || j.completionDate || j.updatedAt ? new Date(j.completionDate || j.updatedAt || j.createdAt).toLocaleString() : ''}</td>
                  <td>{j.vehicleId ? j.vehicleId.registrationNumber : '-'}</td>
                  <td>{j.technicianId ? `${j.technicianId.firstName || ''} ${j.technicianId.lastName || ''}` : '-'}</td>
                  <td>{formatLKR(j.laborCost || 0)}</td>
                  <td>{j.status}</td>
                  <td>
                    <div style={{ display:'flex', gap:8 }}>
                      <button className="btn" onClick={()=>openEdit(j)} style={{ background:'transparent', color:'#2563eb' }}>Edit</button>
                      <button className="btn" onClick={()=>deleteJob(j._id)} style={{ background:'transparent', color:'#dc2626' }}>Delete</button>
                      
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>

      <Modal open={editModalOpen} title="Edit Job Card" onClose={()=>{ setEditModalOpen(false); setEditingJob(null); }}>
      <form onSubmit={submitEdit} style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        <select value={editForm.technicianId} onChange={(e)=>setEditForm({...editForm, technicianId: e.target.value})}>
          <option value="">Select Technician</option>
          {technicians.map(tech => (
            <option key={tech._id} value={tech._id}>
              {tech.firstName} {tech.lastName} - {tech.specialty}
            </option>
          ))}
        </select>
        <input placeholder="Labor Cost (LKR)" type="number" step="0.01" value={editForm.laborCost} onChange={(e)=>setEditForm({...editForm, laborCost: e.target.value})} />
        <input placeholder="Notes" value={editForm.notes} onChange={(e)=>setEditForm({...editForm, notes: e.target.value})} />
        <select value={editForm.status} onChange={(e)=>setEditForm({...editForm, status: e.target.value})}>
          <option value="PENDING">PENDING</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="WAITING_PARTS">WAITING_PARTS</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CLOSED">CLOSED</option>
        </select>
        <div style={{ width:'100%', display:'flex', justifyContent:'flex-end' }}>
          <button className="btn" type="submit">Save</button>
        </div>
      </form>
      </Modal>
    </>
  );
};

export default JobCards;
