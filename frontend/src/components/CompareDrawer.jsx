import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, ArrowUpRight, Trash2 } from 'lucide-react';
import './CompareDrawer.css';

function CompareDrawer({ properties, onRemove, onClear }) {
  const [modalOpen, setModalOpen] = useState(false);

  if (!properties || properties.length === 0) return null;

  const lowestRent = Math.min(...properties.map((p) => Number(p.price) || Infinity));

  return (
    <>
      {/* Sticky Bottom Tray */}
      <div className="compare-tray" role="region" aria-label="Property comparison tray">
        <div className="container compare-tray__inner">
          <div className="compare-tray__items">
            <span className="compare-tray__label">
              <Scale size={16} aria-hidden="true" />
              Compare ({properties.length}/3)
            </span>

            {properties.map((prop) => (
              <div key={prop.id} className="compare-chip">
                <img src={prop.image} alt={prop.title} />
                <span>{prop.title}</span>
                <button
                  type="button"
                  onClick={() => onRemove(prop.id)}
                  aria-label={`Remove ${prop.title} from comparison`}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>

          <div className="compare-tray__actions">
            <button
              type="button"
              className="btn btn--ghost compare-tray__clear"
              onClick={onClear}
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear
            </button>
            <button
              type="button"
              className="btn btn--accent"
              disabled={properties.length < 2}
              onClick={() => setModalOpen(true)}
            >
              Compare Now
            </button>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      {modalOpen && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Property Comparison"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="compare-modal__head">
              <h2>
                <Scale size={20} aria-hidden="true" />
                Side-by-Side Property Comparison
              </h2>
              <button
                type="button"
                className="confirm-card__close"
                style={{ position: 'static' }}
                onClick={() => setModalOpen(false)}
                aria-label="Close comparison"
              >
                <X size={18} />
              </button>
            </div>

            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    {properties.map((p) => (
                      <th key={p.id}>
                        <div className="compare-col-head">
                          <img src={p.image} alt={p.title} />
                          <strong>{p.title}</strong>
                          <span>{p.location}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Monthly Rent</td>
                    {properties.map((p) => (
                      <td
                        key={p.id}
                        className={
                          p.price === lowestRent ? 'compare-best' : ''
                        }
                      >
                        <strong>₹{p.price.toLocaleString('en-IN')}/mo</strong>
                        {p.price === lowestRent && (
                          <span className="compare-best-tag">Best Value</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Property Type</td>
                    {properties.map((p) => (
                      <td key={p.id}>{p.type}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Configuration</td>
                    {properties.map((p) => (
                      <td key={p.id}>
                        {p.bedrooms} BHK &middot; {p.bathrooms} Baths
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Built-up Area</td>
                    {properties.map((p) => (
                      <td key={p.id}>{p.area.toLocaleString('en-IN')} sq ft</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Furnishing</td>
                    {properties.map((p) => (
                      <td key={p.id}>{p.furnishing}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Availability</td>
                    {properties.map((p) => (
                      <td key={p.id}>{p.availability}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Rating</td>
                    {properties.map((p) => (
                      <td key={p.id}>
                        {p.reviewCount > 0
                          ? `★ ${Number(p.averageRating).toFixed(1)} (${p.reviewCount})`
                          : 'New'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Amenities</td>
                    {properties.map((p) => (
                      <td key={p.id}>
                        {(p.amenities || []).slice(0, 5).join(', ') || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Action</td>
                    {properties.map((p) => (
                      <td key={p.id}>
                        <Link
                          to={`/property/${p.routeId || p.id}`}
                          className="btn btn--accent"
                          style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '0.84rem' }}
                          onClick={() => setModalOpen(false)}
                        >
                          View Details
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CompareDrawer;
