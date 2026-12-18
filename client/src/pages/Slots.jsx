import { useMemo, useState } from "react";
import { Alert, Col, Container, Form, Row } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import BookingModal from "../components/BookingModal.jsx";
import SlotCard from "../components/SlotCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useParking } from "../context/ParkingContext.jsx";

export default function Slots() {
  const { currentUser } = useAuth();
  const { slots, loading } = useParking();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  const filtered = useMemo(() => slots.filter((slot) => {
    const text = `${slot.code} ${slot.locationName} ${slot.zone} ${slot.floor}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (type === "all" || slot.type === type) && (status === "all" || slot.status === status);
  }), [slots, query, type, status]);

  if (currentUser?.role === "admin") return <Navigate to="/admin/slots" replace />;
  if (currentUser?.role === "operator") return <Navigate to="/operator" replace />;

  function chooseSlot(slot) {
    if (!currentUser) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setSelected(slot);
  }

  return (
    <Container className="page-space">
      <div className="page-title-row premium-page-title">
        <div><span className="eyebrow">PARKING INVENTORY</span><h1>Find the right parking slot</h1><p>Live availability, transparent hourly rates and controlled reservations within the next 48 hours.</p></div>
        <div className="availability-summary"><strong>{slots.filter((slot) => slot.status === "AVAILABLE").length}</strong><span>available now</span></div>
      </div>
      {message && <Alert variant="success" dismissible onClose={() => setMessage("")}>{message}</Alert>}
      <div className="filter-panel-pro">
        <Row className="g-3">
          <Col lg={6}><Form.Label>Search location, zone or code</Form.Label><Form.Control value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Example: A-01, Ground Floor, Main Plaza" /></Col>
          <Col sm={6} lg={3}><Form.Label>Vehicle type</Form.Label><Form.Select value={type} onChange={(e) => setType(e.target.value)}><option value="all">All vehicle types</option>{["Car","Bike","Motorbike","Van","EV","Accessible","Other"].map((item) => <option key={item} value={item}>{item.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}</Form.Select></Col>
          <Col sm={6} lg={3}><Form.Label>Status</Form.Label><Form.Select value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{["AVAILABLE","RESERVED","OCCUPIED","MAINTENANCE","UNAVAILABLE"].map((item) => <option key={item} value={item}>{item.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}</Form.Select></Col>
        </Row>
      </div>
      {loading ? <div className="loading-state">Loading real-time parking inventory...</div> : (
        <Row className="g-4 mt-1">
          {filtered.map((slot) => <Col md={6} xl={4} key={slot.id}><SlotCard slot={slot} onBook={chooseSlot} /></Col>)}
          {!filtered.length && <Col><div className="empty-state-pro"><h3>No matching slots found</h3><p>Try changing the vehicle type, status or search term.</p></div></Col>}
        </Row>
      )}
      <BookingModal slot={selected} show={Boolean(selected)} onHide={() => setSelected(null)} onBooked={(text) => setMessage(text || "Parking slot reserved successfully.")} />
    </Container>
  );
}
