import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import ParkEaseLogo from "../components/ParkEaseLogo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", cnic: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const digits = form.cnic.replace(/\D/g, "");
    if (digits.length !== 13) return setError("CNIC must contain exactly 13 digits.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters long.");
    if (form.password !== form.confirmPassword) return setError("Password and confirm password do not match.");

    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, cnic: digits, password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-commercial">
      <Container>
        <Row className="g-0 auth-commercial__shell">
          <Col lg={5} className="auth-story-panel signup-panel">
            <ParkEaseLogo light />
            <div className="auth-story-content">
              <span className="eyebrow light">CUSTOMER REGISTRATION</span>
              <h1>Create your secure ParkEase account.</h1>
              <p>Vehicle details are intentionally collected during each booking, so you can park a different car, bike or van whenever required.</p>
              <ul className="auth-benefits"><li>Unique email and CNIC</li><li>Masked CNIC on normal screens</li><li>Securely hashed password</li><li>Multiple vehicles across bookings</li></ul>
            </div>
          </Col>
          <Col lg={7}>
            <Card className="auth-form-card border-0 h-100">
              <Card.Body>
                <span className="eyebrow">JOIN PARKEASE</span>
                <h2>Basic account information</h2>
                <p className="text-muted">No vehicle details are required during signup.</p>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}><Form.Group className="mb-3"><Form.Label>Full name</Form.Label><Form.Control value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Form.Group></Col>
                    <Col md={6}><Form.Group className="mb-3"><Form.Label>Email address</Form.Label><Form.Control type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Form.Group></Col>
                  </Row>
                  <Form.Group className="mb-3">
                    <Form.Label>CNIC</Form.Label>
                    <Form.Control inputMode="numeric" placeholder="35202-1234567-1" value={form.cnic} onChange={(e) => setForm({ ...form, cnic: e.target.value })} required />
                    <Form.Text>Your CNIC will be stored securely and shown in masked form.</Form.Text>
                  </Form.Group>
                  <Row>
                    <Col md={6}><Form.Group className="mb-3"><Form.Label>Password</Form.Label><Form.Control type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></Form.Group></Col>
                    <Col md={6}><Form.Group className="mb-4"><Form.Label>Confirm password</Form.Label><Form.Control type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></Form.Group></Col>
                  </Row>
                  <Button type="submit" className="btn-primary-premium w-100" size="lg" disabled={busy}>{busy ? "Creating account..." : "Create secure account"}</Button>
                </Form>
                <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
