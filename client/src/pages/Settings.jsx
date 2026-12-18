import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useAuth } from "../context/AuthContext.jsx";

export default function Settings() {
  const { currentUser, changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setNotice({ type: "", text: "" });
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setNotice({ type: "danger", text: "All password fields are required." });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setNotice({ type: "danger", text: "New password and confirmation do not match." });
      return;
    }
    if (form.currentPassword === form.newPassword) {
      setNotice({ type: "danger", text: "The new password must be different from the current password." });
      return;
    }
    if (form.newPassword.length < 6 || !/[A-Za-z]/.test(form.newPassword) || !/\d/.test(form.newPassword)) {
      setNotice({ type: "danger", text: "The new password must be at least 6 characters and include a letter and a number." });
      return;
    }
    setBusy(true);
    try {
      const data = await changePassword(form);
      setNotice({ type: "success", text: data.message });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setNotice({ type: "danger", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container className="page-space">
      <div className="premium-page-title">
        <span className="eyebrow">ACCOUNT SETTINGS</span>
        <h1>Security and account access</h1>
        <p>Update your password without changing your ParkEase account, booking history or role.</p>
      </div>
      <Row className="g-4">
        <Col lg={5}>
          <Card className="dashboard-panel border-0 h-100"><Card.Body>
            <span className="eyebrow">ACCOUNT</span>
            <h2>{currentUser?.name}</h2>
            <p className="text-muted mb-1">{currentUser?.email}</p>
            <p className="text-muted">CNIC: {currentUser?.cnicMasked || "Protected"}</p>
            <div className="policy-notice p-3">Never share your ParkEase password with another customer, operator or administrator.</div>
          </Card.Body></Card>
        </Col>
        <Col lg={7}>
          <Card className="settings-card border-0"><Card.Body>
            <div className="form-title mb-4"><span className="eyebrow">CHANGE PASSWORD</span><h2>Create a new secure password</h2></div>
            {notice.text && <Alert variant={notice.type}>{notice.text}</Alert>}
            <Form onSubmit={submit}>
              <Form.Group className="mb-3"><Form.Label>Current password *</Form.Label><Form.Control type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required /></Form.Group>
              <Form.Group className="mb-3"><Form.Label>New password *</Form.Label><Form.Control type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required /><Form.Text>Use at least 6 characters with a letter and a number.</Form.Text></Form.Group>
              <Form.Group className="mb-4"><Form.Label>Confirm new password *</Form.Label><Form.Control type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></Form.Group>
              <Button type="submit" className="btn-primary-premium" disabled={busy}>{busy ? "Updating password..." : "Change password"}</Button>
            </Form>
          </Card.Body></Card>
        </Col>
      </Row>
    </Container>
  );
}
