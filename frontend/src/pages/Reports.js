import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid } from 'recharts';
import { TrendingUp, Package, Wrench, DollarSign, Calendar, AlertCircle, FileText, Activity } from 'lucide-react';
import api from '../services/api';

const COLORS = ['#0284c7', '#f97316', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const Reports = () => {
  const [lineData, setLineData] = useState([]);
  const [serviceTypeData, setServiceTypeData] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [completedJobs, setCompletedJobs] = useState(null);
  const [revenueByService, setRevenueByService] = useState([]);
  const [topParts, setTopParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('6months');

  const formatLKR = (value) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
    try {
      return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(Number(value));
    } catch (e) {
      return `LKR ${Number(value).toFixed(0)}`;
    }
  };

  const formatShortLKR = (value) => {
    if (value >= 1000000) return `LKR ${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `LKR ${(value / 1000).toFixed(0)}K`;
    return formatLKR(value);
  };

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const monthsCount = dateRange === '6months' ? 6 : 12;
      
      // Monthly revenue trend
      const months = Array.from({ length: monthsCount }).map((_, idx) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1 - idx), 1);
        return { year: d.getFullYear(), month: d.getMonth() };
      });

      const monthlyPromises = months.map(m => 
        api.get(`/reports/monthly-revenue?year=${m.year}&month=${m.month}`).catch(() => ({ data: { data: { revenue: 0, month: `${m.year}-${m.month}` } } }))
      );
      const monthlyRes = await Promise.all(monthlyPromises);
      const trend = monthlyRes.map((r, i) => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return {
          name: monthNames[months[i].month],
          revenue: r.data.data?.totalRevenue || 0,
          invoices: r.data.data?.totalInvoices || 0
        };
      });
      setLineData(trend);

      // Inventory summary
      const invRes = await api.get('/reports/inventory-summary');
      setInventory(invRes.data.data || invRes.data);

      // Completed jobs
      const jobsRes = await api.get('/reports/completed-jobs');
      setCompletedJobs(jobsRes.data.data || jobsRes.data);

      // Revenue by service type
      const byServiceRes = await api.get('/reports/revenue-by-service');
      const serviceData = byServiceRes.data.data || byServiceRes.data || [];
      setRevenueByService(serviceData);
      
      // Transform for pie chart
      const pieData = serviceData.map(s => ({
        name: s._id || 'Unknown',
        value: s.revenue || 0,
        jobs: s.jobs || 0
      }));
      setServiceTypeData(pieData);

      // Top spare parts
      const partsRes = await api.get('/reports/top-spare-parts?limit=10');
      setTopParts(partsRes.data.data || partsRes.data || []);
    } catch (e) {
      console.error('Failed to fetch reports:', e);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = lineData.reduce((s, d) => s + (d.revenue || 0), 0);
  const avgRevenue = lineData.length > 0 ? totalRevenue / lineData.length : 0;

  return (
    <div className="reports-modern">
      {/* Header Section */}
      <div className="reports-header">
        <div>
          <h1>
            <Activity size={32} /> Business Reports & Analytics
          </h1>
          <p>Comprehensive insights into your service center performance</p>
        </div>
        <div className="date-range-selector">
          <button 
            className={dateRange === '6months' ? 'active' : ''}
            onClick={() => setDateRange('6months')}
          >
            6 Months
          </button>
          <button 
            className={dateRange === '12months' ? 'active' : ''}
            onClick={() => setDateRange('12months')}
          >
            12 Months
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loader-spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      ) : (
        <>
          {/* Key Metrics Cards */}
          <div className="metrics-grid">
            <div className="metric-card revenue">
              <div className="metric-icon">
                <DollarSign size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Total Revenue</span>
                <h2 className="metric-value">{formatLKR(totalRevenue)}</h2>
                <span className="metric-sublabel">
                  Avg: {formatLKR(avgRevenue)} / month
                </span>
              </div>
            </div>

            <div className="metric-card jobs">
              <div className="metric-icon">
                <Wrench size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Completed Jobs</span>
                <h2 className="metric-value">{completedJobs?.totalJobs || 0}</h2>
                <span className="metric-sublabel">
                  Labor: {formatLKR(completedJobs?.totalLaborCost || 0)}
                </span>
              </div>
            </div>

            <div className="metric-card inventory">
              <div className="metric-icon">
                <Package size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Inventory Value</span>
                <h2 className="metric-value">{formatLKR(inventory?.totalValue || 0)}</h2>
                <span className="metric-sublabel">
                  {inventory?.totalItems || 0} items • {inventory?.lowStockItems || 0} low stock
                </span>
              </div>
            </div>

            <div className="metric-card invoices">
              <div className="metric-icon">
                <FileText size={28} />
              </div>
              <div className="metric-content">
                <span className="metric-label">Avg Invoice Value</span>
                <h2 className="metric-value">
                  {formatLKR(lineData.reduce((s, d) => s + d.invoices, 0) > 0 
                    ? totalRevenue / lineData.reduce((s, d) => s + d.invoices, 0) 
                    : 0)}
                </h2>
                <span className="metric-sublabel">
                  {lineData.reduce((s, d) => s + d.invoices, 0)} total invoices
                </span>
              </div>
            </div>
          </div>

          {/* Revenue Trend Chart */}
          <div className="report-card revenue-chart">
            <div className="report-card-header">
              <div>
                <h3>
                  <TrendingUp size={20} />
                  Revenue Trend
                </h3>
                <p>Monthly revenue performance over the selected period</p>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                    tickFormatter={(val) => formatShortLKR(val)}
                  />
                  <Tooltip 
                    formatter={(val, name) => [formatLKR(val), name === 'revenue' ? 'Revenue' : 'Invoices']}
                    contentStyle={{ 
                      background: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#0284c7" 
                    strokeWidth={3} 
                    dot={{ r: 5, fill: '#0284c7' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-summary">
              <div className="summary-item">
                <strong>Total Revenue:</strong>
                <span>{formatLKR(totalRevenue)}</span>
              </div>
              <div className="summary-item">
                <strong>Avg Monthly:</strong>
                <span>{formatLKR(avgRevenue)}</span>
              </div>
              <div className="summary-item">
                <strong>Best Month:</strong>
                <span>{lineData.length > 0 ? lineData.reduce((max, d) => d.revenue > max.revenue ? d : max, lineData[0])?.name : '-'}</span>
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="reports-two-col">
            {/* Revenue by Service Type */}
            <div className="report-card service-breakdown">
              <div className="report-card-header">
                <h3>
                  <DollarSign size={20} />
                  Revenue by Service Type
                </h3>
                <p>Distribution of revenue across different services</p>
              </div>
              
              {serviceTypeData.length > 0 ? (
                <>
                  <div className="chart-container" style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={serviceTypeData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {serviceTypeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(val) => formatLKR(val)}
                          contentStyle={{ 
                            background: 'white', 
                            border: '1px solid #e2e8f0', 
                            borderRadius: '8px' 
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="service-list">
                    {revenueByService.map((s, idx) => (
                      <div key={idx} className="service-item">
                        <div className="service-name">
                          <span className="color-dot" style={{ background: COLORS[idx % COLORS.length] }}></span>
                          {s._id || 'Unknown'}
                        </div>
                        <div className="service-stats">
                          <span className="service-revenue">{formatLKR(s.revenue)}</span>
                          <span className="service-jobs">{s.jobs} jobs</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <AlertCircle size={48} />
                  <p>No revenue data available</p>
                </div>
              )}
            </div>

            {/* Inventory Summary */}
            <div className="report-card inventory-summary">
              <div className="report-card-header">
                <h3>
                  <Package size={20} />
                  Inventory Summary
                </h3>
                <p>Current stock status and valuation</p>
              </div>
              
              {inventory ? (
                <div className="inventory-details">
                  <div className="inventory-stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-info">
                      <span className="stat-label">Total Items</span>
                      <strong className="stat-value">{inventory.totalItems}</strong>
                    </div>
                  </div>
                  
                  <div className="inventory-stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-info">
                      <span className="stat-label">Total Quantity</span>
                      <strong className="stat-value">{inventory.totalQuantity}</strong>
                    </div>
                  </div>
                  
                  <div className="inventory-stat-card highlight">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                      <span className="stat-label">Total Value</span>
                      <strong className="stat-value">{formatLKR(inventory.totalValue)}</strong>
                    </div>
                  </div>
                  
                  <div className="inventory-stat-card warning">
                    <div className="stat-icon">⚠️</div>
                    <div className="stat-info">
                      <span className="stat-label">Low Stock Items</span>
                      <strong className="stat-value">{inventory.lowStockItems}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <AlertCircle size={48} />
                  <p>No inventory data available</p>
                </div>
              )}
            </div>
          </div>

          {/* Top Spare Parts Usage */}
          <div className="report-card parts-usage">
            <div className="report-card-header">
              <h3>
                <Package size={20} />
                Top Spare Parts Usage
              </h3>
              <p>Most frequently used spare parts</p>
            </div>
            
            {topParts.length > 0 ? (
              <div className="parts-chart-container">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topParts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#64748b" />
                    <YAxis 
                      dataKey="partName" 
                      type="category" 
                      width={150}
                      stroke="#64748b"
                      style={{ fontSize: '13px' }}
                    />
                    <Tooltip 
                      formatter={(val, name) => {
                        if (name === 'totalUsed') return [val, 'Qty Used'];
                        if (name === 'totalCost') return [formatLKR(val), 'Total Cost'];
                        return [val, name];
                      }}
                      contentStyle={{ 
                        background: 'white', 
                        border: '1px solid #e2e8f0', 
                        borderRadius: '8px' 
                      }}
                    />
                    <Bar dataKey="totalUsed" fill="#0284c7" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                
                <div className="parts-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Part Code</th>
                        <th>Part Name</th>
                        <th>Qty Used</th>
                        <th>Jobs</th>
                        <th>Total Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topParts.map((part, idx) => (
                        <tr key={idx}>
                          <td><code>{part.partCode}</code></td>
                          <td><strong>{part.partName}</strong></td>
                          <td>{part.totalUsed}</td>
                          <td>{part.jobs}</td>
                          <td className="amount">{formatLKR(part.totalCost)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <AlertCircle size={48} />
                <p>No spare parts usage data available</p>
              </div>
            )}
          </div>

          {/* Job Completion Stats */}
          <div className="report-card job-stats">
            <div className="report-card-header">
              <h3>
                <Wrench size={20} />
                Job Completion Statistics
              </h3>
              <p>Summary of completed work and labor costs</p>
            </div>
            
            {completedJobs ? (
              <div className="job-stats-grid">
                <div className="job-stat-item">
                  <Calendar size={24} />
                  <div>
                    <span className="job-stat-label">Total Completed Jobs</span>
                    <strong className="job-stat-value">{completedJobs.totalJobs}</strong>
                  </div>
                </div>
                
                <div className="job-stat-item">
                  <DollarSign size={24} />
                  <div>
                    <span className="job-stat-label">Total Labor Cost</span>
                    <strong className="job-stat-value">{formatLKR(completedJobs.totalLaborCost)}</strong>
                  </div>
                </div>
                
                <div className="job-stat-item">
                  <TrendingUp size={24} />
                  <div>
                    <span className="job-stat-label">Average Labor Cost</span>
                    <strong className="job-stat-value">{formatLKR(completedJobs.averageLaborCost)}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <AlertCircle size={48} />
                <p>No job completion data available</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;