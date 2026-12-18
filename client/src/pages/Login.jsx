import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ParkEaseLogo from "../components/ParkEaseLogo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const demos = [
  ["Customer", "user@parkease.com", "user123"],
  ["Operator", "operator@parkease.com", "operator123"],
  ["Administrator", "admin@parkease.com", "admin123"]
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function destinationFor(user) {
    return user.role === "admin" ? "/admin" : user.role === "operator" ? "/operator" : "/dashboard";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await login(form.email, form.password);
      navigate(location.state?.from?.pathname || destinationFor(user), { replace: true });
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
          <Col lg={6} className="auth-story-panel">
            <ParkEaseLogo light />
            <div className="auth-story-content">
              <span className="eyebrow light">SECURE ACCESS</span>
              <h1>One platform for customers, operators and parking management.</h1>
              <p>Reserve a slot, verify entry, calculate a fair bill and manage every parking operation through role-based access.</p>
              <div className="auth-proof-grid">
                <div><strong>48h</strong><span>booking window</span></div>
                <div><strong>24/7</strong><span>facility operation</span></div>
                <div><strong>100%</strong><span>actual-time billing</span></div>
              </div>
            </div>
          </Col>
          <Col lg={6}>
            <Card className="auth-form-card border-0 h-100">
              <Card.Body>
                <span className="eyebrow">WELCOME BACK</span>
                <h2>Sign in to ParkEase</h2>
                <p className="text-muted">Use your registered email and password.</p>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email address</Form.Label>
                    <Form.Control type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label>Password</Form.Label>
                    <Form.Control type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" />
                  </Form.Group>
                  <Button type="submit" className="btn-primary-premium w-100" size="lg" disabled={busy}>{busy ? "Signing in..." : "Secure login"}</Button>
                </Form>
                <div className="demo-access">
                  <span>Demo access</span>
                  {demos.map(([label, email, password]) => (
                    <button type="button" key={email} onClick={() => setForm({ email, password })}>
                      <strong>{label}</strong><small>{email}</small>
                    </button>
                  ))}
                </div>
                <p className="auth-switch">New to ParkEase? <Link to="/register">Create a customer account</Link></p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
