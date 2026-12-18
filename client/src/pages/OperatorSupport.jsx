import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useAuth } from "../context/AuthContext.jsx";
import { useParking } from "../context/ParkingContext.jsx";

const categories = ["System problem", "Slot-status problem", "Customer dispute", "Billing problem", "Security concern", "Equipment problem", "Management support", "Other"];

export default function OperatorSupport() {
  const { currentUser } = useAuth();
  const { submitOperatorComplaint } = useParking();
  const [form, setForm] = useState({ category: categories[0], subject: "", details: "" });
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setNotice({ type: "", text: "" });
    try {
      const data = await submitOperatorComplaint(form);
      setNotice({ type: "success", text: data.message });
      setForm({ category: categories[0], subject: "", details: "" });
    } catch (error) {
      setNotice({ type: "danger", text: error.message });
    } finally { setBusy(false); }
  }

  return <Container className="page-space">
    <div className="support-hero">
      <div><span className="eyebrow light">OPERATOR SUPPORT</span><h1>Report operational issues quickly and clearly.</h1><p>Use this form for system, slot, billing, equipment, customer-dispute or security concerns.</p></div>
      <div className="support-contact-card"><small>Signed in operator</small><strong>{currentUser?.name}</strong><span>{currentUser?.email}</span></div>
    </div>
    <Row><Col lg={8} className="mx-auto"><Card className="support-form-card border-0"><Card.Body>
      {notice.text && <Alert variant={notice.type}>{notice.text}</Alert>}
      <Form onSubmit={submit}>
        <Row><Col md={6}><Form.Group className="mb-3"><Form.Label>Operator name</Form.Label><Form.Control value={currentUser?.name || ""} disabled /></Form.Group></Col><Col md={6}><Form.Group className="mb-3"><Form.Label>Operator ID</Form.Label><Form.Control value={currentUser?.id || "Authenticated operator"} disabled /></Form.Group></Col></Row>
        <Form.Group className="mb-3"><Form.Label>Complaint category *</Form.Label><Form.Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</Form.Select></Form.Group>
        <Form.Group className="mb-3"><Form.Label>Subject *</Form.Label><Form.Control value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></Form.Group>
        <Form.Group className="mb-4"><Form.Label>Description *</Form.Label><Form.Control as="textarea" rows={6} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} required /></Form.Group>
        <Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Submitting..." : "Submit operational complaint"}</Button>
      </Form>
    </Card.Body></Card></Col></Row>
  </Container>;
}
