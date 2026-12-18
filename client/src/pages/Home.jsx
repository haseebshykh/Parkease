import { Button, Card, Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useParking } from "../context/ParkingContext.jsx";
import { formatCurrency } from "../utils/format.js";
import HomeCarousel from "../components/HomeCarousel.jsx";

const services = [
  ["01", "Online Slot Booking", "Check live availability and reserve a suitable parking slot within the next 48 hours."],
  ["02", "24/7 Parking Facility", "ParkEase is designed for round-the-clock parking operations, day and night."],
  ["03", "Multi-Vehicle Parking", "Cars, bikes, vans, EVs, accessible vehicles and other supported vehicle types."],
  ["04", "Real-Time Availability", "Available, reserved, occupied, maintenance and unavailable statuses remain visible."],
  ["05", "Actual-Time Billing", "Final charges are calculated from the actual operator-recorded entry and exit times."],
  ["06", "Secure User Accounts", "Unique email and CNIC verification with securely hashed passwords and protected records."],
  ["07", "Operator-Assisted Entry & Exit", "Fast verification, check-in, checkout, payment collection and automatic slot release."],
  ["08", "Complaint & Support", "Submit complaints, feedback and contact requests directly to the ParkEase team."]
];

const reasons = [
  "Easy parking slot booking",
  "Fair hourly billing",
  "24/7 availability",
  "Secure user verification",
  "Multiple vehicle support",
  "Real-time slot status",
  "Fast operator-assisted exit",
  "Transparent payment calculation",
  "Complaint and feedback support",
  "Mobile and web experience"
];

export default function Home() {
  const { slots, testimonials } = useParking();
  const available = slots.filter((slot) => slot.status === "AVAILABLE");
  const rateValues = slots.map((slot) => Number(slot.pricePerHour || 0)).filter((value) => value > 0);
  const startingRate = rateValues.length ? Math.min(...rateValues) : 0;

  return (
    <>
      <section className="commercial-hero">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <span className="eyebrow light">SMART PARKING • OPEN 24/7</span>
              <h1>Smart Parking Made Simple, Secure and Convenient.</h1>
              <p className="lead">
                Book your parking slot within seconds, enter at your selected time and pay only for the actual duration of your stay.
              </p>
              <div className="d-flex gap-3 flex-wrap hero-actions">
                <Button as={Link} to="/slots" size="lg" className="btn-mint">Book a Parking Slot</Button>
                <Button as={Link} to="/slots" size="lg" variant="outline-light">View Available Slots</Button>
              </div>
              <div className="hero-trust-row">
                <span><strong>{available.length}</strong> slots available now</span>
                <span><strong>48h</strong> controlled booking window</span>
                <span><strong>Actual</strong> usage billing</span>
              </div>
            </Col>
            <Col lg={5}>
              <div className="parking-command-card">
                <div className="command-card__header">
                  <div><span className="live-dot" /> LIVE PARKING</div>
                  <span>ParkEase Main Plaza</span>
                </div>
                <div className="parking-building">
                  <div className="building-top"><span>P</span><strong>24/7</strong></div>
                  <div className="parking-grid">
                    {slots.slice(0, 8).map((slot) => (
                      <div key={slot.id} className={`visual-slot is-${String(slot.status).toLowerCase()}`}>
                        <span>{slot.code}</span>
                        <small>{String(slot.status).toLowerCase()}</small>
                      </div>
                    ))}
                    {!slots.length && [1,2,3,4,5,6].map((item) => <div key={item} className="visual-slot is-available"><span>A-0{item}</span><small>available</small></div>)}
                  </div>
                </div>
                <div className="command-card__footer">
                  <div><small>Starting rate</small><strong>{formatCurrency(startingRate)}/hr</strong></div>
                  <Link to="/slots">Find your slot →</Link>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="carousel-section"><Container><HomeCarousel /></Container></section>

      <section className="commercial-section" id="about">
        <Container>
          <Row className="g-5 align-items-center">
            <Col lg={6}>
              <span className="eyebrow">ABOUT PARKEASE</span>
              <h2 className="display-section-title">Parking operations designed around real people.</h2>
            </Col>
            <Col lg={6}>
              <p className="section-lead">
                ParkEase is a smart parking management platform designed to make parking simple, transparent and efficient. It allows users to reserve available parking slots, register different vehicles for each booking and pay according to their actual parking duration.
              </p>
              <p className="text-muted mb-0">
                Operators and administrators receive dedicated tools for entry, exit, billing, complaints, feedback, payments and occupancy management.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="commercial-section section-soft">
        <Container>
          <div className="section-heading premium-heading">
            <span>HOW IT WORKS</span>
            <h2>From reservation to exit in four clear steps</h2>
          </div>
          <Row className="g-4 mt-2">
            {[
              ["1", "Find a slot", "View live parking inventory by vehicle type, location, floor and hourly rate."],
              ["2", "Reserve within 48 hours", "Enter the vehicle you are using for this booking and select a valid arrival time."],
              ["3", "Operator check-in", "At arrival, the operator verifies your booking and records the actual entry time."],
              ["4", "Pay on actual exit", "The operator records checkout, calculates the fair bill, receives payment and releases the slot."]
            ].map(([number, title, text]) => (
              <Col md={6} lg={3} key={number}>
                <Card className="process-card h-100 border-0">
                  <Card.Body><span>{number}</span><h3>{title}</h3><p>{text}</p></Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="commercial-section" id="services">
        <Container>
          <div className="section-heading premium-heading">
            <span>OUR SERVICES</span>
            <h2>A complete smart-parking service, not just a booking screen</h2>
            <p>Every feature supports a real operational requirement for users, operators and administrators.</p>
          </div>
          <Row className="g-4 mt-2">
            {services.map(([number, title, text]) => (
              <Col md={6} lg={3} key={title}>
                <Card className="service-card h-100 border-0 shadow-sm">
                  <Card.Body><span className="service-number">{number}</span><h3>{title}</h3><p>{text}</p></Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="mission-band">
        <Container>
          <Row className="g-4 align-items-center">
            <Col lg={4}><span className="eyebrow light">OUR MISSION</span><h2>Less parking stress. Fairer parking business.</h2></Col>
            <Col lg={8}>
              <p>Our mission is to provide a smart, secure and convenient parking experience through modern technology. ParkEase aims to reduce parking difficulties, prevent unnecessary slot blocking and offer fair hourly billing based on actual parking duration.</p>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="commercial-section">
        <Container>
          <Row className="g-5 align-items-center">
            <Col lg={5}>
              <span className="eyebrow">WHY CHOOSE PARKEASE</span>
              <h2 className="display-section-title">Built for convenience, control and transparency.</h2>
              <p className="section-lead">A controlled 48-hour booking window protects parking availability, while actual-time billing keeps every customer charge understandable.</p>
              <Button as={Link} to="/register" className="btn-primary-premium" size="lg">Create your secure account</Button>
            </Col>
            <Col lg={7}>
              <div className="reason-grid">
                {reasons.map((reason) => <div key={reason}><span>✓</span>{reason}</div>)}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="commercial-section section-soft">
        <Container>
          <Row className="g-4">
            <Col lg={4}>
              <Card className="policy-card h-100 border-0">
                <Card.Body><span className="eyebrow">BOOKING POLICY</span><h2>Reserve only when your plan is real.</h2><p>Parking slots can only be reserved within the next 48 hours. This prevents long-term blocking and keeps capacity available for genuine customers.</p></Card.Body>
              </Card>
            </Col>
            <Col lg={4}>
              <Card className="rate-card h-100 border-0">
                <Card.Body><span className="eyebrow">PARKING RATES</span><h2>{startingRate ? `From ${formatCurrency(startingRate)}/hour` : "Live rates by slot"}</h2><p>Each slot clearly shows its hourly rate before reservation. The final bill is calculated at checkout from actual entry to actual exit.</p></Card.Body>
              </Card>
            </Col>
            <Col lg={4}>
              <Card className="support-card h-100 border-0">
                <Card.Body><span className="eyebrow">CUSTOMER SUPPORT</span><h2>Real help when something goes wrong.</h2><p>Email <a href="mailto:parkease@gmail.com">parkease@gmail.com</a> or call <a href="tel:03216134521">03216134521</a>.</p><Button as={Link} to="/support" variant="light">Open support centre</Button></Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="commercial-section">
        <Container>
          <div className="section-heading premium-heading">
            <span>CUSTOMER FEEDBACK</span>
            <h2>What approved ParkEase customers say</h2>
          </div>
          <Row className="g-4 mt-2">
            {(testimonials.length ? testimonials.slice(0, 3) : [
              { id: 1, customerName: "Ayesha Khan", rating: 5, serviceCategory: "Booking experience", message: "The booking flow was quick and the actual-time bill was easy to understand." },
              { id: 2, customerName: "Hamza Ali", rating: 5, serviceCategory: "Operator service", message: "The operator found my booking by registration number and completed checkout quickly." },
              { id: 3, customerName: "Sara Ahmed", rating: 4, serviceCategory: "Application experience", message: "Clear availability and a professional experience from reservation to payment." }
            ]).map((item) => (
              <Col md={4} key={item.id}>
                <Card className="testimonial-card h-100 border-0 shadow-sm"><Card.Body><div className="stars">{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}</div><blockquote>“{item.message}”</blockquote><strong>{item.customerName}</strong><small>{item.serviceCategory}</small></Card.Body></Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </>
  );
}
