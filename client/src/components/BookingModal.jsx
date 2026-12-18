import { useEffect, useState } from "react";
import { Alert, Button, Col, Form, Modal, Row } from "react-bootstrap";
import { useParking } from "../context/ParkingContext.jsx";
import { BOOKING_WINDOW_MESSAGE, defaultEntryInput, localDateInput, validateBookingWindow } from "../utils/date.js";
import { formatCurrency } from "../utils/format.js";

const vehicleTypes = ["Car", "Bike", "Motorbike", "Van", "EV", "Accessible", "Other"];

export default function BookingModal({ slot, show, onHide, onBooked }) {
  const { bookSlot } = useParking();
  const initialEntry = defaultEntryInput();
  const [form, setForm] = useState({ vehicleType: "Car", vehicleNo: "", vehicleMake: "", vehicleModel: "", vehicleColor: "", entryDate: initialEntry.date, entryTime: initialEntry.time });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (slot && show) {
      const entry = defaultEntryInput();
      setForm((previous) => ({ ...previous, vehicleType: slot.type === "Motorbike" ? "Motorbike" : slot.type || "Car", entryDate: entry.date, entryTime: entry.time }));
      setError("");
    }
  }, [slot, show]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const validation = validateBookingWindow(form.entryDate, form.entryTime);
    if (!validation.valid) return setError(validation.message);
    if (form.vehicleNo.trim().length < 3) return setError("Please provide a valid vehicle registration number.");

    setBusy(true);
    try {
      const data = await bookSlot({
        slotId: slot.id,
        vehicleNo: form.vehicleNo.trim().toUpperCase(),
        vehicleType: form.vehicleType,
        vehicleMake: form.vehicleMake.trim(),
        vehicleModel: form.vehicleModel.trim(),
        vehicleColor: form.vehicleColor.trim(),
        entryDate: form.entryDate,
        entryTime: form.entryTime
      });
      onBooked?.(data.message);
      onHide();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!slot) return null;

  return (
    <Modal show={show} onHide={onHide} centered size="lg" className="booking-modal-pro">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <div><span className="eyebrow">RESERVE PARKING</span><Modal.Title>Slot {slot.code}</Modal.Title><p>{slot.locationName} • {slot.zone} • {slot.floor}</p></div>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="policy-notice">
            <strong>48-hour booking policy</strong><br />Parking slots can only be reserved within the next 48 hours. Your final parking bill will be calculated according to your actual entry and exit times.
          </Alert>
          {error && <Alert variant="danger">{error === BOOKING_WINDOW_MESSAGE ? BOOKING_WINDOW_MESSAGE : error}</Alert>}
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3"><Form.Label>Vehicle registration number *</Form.Label><Form.Control placeholder="LEA-1234" value={form.vehicleNo} onChange={(e) => setForm({ ...form, vehicleNo: e.target.value.toUpperCase() })} required /></Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3"><Form.Label>Vehicle type *</Form.Label><Form.Select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>{vehicleTypes.map((type) => <option key={type}>{type}</option>)}</Form.Select></Form.Group>
            </Col>
          </Row>
          <Row>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Company / Make</Form.Label><Form.Control placeholder="Toyota" value={form.vehicleMake} onChange={(e) => setForm({ ...form, vehicleMake: e.target.value })} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Model</Form.Label><Form.Control placeholder="Corolla" value={form.vehicleModel} onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Color</Form.Label><Form.Control placeholder="White" value={form.vehicleColor} onChange={(e) => setForm({ ...form, vehicleColor: e.target.value })} /></Form.Group></Col>
          </Row>
          <Row>
            <Col md={6}><Form.Group className="mb-3"><Form.Label>Entry date *</Form.Label><Form.Control type="date" value={form.entryDate} min={localDateInput()} onChange={(e) => setForm({ ...form, entryDate: e.target.value })} required /></Form.Group></Col>
            <Col md={6}><Form.Group className="mb-3"><Form.Label>Expected entry time *</Form.Label><Form.Control type="time" value={form.entryTime} onChange={(e) => setForm({ ...form, entryTime: e.target.value })} required /></Form.Group></Col>
          </Row>
          <div className="booking-rate-row"><div><small>Hourly rate</small><strong>{formatCurrency(slot.pricePerHour)} per hour</strong></div><div><small>Final bill</small><strong>Calculated at actual checkout</strong></div></div>
        </Modal.Body>
        <Modal.Footer><Button variant="outline-secondary" onClick={onHide}>Cancel</Button><Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Reserving securely..." : "Confirm reservation"}</Button></Modal.Footer>
      </Form>
    </Modal>
  );
}
