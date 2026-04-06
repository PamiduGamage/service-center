import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { validateBooking } from '../utils/validators';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [selectedDateBookings, setSelectedDateBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await api.get('/service-bookings');
        setBookings(res.data.data || res.data || []);
      } catch (err) {
        setBookings([]);
      }
      setLoading(false);
    };
    fetch();
  }, []);


  const bookingsByDate = bookings.reduce((acc, b) => {
    const d = b.bookingDate ? new Date(b.bookingDate).toISOString().slice(0, 10) : 'unknown';
    acc[d] = acc[d] || [];
    acc[d].push(b);
    return acc;
  }, {});

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

  const buildCalendar = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const numDays = daysInMonth(year, month);
    const weeks = [];
    let week = new Array(firstDay).fill(null);
    for (let d = 1; d <= numDays; d++) {
      week.push(new Date(year, month, d));
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    if (week.length) {
      while (week.length < 7) week.push(null);
      weeks.push(week);
    }
    return weeks;
  };

  const onDateClick = (dt) => {
    if (!dt) return;
    const key = dt.toISOString().slice(0, 10);
    setSelectedDateBookings(bookingsByDate[key] || []);
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ customerId: '', vehicleId: '', bookingDate: '', serviceType: '', description: '', mileage: 0, estimatedCost: '' });
    const [customerName, setCustomerName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [vehicleResults, setVehicleResults] = useState([]);

  const [convertOpen, setConvertOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [assignForm, setAssignForm] = useState({ technicianId: '', notes: '' });
  const [previewBookingNumber, setPreviewBookingNumber] = useState('');
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const openCreate = () => {
    setForm({ customerId: '', vehicleId: '', bookingDate: '', serviceType: '', description: '', mileage: 0, estimatedCost: '' });
    setCustomerName('');
    setCustomerSearchResults([]);
    setVehicleResults([]);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({
      customerId: b.customerId?._id || b.customerId || '',
      vehicleId: b.vehicleId?._id || b.vehicleId || '',
      bookingDate: b.bookingDate ? new Date(b.bookingDate).toISOString().slice(0, 16) : '',
      serviceType: b.serviceType || '',
      description: b.description || '',
      mileage: b.mileage || 0,
      estimatedCost: b.estimatedCost || ''
    });
    setCustomerName(b.customerId ? `${b.customerId.firstName || ''} ${b.customerId.lastName || ''}` : '');
    setModalOpen(true);
  };

  const searchCustomers = async (q) => {
    if (!q || q.length < 2) { setCustomerSearchResults([]); return; }
    try { const res = await api.get(`/customers/search?query=${encodeURIComponent(q)}`); setCustomerSearchResults(res.data.data || res.data || []); } catch (e) { setCustomerSearchResults([]); }
  };

  const loadVehiclesForCustomer = async (customerId) => { try { const res = await api.get(`/vehicles/customer/${customerId}`); setVehicleResults(res.data.data || res.data || []); } catch (e) { setVehicleResults([]); } };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateBooking(form);
    if (!v.valid) { alert(Object.values(v.errors).join('\n')); return; }
    try {
      if (editingId) {
        await api.put(`/service-bookings/${editingId}`, form);
      } else {
        await api.post('/service-bookings', form);
      }
      const res = await api.get('/service-bookings');
      setBookings(res.data.data || res.data || []);
      setModalOpen(false);
      setEditingId(null);
    } catch (e) { alert(e.response?.data?.message || e.message); }
  };

  const generatePreview = () => { const num = 100 + Math.floor(Math.random() * 900); setPreviewBookingNumber(`W${num}`); };

  const confirmBooking = async (id) => {
    if (!window.confirm('Mark booking as CONFIRMED?')) return;
    try { await api.put(`/service-bookings/${id}`, { status: 'CONFIRMED' }); const res = await api.get('/service-bookings'); setBookings(res.data.data || res.data || []); alert('Booking confirmed'); } catch (e) { alert(e.response?.data?.message || e.message); }
  };

  const createJobCardFromBooking = async (booking, options = {}) => {
    if (!booking) return;
    if (!window.confirm('Create job card for this booking? This will mark booking as PROCESS and cannot be converted again.')) return;
    try {
      const payload = { bookingId: booking._id, vehicleId: booking.vehicleId?._id || booking.vehicleId, technicianId: options.technicianId || undefined, notes: options.notes || undefined };
      await api.post('/job-cards', payload);
      try { await api.put(`/service-bookings/${booking._id}`, { status: 'PROCESS' }); } catch (_) {}
      const res = await api.get('/service-bookings'); setBookings(res.data.data || res.data || []);
      setConvertOpen(false);
      alert('Job card created and booking marked as PROCESS');
    } catch (err) { alert(err.response?.data?.message || err.message); }
  };

  const badgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'CANCELLED': return 'status-cancelled';
      case 'COMPLETED': return 'status-completed';
      default: return 'status-pending';
    }
  };

  return (
    <div>
      <h1>Bookings</h1>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button className="btn" onClick={openCreate}>Create Booking</button>
      </div>

      <Modal open={modalOpen} title={editingId ? "Edit Booking" : "Create Booking"} onClose={() => setModalOpen(false)}>
        <form onSubmit={submit}>
          <div className="controls">
            <div>
              <label>Customer</label>
              <input
                placeholder="Search customer"
                value={form.customerId}
                onChange={async (e) => {
                  setForm({ ...form, customerId: e.target.value });
                  await searchCustomers(e.target.value);
                }}
                list="customer-list"
              />
              <datalist id="customer-list">
                {customerSearchResults.map(c => (
                  <option key={c._id} value={`${c.firstName} ${c.lastName}`}>{c.firstName} {c.lastName}</option>
                ))}
              </datalist>
              {customerSearchResults.length > 0 && (
                <div style={{ position:'absolute', background:'#fff', borderRadius:8, boxShadow:'0 8px 24px rgba(2,6,23,0.08)', maxHeight:200, overflow:'auto', zIndex:120 }}>
                  {customerSearchResults.map(c => (
                    <div key={c._id} style={{ padding:8, borderBottom:'1px solid #f1f5f9', cursor:'pointer' }}
                      onClick={async ()=>{
                        setForm({ ...form, customerId: c._id });
                        setCustomerName(`${c.firstName} ${c.lastName}`);
                        setCustomerSearchResults([]);
                        await loadVehiclesForCustomer(c._id);
                      }}>
                      {c.firstName} {c.lastName} — {c.phone}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Vehicle</label>
              <select value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}>
                <option value="">Select vehicle</option>
                {vehicleResults.map(v => (
                  <option key={v._id} value={v._id}>
                    {v.registrationNumber} — {v.make} {v.model}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Booking Date</label>
              <input
                type="datetime-local"
                value={form.bookingDate}
                onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
                style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Service Type</label>
              <input
                placeholder="Service type"
                value={form.serviceType}
                onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Mileage</label>
              <input
                type="number"
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}
              />
            </div>
            <div>
              <label style={{ fontWeight: 600 }}>Estimated Cost</label>
              <input
                type="number"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
                style={{ borderRadius: 8, padding: 8, border: '1px solid #cbd5e1', width: '100%' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn" onClick={() => setModalOpen(false)} style={{ background:'#e2e8f0', color:'#334155', borderRadius:8 }}>Cancel</button>
              <button className="btn" type="submit" style={{ background:'var(--primary)', color:'#fff', borderRadius:8 }}>{editingId ? 'Update' : 'Create'}</button>
            </div>
          </div>
        </form>
      </Modal>

      <div style={{ marginBottom: 12 }} className="tabs">
        <button className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
        <button className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveTab('upcoming')}>Upcoming</button>
        <button className={`tab ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>Completed</button>
      </div>

      {activeTab === 'dashboard' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ fontSize: 14, color: '#64748b' }}>Total Bookings</div>
            <div style={{ fontWeight: 800, fontSize: 24 }}>{bookings.length}</div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ fontSize: 14, color: '#64748b' }}>Upcoming</div>
            <div style={{ fontWeight: 800, fontSize: 24 }}>{bookings.filter(b => ['PENDING', 'CONFIRMED', 'PROCESS'].includes(b.status)).length}</div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ fontSize: 14, color: '#64748b' }}>Completed</div>
            <div style={{ fontWeight: 800, fontSize: 24 }}>{bookings.filter(b => b.status === 'COMPLETED').length}</div>
          </div>
        </div>
      )}

      {activeTab === 'upcoming' && (
        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 16 }}>
          <div>
            <div className="calendar">
              {buildCalendar(calendarMonth).map((week, wi) => (
                <div key={wi} className="calendar-week" style={{ display: 'flex' }}>
                  {week.map((dt, di) => (
                    <div key={di} className={`calendar-day ${dt ? (bookingsByDate[dt.toISOString().slice(0, 10)] ? 'has-booking' : '') : ''}`} style={{ flex: 1, padding: 8, border: '1px solid transparent', textAlign: 'center', cursor: dt ? 'pointer' : 'default' }} onClick={() => onDateClick(dt)}>
                      {dt ? dt.getDate() : ''}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 700 }}>Selected Day</div>
              {selectedDateBookings.length ? selectedDateBookings.map(sb => (
                <div key={sb._id} style={{ padding: 8, borderBottom: '1px solid #eef2ff' }}>{sb.bookingNumber} — {sb.customerId ? `${sb.customerId.firstName} ${sb.customerId.lastName}` : '-'} • {sb.status}</div>
              )) : <div style={{ color: '#94a3b8' }}>No bookings selected</div>}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 800, marginBottom: 8 }}>Upcoming Bookings</div>
            <div>
              {bookings.filter(b => ['PENDING', 'CONFIRMED', 'PROCESS'].includes(b.status)).map(bk => (
                <div key={bk._id} style={{ padding: 12, borderBottom: '1px solid #eef2ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{bk.bookingNumber}</div>
                    <div style={{ color: '#64748b' }}>{bk.customerId ? `${bk.customerId.firstName} ${bk.customerId.lastName}` : '-'} • {bk.bookingDate ? new Date(bk.bookingDate).toLocaleString() : ''}</div>
                    {bk.estimatedCost && <div style={{ color: '#059669', fontWeight: 600, marginTop: 4 }}>Est: {formatLKR(bk.estimatedCost)}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`status-badge ${badgeClass(bk.status)}`}>{bk.status}</span>
                    <button className="btn" onClick={() => openEdit(bk)} style={{ background: 'transparent', color: '#2563eb' }}>Edit</button>
                    <button className="btn" onClick={async () => { if (!window.confirm('Delete booking?')) return; try { await api.delete(`/service-bookings/${bk._id}`); const res = await api.get('/service-bookings'); setBookings(res.data.data || res.data || []); } catch (e) { alert(e.response?.data?.message || e.message); } }} style={{ background: 'transparent', color: '#dc2626' }}>Delete</button>
                    {bk.status === 'CONFIRMED' && <button className="btn" onClick={async () => { setSelectedBooking(bk); setConvertOpen(true); try { const res = await api.get('/users?role=TECHNICIAN'); setTechnicians(res.data.data || res.data || []); } catch (e) { setTechnicians([]); } }} style={{ background: 'transparent', color: 'var(--primary)' }}>Convert</button>}
                    {bk.status === 'PROCESS' && <span style={{ color: '#64748b' }}>Processing</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'completed' && (
        <div>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>Completed Bookings</div>
          {bookings.filter(b => b.status === 'COMPLETED').map(cb => (
            <div key={cb._id} style={{ padding: 12, borderBottom: '1px solid #eef2ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{cb.bookingNumber}</div>
                <div style={{ color: '#64748b' }}>{cb.customerId ? `${cb.customerId.firstName} ${cb.customerId.lastName}` : '-'} • {cb.bookingDate ? new Date(cb.bookingDate).toLocaleString() : ''}</div>
                {cb.estimatedCost && <div style={{ color: '#059669', fontWeight: 600, marginTop: 4 }}>Est: {formatLKR(cb.estimatedCost)}</div>}
              </div>
              <div>
                <span className={`status-badge ${badgeClass(cb.status)}`}>{cb.status}</span>
                <button className="btn" onClick={() => openEdit(cb)} style={{ background: 'transparent', color: '#2563eb', marginLeft: 8 }}>View</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={convertOpen} title="Convert Booking to Job Card" onClose={() => setConvertOpen(false)}>
        {selectedBooking ? (
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{selectedBooking.bookingNumber}</div>
              <div style={{ color: '#64748b', marginBottom: 8 }}>{selectedBooking.customerId ? `${selectedBooking.customerId.firstName} ${selectedBooking.customerId.lastName}` : ''}</div>
              <div>
                <label>Assign Technician</label>
                <select value={assignForm.technicianId} onChange={(e) => setAssignForm({ ...assignForm, technicianId: e.target.value })}>
                  <option value="">Select technician</option>
                  {technicians.map(t => (<option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>))}
                </select>
              </div>
              <div>
                <label>Notes</label>
                <textarea value={assignForm.notes} onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn" onClick={() => setConvertOpen(false)} style={{ marginRight: 8 }}>Cancel</button>
                <button className="btn" onClick={async () => { await createJobCardFromBooking(selectedBooking, assignForm); }}>Create Job Card</button>
              </div>
            </div>
            <div style={{ width: 260 }}>
              <div style={{ fontWeight: 700 }}>Booking Details</div>
              <div style={{ marginTop: 8 }}>{selectedBooking.serviceType}</div>
              <div style={{ color: '#64748b', marginTop: 8 }}>{selectedBooking.description}</div>
              {selectedBooking.estimatedCost && <div style={{ color: '#059669', fontWeight: 600, marginTop: 8 }}>Est: {formatLKR(selectedBooking.estimatedCost)}</div>}
            </div>
          </div>
        ) : <div>No booking selected</div>}
      </Modal>
    </div>
  );
};

export default Bookings;
