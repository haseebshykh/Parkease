import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Modal, Row, Table } from "react-bootstrap";
import ParkEaseLogo from "../../components/ParkEaseLogo.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useParking } from "../../context/ParkingContext.jsx";
import { formatDateTime } from "../../utils/date.js";
import { formatCurrency } from "../../utils/format.js";

const paymentMethods = ["Cash", "Card", "Easypaisa", "JazzCash", "Bank Transfer", "Other"];

export default function OperatorDashboard() {
  const { operatorStats, searchBookings, checkInBooking, getBill, checkOutBooking, refreshAll } = useParking();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  async function search(event) {
    event?.preventDefault();
    if (query.trim().length < 2) { setNotice({ type: "danger", text: "Enter a booking ID, vehicle registration number, CNIC or customer name." }); return; }
    setBusy(true); setNotice({ type: "", text: "" });
    try { setResults(await searchBookings(query)); }
    catch (error) { setNotice({ type: "danger", text: error.message }); }
    finally { setBusy(false); }
  }

  async function checkIn(item) {
    if (!window.confirm(`Verify the customer and check in vehicle ${item.vehicleNo}?`)) return;
    setBusy(true);
    try { const data = await checkInBooking(item.id); setNotice({ type: "success", text: data.message }); await search(); }
    catch (error) { setNotice({ type: "danger", text: error.message }); }
    finally { setBusy(false); }
  }

  async function openCheckout(item) {
    setBusy(true);
    try { setCheckout({ ...(await getBill(item.id)), completed: false }); setPaymentMethod("Cash"); }
    catch (error) { setNotice({ type: "danger", text: error.message }); }
    finally { setBusy(false); }
  }

  async function completeCheckout() {
    setBusy(true);
    try {
      const data = await checkOutBooking(checkout.booking.id, paymentMethod);
      setCheckout({ ...checkout, booking: data.booking, receipt: data.receipt, completed: true });
      setNotice({ type: "success", text: data.message });
      await refreshAll({ silent: true });
    } catch (error) { setNotice({ type: "danger", text: error.message }); }
    finally { setBusy(false); }
  }

  async function finishReceipt() {
    setCheckout(null);
    setResults([]);
    setQuery("");
    await refreshAll({ silent: true }).catch(() => {});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function printReceipt() {
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener("afterprint", finishOnce);
      finishReceipt();
    };
    window.addEventListener("afterprint", finishOnce, { once: true });
    window.print();
    // Most browsers return from window.print() after the dialog closes. The timeout
    // is a fallback for environments that do not dispatch the afterprint event.
    window.setTimeout(finishOnce, 400);
  }

  const metrics = [
    ["Total slots", operatorStats.totalSlots || 0],
    ["Available", operatorStats.availableSlots || 0],
    ["Reserved", operatorStats.reservedSlots || 0],
    ["Occupied", operatorStats.occupiedSlots || 0],
    ["Maintenance / unavailable", operatorStats.maintenanceUnavailable || 0],
    ["Active check-ins", operatorStats.activeCheckIns || 0],
    ["Completed today", operatorStats.completedToday || 0]
  ];

  return (
    <Container className="page-space">
      <div className="operator-header"><div><span className="eyebrow light">OPERATOR CONTROL DESK</span><h1>Entry, parking, payment and exit.</h1><p>Use booking ID or vehicle registration first for the fastest and safest verification.</p></div><span className="operator-live"><i /> Shift active</span></div>
      <Row className="g-3 dashboard-stats-row">{metrics.map(([label, value]) => <Col sm={6} md={4} xl key={label}><Card className="metric-card operator-metric border-0 h-100"><Card.Body><small>{label}</small><strong>{value}</strong></Card.Body></Card></Col>)}</Row>
      {notice.text && <Alert className="mt-4" variant={notice.type}>{notice.text}</Alert>}
      <Card className="operator-search-card border-0 mt-4"><Card.Body><Form onSubmit={search}><Row className="g-3 align-items-end"><Col lg={9}><Form.Label>Search an active or scheduled booking</Form.Label><Form.Control size="lg" placeholder="Booking ID, vehicle number, CNIC or customer name" value={query} onChange={(e) => setQuery(e.target.value)} /></Col><Col lg={3}><Button type="submit" size="lg" className="btn-primary-premium w-100" disabled={busy}>{busy ? "Searching..." : "Search booking"}</Button></Col></Row></Form></Card.Body></Card>
      <Card className="table-card-pro border-0 shadow-sm mt-4"><Card.Body><div className="table-responsive"><Table hover className="premium-table align-middle"><thead><tr><th>Customer</th><th>Booking & vehicle</th><th>Slot</th><th>Time</th><th>Status</th><th>Action</th></tr></thead><tbody>
        {results.map((item) => <tr key={item.id}><td><strong>{item.userName}</strong><small>{item.userCnicMasked}<br />{item.userEmail}</small></td><td><strong>{item.bookingCode}</strong><small>{item.vehicleNo} • {item.vehicleType}</small></td><td><strong>{item.slotCode}</strong><small>{item.locationName}</small></td><td><span>Reserved: {formatDateTime(item.scheduledEntryAt)}</span><small>Actual entry: {formatDateTime(item.actualEntryAt)}</small></td><td><StatusBadge status={item.status} /></td><td><div className="d-flex gap-2">{item.status === "CONFIRMED" && <Button size="sm" variant="success" onClick={() => checkIn(item)} disabled={busy}>Verify & check in</Button>}{item.status === "CHECKED_IN" && <Button size="sm" className="btn-primary-premium" onClick={() => openCheckout(item)} disabled={busy}>Calculate checkout bill</Button>}{!["CONFIRMED", "CHECKED_IN"].includes(item.status) && <span className="text-muted">No action available</span>}</div></td></tr>)}
        {!results.length && <tr><td colSpan="6"><div className="empty-state-pro"><h3>Search for a booking</h3><p>Only confirmed bookings can be checked in, and only checked-in vehicles can be checked out.</p></div></td></tr>}
      </tbody></Table></div></Card.Body></Card>

      <Modal show={Boolean(checkout)} onHide={() => setCheckout(null)} centered className="receipt-modal">
        <Modal.Header closeButton><Modal.Title>{checkout?.completed ? "Receipt preview" : "Checkout payment"}</Modal.Title></Modal.Header>
        <Modal.Body>{checkout && (checkout.completed ? (
          <div className="clean-receipt" id="printable-receipt">
            <ParkEaseLogo />
            <h2>ParkEase Parking Receipt</h2>
            <div className="clean-receipt__rows">
              <div><span>Customer name</span><strong>{checkout.receipt.customerName}</strong></div>
              <div><span>Check-in time</span><strong>{formatDateTime(checkout.receipt.actualEntryAt)}</strong></div>
              <div><span>Checkout time</span><strong>{formatDateTime(checkout.receipt.actualExitAt)}</strong></div>
              <div className="total"><span>Final payment amount</span><strong>{formatCurrency(checkout.receipt.finalAmount)}</strong></div>
            </div>
            <p>Thank you for parking with ParkEase.</p>
          </div>
        ) : (
          <div className="checkout-summary">
            <div><span>Customer</span><strong>{checkout.booking.userName}</strong></div>
            <div><span>Actual check-in</span><strong>{formatDateTime(checkout.booking.actualEntryAt)}</strong></div>
            <div><span>Current checkout time</span><strong>{formatDateTime(checkout.exitAt)}</strong></div>
            <div><span>Calculated duration</span><strong>{checkout.bill.billableMinutes} minutes</strong></div>
            <div className="checkout-summary__total"><span>Backend-calculated amount</span><strong>{formatCurrency(checkout.bill.finalAmount)}</strong></div>
            <Form.Group className="mt-4"><Form.Label>Payment method *</Form.Label><Form.Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>{paymentMethods.map((item) => <option key={item}>{item}</option>)}</Form.Select></Form.Group>
          </div>
        ))}</Modal.Body>
        <Modal.Footer>{checkout?.completed ? <><Button variant="outline-secondary" onClick={finishReceipt}>Close receipt</Button><Button onClick={printReceipt} className="btn-primary-premium">Print Receipt</Button></> : <><Button variant="outline-secondary" onClick={() => setCheckout(null)}>Cancel</Button><Button className="btn-primary-premium" onClick={completeCheckout} disabled={busy}>{busy ? "Processing payment..." : "Confirm payment & complete checkout"}</Button></>}</Modal.Footer>
      </Modal>
    </Container>
  );
}
