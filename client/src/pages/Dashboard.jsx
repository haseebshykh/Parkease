import { Button, Card, Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useParking } from "../context/ParkingContext.jsx";
import { formatDateTime } from "../utils/date.js";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { slots, bookings } = useParking();
  const active = bookings.filter((item) => ["CONFIRMED", "CHECKED_IN"].includes(item.status));
  const completed = bookings.filter((item) => item.status === "COMPLETED");

  return (
    <Container className="page-space">
      <div className="customer-welcome">
        <div><span className="eyebrow light">CUSTOMER DASHBOARD</span><h1>Welcome back, {currentUser.name}.</h1><p>Book smart, arrive on time and pay only for your actual parking duration.</p></div>
        <Button as={Link} to="/slots" className="btn-mint" size="lg">Find parking</Button>
      </div>
      <Row className="g-4 dashboard-stats-row">
        {[
          ["Available now", slots.filter((item) => item.status === "AVAILABLE").length, "Live inventory"],
          ["Active bookings", active.length, "Reserved or checked in"],
          ["Completed visits", completed.length, "Parking history"],
          ["CNIC security", currentUser.cnicMasked || "Masked", "Protected identity"]
        ].map(([label, value, help]) => <Col sm={6} lg={3} key={label}><Card className="metric-card h-100 border-0"><Card.Body><small>{label}</small><strong>{value}</strong><span>{help}</span></Card.Body></Card></Col>)}
      </Row>

      <Row className="g-4 mt-2">
        <Col lg={8}>
          <Card className="dashboard-panel border-0 h-100"><Card.Body><div className="panel-heading"><div><span className="eyebrow">CURRENT PARKING</span><h2>Your active reservations</h2></div><Link to="/history">View all bookings</Link></div>
            {active.length ? active.slice(0, 3).map((booking) => <div className="booking-list-row" key={booking.id}><div><strong>{booking.bookingCode}</strong><span>{booking.vehicleNo} • Slot {booking.slotCode}</span></div><div><small>Expected entry</small><span>{formatDateTime(booking.scheduledEntryAt)}</span></div><StatusBadge status={booking.status} /></div>) : <div className="empty-inline"><h3>No active reservation</h3><p>Available parking can be reserved up to 48 hours before arrival.</p><Button as={Link} to="/slots" className="btn-primary-premium">Book a slot</Button></div>}
          </Card.Body></Card>
        </Col>
        <Col lg={4}>
          <Card className="policy-side-card border-0 h-100"><Card.Body><span className="eyebrow light">IMPORTANT POLICY</span><h2>Entry time matters.</h2><p>A five-minute grace period starts after the reserved entry time. If check-in is not completed, the booking expires automatically and the slot becomes available again.</p><hr /><strong>Final billing</strong><span>Actual entry → actual exit</span></Card.Body></Card>
        </Col>
      </Row>
    </Container>
  );
}
