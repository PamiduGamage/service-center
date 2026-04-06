import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Mail, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';

const resources = [
  { label: 'Customer Profile', href: '/customer/profile' },
  { label: 'Book a Service', href: '/customer/book' },
  { label: 'Create Account', href: '/customer/register' },
  { label: 'Customer Login', href: '/customer/login' },
];

const CustomerFooter = () => (
  <footer className="customer-footer customer-footer--creative">
    <div className="customer-footer__brand">
      <span className="customer-footer__logo">Prime AutoCare Pvt Ltd.</span>
      <p>A real-world customer portal for booking, profile updates, vehicle history, and cleaner service communication.</p>
      <div className="customer-footer__trust">
        <span><ShieldCheck size={14} /> Confirmation updates</span>
        <span><Clock3 size={14} /> Fast response windows</span>
      </div>
    </div>
    <div className="customer-footer__links">
      <strong>Explore</strong>
      {resources.map((item) => (
        <Link key={item.label} to={item.href}>
          {item.label}
        </Link>
      ))}
    </div>
    <div className="customer-footer__contact">
      <strong>Contact</strong>
      <p><Mail size={15} /> support@autocare.app</p>
      <p><PhoneCall size={15} /> +94 77 123 4567</p>
      <p><MapPin size={15} /> 24 Service Avenue, Central District</p>
      <p><Clock3 size={15} /> Mon-Sat · 7am-9pm</p>
    </div>
    <div className="customer-footer__cta">
      <p>Need a smoother service visit?</p>
      <Link className="hero-cta" to="/customer/book">
        Book a service
        <ArrowRight size={15} />
      </Link>
    </div>
  </footer>
);

export default CustomerFooter;
