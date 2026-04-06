import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { validateVehicle } from '../utils/validators';
import { showError, showSuccess, confirmAction } from '../utils/dialogs';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ customerId:'', registrationNumber:'', make:'', model:'', year:'' });
  const [editing, setEditing] = useState(null);

  useEffect(()=>{
    const fetch = async ()=>{
      try{
        const res = await api.get('/vehicles');
        setVehicles(res.data.data || res.data);
      }catch(err){ setVehicles([]); }
    };
    fetch();
  },[]);

  const [modalOpen, setModalOpen] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    // client-side validation
    const v = validateVehicle(form);
    if (!v.valid) { await showError(Object.values(v.errors)); return; }
    try{
      if (editing) {
        await api.put(`/vehicles/${editing}`, form);
      } else {
        await api.post('/vehicles', form);
      }
      const res = await api.get('/vehicles');
      setVehicles(res.data.data || res.data);
      setForm({ customerId:'', registrationNumber:'', make:'', model:'', year:'' });
      setEditing(null);
      setModalOpen(false);
      await showSuccess(editing ? 'Vehicle updated successfully!' : 'Vehicle created successfully!');
    }catch(e){ await showError(e); }
  };

  // customer search for select-by-name
  const [customerResults, setCustomerResults] = useState([]);
  const searchCustomers = async (q) => {
    if (!q || q.length < 2) { setCustomerResults([]); return; }
    try{
      const res = await api.get(`/customers/search?query=${encodeURIComponent(q)}`);
      setCustomerResults(res.data.data || res.data || []);
    }catch(e){ setCustomerResults([]); }
  };

  const edit = (v) => { setEditing(v._id); setForm({ customerId: v.customerId?._id || '', registrationNumber: v.registrationNumber || '', make:v.make||'', model:v.model||'', year:v.year||'' }); setModalOpen(true); };

  const remove = async (id) => {
    const confirmed = await confirmAction({ title: 'Delete Vehicle?', text: 'Delete vehicle?', confirmButtonText: 'Delete' });
    if(!confirmed) return;
    try{
      await api.delete(`/vehicles/${id}`);
      const res = await api.get('/vehicles');
      setVehicles(res.data.data || res.data);
      await showSuccess('Vehicle deleted successfully!');
    }catch(e){ await showError('Delete failed'); }
  };

  return (
    <div>
      <h1>Vehicles</h1>
      <div style={{ marginBottom:12 }}>
        <div style={{ display:'flex', justifyContent:'flex-end' }}>
          <button className="btn" onClick={()=>{ setEditing(null); setForm({ customerId:'', registrationNumber:'', make:'', model:'', year:'' }); setModalOpen(true);}}>Add Vehicle</button>
        </div>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Vehicle' : 'Create Vehicle'} onClose={()=>setModalOpen(false)}>
        <form onSubmit={submit} style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ position:'relative' }}>
            <input placeholder="Search customer by name" value={form.customerIdName || ''} onChange={(e)=>{ setForm({...form, customerIdName: e.target.value, customerId: ''}); searchCustomers(e.target.value); }} />
            {customerResults.length > 0 && (
              <div style={{ position:'absolute', top:36, left:0, right:0, background:'#fff', borderRadius:8, boxShadow:'0 8px 24px rgba(2,6,23,0.08)', maxHeight:200, overflow:'auto', zIndex:120 }}>
                {customerResults.map(c=> (
                  <div key={c._id} style={{ padding:8, borderBottom:'1px solid #f1f5f9', cursor:'pointer' }} onClick={()=>{ setForm({...form, customerId: c._id, customerIdName: `${c.firstName} ${c.lastName}`}); setCustomerResults([]); }}>
                    {c.firstName} {c.lastName} — {c.phone}
                  </div>
                ))}
              </div>
            )}
          </div>
          <input placeholder="Registration" value={form.registrationNumber} onChange={(e)=>setForm({...form, registrationNumber:e.target.value})} />
          {/* Only one registration input should be present */}
          <input placeholder="Make" value={form.make} onChange={(e)=>setForm({...form, make:e.target.value})} />
          <input placeholder="Model" value={form.model} onChange={(e)=>setForm({...form, model:e.target.value})} />
          <input placeholder="Year" value={form.year} onChange={(e)=>setForm({...form, year:e.target.value})} />
          <div style={{ width:'100%', display:'flex', justifyContent:'flex-end' }}>
            <button className="btn" type="submit">{editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Registration</th>
              <th>Make</th>
              <th>Model</th>
              <th>Year</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v=> (
              <tr key={v._id}>
                <td>{v.registrationNumber}</td>
                <td>{v.make}</td>
                <td>{v.model}</td>
                <td>{v.year}</td>
                <td>{v.customerId ? `${v.customerId.firstName || ''} ${v.customerId.lastName || ''}` : '-'}</td>
                <td style={{ display:'flex', gap:8 }}>
                  <button className="btn" style={{background:'transparent', color:'var(--primary)'}} onClick={()=>edit(v)}>Edit</button>
                  <button className="btn" style={{background:'transparent', color:'#dc2626'}} onClick={()=>remove(v._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Vehicles;
