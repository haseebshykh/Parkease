import { useState } from "react";
import { Alert, Button, Card, Container, Table } from "react-bootstrap";
import StatusBadge from "../components/StatusBadge.jsx";
import { useParking } from "../context/ParkingContext.jsx";
import { formatDateTime } from "../utils/date.js";
import { formatCurrency } from "../utils/format.js";

export default function BookingHistory() {
  const { bookings, cancelBooking } = useParking();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function cancel(id) {
    if (!window.confirm("Cancel this reservation and release the slot?")) return;
    try {
      const data = await cancelBooking(id);
      setMessage(data.message);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Container className="page-space">
      <div className="premium-page-title"><span className="eyebrow">MY PARKING RECORDS</span><h1>Bookings, parking sessions and receipts</h1><p>Review every reservation from scheduled entry to completed actual-time billing.</p></div>
      {message && <Alert variant="success">{message}</Alert>}{error && <Alert variant="danger">{error}</Alert>}
      <Card className="table-card-pro border-0 shadow-sm"><Card.Body><div className="table-responsive"><Table hover className="align-middle premium-table"><thead><tr><th>Booking</th><th>Vehicle</th><th>Slot</th><th>Schedule / Actual time</th><th>Status</th><th>Bill</th><th>Action</th></tr></thead><tbody>
        {bookings.map((item) => <tr key={item.id}><td><strong>{item.bookingCode}</strong><small>{item.locationName}</small></td><td><strong>{item.vehicleNo}</strong><small>{item.vehicleType}{item.vehicleMake ? ` • ${item.vehicleMake}` : ""}</small></td><td><strong>{item.slotCode}</strong><small>{formatCurrency(item.hourlyRate)}/hr</small></td><td><span>Scheduled: {formatDateTime(item.scheduledEntryAt)}</span><small>In: {formatDateTime(item.actualEntryAt)}<br />Out: {formatDateTime(item.actualExitAt)}</small></td><td><StatusBadge status={item.status} /></td><td><strong>{item.status === "COMPLETED" ? formatCurrency(item.finalAmount) : "At checkout"}</strong><small>{item.receiptNo || item.paymentStatus}</small></td><td>{item.status === "CONFIRMED" ? <Button size="sm" variant="outline-danger" onClick={() => cancel(item.id)}>Cancel</Button> : <span className="text-muted">—</span>}</td></tr>)}
        {!bookings.length && <tr><td colSpan="7"><div className="empty-state-pro"><h3>No bookings yet</h3><p>Your ParkEase reservation history will appear here.</p></div></td></tr>}
      </tbody></Table></div></Card.Body></Card>
    </Container>
  );
}
