import { Card, Container, Table } from "react-bootstrap";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useParking } from "../../context/ParkingContext.jsx";
import { formatDateTime } from "../../utils/date.js";
import { formatCurrency } from "../../utils/format.js";

export default function OperatorOccupied() {
  const { bookings } = useParking();
  const occupied = bookings.filter((item) => item.status === "CHECKED_IN");
  return <Container className="page-space"><div className="premium-page-title"><span className="eyebrow">LIVE OCCUPANCY</span><h1>Vehicles currently inside</h1><p>Only checked-in records appear here. Use the operations search to complete an exit.</p></div><Card className="table-card-pro border-0"><Card.Body><div className="table-responsive"><Table hover className="premium-table"><thead><tr><th>Booking</th><th>Customer</th><th>Vehicle</th><th>Slot</th><th>Actual entry</th><th>Rate</th><th>Status</th></tr></thead><tbody>{occupied.map((item) => <tr key={item.id}><td><strong>{item.bookingCode}</strong></td><td><strong>{item.userName}</strong><small>{item.userCnicMasked}</small></td><td><strong>{item.vehicleNo}</strong><small>{item.vehicleType}</small></td><td>{item.slotCode}</td><td>{formatDateTime(item.actualEntryAt)}</td><td>{formatCurrency(item.hourlyRate)}/hr</td><td><StatusBadge status={item.status} /></td></tr>)}{!occupied.length && <tr><td colSpan="7">No vehicles are currently checked in.</td></tr>}</tbody></Table></div></Card.Body></Card></Container>;
}
