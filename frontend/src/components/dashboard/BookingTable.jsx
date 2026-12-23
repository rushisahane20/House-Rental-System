import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  XCircle,
  CreditCard,
  Loader2,
  FileText,
  Receipt,
} from 'lucide-react';
import './BookingTable.css';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const isCancellable = (status) =>
  status === 'Pending' || status === 'Confirmed';

function BookingTable({
  bookings,
  onRequestCancel,
  onPayNow,
  onDownloadReceipt,
  onDownloadAgreement,
  payingBookingId = null,
}) {
  return (
    <div className="booking-table-wrap">
      <table className="booking-table">
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Property</th>
            <th>Move-in</th>
            <th>Payable / Rent</th>
            <th>Booking Status</th>
            <th>Payment</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => {
            const property = booking.property || {};
            const routeId = property.externalId || property._id || '';
            const statusSlug = (booking.status || 'Pending').toLowerCase();
            const paymentStatus = booking.paymentStatus || 'Pending';
            const paymentSlug =
              paymentStatus === 'Paid'
                ? 'confirmed'
                : paymentStatus === 'Failed'
                  ? 'rejected'
                  : paymentStatus === 'Refunded'
                    ? 'cancelled'
                    : 'pending';
            const canCancel = isCancellable(booking.status);
            const canPay =
              booking.status === 'Confirmed' && paymentStatus !== 'Paid';
            const isPaying = payingBookingId === booking._id;
            const payable =
              booking.payableNow ||
              (booking.monthlyRent || 0) + (booking.securityDeposit || 0);

            return (
              <tr key={booking._id}>
                <td data-label="Booking ID" className="booking-table__code">
                  {booking.bookingCode}
                </td>
                <td data-label="Property">
                  <div className="booking-table__prop">
                    <strong>{property.title || 'Property'}</strong>
                    <span>{property.location || ''}</span>
                  </div>
                </td>
                <td data-label="Move-in">
                  {formatDate(booking.moveInDate)}
                </td>
                <td data-label="Payable / Rent" className="booking-table__rent">
                  <div>₹{payable.toLocaleString('en-IN')}</div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                    Rent: ₹{(booking.monthlyRent || 0).toLocaleString('en-IN')}/mo
                  </span>
                </td>
                <td data-label="Booking Status">
                  <span className={`status-pill status-pill--${statusSlug}`}>
                    {booking.status}
                  </span>
                </td>
                <td data-label="Payment">
                  <span className={`status-pill status-pill--${paymentSlug}`}>
                    {paymentStatus}
                  </span>
                </td>
                <td data-label="Actions">
                  <div className="booking-table__actions">
                    {canPay && onPayNow && (
                      <button
                        type="button"
                        className="btn btn--accent booking-table__btn"
                        disabled={isPaying}
                        onClick={() => onPayNow(booking)}
                      >
                        {isPaying ? (
                          <Loader2 size={14} className="auth-spinner" aria-hidden="true" />
                        ) : (
                          <CreditCard size={14} aria-hidden="true" />
                        )}
                        {isPaying ? 'Processing...' : 'Pay Now'}
                      </button>
                    )}

                    {paymentStatus === 'Paid' && onDownloadReceipt && (
                      <button
                        type="button"
                        className="btn btn--outline booking-table__btn"
                        onClick={() => onDownloadReceipt(booking)}
                        title="Download Payment Receipt PDF"
                      >
                        <Receipt size={14} aria-hidden="true" />
                        Receipt
                      </button>
                    )}

                    {(booking.status === 'Confirmed' ||
                      booking.status === 'Completed') &&
                      onDownloadAgreement && (
                        <button
                          type="button"
                          className="btn btn--outline booking-table__btn"
                          onClick={() => onDownloadAgreement(booking)}
                          title="Download Rental Agreement PDF"
                        >
                          <FileText size={14} aria-hidden="true" />
                          Agreement
                        </button>
                      )}

                    {routeId && (
                      <Link
                        to={`/property/${routeId}`}
                        className="btn btn--outline booking-table__btn"
                      >
                        Details
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    )}

                    <button
                      type="button"
                      className="btn booking-table__cancel-btn"
                      disabled={!canCancel}
                      onClick={() => onRequestCancel(booking)}
                      title={
                        canCancel
                          ? 'Cancel this booking'
                          : 'This booking cannot be cancelled'
                      }
                    >
                      <XCircle size={14} aria-hidden="true" />
                      Cancel
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default BookingTable;
