import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { createPropertyBooking } from '../services/tenantService';
import './BookingModal.css';

const DURATION_OPTIONS = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '11 Months', value: 11 },
  { label: '12 Months', value: 12 },
  { label: '24 Months', value: 24 },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s()-]{10,15}$/;

const todayIso = () => new Date().toISOString().split('T')[0];

function BookingModal({ isOpen, property, user, onClose, onBooked }) {
  const [tenantName, setTenantName] = useState(user?.name || '');
  const [tenantEmail, setTenantEmail] = useState(user?.email || '');
  const [tenantPhone, setTenantPhone] = useState(user?.phone || '');
  const [moveInDate, setMoveInDate] = useState('');
  const [rentalDuration, setRentalDuration] = useState(6);
  const [numberOfTenants, setNumberOfTenants] = useState(1);
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  if (!isOpen || !property) return null;

  const monthlyRent = Number(property.price) || 0;
  const securityDeposit =
    property.securityDeposit && property.securityDeposit > 0
      ? Number(property.securityDeposit)
      : monthlyRent * 2;
  const totalRent = monthlyRent * Number(rentalDuration);
  const estimatedTotal = totalRent + securityDeposit;
  const payableNow = monthlyRent + securityDeposit;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!tenantName.trim() || tenantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!EMAIL_REGEX.test(tenantEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!PHONE_REGEX.test(tenantPhone.trim())) {
      setError('Please enter a valid mobile number (10–15 digits).');
      return;
    }

    if (!moveInDate) {
      setError('Please select a preferred move-in date.');
      return;
    }

    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await createPropertyBooking({
        propertyId: property.id,
        tenantName: tenantName.trim(),
        tenantEmail: tenantEmail.trim(),
        tenantPhone: tenantPhone.trim(),
        moveInDate,
        rentalDuration: Number(rentalDuration),
        numberOfTenants: Number(numberOfTenants),
        notes: notes.trim(),
      });
      setCreatedBooking(data.booking);
      if (onBooked) onBooked(data.booking);
    } catch (err) {
      setError(err.message || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="booking-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="booking-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="booking-modal__close"
          onClick={onClose}
          aria-label="Close booking form"
        >
          <X size={20} />
        </button>

        {createdBooking ? (
          <div className="booking-modal__success">
            <div className="booking-modal__success-icon">
              <CheckCircle2 size={36} aria-hidden="true" />
            </div>
            <h2>Booking Request Submitted!</h2>
            <p>
              Your request <strong>{createdBooking.bookingCode}</strong> for{' '}
              <strong>{property.title}</strong> is now{' '}
              <span className="status-pill status-pill--pending">Pending</span>{' '}
              owner approval.
            </p>
            <div className="booking-modal__success-box">
              <div>
                <span>Move-in Date</span>
                <strong>
                  {new Date(createdBooking.moveInDate).toLocaleDateString('en-IN')}
                </strong>
              </div>
              <div>
                <span>Rental Duration</span>
                <strong>{createdBooking.rentalDuration} Months</strong>
              </div>
              <div>
                <span>Payable Upon Approval</span>
                <strong>
                  ₹{(createdBooking.payableNow || payableNow).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>
            <p className="booking-modal__next-step">
              Once the property owner accepts your request, you will be notified
              and can complete payment securely via Razorpay in{' '}
              <strong>My Bookings</strong>.
            </p>
            <div className="booking-modal__success-actions">
              <button
                type="button"
                className="btn btn--outline"
                onClick={onClose}
              >
                Continue Browsing
              </button>
              <Link
                to="/dashboard/tenant/bookings"
                className="btn btn--accent"
                onClick={onClose}
              >
                Go to My Bookings
              </Link>
            </div>
          </div>
        ) : (
          <form className="booking-modal__form" onSubmit={handleSubmit}>
            <div className="booking-modal__header">
              <h2 id="booking-modal-title">Book This Property</h2>
              <p>
                {property.title} &middot; {property.location}
              </p>
            </div>

            {error && (
              <div className="booking-modal__error" role="alert">
                <AlertCircle size={17} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="booking-modal__body">
              <div className="booking-modal__fields">
                <div className="bm-grid">
                  <div className="bm-field">
                    <label htmlFor="bm-name">Tenant Name *</label>
                    <input
                      id="bm-name"
                      type="text"
                      value={tenantName}
                      onChange={(e) => setTenantName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="bm-field">
                    <label htmlFor="bm-email">Email Address *</label>
                    <input
                      id="bm-email"
                      type="email"
                      value={tenantEmail}
                      onChange={(e) => setTenantEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="bm-field">
                    <label htmlFor="bm-phone">Mobile Number *</label>
                    <input
                      id="bm-phone"
                      type="tel"
                      value={tenantPhone}
                      onChange={(e) => setTenantPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="bm-field">
                    <label htmlFor="bm-movein">
                      <Calendar size={13} aria-hidden="true" /> Move-in Date *
                    </label>
                    <input
                      id="bm-movein"
                      type="date"
                      min={todayIso()}
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="bm-field">
                    <label htmlFor="bm-duration">Rental Duration *</label>
                    <select
                      id="bm-duration"
                      value={rentalDuration}
                      onChange={(e) => setRentalDuration(Number(e.target.value))}
                    >
                      {DURATION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="bm-field">
                    <label htmlFor="bm-tenants">
                      <Users size={13} aria-hidden="true" /> Number of Tenants *
                    </label>
                    <input
                      id="bm-tenants"
                      type="number"
                      min="1"
                      max="15"
                      value={numberOfTenants}
                      onChange={(e) => setNumberOfTenants(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <div className="bm-field">
                  <label htmlFor="bm-notes">Additional Message (Optional)</label>
                  <textarea
                    id="bm-notes"
                    rows={3}
                    placeholder="Share your occupation, preferred move-in time, or any questions for the owner..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <label className="bm-terms">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>
                    I agree to Rentify&apos;s{' '}
                    <Link to="/about" target="_blank">
                      Terms and Conditions
                    </Link>{' '}
                    and rental booking policy.
                  </span>
                </label>
              </div>

              {/* Dynamic Rental Cost Summary */}
              <aside className="bm-summary">
                <h3>Booking Summary</h3>
                <div className="bm-summary__prop">
                  <strong>{property.title}</strong>
                  <span>{property.location}</span>
                </div>

                <div className="bm-summary__rows">
                  <div>
                    <span>Monthly Rent</span>
                    <strong>₹{monthlyRent.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span>Security Deposit</span>
                    <strong>₹{securityDeposit.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span>Total Rent ({rentalDuration} months)</span>
                    <strong>₹{totalRent.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="bm-summary__estimated">
                    <span>Estimated Lease Total</span>
                    <strong>₹{estimatedTotal.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="bm-summary__payable">
                  <div className="bm-summary__payable-head">
                    <span>Payable Now (Upon Owner Approval)</span>
                    <strong>₹{payableNow.toLocaleString('en-IN')}</strong>
                  </div>
                  <p>
                    <Info size={13} aria-hidden="true" /> Includes 1st month&apos;s
                    rent + refundable security deposit. No charge today until the
                    owner accepts.
                  </p>
                </div>

                <button
                  type="submit"
                  className="btn btn--accent bm-summary__submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="auth-spinner" aria-hidden="true" />
                      Submitting Request...
                    </>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>

                <p className="bm-summary__trust">
                  <ShieldCheck size={14} aria-hidden="true" />
                  Secured by Razorpay &amp; Rentify Buyer Protection
                </p>
              </aside>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookingModal;
