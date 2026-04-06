import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import Modal from '../components/Modal';
import { validateCustomer } from '../utils/validators';
import { sanitizeNameInput, sanitizePhoneInput } from '../utils/formSanitizers';
import { showError, showSuccess, confirmAction } from '../utils/dialogs';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(()=>{
    const fetchCustomers = async ()=>{
      try{
        const res = await api.get('/customers');
        setCustomers(res.data.data || res.data);
      }catch(err){
        setCustomers([]);
      }
    };
    fetchCustomers();
  },[]);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', address:'' });

  const [modalOpen, setModalOpen] = useState(false);
  const openAdd = () => { setEditing(null); setForm({ firstName:'', lastName:'', email:'', phone:'', address:'' }); setModalOpen(true); };

  const openEdit = (c) => {
    setEditing(c._id);
    setForm({ firstName:c.firstName||'', lastName:c.lastName||'', email:c.email||'', phone:c.phone||'', address: c.address?.street || '' });
    setModalOpen(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    // Client-side validation
    const v = validateCustomer(form);
    if (!v.valid) { await showError(Object.values(v.errors)); return; }

    try{
      if (editing) {
        await api.put(`/customers/${editing}`, { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, address: { street: form.address } });
      } else {
        await api.post('/customers', { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, address: { street: form.address } });
      }
      // refresh
      const res = await api.get('/customers');
      setCustomers(res.data.data || res.data);
      setEditing(null);
      setForm({ firstName:'', lastName:'', email:'', phone:'', address:'' });
      setModalOpen(false);
      await showSuccess(editing ? 'Customer updated successfully!' : 'Customer created successfully!');
    }catch(err){ await showError(err); }
  };

  const removeCustomer = async (id) => {
    const confirmed = await confirmAction({ title: 'Delete Customer?', text: 'Delete this customer?', confirmButtonText: 'Delete' });
    if (!confirmed) return;
    try{ await api.delete(`/customers/${id}`); const res = await api.get('/customers'); setCustomers(res.data.data || res.data); await showSuccess('Customer deleted successfully!'); }catch(e){ await showError('Delete failed'); }
  };

  // Details modal for customer (vehicles + bookings)
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailData, setDetailData] = useState({ customer: null, vehicles: [], bookings: [] });

  const viewCustomer = async (c) => {
    try{
      const vehiclesRes = await api.get(`/vehicles/customer/${c._id}`);
      const bookingsRes = await api.get('/service-bookings?limit=1000');
      const allBookings = bookingsRes.data.data || bookingsRes.data || [];
      const customerBookings = allBookings.filter(b => b.customerId && b.customerId._id === c._id);
      setDetailData({ customer: c, vehicles: vehiclesRes.data.data || vehiclesRes.data || [], bookings: customerBookings });
      setDetailsOpen(true);
    }catch(err){ await showError('Failed to load customer details'); }
  };

  const filtered = customers.filter(c => {
    if (!query) return true;
    const q = query.toLowerCase();
    return `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) || (c.email||'').toLowerCase().includes(q) || (c.phone||'').includes(q);
  });

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}}>
      <h1>Customers</h1>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
        <input placeholder="Search customers" value={query} onChange={(e)=>setQuery(e.target.value)} />
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn" onClick={openAdd}>Add Customer</button>
        </div>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Customer' : 'Create Customer'} onClose={()=>setModalOpen(false)}>
        <form onSubmit={submitForm} style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
          <input placeholder="First name" value={form.firstName} onChange={(e)=>setForm({...form, firstName:sanitizeNameInput(e.target.value)})} />
          <input placeholder="Last name" value={form.lastName} onChange={(e)=>setForm({...form, lastName:sanitizeNameInput(e.target.value)})} />
          <input placeholder="Email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} />
          <input placeholder="Phone" value={form.phone} onChange={(e)=>setForm({...form, phone:sanitizePhoneInput(e.target.value)})} inputMode="numeric" maxLength={10} />
          <input placeholder="Address" value={form.address} onChange={(e)=>setForm({...form, address:e.target.value})} />
          <div style={{ width:'100%', display:'flex', justifyContent:'flex-end' }}>
            <button className="btn" type="submit">{editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Vehicles</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c=> (
              <tr key={c._id}>
                <td>{c.firstName} {c.lastName}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.vehiclesCount || 0}</td>
                <td style={{ display:'flex', gap:8 }}>
                  <button className="btn" style={{background:'transparent', color:'var(--primary)'}} onClick={()=>openEdit(c)}>Edit</button>
                  <button className="btn" style={{background:'transparent', color:'#06b6d4'}} onClick={()=>viewCustomer(c)}>View</button>
                  <button className="btn" style={{background:'transparent', color:'#dc2626'}} onClick={()=>removeCustomer(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={detailsOpen} title="Customer Details" onClose={()=>setDetailsOpen(false)}>
        {detailData.customer && (
          <div>
            <h3>{detailData.customer.firstName} {detailData.customer.lastName}</h3>
            <div style={{ color:'#64748b', marginBottom:12 }}>{detailData.customer.email} • {detailData.customer.phone}</div>
            <div style={{ marginBottom:12 }}>
              <h4>Vehicles</h4>
              <ul>
                {detailData.vehicles.map(v=> <li key={v._id}>{v.registrationNumber} — {v.make} {v.model} ({v.year})</li>)}
                {detailData.vehicles.length===0 && <li>No vehicles</li>}
              </ul>
            </div>
            <div>
              <h4>Bookings</h4>
              <table className="table">
                <thead><tr><th>Date</th><th>Vehicle</th><th>Service</th><th>Status</th></tr></thead>
                <tbody>
                  {detailData.bookings.map(b=> (
                    <tr key={b._id}><td>{new Date(b.bookingDate).toLocaleString()}</td><td>{b.vehicleId ? b.vehicleId.registrationNumber : '-'}</td><td>{b.serviceType}</td><td>{b.status}</td></tr>
                  ))}
                  {detailData.bookings.length===0 && <tr><td colSpan={4}>No bookings</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
};

export default Customers;
