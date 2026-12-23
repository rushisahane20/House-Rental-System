import { useCallback, useEffect, useState } from 'react';
import { Wrench, PlusCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createMaintenanceTicket,
  fetchTenantMaintenance,
  fetchOwnerMaintenance,
  updateMaintenanceTicketStatus,
} from '../services/maintenanceService';
import './MaintenancePanel.css';

const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Wi-Fi / Internet',
  'Appliance',
  'Cleaning',
  'Other',
];

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

function MaintenancePanel({ mode = 'tenant', tenantBookings = [] }) {
  const { showNotification } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tenant form state
  const uniqueBookedProperties = Array.from(
    new Map(
      tenantBookings
        .filter((b) => b.property?._id)
        .map((b) => [b.property._id, b.property])
    ).values()
  );

  const [propertyId, setPropertyId] = useState(
    uniqueBookedProperties[0]?._id || ''
  );
  const [category, setCategory] = useState('Plumbing');
  const [priority, setPriority] = useState('Medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!propertyId && uniqueBookedProperties.length > 0) {
      setPropertyId(uniqueBookedProperties[0]._id);
    }
  }, [propertyId, uniqueBookedProperties]);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const data =
        mode === 'owner'
          ? await fetchOwnerMaintenance()
          : await fetchTenantMaintenance();
      setTickets(data.tickets || []);
    } catch (err) {
      showNotification('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [mode, showNotification]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!propertyId) {
      showNotification('error', 'You need a booked property to submit a ticket.');
      return;
    }
    setSubmitting(true);
    try {
      await createMaintenanceTicket({
        propertyId,
        category,
        priority,
        title: title.trim(),
        description: description.trim(),
      });
      showNotification('success', 'Maintenance request submitted!');
      setTitle('');
      setDescription('');
      await loadTickets();
    } catch (err) {
      showNotification('error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (ticketId, nextStatus) => {
    try {
      await updateMaintenanceTicketStatus(ticketId, { status: nextStatus });
      showNotification('success', `Ticket updated to ${nextStatus}.`);
      await loadTickets();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  return (
    <div className="maint-stack">
      {mode === 'tenant' && (
        <form className="dash-card maint-form" onSubmit={handleSubmit}>
          <h3>
            <PlusCircle size={18} aria-hidden="true" />
            Submit a Maintenance Request
          </h3>

          {uniqueBookedProperties.length === 0 ? (
            <p className="dash-page-sub">
              Once you have a property booking, you can report maintenance
              issues directly to the property owner here.
            </p>
          ) : (
            <>
              <div className="maint-form__grid">
                <label>
                  Property
                  <select
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    required
                  >
                    {uniqueBookedProperties.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Category
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="maint-form__full">
                Issue Title
                <input
                  type="text"
                  placeholder="e.g. Kitchen tap leaking or Wi-Fi router reset needed"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <label className="maint-form__full">
                Description
                <textarea
                  rows={3}
                  placeholder="Describe the issue and convenient times for a technician visit..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </label>

              <div>
                <button
                  type="submit"
                  className="btn btn--accent"
                  disabled={submitting}
                >
                  {submitting && (
                    <Loader2 size={16} className="auth-spinner" aria-hidden="true" />
                  )}
                  Submit Ticket
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Tickets List */}
      <section className="dash-card">
        <div className="dash-section-head">
          <h3>
            {mode === 'owner'
              ? `Incoming Maintenance Requests (${tickets.length})`
              : `Your Maintenance Tickets (${tickets.length})`}
          </h3>
        </div>

        {loading ? (
          <p className="dash-page-sub">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="dash-empty">
            <Wrench size={32} aria-hidden="true" />
            <h4>No maintenance tickets</h4>
            <p>Everything looks good! Open and resolved tickets will appear here.</p>
          </div>
        ) : (
          <div className="maint-list">
            {tickets.map((t) => {
              const statusSlug =
                t.status === 'Resolved'
                  ? 'confirmed'
                  : t.status === 'In Progress'
                    ? 'pending'
                    : 'rejected';
              return (
                <article key={t._id} className="maint-item">
                  <div className="maint-item__head">
                    <div>
                      <span className="maint-item__code">
                        {t.ticketCode} &middot; {t.category} &middot; {t.priority} Priority
                      </span>
                      <h4>{t.title}</h4>
                      <span className="maint-item__prop">
                        {t.property?.title}
                        {mode === 'owner' && t.tenant?.name
                          ? ` — Reported by ${t.tenant.name} (${t.tenant.phone})`
                          : ''}
                      </span>
                    </div>

                    <div className="maint-item__right">
                      <span className={`status-pill status-pill--${statusSlug}`}>
                        {t.status === 'Resolved' && (
                          <CheckCircle2 size={13} style={{ marginRight: 4 }} />
                        )}
                        {t.status}
                      </span>

                      {mode === 'owner' && (
                        <select
                          className="explore-toolbar__select"
                          value={t.status}
                          onChange={(e) =>
                            handleStatusChange(t._id, e.target.value)
                          }
                          aria-label={`Update status for ${t.ticketCode}`}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      )}
                    </div>
                  </div>

                  <p className="maint-item__desc">{t.description}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default MaintenancePanel;
