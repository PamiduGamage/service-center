import React, { useState, useEffect, useContext } from 'react';
import { User, Mail, Phone, Lock, Camera, Save, Edit2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { sanitizeNameInput, sanitizePhoneInput } from '../utils/formSanitizers';
import { showError, showSuccess, showInfo } from '../utils/dialogs';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    try {
      await api.put(`/users/${user._id}`, profile);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
      await showSuccess('Profile updated successfully!');
    } catch (error) {
      await showError(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      await showInfo('New passwords do not match', 'Password Mismatch');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      await showInfo('Password must be at least 6 characters', 'Password Too Short');
      return;
    }

    try {
      await api.put(`/users/${user._id}/password`, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      
      await showSuccess('Password changed successfully');
      setChangingPassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      await showError(error.response?.data?.message || 'Failed to change password');
    }
  };

  const getRoleLabel = (role) => {
    const roleMap = {
      'ADMIN': 'Administrator',
      'SERVICE_ADVISOR': 'Service Advisor',
      'TECHNICIAN': 'Technician',
      'CUSTOMER': 'Customer',
    };
    return roleMap[role] || role;
  };

  const getRoleBadgeColor = (role) => {
    const colorMap = {
      'ADMIN': '#dc2626',
      'SERVICE_ADVISOR': '#2563eb',
      'TECHNICIAN': '#f59e0b',
      'CUSTOMER': '#10b981',
    };
    return colorMap[role] || '#64748b';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <User size={32} color="var(--primary)" />
          My Profile
        </h1>
        {saved && (
          <div style={{ 
            padding: '0.75rem 1.5rem', 
            background: '#d1fae5', 
            color: '#059669', 
            borderRadius: '8px',
            fontWeight: 600 
          }}>
            Profile updated successfully!
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Profile Card */}
        <div className="card" style={{ textAlign: 'center', height: 'fit-content' }}>
          <div style={{ 
            width: '120px', 
            height: '120px', 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            margin: '0 auto 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            color: '#fff',
            fontWeight: 700,
            position: 'relative',
          }}>
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            <button 
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#fff',
                border: '2px solid var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--primary)',
              }}
              title="Change Photo"
            >
              <Camera size={16} />
            </button>
          </div>

          <h2 style={{ marginBottom: '0.5rem' }}>
            {user?.firstName} {user?.lastName}
          </h2>
          
          <div 
            style={{ 
              display: 'inline-block',
              padding: '0.5rem 1rem',
              background: getRoleBadgeColor(user?.role) + '20',
              color: getRoleBadgeColor(user?.role),
              borderRadius: '999px',
              fontWeight: 600,
              fontSize: '0.9rem',
              marginBottom: '1.5rem',
            }}
          >
            {getRoleLabel(user?.role)}
          </div>

          <div style={{ 
            textAlign: 'left', 
            padding: '1rem', 
            background: '#f8fafc', 
            borderRadius: '8px',
            marginTop: '1rem',
          }}>
            <div style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} color="#64748b" />
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={16} color="#64748b" />
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>{user?.phone}</span>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
            Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
          </div>
        </div>

        {/* Profile Details */}
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>Personal Information</h2>
              {!editing ? (
                <button 
                  className="btn" 
                  onClick={() => setEditing(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Edit2 size={18} />
                  Edit Profile
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn" 
                    onClick={() => setEditing(false)}
                    style={{ background: '#64748b' }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn" 
                    onClick={handleSaveProfile}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <Save size={18} />
                    Save
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>First Name</label>
                <input
                  type="text"
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: sanitizeNameInput(e.target.value) })}
                  disabled={!editing}
                  style={{ background: editing ? '#fff' : '#f8fafc' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Last Name</label>
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: sanitizeNameInput(e.target.value) })}
                  disabled={!editing}
                  style={{ background: editing ? '#fff' : '#f8fafc' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  disabled={!editing}
                  style={{ background: editing ? '#fff' : '#f8fafc' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: sanitizePhoneInput(e.target.value) })}
                  inputMode="numeric"
                  maxLength={10}
                  disabled={!editing}
                  style={{ background: editing ? '#fff' : '#f8fafc' }}
                />
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="card" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Lock size={24} />
                Security
              </h2>
              {!changingPassword && (
                <button 
                  className="btn" 
                  onClick={() => setChangingPassword(true)}
                >
                  Change Password
                </button>
              )}
            </div>

            {changingPassword ? (
              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Current Password</label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>New Password</label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="Enter new password"
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button"
                    className="btn" 
                    onClick={() => {
                      setChangingPassword(false);
                      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    style={{ background: '#64748b' }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    Update Password
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                color: '#64748b',
              }}>
                <p>Last password change: Never</p>
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                  We recommend changing your password regularly for security purposes.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
