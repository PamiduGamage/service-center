import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Calendar, Clock, User, Car, DollarSign, CheckCircle, XCircle, AlertCircle, ChevronRight, Filter, Search, Plus, Edit, Trash2, ArrowRight, MapPin, Phone, Wrench, FileText, TrendingUp, ChevronLeft } from 'lucide-react';
import { showError, showSuccess, confirmAction } from '../utils/dialogs';
import { validateBooking } from '../utils/validators';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [jobCardsByBookingId, setJobCardsByBookingId] = useState({});
  const [activeTab, setActiveTab] = useState('upcoming');
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDateBookings, setSelectedDateBookings] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ customerId: '', vehicleId: '', bookingDate: '', serviceType: '', description: '', mileage: '', estimatedCost: '' });
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [vehicleResults, setVehicleResults] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [assignForm, setAssignForm] = useState({ technicianId: '', notes: '' });
  const [customerName, setCustomerName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }).format(Number(v)); } catch (e) { return `LKR ${Number(v).toFixed(2)}`; }
  };

  const fetchBookings = async () => {
    try {
      const res = await api.get('/service-bookings');
      setBookings(res.data.data || res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchJobCards = async () => {
    try {
      const res = await api.get('/job-cards?limit=1000');
      const jobCards = res.data.data || res.data || [];
      const mapped = (Array.isArray(jobCards) ? jobCards : []).reduce((acc, jobCard) => {
        const bookingId = jobCard.bookingId?._id || jobCard.bookingId;
        if (bookingId) acc[String(bookingId)] = jobCard;
        return acc;
      }, {});
      setJobCardsByBookingId(mapped);
    } catch (e) {
      console.error(e);
      setJobCardsByBookingId({});
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchJobCards();
  }, []);

  const getAssignedTechnician = (bookingId) => {
    const jobCard = jobCardsByBookingId[String(bookingId)];
    if (!jobCard?.technicianId) return null;
    const firstName = jobCard.technicianId.firstName || '';
    const lastName = jobCard.technicianId.lastName || '';
    return `${firstName} ${lastName}`.trim() || null;
  };

  const searchCustomers = async (query) => {
    if (!query || query.length < 1) return setCustomerSearchResults([]);
    try {
      const res = await api.get('/customers');
      const all = res.data.data || res.data || [];
      const filtered = all.filter(c => `${c.firstName} ${c.lastName}`.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query));
      setCustomerSearchResults(filtered.slice(0, 8));
    } catch (e) {
      setCustomerSearchResults([]);
    }
  };

  const loadVehiclesForCustomer = async (customerId) => {
    try {
      const res = await api.get(`/vehicles?customerId=${customerId}`);
      const veh = res.data.data || res.data || [];
      setVehicleResults(veh);
    } catch (e) {
      setVehicleResults([]);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateBooking(form);
    if (!validation.valid) {
      await showError('Please fix the errors: ' + Object.values(validation.errors).join(', '));
      return;
    }
    
    try {
      if (editingId) {
        await api.put(`/service-bookings/${editingId}`, form);
      } else {
        await api.post('/service-bookings', form);
      }
      await fetchBookings();
      setModalOpen(false);
      setEditingId(null);
      setForm({ customerId: '', vehicleId: '', bookingDate: '', serviceType: '', description: '', mileage: '', estimatedCost: '' });
    } catch (e) {
      await showError(e);
    }
  };

  const openCreate = () => {
    setForm({ customerId: '', vehicleId: '', bookingDate: '', serviceType: '', description: '', mileage: '', estimatedCost: '' });
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (booking) => {
    setForm({
      customerId: booking.customerId._id,
      vehicleId: booking.vehicleId._id,
      bookingDate: booking.bookingDate ? new Date(booking.bookingDate).toISOString().slice(0, 16) : '',
      serviceType: booking.serviceType || '',
      description: booking.description || '',
      mileage: booking.mileage || '',
      estimatedCost: booking.estimatedCost || ''
    });
    setCustomerName(`${booking.customerId.firstName} ${booking.customerId.lastName}`);
    loadVehiclesForCustomer(booking.customerId._id);
    setEditingId(booking._id);
    setModalOpen(true);
  };

  const deleteBooking = async (id) => {
    const confirmed = await confirmAction({
      title: 'Delete Booking?',
      text: 'Delete booking?',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;
    try {
      await api.delete(`/service-bookings/${id}`);
      await fetchBookings();
    } catch (e) {
      await showError(e);
    }
  };

  const confirmBooking = async (booking) => {
    const confirmed = await confirmAction({
      title: 'Confirm Booking?',
      text: 'Confirm this booking and notify the customer by email?',
      confirmButtonText: 'Confirm',
    });
    if (!confirmed) return;
    try {
      await api.put(`/service-bookings/${booking._id}`, { status: 'CONFIRMED' });
      await fetchBookings();
      await showSuccess('Booking confirmed and customer notified via email.');
    } catch (e) {
      await showError(e);
    }
  };

  const createJobCardFromBooking = async (booking, assign) => {
    try {
      await api.post('/job-cards', { bookingId: booking._id, technicianId: assign.technicianId, notes: assign.notes });
      await api.put(`/service-bookings/${booking._id}`, { status: 'PROCESS' });
      await fetchBookings();
      await fetchJobCards();
      setConvertOpen(false);
      setSelectedBooking(null);
      setAssignForm({ technicianId: '', notes: '' });
      await showSuccess('Job card created');
    } catch (e) {
      await showError(e);
    }
  };

  const buildCalendar = (month) => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const weeks = [];
    let week = new Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      week.push(new Date(y, m, d));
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

  const bookingsByDate = {};
  bookings.forEach(b => {
    const dt = b.bookingDate ? new Date(b.bookingDate).toISOString().slice(0, 10) : null;
    if (dt) {
      if (!bookingsByDate[dt]) bookingsByDate[dt] = [];
      bookingsByDate[dt].push(b);
    }
  });

  const onDateClick = (dt) => {
    if (!dt) return;
    setSelectedDate(dt);
    const key = dt.toISOString().slice(0, 10);
    setSelectedDateBookings(bookingsByDate[key] || []);
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'PENDING': return <Clock className="booking-icon pending" />;
      case 'CONFIRMED': return <CheckCircle className="booking-icon confirmed" />;
      case 'PROCESS': return <Wrench className="booking-icon process" />;
      case 'CANCELLED': return <XCircle className="booking-icon cancelled" />;
      case 'COMPLETED': return <CheckCircle className="booking-icon completed" />;
      default: return <AlertCircle className="booking-icon" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return '#f59e0b';
      case 'CONFIRMED': return '#3b82f6';
      case 'PROCESS': return '#8b5cf6';
      case 'CANCELLED': return '#ef4444';
      case 'COMPLETED': return '#10b981';
      default: return '#64748b';
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        b.bookingNumber?.toLowerCase().includes(query) ||
        `${b.customerId?.firstName} ${b.customerId?.lastName}`.toLowerCase().includes(query) ||
        b.vehicleId?.registrationNumber?.toLowerCase().includes(query) ||
        b.serviceType?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'PENDING').length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    inProcess: bookings.filter(b => b.status === 'PROCESS').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
    revenue: bookings.filter(b => b.status === 'COMPLETED').reduce((sum, b) => sum + (b.estimatedCost || 0), 0)
  };

  return (
    <div className="bookings-modern">
      {/* Header */}
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">
            <Calendar className="page-icon" />
            Service Bookings
          </h1>
          <p className="page-subtitle">Manage appointments and schedule services</p>
        </div>
        <button className="btn-modern btn-primary" onClick={openCreate}>
          <Plus size={20} />
          New Booking
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid-modern">
        <div className="stat-card-modern stat-blue">
          <div className="stat-icon-wrapper">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Bookings</p>
            <h3 className="stat-value">{stats.total}</h3>
            <p className="stat-trend">
              <TrendingUp size={14} />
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
              <span>Awaiting confirmation</span>
            </p>
          </div>
        </div>

        <div className="stat-card-modern stat-purple">
          <div className="stat-icon-wrapper">
            <Wrench size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">In Progress</p>
            <h3 className="stat-value">{stats.inProcess}</h3>
            <p className="stat-trend">
              <FileText size={14} />
              <span>Active jobs</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-modern">
        <button 
          className={`tab-modern ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          <Clock size={18} />
          Upcoming
          <span className="tab-badge">{stats.pending + stats.confirmed}</span>
        </button>
        <button 
          className={`tab-modern ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <Calendar size={18} />
          Calendar View
        </button>
        <button 
          className={`tab-modern ${activeTab === 'completed' ? 'active' : ''}`}
          onClick={() => setActiveTab('completed')}
        >
          <CheckCircle size={18} />
          Completed
          <span className="tab-badge">{stats.completed}</span>
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className="filter-bar-modern">
        <div className="search-box-modern">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search bookings, customers, vehicles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group-modern">
          <Filter size={18} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select-modern">
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESS">In Process</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Content Tabs */}
      {activeTab === 'upcoming' && (
        <div className="bookings-grid-modern">
          {filteredBookings.filter(b => ['PENDING', 'CONFIRMED', 'PROCESS'].includes(b.status)).map(booking => (
            <div key={booking._id} className="booking-card-modern">
              <div className="booking-card-header">
                <div className="booking-number-badge">{booking.bookingNumber}</div>
                <div className="booking-status-badge" style={{ background: `${getStatusColor(booking.status)}20`, color: getStatusColor(booking.status) }}>
                  {getStatusIcon(booking.status)}
                  {booking.status}
                </div>
              </div>

              <div className="booking-card-body">
                <div className="booking-info-row">
                  <User size={18} />
                  <div>
                    <p className="info-label">Customer</p>
                    <p className="info-value">{booking.customerId ? `${booking.customerId.firstName} ${booking.customerId.lastName}` : '-'}</p>
                  </div>
                </div>

                <div className="booking-info-row">
                  <Car size={18} />
                  <div>
                    <p className="info-label">Vehicle</p>
                    <p className="info-value">{booking.vehicleId?.registrationNumber || '-'}</p>
                    {booking.vehicleId && (
                      <p className="info-sublabel">{booking.vehicleId.make} {booking.vehicleId.model}</p>
                    )}
                  </div>
                </div>

                <div className="booking-info-row">
                  <Clock size={18} />
                  <div>
                    <p className="info-label">Scheduled</p>
                    <p className="info-value">{booking.bookingDate ? new Date(booking.bookingDate).toLocaleString() : '-'}</p>
                  </div>
                </div>

                <div className="booking-info-row">
                  <Wrench size={18} />
                  <div>
                    <p className="info-label">Service Type</p>
                    <p className="info-value">{booking.serviceType || '-'}</p>
                  </div>
                </div>

                {getAssignedTechnician(booking._id) && (
                  <div className="booking-info-row">
                    <User size={18} />
                    <div>
                      <p className="info-label">Technician</p>
                      <p className="info-value">{getAssignedTechnician(booking._id)}</p>
                    </div>
                  </div>
                )}

                {booking.estimatedCost && (
                  <div className="booking-cost">
                    <DollarSign size={18} />
                    <span>Estimated Cost:</span>
                    <strong>{formatLKR(booking.estimatedCost)}</strong>
                  </div>
                )}
              </div>

              <div className="booking-card-footer">
                <button className="btn-icon-modern btn-edit" onClick={() => openEdit(booking)}>
                  <Edit size={16} />
                  Edit
                </button>
                <button className="btn-icon-modern btn-delete" onClick={() => deleteBooking(booking._id)}>
                  <Trash2 size={16} />
                  Delete
                </button>
                {booking.status === 'PENDING' && (
                  <button className="btn-icon-modern btn-confirm" onClick={() => confirmBooking(booking)}>
                    <CheckCircle size={16} />
                    Confirm
                  </button>
                )}
                {booking.status === 'CONFIRMED' && (
                  <button 
                    className="btn-icon-modern btn-convert" 
                    onClick={async () => { 
                      setSelectedBooking(booking); 
                      setConvertOpen(true); 
                      try { 
                        const res = await api.get('/technicians/available'); 
                        const technicianList = res.data.data || res.data || [];
                        if (Array.isArray(technicianList) && technicianList.length > 0) {
                          setTechnicians(technicianList); 
                        } else {
                          const fallbackRes = await api.get('/technicians');
                          const fallbackList = fallbackRes.data.data || fallbackRes.data || [];
                          const availableTechnicians = (Array.isArray(fallbackList) ? fallbackList : []).filter(
                            (tech) =>
                              tech?.isActive !== false &&
                              (!tech?.status || ['AVAILABLE', 'active', 'Active'].includes(tech.status))
                          );
                          setTechnicians(availableTechnicians); 
                        }
                      } catch (e) { 
                        setTechnicians([]); 
                      } 
                    }}
                  >
                    <ArrowRight size={16} />
                    Convert to Job
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="calendar-view-modern">
          <div className="calendar-sidebar">
            <div className="calendar-controls">
              <button className="btn-icon-modern" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}>
                <ChevronLeft size={20} />
              </button>
              <h3 className="calendar-month-title">
                {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <button className="btn-icon-modern" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}>
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="calendar-modern">
              <div className="calendar-weekdays">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="calendar-weekday">{day}</div>
                ))}
              </div>
              {buildCalendar(calendarMonth).map((week, wi) => (
                <div key={wi} className="calendar-week">
                  {week.map((dt, di) => {
                    const dateKey = dt?.toISOString().slice(0, 10);
                    const hasBookings = dt && bookingsByDate[dateKey];
                    const isSelected = selectedDate && dt && dt.toISOString().slice(0, 10) === selectedDate.toISOString().slice(0, 10);
                    const isToday = dt && dt.toDateString() === new Date().toDateString();
                    
                    return (
                      <div 
                        key={di} 
                        className={`calendar-day ${!dt ? 'empty' : ''} ${hasBookings ? 'has-bookings' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                        onClick={() => onDateClick(dt)}
                      >
                        {dt && (
                          <>
                            <span className="calendar-day-number">{dt.getDate()}</span>
                            {hasBookings && <span className="calendar-day-dot">{bookingsByDate[dateKey].length}</span>}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="calendar-details">
            <div className="calendar-details-header">
              <h3>
                {selectedDate ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Select a date'}
              </h3>
              {selectedDateBookings.length > 0 && (
                <span className="bookings-count-badge">{selectedDateBookings.length} booking{selectedDateBookings.length !== 1 ? 's' : ''}</span>
              )}
            </div>

            <div className="calendar-bookings-list">
              {selectedDateBookings.length > 0 ? (
                selectedDateBookings.map((booking, idx) => (
                  <div key={booking._id} className="calendar-booking-item">
                    <div className="timeline-indicator" style={{ background: getStatusColor(booking.status) }}>
                      <span className="timeline-number">{idx + 1}</span>
                    </div>
                    <div className="calendar-booking-content">
                      <div className="calendar-booking-header">
                        <span className="booking-number-small">{booking.bookingNumber}</span>
                        <span className="booking-time">{booking.bookingDate ? new Date(booking.bookingDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</span>
                      </div>
                      <p className="calendar-booking-customer">
                        <User size={14} />
                        {booking.customerId ? `${booking.customerId.firstName} ${booking.customerId.lastName}` : '-'}
                      </p>
                      <p className="calendar-booking-vehicle">
                        <Car size={14} />
                        {booking.vehicleId?.registrationNumber || '-'}
                      </p>
                      <p className="calendar-booking-service">
                        <Wrench size={14} />
                        {booking.serviceType || '-'}
                      </p>
                      {getAssignedTechnician(booking._id) && (
                        <p className="calendar-booking-service">
                          <User size={14} />
                          {getAssignedTechnician(booking._id)}
                        </p>
                      )}
                      <div className="calendar-booking-footer">
                        <span className="status-pill" style={{ background: `${getStatusColor(booking.status)}20`, color: getStatusColor(booking.status) }}>
                          {booking.status}
                        </span>
                        {booking.estimatedCost && (
                          <span className="cost-pill">{formatLKR(booking.estimatedCost)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Calendar size={48} />
                  <p>No bookings for this date</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'completed' && (
        <div className="bookings-grid-modern">
          {filteredBookings.filter(b => b.status === 'COMPLETED').map(booking => (
            <div key={booking._id} className="booking-card-modern completed">
              <div className="booking-card-header">
                <div className="booking-number-badge">{booking.bookingNumber}</div>
                <div className="booking-status-badge completed">
                  <CheckCircle size={16} />
                  COMPLETED
                </div>
              </div>

              <div className="booking-card-body">
                <div className="booking-info-row">
                  <User size={18} />
                  <div>
                    <p className="info-label">Customer</p>
                    <p className="info-value">{booking.customerId ? `${booking.customerId.firstName} ${booking.customerId.lastName}` : '-'}</p>
                  </div>
                </div>

                <div className="booking-info-row">
                  <Car size={18} />
                  <div>
                    <p className="info-label">Vehicle</p>
                    <p className="info-value">{booking.vehicleId?.registrationNumber || '-'}</p>
                  </div>
                </div>

                <div className="booking-info-row">
                  <Clock size={18} />
                  <div>
                    <p className="info-label">Completed</p>
                    <p className="info-value">{booking.updatedAt ? new Date(booking.updatedAt).toLocaleString() : '-'}</p>
                  </div>
                </div>

                {getAssignedTechnician(booking._id) && (
                  <div className="booking-info-row">
                    <User size={18} />
                    <div>
                      <p className="info-label">Technician</p>
                      <p className="info-value">{getAssignedTechnician(booking._id)}</p>
                    </div>
                  </div>
                )}

                {booking.estimatedCost && (
                  <div className="booking-cost">
                    <DollarSign size={18} />
                    <span>Final Cost:</span>
                    <strong>{formatLKR(booking.estimatedCost)}</strong>
                  </div>
                )}
              </div>

              <div className="booking-card-footer">
                <button className="btn-icon-modern btn-view" onClick={() => openEdit(booking)}>
                  <FileText size={16} />
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} title={editingId ? "Edit Booking" : "Create New Booking"} onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="booking-form-modern">
          <div className="form-group-modern" style={{ position: 'relative', zIndex: 100 }}>
            <label className="form-label-modern">
              <User size={18} />
              Customer
            </label>
            <input
              className="form-input-modern"
              placeholder="Search customer by name or phone"
              value={customerName || form.customerId}
              onChange={async (e) => {
                setCustomerName(e.target.value);
                setForm({ ...form, customerId: e.target.value });
                await searchCustomers(e.target.value);
              }}
              autoComplete="off"
            />
            {customerSearchResults.length > 0 && (
              <div className="search-dropdown-modern">
                {customerSearchResults.map(c => (
                  <div 
                    key={c._id} 
                    className="search-result-item"
                    onClick={async () => {
                      setForm({ ...form, customerId: c._id });
                      setCustomerName(`${c.firstName} ${c.lastName}`);
                      setCustomerSearchResults([]);
                      await loadVehiclesForCustomer(c._id);
                    }}
                  >
                    <div>
                      <p className="result-name">{c.firstName} {c.lastName}</p>
                      <p className="result-detail">
                        <Phone size={12} />
                        {c.phone}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <Car size={18} />
              Vehicle
            </label>
            <select 
              className="form-select-modern" 
              value={form.vehicleId} 
              onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
            >
              <option value="">Select vehicle</option>
              {vehicleResults.map(v => (
                <option key={v._id} value={v._id}>
                  {v.registrationNumber} — {v.make} {v.model}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row-modern">
            <div className="form-group-modern">
              <label className="form-label-modern">
                <Clock size={18} />
                Booking Date & Time
              </label>
              <input
                type="datetime-local"
                className="form-input-modern"
                value={form.bookingDate}
                onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern">
                <DollarSign size={18} />
                Estimated Cost (LKR)
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input-modern"
                placeholder="0.00"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <Wrench size={18} />
              Service Type
            </label>
            <input
              className="form-input-modern"
              placeholder="e.g., Full Service, Oil Change, Repair"
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
            />
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <MapPin size={18} />
              Mileage
            </label>
            <input
              type="number"
              className="form-input-modern"
              placeholder="Current vehicle mileage"
              value={form.mileage}
              onChange={(e) => setForm({ ...form, mileage: e.target.value })}
            />
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern">
              <FileText size={18} />
              Description
            </label>
            <textarea
              className="form-textarea-modern"
              placeholder="Additional notes or requirements..."
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-actions-modern">
            <button type="button" className="btn-modern btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-modern btn-primary">
              {editingId ? 'Update Booking' : 'Create Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Convert to Job Card Modal */}
      <Modal open={convertOpen} title="Convert to Job Card" onClose={() => setConvertOpen(false)}>
        {selectedBooking && (
          <div className="convert-modal-modern">
            <div className="booking-summary-card">
              <h4>Booking Details</h4>
              <div className="summary-item">
                <span className="summary-label">Booking #:</span>
                <span className="summary-value">{selectedBooking.bookingNumber}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Customer:</span>
                <span className="summary-value">
                  {selectedBooking.customerId ? `${selectedBooking.customerId.firstName} ${selectedBooking.customerId.lastName}` : '-'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Vehicle:</span>
                <span className="summary-value">{selectedBooking.vehicleId?.registrationNumber || '-'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Service:</span>
                <span className="summary-value">{selectedBooking.serviceType || '-'}</span>
              </div>
              {selectedBooking.estimatedCost && (
                <div className="summary-item">
                  <span className="summary-label">Estimated Cost:</span>
                  <span className="summary-value cost">{formatLKR(selectedBooking.estimatedCost)}</span>
                </div>
              )}
            </div>

            <form className="convert-form-modern" onSubmit={(e) => { e.preventDefault(); createJobCardFromBooking(selectedBooking, assignForm); }}>
              <div className="form-group-modern">
                <label className="form-label-modern">
                  <User size={18} />
                  Assign Technician
                </label>
                <select 
                  className="form-select-modern" 
                  value={assignForm.technicianId} 
                  onChange={(e) => setAssignForm({ ...assignForm, technicianId: e.target.value })}
                >
                  <option value="">Select technician</option>
                  {technicians.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.firstName} {t.lastName} - {t.specialty}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group-modern">
                <label className="form-label-modern">
                  <FileText size={18} />
                  Job Card Notes
                </label>
                <textarea 
                  className="form-textarea-modern"
                  placeholder="Add notes for the technician..."
                  rows={4}
                  value={assignForm.notes} 
                  onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                />
              </div>

              <div className="form-actions-modern">
                <button type="button" className="btn-modern btn-secondary" onClick={() => setConvertOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-modern btn-primary">
                  <ArrowRight size={18} />
                  Create Job Card
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Bookings;
