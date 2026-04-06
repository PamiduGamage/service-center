import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, CheckCircle, ShieldCheck, ArrowRight, CarFront, CalendarClock } from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import CustomerNavbar from '../../components/CustomerNavbar';
import CustomerFooter from '../../components/CustomerFooter';
import { sanitizeNameInput, sanitizePhoneInput } from '../../utils/formSanitizers';

const CustomerRegister = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChange = (field) => (event) => {
    const rawValue = event.target.value;
    const value =
      field === 'firstName' || field === 'lastName'
        ? sanitizeNameInput(rawValue)
        : field === 'phone'
          ? sanitizePhoneInput(rawValue)
          : rawValue;
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await api.post('/auth/register', form);
      setSuccess('Registration successful! Signing you in...');
      const loginResult = await login(form.email, form.password);
      if (loginResult.success) {
        navigate('/customer/profile');
      } else {
        setError(loginResult.message || 'Unable to sign in after registration');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-site customer-auth-site">
      <CustomerNavbar />
      <main className="customer-content customer-auth-page customer-register-page">
        <section className="customer-auth card register-card customer-register-card">
          <div className="auth-form">
            <div className="auth-form__intro">
              <p className="eyebrow">Start here</p>
              <h1>Create your customer account</h1>
              <p>Register once, keep your vehicles organized, and move from quote to booking with a cleaner digital experience.</p>
            </div>
            <form onSubmit={handleSubmit} className="auth-form__fields">
              <div className="form-grid register">
                <div className="form-row">
                  <label>
                    <User size={16} />
                    First Name
                  </label>
                  <input value={form.firstName} onChange={handleChange('firstName')} required />
                </div>
                <div className="form-row">
                  <label>
                    <User size={16} />
                    Last Name
                  </label>
                  <input value={form.lastName} onChange={handleChange('lastName')} required />
                </div>
                <div className="form-row">
                  <label>
                    <Mail size={16} />
                    Email address
                  </label>
                  <input type="email" value={form.email} onChange={handleChange('email')} required />
                </div>
                <div className="form-row">
                  <label>
                    <Phone size={16} />
                    Phone number
                  </label>
                  <input type="text" value={form.phone} onChange={handleChange('phone')} inputMode="numeric" maxLength={10} required />
                </div>
                <div className="form-row">
                  <label>
                    <Lock size={16} />
                    Password
                  </label>
                  <input type="password" value={form.password} onChange={handleChange('password')} minLength={6} required />
                </div>
              </div>

              {error && <div className="auth-feedback error">{error}</div>}
              {success && (
                <div className="auth-feedback success">
                  <CheckCircle />
                  {success}
                </div>
              )}

              <button className="btn auth-submit" type="submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Already connected with us?</p>
              <Link to="/customer/login">Sign in</Link>
            </div>
          </div>
          <div className="auth-info auth-info--register">
            <div className="customer-register-info__badge">
              <ShieldCheck size={32} />
              <span>Secure customer onboarding</span>
            </div>
            <h3>Built for real service visits</h3>
            <p>The portal is designed to help drivers create an account quickly, keep contact details accurate, and return later without repeating the same information.</p>
            <div className="customer-register-steps">
              <article>
                <CarFront size={18} />
                <div>
                  <strong>Save vehicle-ready details</strong>
                  <span>Future bookings become faster once your profile is in place.</span>
                </div>
              </article>
              <article>
                <CalendarClock size={18} />
                <div>
                  <strong>Book with less friction</strong>
                  <span>Preferred dates, service notes, and updates stay attached to your account.</span>
                </div>
              </article>
              <article>
                <ArrowRight size={18} />
                <div>
                  <strong>Move straight into the portal</strong>
                  <span>After registration, you are signed in and ready to continue immediately.</span>
                </div>
              </article>
            </div>
            <p className="auth-info__sub">Vehicle history, invoices, and upcoming bookings are always within reach.</p>
            <div className="auth-metrics">
              <article>
                <strong>98%</strong>
                <span>Customer satisfaction</span>
              </article>
              <article>
                <strong>24h</strong>
                <span>Average response</span>
              </article>
              <article>
                <strong>4</strong>
                <span>Locations served</span>
              </article>
            </div>
          </div>
        </section>
      </main>
      <CustomerFooter />
    </div>
  );
};

export default CustomerRegister;
