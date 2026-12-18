import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Col, Container, Form, Nav, Row, Tab, Table } from "react-bootstrap";
import { useAuth } from "../context/AuthContext.jsx";
import { useParking } from "../context/ParkingContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const complaintCategories = ["Booking issue", "Payment issue", "Parking slot issue", "Operator behaviour", "Vehicle safety concern", "Account issue", "Technical issue", "Other"];
const feedbackCategories = ["Booking experience", "Parking environment", "Operator service", "Payment experience", "Application experience", "Overall experience"];

export default function Support() {
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { complaints, submitComplaint, submitFeedback, submitContact } = useParking();
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [complaint, setComplaint] = useState({
    customerName: currentUser?.name || "", email: currentUser?.email || "", phone: "", cnic: "", bookingCode: "", vehicleNo: "", category: "Booking issue", subject: "", details: ""
  });
  const [feedback, setFeedback] = useState({ customerName: currentUser?.name || "", email: currentUser?.email || "", rating: 5, serviceCategory: "Overall experience", message: "", wouldRecommend: true });
  const [contact, setContact] = useState({ fullName: currentUser?.name || "", email: currentUser?.email || "", phone: "", subject: "", message: "" });
  const allowedTabs = currentUser?.role === "user" ? ["complaint", "feedback", "contact", "history"] : ["contact"];
  const requestedTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(allowedTabs.includes(requestedTab) ? requestedTab : allowedTabs[0]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const next = allowedTabs.includes(searchParams.get("tab")) ? searchParams.get("tab") : allowedTabs[0];
    setActiveTab(next);
  }, [searchParams, currentUser?.role]);

  function selectTab(key) {
    setActiveTab(key);
    setSearchParams({ tab: key }, { replace: true });
  }

  async function run(action, successReset) {
    setBusy(true); setNotice({ type: "", text: "" });
    try { const data = await action(); setNotice({ type: "success", text: data.message }); successReset?.(); }
    catch (error) { setNotice({ type: "danger", text: error.message }); }
    finally { setBusy(false); }
  }

  return (
    <Container className="page-space support-page">
      <div className="support-hero">
        <div><span className="eyebrow light">PARKEASE SUPPORT CENTRE</span><h1>Complaints, feedback and customer contact in one place.</h1><p>Our support records are saved for administrator review and status tracking.</p></div>
        <div className="support-contact-card"><small>Official support</small><a href="mailto:parkease@gmail.com">parkease@gmail.com</a><a href="tel:03216134521">03216134521</a><span>Available for parking assistance</span></div>
      </div>
      {notice.text && <Alert variant={notice.type} dismissible onClose={() => setNotice({ type: "", text: "" })}>{notice.text}</Alert>}

      <Tab.Container activeKey={activeTab} onSelect={selectTab}>
        <Nav variant="pills" className="support-tabs">
          {currentUser?.role === "user" && <Nav.Item><Nav.Link eventKey="complaint">Complaint box</Nav.Link></Nav.Item>}
          {currentUser?.role === "user" && <Nav.Item><Nav.Link eventKey="feedback">Feedback</Nav.Link></Nav.Item>}
          <Nav.Item><Nav.Link eventKey="contact">Contact us</Nav.Link></Nav.Item>
          {currentUser?.role === "user" && <Nav.Item><Nav.Link eventKey="history">My complaints</Nav.Link></Nav.Item>}
        </Nav>
        <Tab.Content className="mt-4">
          {currentUser?.role === "user" && <Tab.Pane eventKey="complaint"><Card className="support-form-card border-0"><Card.Body><div className="form-title"><span className="eyebrow">SUBMIT A COMPLAINT</span><h2>Tell us what needs attention</h2><p>Date and time are recorded automatically when you submit.</p></div><Form onSubmit={(e) => { e.preventDefault(); run(() => submitComplaint(complaint), () => setComplaint({ ...complaint, bookingCode: "", vehicleNo: "", subject: "", details: "" })); }}>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Customer name *</Form.Label><Form.Control value={complaint.customerName} onChange={(e) => setComplaint({ ...complaint, customerName: e.target.value })} required /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Email address *</Form.Label><Form.Control type="email" value={complaint.email} onChange={(e) => setComplaint({ ...complaint, email: e.target.value })} required /></Form.Group></Col></Row>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Phone number *</Form.Label><Form.Control value={complaint.phone} onChange={(e) => setComplaint({ ...complaint, phone: e.target.value })} required /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>CNIC (optional)</Form.Label><Form.Control value={complaint.cnic} onChange={(e) => setComplaint({ ...complaint, cnic: e.target.value })} /></Form.Group></Col></Row>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Booking ID (optional)</Form.Label><Form.Control value={complaint.bookingCode} onChange={(e) => setComplaint({ ...complaint, bookingCode: e.target.value.toUpperCase() })} /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Vehicle registration (optional)</Form.Label><Form.Control value={complaint.vehicleNo} onChange={(e) => setComplaint({ ...complaint, vehicleNo: e.target.value.toUpperCase() })} /></Form.Group></Col></Row>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Complaint category *</Form.Label><Form.Select value={complaint.category} onChange={(e) => setComplaint({ ...complaint, category: e.target.value })}>{complaintCategories.map((item) => <option key={item}>{item}</option>)}</Form.Select></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Complaint subject *</Form.Label><Form.Control value={complaint.subject} onChange={(e) => setComplaint({ ...complaint, subject: e.target.value })} required /></Form.Group></Col></Row>
            <Form.Group className="mb-4"><Form.Label>Detailed complaint *</Form.Label><Form.Control as="textarea" rows={5} value={complaint.details} onChange={(e) => setComplaint({ ...complaint, details: e.target.value })} required /></Form.Group><Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Submitting..." : "Submit complaint"}</Button>
          </Form></Card.Body></Card></Tab.Pane>}

          {currentUser?.role === "user" && <Tab.Pane eventKey="feedback"><Card className="support-form-card border-0"><Card.Body><div className="form-title"><span className="eyebrow">CUSTOMER FEEDBACK</span><h2>Help us improve ParkEase</h2></div><Form onSubmit={(e) => { e.preventDefault(); run(() => submitFeedback(feedback), () => setFeedback({ ...feedback, rating: 5, message: "", wouldRecommend: true })); }}>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Customer name *</Form.Label><Form.Control value={feedback.customerName} onChange={(e) => setFeedback({ ...feedback, customerName: e.target.value })} required /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Email address *</Form.Label><Form.Control type="email" value={feedback.email} onChange={(e) => setFeedback({ ...feedback, email: e.target.value })} required /></Form.Group></Col></Row>
            <Row><Col md={4}><Form.Group className="mb-3"><Form.Label>Rating *</Form.Label><Form.Select value={feedback.rating} onChange={(e) => setFeedback({ ...feedback, rating: Number(e.target.value) })}>{[5,4,3,2,1].map((item) => <option value={item} key={item}>{item} star{item > 1 ? "s" : ""}</option>)}</Form.Select></Form.Group></Col><Col md={5}><Form.Group className="mb-3"><Form.Label>Service category *</Form.Label><Form.Select value={feedback.serviceCategory} onChange={(e) => setFeedback({ ...feedback, serviceCategory: e.target.value })}>{feedbackCategories.map((item) => <option key={item}>{item}</option>)}</Form.Select></Form.Group></Col><Col md={3}><Form.Group className="mb-3"><Form.Label>Recommend?</Form.Label><Form.Select value={String(feedback.wouldRecommend)} onChange={(e) => setFeedback({ ...feedback, wouldRecommend: e.target.value === "true" })}><option value="true">Yes</option><option value="false">No</option></Form.Select></Form.Group></Col></Row>
            <Form.Group className="mb-4"><Form.Label>Feedback message *</Form.Label><Form.Control as="textarea" rows={5} value={feedback.message} onChange={(e) => setFeedback({ ...feedback, message: e.target.value })} required /></Form.Group><Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Submitting..." : "Submit feedback"}</Button>
          </Form></Card.Body></Card></Tab.Pane>}

          <Tab.Pane eventKey="contact"><Card className="support-form-card border-0"><Card.Body><div className="form-title"><span className="eyebrow">CONTACT US</span><h2>Send a message to ParkEase</h2></div><Form onSubmit={(e) => { e.preventDefault(); run(() => submitContact(contact), () => setContact({ ...contact, subject: "", message: "" })); }}>
            <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Full name *</Form.Label><Form.Control value={contact.fullName} onChange={(e) => setContact({ ...contact, fullName: e.target.value })} required /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Email *</Form.Label><Form.Control type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} required /></Form.Group></Col></Row>
            <Form.Group className="mb-3"><Form.Label>Phone number *</Form.Label><Form.Control value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} required /></Form.Group><Form.Group className="mb-3"><Form.Label>Subject *</Form.Label><Form.Control value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} required /></Form.Group><Form.Group className="mb-4"><Form.Label>Message *</Form.Label><Form.Control as="textarea" rows={5} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} required /></Form.Group><Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Sending..." : "Send message"}</Button>
          </Form></Card.Body></Card></Tab.Pane>

          {currentUser?.role === "user" && <Tab.Pane eventKey="history"><Card className="table-card-pro border-0"><Card.Body><div className="table-responsive"><Table className="premium-table" hover><thead><tr><th>Subject</th><th>Category</th><th>Status</th><th>Admin response</th></tr></thead><tbody>{complaints.map((item) => <tr key={item.id}><td><strong>{item.subject}</strong><small>{item.bookingCode || item.vehicleNo || "General complaint"}</small></td><td>{item.category}</td><td><StatusBadge status={item.status} /></td><td>{item.adminResponse || "Awaiting review"}</td></tr>)}{!complaints.length && <tr><td colSpan="4">No complaints submitted.</td></tr>}</tbody></Table></div></Card.Body></Card></Tab.Pane>}
        </Tab.Content>
      </Tab.Container>
    </Container>
  );
}
