import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle,
  Gauge,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import CustomerNavbar from '../../components/CustomerNavbar';
import CustomerFooter from '../../components/CustomerFooter';

const featureList = [
  {
    title: 'Live booking clarity',
    body: 'Requests, preferred times, and workshop notes stay visible in one polished customer experience.',
  },
  {
    title: 'Premium follow-up',
    body: 'Every milestone generates clear communication so customers are never guessing about the next step.',
  },
  {
    title: 'Service memory',
    body: 'Vehicles, invoices, and repeat work history stay organized and easy to revisit from the portal.',
  },
];

const operations = [
  {
    icon: Users,
    title: 'Admin command center',
    copy: 'Oversee the day, approve demand, and balance staff and bays without fragmented spreadsheets.',
  },
  {
    icon: Truck,
    title: 'Workshop coordination',
    copy: 'Technicians receive cleaner handoff context so each booking moves from intake to completion faster.',
  },
  {
    icon: BookOpen,
    title: 'Customer self-service',
    copy: 'The client portal makes profile updates, bookings, and progress checks feel simple and premium.',
  },
];

const trustSignals = [
  { label: 'Response target', value: 'Within 1 business day' },
  { label: 'Customer visibility', value: 'Booking and history in one place' },
  { label: 'Workshop flow', value: 'Better technician handoff' },
];

const timeline = [
  { step: '01', title: 'Request service', copy: 'Customer sends vehicle details and a preferred time window.' },
  { step: '02', title: 'Confirm slot', copy: 'The workshop aligns availability, parts, and service scope.' },
  { step: '03', title: 'Track progress', copy: 'Customers receive confirmation and status visibility before arrival.' },
  { step: '04', title: 'Return prepared', copy: 'Final notes and history remain attached to the customer profile.' },
];

const serviceMoments = [
  {
    icon: CalendarClock,
    title: 'Request in minutes',
    copy: 'Select the visit timing, explain the issue, and send complete vehicle details without a phone chase.',
  },
  {
    icon: MessageSquare,
    title: 'Stay updated clearly',
    copy: 'The customer portal keeps your booking trail, service notes, and next steps readable from one place.',
  },
  {
    icon: Gauge,
    title: 'Arrive prepared',
    copy: 'The team can review the request before you arrive, reducing confusion at the counter and in the bay.',
  },
];

const pageLinks = [
  { label: 'Create profile', href: '/customer/register' },
  { label: 'Customer login', href: '/customer/login' },
  { label: 'Book a service', href: '/customer/book' },
  { label: 'Customer dashboard', href: '/customer/profile' },
  { label: 'Admin login', href: '/admin/login' },
  { label: 'Admin dashboard', href: '/admin/dashboard' },
];

const LandingPage = () => (
  <div className="customer-site landing-site">
    <CustomerNavbar />
    <main className="landing-page landing-page-modern landing-page-editorial customer-landing-revamp">
      <section className="landing-showcase glass-card customer-landing-hero">
        <div className="landing-showcase__copy">
          <p className="eyebrow">Modern workshop experience</p>
          <h1>
            <span>Vehicle service,</span>
            <span>designed like a real customer portal.</span>
          </h1>
          <p className="landing-showcase__lead">
            Book faster, track clearly, and move through service with the kind of calm, guided flow people expect from a modern workshop brand.
          </p>
          <div className="landing-showcase__actions">
            <Link className="hero-cta" to="/customer/register">
              Create profile
              <ArrowRight size={16} />
            </Link>
            <Link className="text-link" to="/customer/login">
              Customer login
            </Link>
          </div>
          <div className="landing-showcase__signals">
            <span>Fast booking</span>
            <span>Live progress</span>
            <span>Stored history</span>
          </div>
          <div className="customer-landing-trust">
            {trustSignals.map((item) => (
              <article key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </article>
            ))}
          </div>
        </div>

        <div className="landing-showcase__visual">
          <div className="landing-hero-composition">
            <article className="landing-hero-panel landing-hero-panel--main">
              <div className="landing-hero-panel__eyebrow">
                <ShieldCheck size={16} />
                <span>Trusted workflow</span>
              </div>
              <strong>Everything a customer needs before arrival.</strong>
              <p>One clean flow for booking, profile updates, and service visibility.</p>
            </article>
            <article className="landing-hero-panel landing-hero-panel--accent">
              <Wrench size={18} />
              <div>
                <strong>Prepared workshop</strong>
                <span>Fewer calls. Better handoff.</span>
              </div>
            </article>
            <article className="landing-hero-stat">
              <span>Customer portal</span>
              <strong>Clear from first click</strong>
            </article>
            <article className="landing-hero-panel landing-hero-panel--contact">
              <PhoneCall size={18} />
              <div>
                <strong>Support when needed</strong>
                <span>Calls still help, but the portal handles the routine work first.</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-storyband customer-story-grid">
        <article className="landing-storyband__intro glass-card">
          <p className="eyebrow">Customer-first pages</p>
          <h2>A creative layout system built around trust, timing, and clarity</h2>
          <p>
            These pages now feel closer to a real service brand: fewer dead ends, stronger guidance, and more useful context at every step from registration to booking.
          </p>
        </article>
        <div className="landing-storyband__features">
          {featureList.map((feature) => (
            <article key={feature.title} className="landing-feature-card">
              <CheckCircle size={28} />
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="customer-service-moments">
        {serviceMoments.map((item) => (
          <article key={item.title} className="customer-service-moment glass-card">
            <item.icon size={22} />
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
          </article>
        ))}
      </section>

      <section className="landing-operations glass-card">
        <div className="section-heading">
          <p className="eyebrow">Operational rhythm</p>
          <h2>Three views, one consistent client brand</h2>
        </div>
        <div className="landing-operations__grid">
          {operations.map((item) => (
            <article key={item.title} className="landing-operation-card">
              <item.icon size={24} />
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
        <div className="landing-journey">
          {timeline.map((item) => (
            <article key={item.step}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-access glass-card">
        <div>
          <p className="eyebrow">Direct access</p>
          <h2>Jump into the pages you need</h2>
        </div>
        <div className="landing-access__grid">
          {pageLinks.map((link) => (
            <Link key={link.href} to={link.href}>
              <span>{link.label}</span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      </section>

      <section className="customer-landing-cta glass-card">
        <div>
          <p className="eyebrow">Ready to begin</p>
          <h2>Start with a profile, then book with confidence.</h2>
        </div>
        <div className="customer-landing-cta__actions">
          <Link className="hero-cta" to="/customer/register">
            Create customer profile
            <ArrowRight size={16} />
          </Link>
          <Link className="text-link" to="/customer/book">
            Go straight to booking
          </Link>
        </div>
      </section>
    </main>
    <CustomerFooter />
  </div>
);

export default LandingPage;
