import { Card } from "react-bootstrap";

export default function EmptyState({ title, message }) {
  return (
    <Card className="border-0 shadow-sm text-center p-4 empty-state">
      <Card.Body>
        <div className="empty-icon">🅿️</div>
        <h4>{title}</h4>
        <p className="text-muted mb-0">{message}</p>
      </Card.Body>
    </Card>
  );
}
