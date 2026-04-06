import React, { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { DollarSign, Calendar, AlertTriangle, CheckCircle, TrendingUp, Users, Car, Package, Clock, Wrench } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({ revenue: 0, bookings: 0, lowStock: 0, completed: 0, customers: 0, vehicles: 0 });
  const [chartData, setChartData] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatLKR = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-';
    try { 
      return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(Number(v)); 
    } catch (e) { 
      return `LKR ${Number(v).toFixed(0)}`; 
    }
  };

  const formatShortLKR = (value) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value;
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      const [invoicesRes, bookingsRes, spareRes, jobCardsRes, customersRes, vehiclesRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/service-bookings'),
        api.get('/spare-parts'),
        api.get('/job-cards'),
        api.get('/customers').catch(() => ({ data: { data: [] } })),
        api.get('/vehicles').catch(() => ({ data: { data: [] } }))
      ]);

      const invoices = invoicesRes.data.data || [];
      const bookings = bookingsRes.data.data || [];
      const spareParts = spareRes.data.data || [];
      const jobCards = jobCardsRes.data.data || [];
      const customers = customersRes.data.data || [];
      const vehicles = vehiclesRes.data.data || [];

      // Calculate stats
      const totalRevenue = invoices.reduce((s, i) => s + (i.totalAmount || 0), 0);
      const completedJobs = jobCards.filter(j => j.status === 'CLOSED' || j.status === 'COMPLETED').length;
      const lowStockItems = spareParts.filter(p => p.quantity <= p.reorderLevel).length;

      setStats({
        revenue: totalRevenue,
        bookings: bookings.length,
        lowStock: lowStockItems,
        completed: completedJobs,
        customers: customers.length,
        vehicles: vehicles.length
      });

      // Get recent bookings (last 5)
      const sortedBookings = [...bookings]
        .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate))
        .slice(0, 5);
      setRecentBookings(sortedBookings);

      // Get pending/in-progress jobs
      const pending = jobCards
        .filter(j => j.status === 'PENDING' || j.status === 'IN_PROGRESS')
        .slice(0, 5);
      setPendingJobs(pending);

      // Build revenue trend chart (last 6 months from invoices)
      const now = new Date();
      const monthlyData = Array.from({ length: 6 }).map((_, i) => {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
        const monthName = monthDate.toLocaleString('default', { month: 'short' });
        const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

        const monthInvoices = invoices.filter(inv => {
          const invDate = new Date(inv.invoiceDate || inv.createdAt);
          return invDate >= monthStart && invDate <= monthEnd;
        });

        const monthRevenue = monthInvoices.reduce((s, inv) => s + (inv.totalAmount || 0), 0);
        const monthJobs = jobCards.filter(j => {
          const jobDate = new Date(j.completionDate || j.createdAt);
          return jobDate >= monthStart && jobDate <= monthEnd && (j.status === 'CLOSED' || j.status === 'COMPLETED');
        }).length;

        return {
          name: monthName,
          revenue: monthRevenue,
          jobs: monthJobs
        };
      });

      setChartData(monthlyData);
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: '#f59e0b',
      CONFIRMED: '#0284c7',
      IN_PROGRESS: '#0284c7',
      COMPLETED: '#10b981',
      CLOSED: '#10b981',
      CANCELLED: '#ef4444',
      WAITING_PARTS: '#f59e0b'
    };
    return colors[status] || '#64748b';
  };

  return (
    <div className="dashboard-modern">
      {/* Header Section */}
      <div className="dashboard-header">
        <div>
          <h1>
            <TrendingUp size={32} /> Dashboard
          </h1>
          <p>Welcome back! Here's what's happening with your service center today.</p>
        </div>
        <button className="refresh-btn" onClick={fetchDashboardData}>
          <Clock size={18} />
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loader-spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      ) : (
        <>
          {/* Stats Cards Grid */}
          <div className="stats-grid-dashboard">
            <StatCard 
              title="Total Revenue" 
              value={formatLKR(stats.revenue)} 
              icon={<DollarSign />} 
              color="rgba(2, 132, 199, 0.12)"
            />
            <StatCard 
              title="Total Bookings" 
              value={stats.bookings} 
              icon={<Calendar />}
              color="rgba(16, 185, 129, 0.12)"
            />
            <StatCard 
              title="Low Stock Items" 
              value={stats.lowStock} 
              icon={<AlertTriangle />} 
              color="rgba(239, 68, 68, 0.12)"
            />
            <StatCard 
              title="Completed Jobs" 
              value={stats.completed} 
              icon={<CheckCircle />}
              color="rgba(139, 92, 246, 0.12)"
            />
            <StatCard 
              title="Total Customers" 
              value={stats.customers} 
              icon={<Users />}
              color="rgba(245, 158, 11, 0.12)"
            />
            <StatCard 
              title="Total Vehicles" 
              value={stats.vehicles} 
              icon={<Car />}
              color="rgba(236, 72, 153, 0.12)"
            />
          </div>

          {/* Revenue Chart */}
          <div className="dashboard-card chart-card">
            <div className="card-header-dash">
              <div>
                <h3>
                  <TrendingUp size={20} />
                  Revenue Trend (Last 6 Months)
                </h3>
                <p>Monthly revenue and completed jobs overview</p>
              </div>
              <div className="chart-legend">
                <span className="legend-item revenue">
                  <span className="legend-dot"></span>
                  Revenue
                </span>
                <span className="legend-item jobs">
                  <span className="legend-dot"></span>
                  Jobs
                </span>
              </div>
            </div>
            <div className="chart-container-dash">
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                  />
                  <YAxis 
                    yAxisId="left"
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                    tickFormatter={(val) => formatShortLKR(val)}
                  />
                  <YAxis 
                    yAxisId="right"
                    orientation="right"
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                  />
                  <Tooltip 
                    formatter={(val, name) => {
                      if (name === 'revenue') return [formatLKR(val), 'Revenue'];
                      return [val, 'Jobs'];
                    }}
                    contentStyle={{ 
                      background: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Area 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#0284c7" 
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="jobs" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#10b981' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Two Column Layout - Recent Activity */}
          <div className="dashboard-two-col">
            {/* Recent Bookings */}
            <div className="dashboard-card">
              <div className="card-header-dash">
                <h3>
                  <Calendar size={20} />
                  Recent Bookings
                </h3>
                <p>Latest service appointments</p>
              </div>
              {recentBookings.length > 0 ? (
                <div className="bookings-list">
                  {recentBookings.map((booking) => (
                    <div key={booking._id} className="booking-item">
                      <div className="booking-info">
                        <strong>{booking.bookingNumber}</strong>
                        <span className="booking-service">{booking.serviceType}</span>
                        <span className="booking-date">
                          {new Date(booking.bookingDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div 
                        className="booking-status"
                        style={{ 
                          background: `${getStatusColor(booking.status)}20`,
                          color: getStatusColor(booking.status)
                        }}
                      >
                        {booking.status}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-small">
                  <Calendar size={32} />
                  <p>No recent bookings</p>
                </div>
              )}
            </div>

            {/* Pending Jobs */}
            <div className="dashboard-card">
              <div className="card-header-dash">
                <h3>
                  <Wrench size={20} />
                  Pending Jobs
                </h3>
                <p>Jobs requiring attention</p>
              </div>
              {pendingJobs.length > 0 ? (
                <div className="jobs-list">
                  {pendingJobs.map((job) => (
                    <div key={job._id} className="job-item">
                      <div className="job-info">
                        <strong>{job.jobCardNumber}</strong>
                        <span className="job-tech">
                          Technician: {job.technicianId?.firstName || 'Unassigned'}
                        </span>
                        <span className="job-labor">
                          Labor: {formatLKR(job.laborCost || 0)}
                        </span>
                      </div>
                      <div 
                        className="job-status"
                        style={{ 
                          background: `${getStatusColor(job.status)}20`,
                          color: getStatusColor(job.status)
                        }}
                      >
                        {job.status}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-small">
                  <Wrench size={32} />
                  <p>No pending jobs</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="quick-stats-bar">
            <div className="quick-stat">
              <Package size={24} />
              <div>
                <strong>{stats.lowStock}</strong>
                <span>Low Stock Items</span>
              </div>
            </div>
            <div className="quick-stat">
              <Users size={24} />
              <div>
                <strong>{stats.customers}</strong>
                <span>Total Customers</span>
              </div>
            </div>
            <div className="quick-stat">
              <Car size={24} />
              <div>
                <strong>{stats.vehicles}</strong>
                <span>Registered Vehicles</span>
              </div>
            </div>
            <div className="quick-stat">
              <CheckCircle size={24} />
              <div>
                <strong>{stats.completed}</strong>
                <span>Completed Jobs</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;