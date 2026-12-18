import { Button, Card } from "react-bootstrap";
import StatusBadge from "./StatusBadge.jsx";
import { formatCurrency } from "../utils/format.js";

export default function SlotCard({ slot, onBook, adminActions }) {
  return (
    <Card className="slot-card-pro h-100 border-0 shadow-sm">
      <Card.Body>
        <div className="slot-card-pro__top">
          <div className="slot-code-box"><span>P</span><strong>{slot.code}</strong></div>
          <StatusBadge status={slot.status} />
        </div>
        <h3>{slot.locationName || "ParkEase Main Plaza"}</h3>
        <p className="slot-location">{slot.zone} • {slot.floor}</p>
        <div className="slot-meta-grid">
          <div><small>Vehicle</small><strong>{slot.type}</strong></div>
          <div><small>Rate</small><strong>{formatCurrency(slot.pricePerHour)}/hr</strong></div>
        </div>
        <p className="slot-description">{slot.description || "Secure, monitored parking slot with operator-assisted entry and exit."}</p>
        {adminActions || (
          <Button className="btn-primary-premium w-100" disabled={slot.status !== "AVAILABLE"} onClick={() => onBook?.(slot)}>
            {slot.status === "AVAILABLE" ? "Reserve this slot" : "Currently unavailable"}
          </Button>
        )}
      </Card.Body>
    </Card>
  );
}
