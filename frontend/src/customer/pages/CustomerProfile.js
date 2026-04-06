import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CarFront,
  CheckCircle,
  Clock,
  PencilLine,
  Phone,
  Mail,
  Sparkles,
  UserCircle2,
  User,
  Wrench,
  XCircle,
} from 'lucide-react';
import CustomerNavbar from '../../components/CustomerNavbar';
import CustomerFooter from '../../components/CustomerFooter';
import { sanitizeNameInput, sanitizePhoneInput } from '../../utils/formSanitizers';

const statusColors = {
  PENDING: '#f59e0b',
  CONFIRMED: '#10b981',
  PROCESS: '#8b5cf6',
  COMPLETED: '#0ea5e9',
  CANCELLED: '#ef4444',
};

const CustomerProfile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vehicleLoading, setVehicleLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vehicleError, setVehicleError] = useState(null);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setVehicleLoading(true);
      setError(null);
      setVehicleError(null);

      try {
        const [bookingResult, vehicleResult] = await Promise.allSettled([
          api.get('/service-bookings/customer'),
          api.get('/customers/me/vehicles'),
        ]);

        if (bookingResult.status === 'fulfilled') {
          setBookings(bookingResult.value.data.data || bookingResult.value.data || []);
        } else {
          setError(
            bookingResult.reason?.response?.data?.message ||
              bookingResult.reason?.message ||
              'Unable to load bookings'
          );
        }

        if (vehicleResult.status === 'fulfilled') {
          setVehicles(vehicleResult.value.data.data || vehicleResult.value.data || []);
        } else {
          setVehicleError(
            vehicleResult.reason?.response?.data?.message ||
              vehicleResult.reason?.message ||
              'Unable to load vehicles'
          );
        }
      } catch (err) {
        setError(err.message || 'Unable to load bookings');
        setVehicleError(err.message || 'Unable to load vehicles');
      } finally {
        setLoading(false);
        setVehicleLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleProfileChange = (field) => (event) => {
    const rawValue = event.target.value;
    const value =
      field === 'firstName' || field === 'lastName'
        ? sanitizeNameInput(rawValue)
        : field === 'phone'
          ? sanitizePhoneInput(rawValue)
          : rawValue;
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    if (profileError) setProfileError(null);
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(null);
    const result = await updateProfile(profileForm);
    if (result.success) {
      setProfileSuccess('Profile updated successfully.');
      setIsEditingProfile(false);
    } else {
      setProfileError(result.message || 'Unable to update profile.');
    }
    setProfileLoading(false);
  };

  const handleStartEditing = () => {
    setProfileSuccess(null);
    setProfileError(null);
    setIsEditingProfile(true);
  };

  const handleCancelEditing = () => {
    setProfileForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setProfileError(null);
    setProfileSuccess(null);
    setIsEditingProfile(false);
  };

  const getVehicleBookingCount = (vehicleId) =>
    bookings.filter((booking) => {
      const bookingVehicleId = booking.vehicleId?._id || booking.vehicleId;
      return String(bookingVehicleId) === String(vehicleId);
    }).length;

  const activeBookings = bookings.filter((booking) => ['PENDING', 'CONFIRMED', 'PROCESS'].includes(booking.status)).length;
  const completedBookings = bookings.filter((booking) => booking.status === 'COMPLETED').length;
  const latestBooking = [...bookings]
    .sort((a, b) => new Date(b.bookingDate || b.createdAt || 0) - new Date(a.bookingDate || a.createdAt || 0))[0];
  const primaryVehicle = vehicles[0];
  const customerName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Customer profile';

  return (
    <div className="customer-site customer-profile-site">
      <CustomerNavbar />

      <main className="customer-content customer-profile-page customer-profile-modern customer-profile-redesign">
        <section className="customer-profile-shell">
          <section className="customer-profile-hero">
            <div className="customer-profile-hero__intro">
              <div className="customer-profile-hero__eyebrow">
                <BadgeCheck size={16} />
                <span>Customer command center</span>
              </div>
              <h1>{customerName}</h1>
              <p>
                A cleaner profile experience with fast actions, booking visibility, and a dedicated place to update
                your account details when needed.
              </p>
              <div className="customer-profile-hero__actions">
                <Link className="hero-cta" to="/customer/book">
                  <Wrench size={16} />
                  Book a service
                </Link>
                <button type="button" className="customer-profile-secondary-btn" onClick={handleStartEditing}>
                  <PencilLine size={16} />
                  Edit details
                </button>
              </div>
            </div>

            <div className="customer-profile-hero__spotlight glass-card">
              <div className="customer-profile-identity">
                <div className="customer-profile-avatar">
                  <UserCircle2 size={42} />
                </div>
                <div>
                  <p className="eyebrow">Primary account</p>
                  <h2>{customerName}</h2>
                  <span>{user?.email || 'No email available'}</span>
                </div>
              </div>
              <div className="customer-profile-hero__pills">
                <span><Activity size={14} /> {activeBookings} active bookings</span>
                <span><CarFront size={14} /> {vehicles.length} saved vehicles</span>
                <span><CheckCircle size={14} /> {completedBookings} completed jobs</span>
              </div>
              <div className="customer-profile-hero__highlight">
                <p>Latest booking</p>
                <strong>{latestBooking?.serviceType || 'No booking yet'}</strong>
                <span>
                  {latestBooking?.bookingDate
                    ? new Date(latestBooking.bookingDate).toLocaleString()
                    : 'Create your first booking to begin tracking service history.'}
                </span>
              </div>
            </div>
          </section>

          <section className="customer-profile-grid">
            <section className="customer-profile-panel customer-profile-panel--account glass-card">
              <div className="customer-profile-panel__header">
                <div>
                  <p className="eyebrow">Account details</p>
                  <h2>Profile overview</h2>
                </div>
                {!isEditingProfile && (
                  <button type="button" className="customer-profile-secondary-btn" onClick={handleStartEditing}>
                    <PencilLine size={16} />
                    Edit details
                  </button>
                )}
              </div>

              {!isEditingProfile ? (
                <div className="customer-profile-readonly">
                  <article className="customer-profile-detail-card">
                    <User size={18} />
                    <div>
                      <span>Full name</span>
                      <strong>{customerName}</strong>
                    </div>
                  </article>
                  <article className="customer-profile-detail-card">
                    <Mail size={18} />
                    <div>
                      <span>Email address</span>
                      <strong>{user?.email || 'No email available'}</strong>
                    </div>
                  </article>
                  <article className="customer-profile-detail-card">
                    <Phone size={18} />
                    <div>
                      <span>Phone number</span>
                      <strong>{user?.phone || 'Not added yet'}</strong>
                    </div>
                  </article>
                  <article className="customer-profile-detail-card">
                    <Clock size={18} />
                    <div>
                      <span>Status</span>
                      <strong>Ready for booking updates</strong>
                    </div>
                  </article>
                </div>
              ) : (
                <form className="profile-form customer-profile-editor-form" onSubmit={handleProfileSubmit}>
                  <div className="form-grid profile">
                    <div className="form-row">
                      <label>First name</label>
                      <input value={profileForm.firstName} onChange={handleProfileChange('firstName')} required />
                    </div>
                    <div className="form-row">
                      <label>Last name</label>
                      <input value={profileForm.lastName} onChange={handleProfileChange('lastName')} required />
                    </div>
                    <div className="form-row">
                      <label>Email</label>
                      <input type="email" value={profileForm.email} onChange={handleProfileChange('email')} required />
                    </div>
                    <div className="form-row">
                      <label>Phone</label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={handleProfileChange('phone')}
                        inputMode="numeric"
                        maxLength={10}
                      />
                    </div>
                  </div>
                  {profileError && <div className="auth-feedback error">{profileError}</div>}
                  {profileSuccess && (
                    <div className="auth-feedback success">
                      <CheckCircle size={16} />
                      {profileSuccess}
                    </div>
                  )}
                  <div className="customer-profile-editor-actions">
                    <button className="btn hero-cta" type="submit" disabled={profileLoading}>
                      {profileLoading ? 'Saving...' : 'Save changes'}
                    </button>
                    <button
                      type="button"
                      className="customer-profile-secondary-btn"
                      onClick={handleCancelEditing}
                      disabled={profileLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>

            <aside className="customer-profile-panel customer-profile-panel--insights glass-card">
              <div className="customer-profile-panel__header">
                <div>
                  <p className="eyebrow">Highlights</p>
                  <h2>Quick glance</h2>
                </div>
              </div>
              <div className="customer-profile-mini-stats">
                <article>
                  <span>Total bookings</span>
                  <strong>{bookings.length}</strong>
                </article>
                <article>
                  <span>Vehicles in garage</span>
                  <strong>{vehicles.length}</strong>
                </article>
                <article>
                  <span>Primary vehicle</span>
                  <strong>{primaryVehicle?.registrationNumber || 'Not added'}</strong>
                </article>
              </div>
              <div className="customer-profile-callout">
                <Sparkles size={18} />
                <div>
                  <strong>Everything is connected</strong>
                  <p>Your bookings, vehicles, and communication details now sit together in one cleaner customer view.</p>
                </div>
              </div>
              <Link to="/customer/book" className="hero-cta profile-summary__cta">
                <ArrowRight size={16} />
                Create another booking
              </Link>
            </aside>
          </section>
        </section>

        <section className="customer-vehicles glass-card vehicles-card vehicles-card-modern">
          <div className="customer-vehicles-header">
            <div>
              <p className="eyebrow">Garage</p>
              <h2>Registered vehicles</h2>
              <p>Every saved vehicle becomes easier to reuse when you create future service requests.</p>
            </div>
            <Link to="/customer/book" className="text-link">
              Add a booking
            </Link>
          </div>
          {vehicleLoading ? (
            <p>Loading vehicles…</p>
          ) : vehicleError ? (
            <p className="error-text">{vehicleError}</p>
          ) : vehicles.length === 0 ? (
            <div className="empty-state">
              <CarFront size={32} />
              <p>No vehicle records yet. Your first booking will start your digital garage.</p>
              <Link to="/customer/book" className="hero-cta">
                Book a service
              </Link>
            </div>
          ) : (
            <div className="vehicles-grid">
              {vehicles.map((vehicle) => (
                <article key={vehicle._id} className="vehicle-card modern vehicle-card-spotlight">
                  <div className="vehicle-card__header">
                    <div>
                      <p className="vehicle-reg">{vehicle.registrationNumber || 'Registration TBD'}</p>
                      <span>
                        {vehicle.make || 'Make'} {vehicle.model || 'Model'}
                      </span>
                    </div>
                    <span className="vehicle-chip">{getVehicleBookingCount(vehicle._id)} bookings</span>
                  </div>
                  <div className="vehicle-card__info">
                    <p>
                      <strong>Year</strong>
                      <span>{vehicle.year || 'Year TBD'}</span>
                    </p>
                    <p>
                      <strong>Mileage</strong>
                      <span>{vehicle.mileage ? `${vehicle.mileage} km` : 'Unknown'}</span>
                    </p>
                    <p>
                      <strong>Status</strong>
                      <span>Ready for service</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="customer-bookings glass-card bookings-card bookings-card-modern">
          <div className="customer-bookings-header">
            <div>
              <p className="eyebrow">Activity stream</p>
              <h2>Your bookings</h2>
              <p>Statuses, scheduled times, and service notes are organized as a cleaner timeline-style feed.</p>
            </div>
            <span className="booking-meta-pill">Connected to {user?.email || 'your email'}</span>
          </div>
          {loading ? (
            <p>Loading bookings…</p>
          ) : error ? (
            <p className="error-text">{error}</p>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <Clock size={36} />
              <p>No bookings yet. Start with your first request.</p>
              <Link to="/customer/book" className="hero-cta">
                Book a service
              </Link>
            </div>
          ) : (
            <div className="booking-list modern booking-list-spotlight">
              {bookings.map((booking) => (
                <article key={booking._id} className="customer-booking-card booking-card-modern">
                  <div className="customer-booking-card__header">
                    <div>
                      <p className="booking-number">#{booking.bookingNumber}</p>
                      <span className="booking-service">{booking.serviceType || 'Service request'}</span>
                    </div>
                    <span
                      className="status-pill"
                      style={{
                        background: `${statusColors[booking.status] || '#64748b'}20`,
                        color: statusColors[booking.status] || '#64748b',
                      }}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <div className="customer-booking-card__body">
                    <div>
                      <p>Vehicle</p>
                      <strong>{booking.vehicleId?.registrationNumber || 'Not entered'}</strong>
                    </div>
                    <div>
                      <p>Scheduled for</p>
                      <span>
                        {booking.bookingDate ? new Date(booking.bookingDate).toLocaleString() : 'Date pending'}
                      </span>
                    </div>
                    <div>
                      <p>Notes</p>
                      <span>{booking.description || 'No extra notes added'}</span>
                    </div>
                  </div>
                  <div className="customer-booking-card__footer">
                    <div className="booking-contact">
                      <Mail size={16} />
                      <span>Email confirmation sent</span>
                    </div>
                    <div className="booking-icons">
                      {booking.status === 'CONFIRMED' && <CheckCircle size={18} title="Booking confirmed" />}
                      {booking.status === 'CANCELLED' && <XCircle size={18} title="Booking cancelled" />}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <CustomerFooter />
    </div>
  );
};

export default CustomerProfile;
