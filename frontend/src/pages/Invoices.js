import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { FileText, Plus, Search, DollarSign, Calendar, User, Car, Wrench, AlertCircle, CheckCircle, Printer, Mail, X } from 'lucide-react';
import { showError, showSuccess, confirmAction, promptInput, showInfo } from '../utils/dialogs';
import { validateInvoice } from '../utils/validators';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ jobCardId: '', taxRate: 10, discount: 0, dueDate: '', notes: '', parts: [] });
  const [jobData, setJobData] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [vehicleData, setVehicleData] = useState(null);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [partQuery, setPartQuery] = useState('');
  const [partSearchResults, setPartSearchResults] = useState([]);
  const [previewTotals, setPreviewTotals] = useState({ partsTotal: 0, subtotal: 0, taxAmount: 0, total: 0 });
  const [search, setSearch] = useState('');
  const [loadingJob, setLoadingJob] = useState(false);

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  // Fetch all invoices on load
  useEffect(() => {
    fetchInvoices();
  }, []);

  // Auto-load job data when jobCardId changes
  useEffect(() => {
    if (form.jobCardId && form.jobCardId.length > 3) {
      loadJobData(form.jobCardId);
    } else {
      setJobData(null);
      setCustomerData(null);
      setVehicleData(null);
    }
  }, [form.jobCardId]);

  // Compute preview totals
  useEffect(() => {
    const partsTotal = (form.parts || []).reduce((s, p) => s + ((p.unitPrice || 0) * (p.quantityUsed || 0)), 0);
    const labor = (jobData && jobData.laborCost) ? Number(jobData.laborCost) : 0;
    const subtotal = labor + partsTotal;
    const taxAmount = (subtotal * (form.taxRate || 0)) / 100;
    const total = subtotal + taxAmount - (form.discount || 0);
    setPreviewTotals({ partsTotal, subtotal, taxAmount, total });
  }, [form, jobData]);

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data.data || res.data || []);
    } catch (e) {
      console.error('Failed to fetch invoices:', e);
      setInvoices([]);
    }
  };

  const loadJobData = async (jobCardId) => {
    setLoadingJob(true);
    try {
      console.log('Loading job card:', jobCardId);
      const res = await api.get(`/job-cards/${jobCardId}`);
      const job = res.data.data || res.data;
      console.log('Job data loaded:', job);
      
      setJobData(job);

      // Load customer data from booking
      try {
        if (job.bookingId) {
          const bookingId = job.bookingId._id || job.bookingId;
          const bookingRes = await api.get(`/service-bookings/${bookingId}`);
          const booking = bookingRes.data.data || bookingRes.data;
          if (booking.customerId) {
            setCustomerData(booking.customerId);
          }
        }
      } catch (e) {
        console.error('Failed to load customer:', e);
        if (job.bookingId?.customerId) {
          setCustomerData(job.bookingId.customerId);
        }
      }

      // Load vehicle data
      try {
        if (job.vehicleId) {
          const vehicleId = job.vehicleId._id || job.vehicleId;
          const vehicleRes = await api.get(`/vehicles/${vehicleId}`);
          const vehicle = vehicleRes.data.data || vehicleRes.data;
          setVehicleData(vehicle);
        }
      } catch (e) {
        console.error('Failed to load vehicle:', e);
        if (job.vehicleId) {
          setVehicleData(job.vehicleId);
        }
      }
    } catch (e) {
      console.error('Failed to load job card:', e);
      await showError('Job card not found: ' + (e.response?.data?.message || e.message));
      setJobData(null);
      setCustomerData(null);
      setVehicleData(null);
    } finally {
      setLoadingJob(false);
    }
  };
  

  const openCreate = () => {
    setForm({ jobCardId: '', taxRate: 10, discount: 0, dueDate: '', notes: '', parts: [] });
    setJobData(null);
    setCustomerData(null);
    setVehicleData(null);
    setActiveInvoice(null);
    setPartQuery('');
    setPartSearchResults([]);
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const searchParts = async (q) => {
    setPartQuery(q);
    if (!q || q.length < 1) {
      setPartSearchResults([]);
      return;
    }
    try {
      const res = await api.get(`/spare-parts/search?query=${encodeURIComponent(q)}`);
      setPartSearchResults(res.data.data || res.data || []);
    } catch (e) {
      console.error('Part search failed:', e);
      setPartSearchResults([]);
    }
  };

  const addPartToForm = (part) => {
    const existing = form.parts.find(p => p.partId === part._id);
    if (existing) {
      setForm({
        ...form,
        parts: form.parts.map(p =>
          p.partId === part._id ? { ...p, quantityUsed: p.quantityUsed + 1 } : p
        ),
      });
    } else {
      setForm({
        ...form,
        parts: [...form.parts, {
          partId: part._id,
          quantityUsed: 1,
          partName: part.partName,
          unitPrice: part.unitPrice || 0,
        }],
      });
    }
    setPartQuery('');
    setPartSearchResults([]);
  };

  const updatePartQty = (partId, qty) => {
    setForm({
      ...form,
      parts: form.parts.map(p =>
        p.partId === partId ? { ...p, quantityUsed: Number(qty) } : p
      ),
    });
  };

  const removePart = (partId) => {
    setForm({
      ...form,
      parts: form.parts.filter(p => p.partId !== partId),
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.jobCardId) {
      await showInfo('Job card is required', 'Missing Job Card');
      return;
    }
    
    // Validate form
    const validation = validateInvoice(form);
    if (!validation.valid) {
      await showError('Please fix the errors: ' + Object.values(validation.errors).join(', '));
      return;
    }
    
    try {
      console.log('Creating invoice with form:', form);
      const payload = {
        ...form,
        parts: form.parts.map(p => ({ partId: p.partId, quantityUsed: p.quantityUsed })),
      };
      if (form._invoiceId) {
        await api.put(`/invoices/${form._invoiceId}`, payload);
      } else {
        await api.post('/invoices', payload);
      }
      const res = await api.get('/invoices');
      setInvoices(res.data.data || res.data);
      setModalOpen(false);
      await showSuccess(form._invoiceId ? 'Invoice updated' : 'Invoice created successfully!');
    } catch (e) {
      console.error('Invoice creation failed:', e);
      await showError(e);
    }
  };

  const finalizeInvoice = async (id) => {
    const confirmed = await confirmAction({
      title: 'Finalize Invoice?',
      text: 'Finalize (issue) this invoice?',
      confirmButtonText: 'Finalize',
    });
    if (!confirmed) return;
    try {
      await api.put(`/invoices/${id}/finalize`);
      const res = await api.get('/invoices');
      setInvoices(res.data.data || res.data);
      await showSuccess('Invoice finalized');
    } catch (e) {
      await showError(e);
    }
  };

  const sendInvoiceAction = async (id, defaultEmail) => {
    const result = await promptInput({
      title: 'Send Invoice',
      input: 'email',
      inputLabel: 'Recipient email',
      inputValue: defaultEmail || '',
      inputPlaceholder: 'Leave empty to use customer email',
      confirmButtonText: 'Send',
    });
    if (!result.isConfirmed) return;
    try {
      await api.post(`/invoices/${id}/send`, { email: result.value || '' });
      await showSuccess('Invoice sent successfully!');
    } catch (e) {
      await showError(e);
    }
  };

  const printInvoice = async (id) => {
    try {
      const res = await api.get(`/invoices/${id}`);
      const inv = res.data.data || res.data;
      let job = null;
      try {
        const jobId = inv.jobCardId?._id || inv.jobCardId;
        if (jobId) {
          const jr = await api.get(`/job-cards/${jobId}`);
          job = jr.data.data || jr.data;
        }
      } catch (_) {}

      const html = `
        <html>
        <head>
          <title>Invoice ${inv.invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
            .invoice-header { margin-bottom: 30px; }
            h1 { margin: 0; color: #1f2937; font-size: 28px; }
            .invoice-date { color: #6b7280; font-size: 14px; margin-top: 4px; }
            .invoice-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .meta-item { border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; }
            .meta-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
            .meta-value { font-weight: 600; color: #1f2937; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background-color: #f3f4f6; color: #1f2937; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
            td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
            tr:last-child td { border-bottom: none; }
            .total-section { margin-top: 30px; text-align: right; }
            .total-row { display: flex; justify-content: flex-end; gap: 40px; margin: 8px 0; }
            .total-amount { font-weight: 600; min-width: 120px; text-align: right; }
            .final-total { font-size: 18px; font-weight: 700; color: #1f2937; border-top: 2px solid #e5e7eb; padding-top: 12px; }
          </style>
        </head>
        <body>
          <div class="invoice-header">
            <h1>Invoice</h1>
            <div class="invoice-date">${inv.invoiceNumber} • ${new Date(inv.invoiceDate).toLocaleDateString()}</div>
          </div>

          <div class="invoice-meta">
            <div>
              <div class="meta-item">
                <div class="meta-label">Customer</div>
                <div class="meta-value">${inv.customerId ? `${inv.customerId.firstName || ''} ${inv.customerId.lastName || ''}` : '-'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Email</div>
                <div class="meta-value">${inv.customerId?.email || '-'}</div>
              </div>
            </div>
            <div>
              <div class="meta-item">
                <div class="meta-label">Vehicle</div>
                <div class="meta-value">${inv.vehicleId ? inv.vehicleId.registrationNumber : '-'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Due Date</div>
                <div class="meta-value">${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '-'}</div>
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Qty</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Labor</td>
                <td style="text-align: right;">1</td>
                <td style="text-align: right;">LKR ${(inv.laborCost || 0).toFixed(2)}</td>
                <td style="text-align: right;">LKR ${(inv.laborCost || 0).toFixed(2)}</td>
              </tr>
              ${
                job && job.partsUsed && job.partsUsed.length
                  ? job.partsUsed
                      .map(
                        p =>
                          `<tr>
                        <td>${p.partId?.partName || p.partId || 'Part'}</td>
                        <td style="text-align: right;">${p.quantityUsed || 1}</td>
                        <td style="text-align: right;">LKR ${(p.unitPrice || 0).toFixed(2)}</td>
                        <td style="text-align: right;">LKR ${((p.unitPrice || 0) * (p.quantityUsed || 1)).toFixed(2)}</td>
                      </tr>`
                      )
                      .join('')
                  : ''
              }
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-row">
              <div>Subtotal</div>
              <div class="total-amount">LKR ${(inv.subtotal || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div>Tax (${inv.taxRate || 0}%)</div>
              <div class="total-amount">LKR ${(inv.taxAmount || 0).toFixed(2)}</div>
            </div>
            <div class="total-row">
              <div>Discount</div>
              <div class="total-amount">-LKR ${(inv.discount || 0).toFixed(2)}</div>
            </div>
            <div class="total-row final-total">
              <div>Total Amount</div>
              <div class="total-amount">LKR ${(inv.totalAmount || 0).toFixed(2)}</div>
            </div>
          </div>

          ${inv.notes ? `<div style="margin-top: 30px; padding: 15px; background-color: #f3f4f6; border-radius: 4px;"><strong>Notes:</strong> ${inv.notes}</div>` : ''}
        </body>
        </html>
      `;

      const w = window.open('', '_blank');
      w.document.write(html);
      w.document.close();
      w.focus();
      w.print();
    } catch (e) {
      await showError(e);
    }
  };

  const deleteInvoice = async (id) => {
    const confirmed = await confirmAction({
      title: 'Delete Invoice?',
      text: 'Delete this invoice? This action cannot be undone.',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;
    try {
      await api.delete(`/invoices/${id}`);
      const res = await api.get('/invoices');
      setInvoices(res.data.data || res.data);
      setModalOpen(false);
      setActiveInvoice(null);
      await showSuccess('Invoice deleted');
    } catch (e) {
      await showError(e);
    }
  };

  return (
    <div className="invoices-modern">
      {/* Header Section */}
      <div className="invoices-header">
        <div>
          <h1>
            <FileText size={32} /> Invoices
          </h1>
          <p>Manage and generate professional invoices</p>
        </div>
        <button className="btn-create-invoice" onClick={openCreate}>
          <Plus size={20} /> Generate Invoice
        </button>
      </div>

      {/* Invoices Modal */}
      <Modal open={modalOpen} title={activeInvoice ? `Invoice ${activeInvoice.invoiceNumber}` : 'New Invoice'} onClose={() => setModalOpen(false)} size="invoice">
              {activeInvoice && activeInvoice.finalized ? (
                // Readonly View
                <div className="invoice-readonly">
                  <div className="invoice-form-grid">
                    {/* Left Column - Details */}
                    <div className="form-left-column">
                      {/* Auto-loaded Data */}
                      <div className="auto-loaded-data">
                        <h3>Customer Details</h3>
                        {activeInvoice.customerId ? (
                          <div className="auto-detail-box">
                            <div className="detail-row">
                              <span className="detail-label">
                                <User size={16} />
                                Name
                              </span>
                              <span className="detail-value">
                                {activeInvoice.customerId.firstName} {activeInvoice.customerId.lastName}
                              </span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Email</span>
                              <span className="detail-value">{activeInvoice.customerId.email || '-'}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Phone</span>
                              <span className="detail-value">{activeInvoice.customerId.phone || '-'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="auto-detail-box empty-state">
                            <AlertCircle size={20} />
                            No customer data
                          </div>
                        )}

                        <h3>Vehicle Details</h3>
                        {activeInvoice.vehicleId ? (
                          <div className="auto-detail-box">
                            <div className="detail-row">
                              <span className="detail-label">
                                <Car size={16} />
                                Registration
                              </span>
                              <span className="detail-value">{activeInvoice.vehicleId.registrationNumber}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Model</span>
                              <span className="detail-value">{activeInvoice.vehicleId.model || '-'}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Year</span>
                              <span className="detail-value">{activeInvoice.vehicleId.year || '-'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="auto-detail-box empty-state">
                            <AlertCircle size={20} />
                            No vehicle data
                          </div>
                        )}
                      </div>

                      {/* Invoice Items */}
                      <div className="invoice-items-section">
                        <h3>Items</h3>
                        <table className="invoice-items-table">
                          <thead>
                            <tr>
                              <th>Description</th>
                              <th style={{ width: '80px', textAlign: 'right' }}>Qty</th>
                              <th style={{ width: '100px', textAlign: 'right' }}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="item-row">
                              <td>Labor</td>
                              <td style={{ textAlign: 'right' }}>1</td>
                              <td style={{ textAlign: 'right' }}>{formatLKR(activeInvoice.laborCost || 0)}</td>
                            </tr>
                            {activeInvoice.parts &&
                              activeInvoice.parts.map((part, idx) => (
                                <tr key={idx} className="item-row">
                                  <td>{part.partName || part.description}</td>
                                  <td style={{ textAlign: 'right' }}>{part.quantityUsed || 1}</td>
                                  <td style={{ textAlign: 'right' }}>
                                    {formatLKR((part.unitPrice || 0) * (part.quantityUsed || 1))}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Right Column - Preview & Actions */}
                    <div className="form-right-column">
                      {/* Totals Box */}
                      <div className="invoice-preview-section">
                        <h3>Invoice Summary</h3>
                        <div className="totals-box">
                          <div className="total-row">
                            <span>Subtotal</span>
                            <span>{formatLKR(activeInvoice.subtotal || 0)}</span>
                          </div>
                          <div className="total-row">
                            <span>Tax ({activeInvoice.taxRate || 0}%)</span>
                            <span>{formatLKR(activeInvoice.taxAmount || 0)}</span>
                          </div>
                          <div className="total-row">
                            <span>Discount</span>
                            <span>-{formatLKR(activeInvoice.discount || 0)}</span>
                          </div>
                          <div className="total-row final-total">
                            <span>Total</span>
                            <span>{formatLKR(activeInvoice.totalAmount || 0)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="invoice-actions-section">
                        <button
                          className="action-btn print-btn"
                          onClick={() => printInvoice(activeInvoice._id)}
                        >
                          <Printer size={18} />
                          Print
                        </button>
                        <button
                          className="action-btn submit-btn"
                          onClick={() =>
                            sendInvoiceAction(
                              activeInvoice._id,
                              activeInvoice.customerId?.email
                            )
                          }
                        >
                          <Mail size={18} />
                          Send
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => deleteInvoice(activeInvoice._id)}
                        >
                          Delete
                        </button>
                        <button
                          className="action-btn close-btn"
                          onClick={() => setModalOpen(false)}
                        >
                          <X size={18} />
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // Edit View
                <form onSubmit={submit} className="invoice-form">
                  <div className="invoice-form-grid">
                    {/* Left Column */}
                    <div className="form-left-column">
                      {/* Job Selection */}
                      <div className="form-section">
                        <h3>Select Job Card</h3>
                        <div className="form-group">
                          <label>Job Card ID*</label>
                          <input
                            type="text"
                            name="jobCardId"
                            placeholder="Enter job card ID..."
                            value={form.jobCardId}
                            onChange={handleChange}
                            required
                          />
                          {loadingJob && <div className="loading-spinner"></div>}
                        </div>
                      </div>

                      {/* Auto-loaded Data Display */}
                      {jobData && (
                        <div className="auto-loaded-data">
                          <h3>Loaded Details</h3>

                          {/* Customer Details */}
                          {customerData && (
                            <>
                              <h4>
                                <User size={16} /> Customer
                              </h4>
                              <div className="auto-detail-box">
                                <div className="detail-row">
                                  <span className="detail-label">Name</span>
                                  <span className="detail-value">
                                    {customerData.firstName} {customerData.lastName}
                                  </span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Email</span>
                                  <span className="detail-value">{customerData.email || '-'}</span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Phone</span>
                                  <span className="detail-value">{customerData.phone || '-'}</span>
                                </div>
                              </div>
                            </>
                          )}

                          {/* Vehicle Details */}
                          {vehicleData && (
                            <>
                              <h4>
                                <Car size={16} /> Vehicle
                              </h4>
                              <div className="auto-detail-box">
                                <div className="detail-row">
                                  <span className="detail-label">Reg. Number</span>
                                  <span className="detail-value">{vehicleData.registrationNumber}</span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Model</span>
                                  <span className="detail-value">{vehicleData.model || '-'}</span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Year</span>
                                  <span className="detail-value">{vehicleData.year || '-'}</span>
                                </div>
                              </div>
                            </>
                          )}

                          {/* Job Details */}
                          {jobData && (
                            <>
                              <h4>
                                <Wrench size={16} /> Job Details
                              </h4>
                              <div className="auto-detail-box">
                                <div className="detail-row">
                                  <span className="detail-label">Job Number</span>
                                  <span className="detail-value">
                                    {jobData.jobCardNumber || jobData._id?.slice(-8) || '-'}
                                  </span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Status</span>
                                  <span className="detail-value">
                                    <span className="status-pill">{jobData.status || 'pending'}</span>
                                  </span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Labor Cost</span>
                                  <span className="detail-value">
                                    {formatLKR(jobData.laborCost || 0)}
                                  </span>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* Parts Search & Selection */}
                      <div className="form-section">
                        <h3>Add Spare Parts</h3>
                        <div className="form-group">
                          <div style={{ position: 'relative' }}>
                            <input
                              type="text"
                              placeholder="Search parts..."
                              value={partQuery}
                              onChange={e => searchParts(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '0.75rem 1rem 0.75rem 2.5rem',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                              }}
                            />
                            <Search
                              size={18}
                              style={{
                                position: 'absolute',
                                left: '0.75rem',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#9ca3af',
                                pointerEvents: 'none',
                              }}
                            />
                          </div>
                          {partSearchResults.length > 0 && (
                            <div className="parts-dropdown">
                              {partSearchResults.map(part => (
                                <div key={part._id} className="part-item-dropdown">
                                  <div className="part-info">
                                    <strong>{part.partName}</strong>
                                    <small>{part.partCode}</small>
                                  </div>
                                  <div className="part-price">{formatLKR(part.unitPrice || 0)}</div>
                                  <button
                                    type="button"
                                    className="part-add-btn"
                                    onClick={() => addPartToForm(part)}
                                  >
                                    <Plus size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected Parts List */}
                      {form.parts.length > 0 && (
                        <div className="form-section">
                          <h3>Selected Parts ({form.parts.length})</h3>
                          <div className="selected-parts-list">
                            {form.parts.map(part => (
                              <div key={part.partId} className="selected-part-item">
                                <div className="part-info">
                                  <strong>{part.partName}</strong>
                                  <small>{formatLKR(part.unitPrice || 0)}</small>
                                </div>
                                <div className="part-controls">
                                  <input
                                    type="number"
                                    min="0"
                                    max="999"
                                    value={part.quantityUsed}
                                    onChange={e => updatePartQty(part.partId, e.target.value)}
                                    className="qty-input"
                                  />
                                  <div className="part-total">
                                    {formatLKR((part.unitPrice || 0) * (part.quantityUsed || 0))}
                                  </div>
                                  <button
                                    type="button"
                                    className="remove-btn"
                                    onClick={() => removePart(part.partId)}
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Column - Preview & Settings */}
                    <div className="form-right-column">
                      {/* Invoice Preview */}
                      <div className="invoice-preview-section">
                        <h3>Invoice Preview</h3>
                        <div className="totals-box">
                          <div className="total-row">
                            <span>Labor</span>
                            <span>{formatLKR(jobData?.laborCost || 0)}</span>
                          </div>
                          <div className="total-row">
                            <span>Parts</span>
                            <span>{formatLKR(previewTotals.partsTotal)}</span>
                          </div>
                          <div className="total-row">
                            <span>Subtotal</span>
                            <span>{formatLKR(previewTotals.subtotal)}</span>
                          </div>
                          <div className="total-row">
                            <span>Tax ({form.taxRate}%)</span>
                            <span>{formatLKR(previewTotals.taxAmount)}</span>
                          </div>
                          <div className="total-row">
                            <span>Discount</span>
                            <span>-{formatLKR(form.discount)}</span>
                          </div>
                          <div className="total-row final-total">
                            <span>Total</span>
                            <span>{formatLKR(previewTotals.total)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Invoice Settings */}
                      <div className="form-section">
                        <h3>Settings</h3>
                        <div className="form-group">
                          <label>Tax Rate (%)</label>
                          <input
                            type="number"
                            name="taxRate"
                            min="0"
                            max="100"
                            value={form.taxRate}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="form-group">
                          <label>Discount</label>
                          <input
                            type="number"
                            name="discount"
                            min="0"
                            value={form.discount}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="form-group">
                          <label>Due Date</label>
                          <input
                            type="date"
                            name="dueDate"
                            value={form.dueDate}
                            onChange={handleChange}
                            min={new Date().toISOString().slice(0, 10)}
                          />
                        </div>
                        <div className="form-group">
                          <label>Notes</label>
                          <textarea
                            name="notes"
                            placeholder="Add any notes..."
                            value={form.notes}
                            onChange={handleChange}
                            rows="3"
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="invoice-actions-section">
                        {activeInvoice && !activeInvoice.finalized && (
                          <>
                            <button
                              type="button"
                              className="action-btn finalize-btn"
                              onClick={() => finalizeInvoice(activeInvoice._id)}
                            >
                              <CheckCircle size={18} />
                              Finalize
                            </button>
                            <button
                              type="button"
                              className="action-btn delete-btn"
                              onClick={() => deleteInvoice(activeInvoice._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        <button type="submit" className="action-btn submit-btn">
                          <DollarSign size={18} />
                          {activeInvoice ? 'Update' : 'Create Invoice'}
                        </button>
                        <button
                          type="button"
                          className="action-btn cancel-btn"
                          onClick={() => setModalOpen(false)}
                        >
                          <X size={18} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              )}
      </Modal>

      {/* Invoices List Section */}
      <div className="invoices-list-section">
        <div className="invoices-list-header">
          <h2>{invoices.length} Invoice{invoices.length !== 1 ? 's' : ''}</h2>
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by invoice number or customer..."
              value={search || ''}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="empty-invoices">
            <FileText size={48} />
            <h3>No invoices yet</h3>
            <p>Create your first invoice to get started</p>
            <button className="btn-create-invoice" onClick={openCreate}>
              <Plus size={18} /> Create Invoice
            </button>
          </div>
        ) : (
          <div className="invoices-list">
            {invoices
              .filter(inv => {
                if (!search) return true;
                const s = search.toLowerCase();
                const cust = inv.customerId
                  ? `${inv.customerId.firstName || ''} ${inv.customerId.lastName || ''}`.toLowerCase()
                  : '';
                return (
                  (inv.invoiceNumber || '').toLowerCase().includes(s) || cust.includes(s)
                );
              })
              .map(inv => (
                <div key={inv._id} className="invoice-card">
                  <div className="invoice-card-header">
                    <div className="invoice-number-badge">{inv.invoiceNumber}</div>
                    <div className="invoice-status">
                      {inv.finalized ? (
                        <span className="status-badge status-finalized">
                          <CheckCircle size={14} /> Finalized
                        </span>
                      ) : (
                        <span className="status-badge status-draft">
                          <AlertCircle size={14} /> Draft
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="invoice-card-body">
                    <div className="invoice-detail">
                      <span className="detail-label">Customer</span>
                      <span className="detail-val">
                        {inv.customerId
                          ? `${inv.customerId.firstName || ''} ${inv.customerId.lastName || ''}`
                          : '-'}
                      </span>
                    </div>
                    <div className="invoice-detail">
                      <span className="detail-label">Vehicle</span>
                      <span className="detail-val">
                        {inv.vehicleId ? inv.vehicleId.registrationNumber : '-'}
                      </span>
                    </div>
                    <div className="invoice-detail">
                      <span className="detail-label">Date</span>
                      <span className="detail-val">
                        {inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString() : '-'}
                      </span>
                    </div>
                  </div>

                  <div className="invoice-card-footer">
                    <div className="invoice-amount">{formatLKR(inv.totalAmount)}</div>
                    <div className="invoice-actions">
                      <button
                        className="invoice-btn-small invoice-btn-open"
                        onClick={() => {
                          setActiveInvoice(inv);
                          setForm(prev => ({
                            ...prev,
                            jobCardId: inv.jobCardId?._id || inv.jobCardId,
                            _invoiceId: inv._id,
                          }));
                          setJobData(inv.jobCardId || null);
                          setModalOpen(true);
                        }}
                      >
                        Open
                      </button>
                      <button
                        className="invoice-btn-small invoice-btn-print"
                        onClick={() => printInvoice(inv._id)}
                      >
                        <Printer size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Invoices;
