import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Car,
  CheckCircle,
  Clock,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import api from '../../services/api';
import CustomerNavbar from '../../components/CustomerNavbar';
import CustomerFooter from '../../components/CustomerFooter';

const heroStats = [
  { label: 'Booking response', value: '1 business day' },
  { label: 'Certified techs', value: '12 on rotation' },
  { label: 'Workshop readiness', value: 'Parts + bay check' },
];

const timeline = [
  {
    title: 'Describe the issue',
    description: 'Add service type, timing, and notes so the workshop understands the request immediately.',
    icon: BookOpen,
  },
  {
    title: 'Prepare the visit',
    description: 'The team aligns technicians, service bay timing, and follow-up communication behind the scenes.',
    icon: ShieldCheck,
  },
  {
    title: 'Arrive with confidence',
    description: 'Your booking lands in the profile timeline with a confirmation trail you can revisit anytime.',
    icon: Clock,
  },
];

const services = [
  'Full Service Inspection',
  'Oil & Filter',
  'Brake & Suspension',
  'Air Conditioning',
  'Diagnostics & Repair',
];

const bookingChecklist = [
  'Pick a realistic preferred date and time',
  'Describe sounds, leaks, warning lights, or symptoms',
  'Add correct vehicle registration, make, model, and year',
];

const CustomerBooking = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    serviceType: '',
    bookingDate: '',
    description: '',
    mileage: '',
    vehicleRegistration: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const handleChange = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value });
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!form.serviceType.trim()) errors.serviceType = 'Service type is required';
    if (!form.bookingDate) errors.bookingDate = 'Booking date is required';
    if (!form.vehicleRegistration.trim()) errors.vehicleRegistration = 'Registration number is required';
    if (!form.vehicleMake.trim()) errors.vehicleMake = 'Vehicle make is required';
    if (!form.vehicleModel.trim()) errors.vehicleModel = 'Vehicle model is required';
    if (!form.vehicleYear || Number.isNaN(Number(form.vehicleYear))) errors.vehicleYear = 'Valid vehicle year is required';
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.post('/service-bookings/customer', {
        bookingDate: form.bookingDate,
        serviceType: form.serviceType,
        description: form.description,
        mileage: form.mileage ? Number(form.mileage) : undefined,
        vehicle: {
          registrationNumber: form.vehicleRegistration,
          make: form.vehicleMake,
          model: form.vehicleModel,
          year: form.vehicleYear ? Number(form.vehicleYear) : undefined,
        },
      });
      setFormErrors({});
      setSuccess('Booking submitted. A confirmation email is on its way.');
      setTimeout(() => navigate('/customer/profile'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit booking request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-site customer-booking-site">
      <CustomerNavbar />

      <main className="customer-content customer-booking-page customer-booking-modern customer-booking-redesign">
        <section className="booking-studio landing-showcase glass-card booking-showcase">
          <div className="landing-showcase__copy booking-showcase__copy">
            <p className="eyebrow">Client booking studio</p>
            <h1>
              <span>Book your vehicle service,</span>
              <span>the same clean way you discovered us.</span>
            </h1>
            <p className="landing-showcase__lead">
              Choose the service, add the vehicle details, and send a workshop-ready request through a calmer booking flow.
            </p>
            <div className="landing-showcase__actions">
              <Link className="hero-cta" to="/customer/profile">
                View profile
                <ArrowRight size={16} />
              </Link>
              <Link to="/customer/profile" className="text-link">
                Return to your profile
              </Link>
            </div>
            <div className="landing-showcase__signals booking-showcase__signals">
              <span>Clear request summary</span>
              <span>Faster workshop handoff</span>
              <span>Better repeat visits</span>
            </div>
            <div className="hero-stats booking-studio__stats booking-showcase__stats">
              {heroStats.map((stat) => (
                <article key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </article>
              ))}
            </div>
            <div className="booking-service-picker">
              {services.map((service) => (
                <button
                  key={service}
                  type="button"
                  className={`booking-service-pill${form.serviceType === service ? ' is-active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, serviceType: service }))}
                >
                  {service}
                </button>
              ))}
            </div>
          </div>

          <div className="landing-showcase__visual booking-showcase__visual">
            <div className="landing-hero-composition">
              <article className="landing-hero-panel landing-hero-panel--main booking-hero-panel--main">
                <div className="landing-hero-panel__eyebrow">
                  <ShieldCheck size={16} />
                  <span>Live request preview</span>
                </div>
                <strong>{form.serviceType || 'Select the requested service'}</strong>
                <p>
                  {form.vehicleRegistration || 'Add registration number'}{' '}
                  {form.bookingDate ? `for ${new Date(form.bookingDate).toLocaleString()}` : 'and choose a preferred slot.'}
                </p>
              </article>
              <article className="landing-hero-panel landing-hero-panel--accent">
                <Wrench size={18} />
                <div>
                  <strong>Vehicle</strong>
                  <span>{form.vehicleMake || 'Make'} {form.vehicleModel || 'Model'}</span>
                </div>
              </article>
              <article className="landing-hero-stat">
                <span>Mileage</span>
                <strong>{form.mileage || 'Optional'}</strong>
              </article>
              <article className="landing-hero-panel landing-hero-panel--contact">
                <PhoneCall size={18} />
                <div>
                  <strong>Workshop ready</strong>
                  <span>Your request reaches the team with service, date, and vehicle context together.</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="booking-layout">
          <div className="booking-panel card booking-panel-modern">
            <div className="booking-panel__heading">
              <p className="eyebrow">Service request</p>
              <h2>Tell the workshop what your vehicle needs</h2>
              <p>Important fields are grouped more clearly so the form feels lighter even though it captures the same data.</p>
            </div>

            <form onSubmit={handleSubmit} className="booking-form booking-form-modernized">
              <div className="booking-form-cluster">
                <div className="booking-cluster__header">
                  <h3>Service details</h3>
                  <p>Start with the request and preferred visit timing.</p>
                </div>
                <div className="form-grid">
                  <div className="form-row">
                    <label>
                      <Wrench size={16} />
                      Service Type
                    </label>
                    <input
                      value={form.serviceType}
                      onChange={handleChange('serviceType')}
                      placeholder="Oil change, diagnostics, inspection..."
                      required
                    />
                    {formErrors.serviceType && <span className="input-error">{formErrors.serviceType}</span>}
                  </div>
                  <div className="form-row">
                    <label>
                      <Calendar size={16} />
                      Preferred date & time
                    </label>
                    <input
                      type="datetime-local"
                      value={form.bookingDate}
                      onChange={handleChange('bookingDate')}
                      required
                    />
                    {formErrors.bookingDate && <span className="input-error">{formErrors.bookingDate}</span>}
                  </div>
                  <div className="form-row">
                    <label>
                      <MapPin size={16} />
                      Mileage
                    </label>
                    <input type="number" value={form.mileage} onChange={handleChange('mileage')} placeholder="Optional" />
                  </div>
                  <div className="form-row form-row--full">
                    <label>
                      <BookOpen size={16} />
                      Notes
                    </label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={handleChange('description')}
                      placeholder="Describe symptoms, sounds, damage, or special instructions"
                    />
                  </div>
                </div>
              </div>

              <div className="booking-form-cluster">
                <div className="booking-cluster__header">
                  <h3>Vehicle information</h3>
                  <p>These details help the team prepare the right tools and parts before the visit.</p>
                </div>
                <div className="form-grid">
                  <div className="form-row">
                    <label>
                      <Car size={16} />
                      Registration number
                    </label>
                    <input value={form.vehicleRegistration} onChange={handleChange('vehicleRegistration')} required />
                    {formErrors.vehicleRegistration && <span className="input-error">{formErrors.vehicleRegistration}</span>}
                  </div>
                  <div className="form-row">
                    <label>
                      <Car size={16} />
                      Vehicle make
                    </label>
                    <input value={form.vehicleMake} onChange={handleChange('vehicleMake')} required />
                    {formErrors.vehicleMake && <span className="input-error">{formErrors.vehicleMake}</span>}
                  </div>
                  <div className="form-row">
                    <label>
                      <Car size={16} />
                      Vehicle model
                    </label>
                    <input value={form.vehicleModel} onChange={handleChange('vehicleModel')} required />
                    {formErrors.vehicleModel && <span className="input-error">{formErrors.vehicleModel}</span>}
                  </div>
                  <div className="form-row">
                    <label>
                      <Car size={16} />
                      Year
                    </label>
                    <input type="number" value={form.vehicleYear} onChange={handleChange('vehicleYear')} required />
                    {formErrors.vehicleYear && <span className="input-error">{formErrors.vehicleYear}</span>}
                  </div>
                </div>
              </div>

              {error && <div className="auth-feedback error">{error}</div>}
              {success && (
                <div className="auth-feedback success">
                  <CheckCircle size={16} />
                  {success}
                </div>
              )}

              <div className="customer-form-actions">
                <button className="btn hero-cta" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <ArrowRight size={16} />
                      Sending request...
                    </>
                  ) : (
                    <>
                      Submit booking
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
                <Link to="/customer/profile" className="text-link">
                  Back to profile
                </Link>
              </div>
            </form>
          </div>

          <aside className="booking-side booking-side-modern">
            <div className="booking-side__tag">
              <ShieldCheck size={18} />
              <span>Workshop guidance</span>
            </div>
            <h3>How the refreshed flow works</h3>
            <p>The right side now acts as a structured guide instead of decorative filler, which makes the page more useful.</p>
            <div className="booking-side__checklist">
              {bookingChecklist.map((item) => (
                <article key={item}>
                  <CheckCircle size={16} />
                  <span>{item}</span>
                </article>
              ))}
            </div>
            <div className="booking-side__timeline">
              {timeline.map((item) => (
                <article key={item.title}>
                  <item.icon size={18} />
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="booking-side__cta">
              <p>Need to check previous requests first? Your customer profile now shows booking history more clearly.</p>
              <Link to="/customer/profile" className="text-link">
                Open profile dashboard
              </Link>
            </div>
          </aside>
        </section>

        <section className="customer-booking-services glass-card booking-services booking-services-modern">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Service coverage</p>
              <h2>Common services customers can request</h2>
            </div>
            <p>These cards now work as quick service prompts instead of generic filler content.</p>
          </div>
          <div className="services-grid">
            {services.map((service) => (
              <article
                key={service}
                className={`booking-service-card${form.serviceType === service ? ' is-selected' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, serviceType: service }))}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setForm((prev) => ({ ...prev, serviceType: service }));
                  }
                }}
              >
                <h3>{service}</h3>
                <p>Use this option when you want the workshop to prepare the right team, checks, and handoff notes in advance.</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <CustomerFooter />
    </div>
  );
};

export default CustomerBooking;
