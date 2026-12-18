const toneMap = {
  AVAILABLE: "success",
  RESERVED: "primary",
  OCCUPIED: "danger",
  MAINTENANCE: "warning",
  UNAVAILABLE: "secondary",
  PENDING: "warning",
  CONFIRMED: "primary",
  CHECKED_IN: "danger",
  COMPLETED: "success",
  CANCELLED: "secondary",
  EXPIRED: "warning",
  active: "success",
  blocked: "danger",
  New: "primary",
  "Under Review": "warning",
  "In Progress": "info",
  Resolved: "success",
  Rejected: "danger",
  Closed: "secondary"
};

export default function StatusBadge({ status }) {
  const raw = String(status || "Unknown").replaceAll("_", " ");
  const label = raw === raw.toUpperCase() ? raw.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : raw;
  return <span className={`status-pill status-${toneMap[status] || "secondary"}`}>{label}</span>;
}
