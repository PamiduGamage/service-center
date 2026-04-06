import React, { useState } from 'react';
import { Settings as SettingsIcon, Building, DollarSign, Bell, Shield, Database, Save } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);

  const [generalSettings, setGeneralSettings] = useState({
    businessName: 'Premier Auto Service Center',
    address: '123 Main Street, Colombo 05',
    phone: '+94 11 234 5678',
    email: 'info@premierauto.lk',
    taxId: 'VAT12345678',
    currency: 'LKR',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    lowStockAlerts: true,
    bookingReminders: true,
    jobCardUpdates: true,
  });

  const [systemSettings, setSystemSettings] = useState({
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    language: 'en',
    timezone: 'Asia/Colombo',
    autoBackup: true,
    backupFrequency: 'daily',
  });

  const handleSave = () => {
    // In a real app, this would save to backend
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Building },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'System', icon: Database },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <SettingsIcon size={32} color="var(--primary)" />
          Settings
        </h1>
        <button 
          className="btn" 
          onClick={handleSave}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Save size={20} />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }}>
        {/* Sidebar Tabs */}
        <div className="card" style={{ height: 'fit-content' }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  padding: '1rem',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                  color: activeTab === tab.id ? '#fff' : '#64748b',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                }}
              >
                <Icon size={20} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="card">
          {activeTab === 'general' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>General Settings</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Business Name</label>
                  <input
                    type="text"
                    value={generalSettings.businessName}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, businessName: e.target.value })}
                    placeholder="Business Name"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address</label>
                  <textarea
                    value={generalSettings.address}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                    placeholder="Business Address"
                    rows="3"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone</label>
                    <input
                      type="tel"
                      value={generalSettings.phone}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, phone: e.target.value })}
                      placeholder="Phone Number"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Email</label>
                    <input
                      type="email"
                      value={generalSettings.email}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, email: e.target.value })}
                      placeholder="Email Address"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Tax ID / VAT Number</label>
                    <input
                      type="text"
                      value={generalSettings.taxId}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, taxId: e.target.value })}
                      placeholder="Tax ID"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Currency</label>
                    <select
                      value={generalSettings.currency}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, currency: e.target.value })}
                    >
                      <option value="LKR">Sri Lankan Rupee (LKR)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="GBP">British Pound (GBP)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Notification Settings</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {[
                  { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                  { key: 'smsNotifications', label: 'SMS Notifications', description: 'Receive notifications via SMS' },
                  { key: 'lowStockAlerts', label: 'Low Stock Alerts', description: 'Get alerted when inventory is low' },
                  { key: 'bookingReminders', label: 'Booking Reminders', description: 'Reminders for upcoming bookings' },
                  { key: 'jobCardUpdates', label: 'Job Card Updates', description: 'Updates on job card status changes' },
                ].map(item => (
                  <div 
                    key={item.key}
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '1rem', 
                      background: '#f8fafc', 
                      borderRadius: '8px' 
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{item.label}</div>
                      <div style={{ fontSize: '0.9rem', color: '#64748b' }}>{item.description}</div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '52px', height: '28px' }}>
                      <input
                        type="checkbox"
                        checked={notificationSettings[item.key]}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, [item.key]: e.target.checked })}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: 'absolute',
                        cursor: 'pointer',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: notificationSettings[item.key] ? 'var(--primary)' : '#cbd5e1',
                        transition: '0.3s',
                        borderRadius: '28px',
                      }}>
                        <span style={{
                          position: 'absolute',
                          content: '',
                          height: '20px',
                          width: '20px',
                          left: notificationSettings[item.key] ? '28px' : '4px',
                          bottom: '4px',
                          backgroundColor: 'white',
                          transition: '0.3s',
                          borderRadius: '50%',
                        }}></span>
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>System Settings</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Date Format</label>
                    <select
                      value={systemSettings.dateFormat}
                      onChange={(e) => setSystemSettings({ ...systemSettings, dateFormat: e.target.value })}
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Time Format</label>
                    <select
                      value={systemSettings.timeFormat}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timeFormat: e.target.value })}
                    >
                      <option value="12h">12 Hour</option>
                      <option value="24h">24 Hour</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Language</label>
                    <select
                      value={systemSettings.language}
                      onChange={(e) => setSystemSettings({ ...systemSettings, language: e.target.value })}
                    >
                      <option value="en">English</option>
                      <option value="si">Sinhala</option>
                      <option value="ta">Tamil</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Timezone</label>
                    <select
                      value={systemSettings.timezone}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                    >
                      <option value="Asia/Colombo">Asia/Colombo (UTC+5:30)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>
                </div>

                <div 
                  style={{ 
                    padding: '1rem', 
                    background: '#f8fafc', 
                    borderRadius: '8px',
                    marginTop: '1rem'
                  }}
                >
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Backup Settings</h3>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>Automatic Backup</div>
                      <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Enable automatic database backups</div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '52px', height: '28px' }}>
                      <input
                        type="checkbox"
                        checked={systemSettings.autoBackup}
                        onChange={(e) => setSystemSettings({ ...systemSettings, autoBackup: e.target.checked })}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: 'absolute',
                        cursor: 'pointer',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: systemSettings.autoBackup ? 'var(--primary)' : '#cbd5e1',
                        transition: '0.3s',
                        borderRadius: '28px',
                      }}>
                        <span style={{
                          position: 'absolute',
                          content: '',
                          height: '20px',
                          width: '20px',
                          left: systemSettings.autoBackup ? '28px' : '4px',
                          bottom: '4px',
                          backgroundColor: 'white',
                          transition: '0.3s',
                          borderRadius: '50%',
                        }}></span>
                      </span>
                    </label>
                  </div>

                  {systemSettings.autoBackup && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Backup Frequency</label>
                      <select
                        value={systemSettings.backupFrequency}
                        onChange={(e) => setSystemSettings({ ...systemSettings, backupFrequency: e.target.value })}
                      >
                        <option value="hourly">Hourly</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>Security Settings</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div 
                  style={{ 
                    padding: '1.5rem', 
                    background: '#fef2f2', 
                    borderRadius: '8px', 
                    border: '1px solid #fecaca' 
                  }}
                >
                  <h3 style={{ color: '#dc2626', marginBottom: '0.5rem', fontSize: '1.1rem' }}>Password Policy</h3>
                  <ul style={{ marginLeft: '1.5rem', color: '#64748b', lineHeight: '1.8' }}>
                    <li>Minimum 8 characters required</li>
                    <li>Must contain uppercase and lowercase letters</li>
                    <li>Must contain at least one number</li>
                    <li>Password expires every 90 days</li>
                  </ul>
                </div>

                <div 
                  style={{ 
                    padding: '1.5rem', 
                    background: '#f0fdf4', 
                    borderRadius: '8px', 
                    border: '1px solid #bbf7d0' 
                  }}
                >
                  <h3 style={{ color: '#059669', marginBottom: '0.5rem', fontSize: '1.1rem' }}>Two-Factor Authentication</h3>
                  <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                    Add an extra layer of security to your account by enabling two-factor authentication.
                  </p>
                  <button className="btn" style={{ background: '#059669' }}>
                    Enable 2FA
                  </button>
                </div>

                <div 
                  style={{ 
                    padding: '1.5rem', 
                    background: '#f8fafc', 
                    borderRadius: '8px' 
                  }}
                >
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>Active Sessions</h3>
                  <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                    You are currently logged in on 1 device.
                  </p>
                  <button className="btn" style={{ background: '#dc2626' }}>
                    Logout All Devices
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
