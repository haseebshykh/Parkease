import { Card } from "react-bootstrap";

export default function StatCard({ icon, label, value, helper, variant = "primary" }) {
  return (
    <Card className="stat-card h-100 border-0 shadow-sm">
      <Card.Body>
        <div className={`stat-icon stat-${variant}`}>{icon}</div>
        <p className="stat-label mb-1">{label}</p>
        <h3 className="stat-value mb-1">{value}</h3>
        {helper && <small className="text-muted">{helper}</small>}
      </Card.Body>
    </Card>
  );
}
