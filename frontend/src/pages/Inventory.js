import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { showError, showSuccess, confirmAction, promptInput } from '../utils/dialogs';

const Inventory = () => {
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState({ partCode:'', partName:'', unitPrice:0, quantity:0, reorderLevel:0 });
  const [editing, setEditing] = useState(null);

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  useEffect(()=>{
    const fetch = async ()=>{
      try{ const res = await api.get('/spare-parts'); setParts(res.data.data || res.data); }catch(e){ setParts([]); }
    };
    fetch();
  },[]);

  const submit = async (e) => {
    e.preventDefault();
    try{
      if (editing) { await api.put(`/spare-parts/${editing}`, form); }
      else { await api.post('/spare-parts', form); }
      const res = await api.get('/spare-parts'); setParts(res.data.data || res.data); setForm({ partCode:'', partName:'', unitPrice:0, quantity:0, reorderLevel:0 }); setEditing(null);
      await showSuccess(editing ? 'Part updated successfully!' : 'Part created successfully!');
    }catch(e){ await showError(e); }
  };

  const edit = (p) => { setEditing(p._id); setForm({ partCode:p.partCode||'', partName:p.partName||'', unitPrice:p.unitPrice||0, quantity:p.quantity||0, reorderLevel:p.reorderLevel||0 }); };

  const updateStock = async (id) => {
    const result = await promptInput({
      title: 'Update Stock',
      input: 'number',
      inputLabel: 'Enter new quantity',
      confirmButtonText: 'Update',
      inputValidator: (value) => {
        if (value === '' || Number.isNaN(Number(value))) return 'Please enter a valid quantity';
        return undefined;
      },
    });
    if (!result.isConfirmed) return;
    try{
      await api.put(`/spare-parts/${id}/update-stock`, { quantity: parseInt(result.value, 10) });
      const res = await api.get('/spare-parts');
      setParts(res.data.data || res.data);
      await showSuccess('Stock updated successfully!');
    }catch(e){ await showError('Update failed'); }
  };

  const remove = async (id) => {
    const confirmed = await confirmAction({ title: 'Delete Part?', text: 'Delete part?', confirmButtonText: 'Delete' });
    if(!confirmed) return;
    try{
      await api.delete(`/spare-parts/${id}`);
      const res = await api.get('/spare-parts');
      setParts(res.data.data || res.data);
      await showSuccess('Part deleted successfully!');
    }catch(e){ await showError('Delete failed'); }
  };

  return (
    <div>
      <h1>Inventory</h1>
      <div style={{ marginBottom:12 }}>
        <form onSubmit={submit} style={{ display:'flex', gap:8, alignItems:'center' }}>
          <input placeholder="Part Code" value={form.partCode} onChange={(e)=>setForm({...form, partCode:e.target.value})} />
          <input placeholder="Part Name" value={form.partName} onChange={(e)=>setForm({...form, partName:e.target.value})} />
          <input placeholder="Unit Price" type="number" value={form.unitPrice} onChange={(e)=>setForm({...form, unitPrice: parseFloat(e.target.value)})} />
          <input placeholder="Quantity" type="number" value={form.quantity} onChange={(e)=>setForm({...form, quantity: parseInt(e.target.value)})} />
          <input placeholder="Reorder Level" type="number" value={form.reorderLevel} onChange={(e)=>setForm({...form, reorderLevel: parseInt(e.target.value)})} />
          <button className="btn" type="submit">{editing ? 'Update' : 'Create'}</button>
        </form>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Part Code</th>
              <th>Name</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Reorder Level</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {parts.map(p=> (
              <tr key={p._id}>
                <td>{p.partCode}</td>
                <td>{p.partName}</td>
                <td>{formatLKR(p.unitPrice || 0)}</td>
                <td className={p.quantity <= p.reorderLevel ? 'low-stock' : ''}>{p.quantity}</td>
                <td>{p.reorderLevel}</td>
                <td style={{ display:'flex', gap:8 }}>
                  <button className="btn" style={{background:'transparent', color:'var(--primary)'}} onClick={()=>edit(p)}>Edit</button>
                  <button className="btn" style={{background:'transparent', color:'#f59e0b'}} onClick={()=>updateStock(p._id)}>Update Stock</button>
                  <button className="btn" style={{background:'transparent', color:'#dc2626'}} onClick={()=>remove(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
