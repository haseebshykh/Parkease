import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import ParkEaseLogo from "./ParkEaseLogo.jsx";

export default function Footer() {
  return (
    <footer className="premium-footer">
      <div className="footer-cta"><Container><div className="footer-cta__inner">
        <div><span>24/7 PARKING SUPPORT</span><h2>Ready to park smarter?</h2><p>Reserve within 48 hours and pay only for your actual parking time.</p></div>
        <div className="d-flex gap-2 flex-wrap"><Link className="btn btn-light btn-lg" to="/slots">Book a slot</Link><Link className="btn btn-outline-light btn-lg" to="/support?tab=contact">Contact support</Link></div>
      </div></Container></div>
      <Container className="footer-main">
        <Row className="g-4">
          <Col lg={4}>
            <ParkEaseLogo light />
            <p className="footer-description mt-3">A smart parking management platform delivering secure reservations, operator-assisted entry and exit, real-time occupancy, and transparent actual-time billing.</p>
            <div className="footer-contact-stack">
              <a href="mailto:parkease@gmail.com"><span>Email</span><strong>parkease@gmail.com</strong></a>
              <a href="tel:03216134521"><span>Phone</span><strong>03216134521</strong></a>
            </div>
          </Col>
          <Col xs={6} lg={2}><h3>Quick links</h3><Link to="/">Home</Link><Link to="/slots">Available slots</Link><Link to="/login">Login</Link><Link to="/register">Create account</Link></Col>
          <Col xs={6} lg={3}><h3>Our services</h3><a href="/#services">Online booking</a><a href="/#services">Actual-time billing</a><a href="/#services">Operator assistance</a><a href="/#services">24/7 parking</a></Col>
          <Col lg={3}><h3>Support & legal</h3><Link to="/support?tab=complaint">Complaint Box</Link><Link to="/support?tab=feedback">Customer Feedback</Link><Link to="/support?tab=contact">Contact Us</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms and Conditions</Link></Col>
        </Row>
        <div className="footer-bottom"><span>© 2026 ParkEase. All Rights Reserved.</span><span>Smart • Secure • Convenient</span></div>
      </Container>
    </footer>
  );
}
