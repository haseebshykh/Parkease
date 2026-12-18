import { Card, Container, Table } from "react-bootstrap";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useParking } from "../../context/ParkingContext.jsx";
import { formatDateTime } from "../../utils/date.js";
import { formatCurrency } from "../../utils/format.js";

export default function OperatorTransactions() {
  const { transactions } = useParking();
  return <Container className="page-space"><div className="premium-page-title"><span className="eyebrow">RECENT TRANSACTIONS</span><h1>Payments and completed exits</h1><p>Latest operator-processed parking payments and receipt references.</p></div><Card className="table-card-pro border-0"><Card.Body><div className="table-responsive"><Table hover className="premium-table"><thead><tr><th>Receipt</th><th>Booking</th><th>Customer</th><th>Vehicle</th><th>Amount</th><th>Method</th><th>Processed</th></tr></thead><tbody>{transactions.map((item) => <tr key={item.id}><td><strong>{item.receiptNo}</strong></td><td>{item.bookingCode}</td><td>{item.userName}</td><td>{item.vehicleNo}</td><td><strong>{formatCurrency(item.amount)}</strong></td><td>{item.method}</td><td>{formatDateTime(item.paidAt)}<small>By {item.receivedBy}</small></td></tr>)}{!transactions.length && <tr><td colSpan="7">No completed transactions yet.</td></tr>}</tbody></Table></div></Card.Body></Card></Container>;
}
