
import { useEffect, useState } from "react";
import { RefreshCw, Ticket, AlertCircle } from "lucide-react";
import { getTickets } from "../services/api";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const email = (
    localStorage.getItem("ticketrouter_customer_email") || ""
  ).trim().toLowerCase();

  async function loadTickets() {
    if (!email) {
      setTickets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getTickets({
        customer_email: email,
        limit: 200
      });

      setTickets(data.tickets || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  return (
    <div className="all-tickets-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">CUSTOMER SUPPORT</span>
          <h2>My Tickets</h2>
          <p>View and track your submitted support requests.</p>
        </div>

        <button
          className="refresh-button"
          onClick={loadTickets}
          disabled={loading || !email}
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} />
          Refresh
        </button>
      </div>

      {!email ? (
        <div className="empty-state">
          <Ticket size={25} />
          <h3>No customer email saved</h3>
          <p>
            Submit a support ticket first. Your email address will
            automatically be remembered for ticket tracking.
          </p>
        </div>
      ) : (
        <>
          <div className="ticket-list-summary">
            <div>
              <Ticket size={19} />
              <span>
                <strong>{tickets.length}</strong> of your tickets
              </span>
            </div>
            <span>{email}</span>
          </div>

          {error && (
            <div className="dashboard-error">
              <AlertCircle size={18} />
              {error}
              <button onClick={loadTickets}>Retry</button>
            </div>
          )}

          <section className="content-card all-tickets-card">
            {loading ? (
              <div className="dashboard-loading">
                <RefreshCw size={20} className="spin" />
                Loading your tickets...
              </div>
            ) : tickets.length === 0 ? (
              <div className="empty-state">
                No tickets found for this email address.
              </div>
            ) : (
              <div className="table-scroll">
                <table className="ticket-table all-tickets-table">
                  <thead>
                    <tr>
                      <th>Ticket</th>
                      <th>Subject</th>
                      <th>Assigned Queue</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>AI Confidence</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tickets.map(ticket => (
                      <tr key={ticket.id}>
                        <td className="ticket-number">
                          {ticket.ticket_number}
                        </td>

                        <td>
                          <strong>{ticket.subject}</strong>
                        </td>

                        <td>
                          {ticket.assigned_queue || "Unassigned"}
                        </td>

                        <td>
                          <span className={
                            `priority priority-${(ticket.priority || "medium").toLowerCase()}`
                          }>
                            {ticket.priority}
                          </span>
                        </td>

                        <td>
                          <span className={
                            `ticket-status status-${(ticket.status || "open").toLowerCase().replaceAll(" ", "-")}`
                          }>
                            {ticket.status}
                          </span>
                        </td>

                        <td>
                          {ticket.confidence == null
                            ? "—"
                            : `${(ticket.confidence * 100).toFixed(1)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
