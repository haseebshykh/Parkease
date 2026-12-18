import { Card, Col, Container, ProgressBar, Row, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge.jsx";
import { useParking } from "../context/ParkingContext.jsx";
import { formatDateTime } from "../utils/date.js";
import { formatCurrency } from "../utils/format.js";

export default function AdminDashboard() {
  const { adminStats: s, bookings, complaints, payments, report } = useParking();
  const utilization = s.totalSlots ? Math.round(((s.reservedSlots + s.occupiedSlots) / s.totalSlots) * 100) : 0;
  const metrics = [
    ["Total users", s.totalUsers, "Registered customers"], ["Available slots", s.availableSlots, "Ready to reserve"], ["Reserved slots", s.reservedSlots, "Awaiting arrival"], ["Occupied slots", s.occupiedSlots, "Vehicles inside"], ["Active bookings", s.activeBookings, "Reserved + checked in"], ["Today’s bookings", s.todayBookings, "New reservations"], ["Today’s revenue", formatCurrency(s.todayRevenue), "Paid transactions"], ["Pending complaints", s.pendingComplaints, "Need attention"], ["New feedback", s.newFeedback, "Approval queue"], ["Expired bookings", s.expiredBookings ?? s.noShowBookings, "Automatically released reservations"]
  ];

  return <Container className="page-space">
    <div className="admin-command-header"><div><span className="eyebrow light">ADMIN COMMAND CENTRE</span><h1>Parking operations at a glance.</h1><p>Commercial-grade occupancy, revenue, customer service and account oversight.</p></div><div className="admin-header-links"><Link to="/admin/slots">Manage slots</Link><Link to="/admin/support">Review support</Link></div></div>
    <Row className="g-3 dashboard-stats-row">{metrics.map(([label,value,help]) => <Col sm={6} lg={4} xl key={label}><Card className="metric-card admin-metric h-100 border-0"><Card.Body><small>{label}</small><strong>{value}</strong><span>{help}</span></Card.Body></Card></Col>)}</Row>
    <Row className="g-4 mt-2">
      <Col lg={4}><Card className="dashboard-panel border-0 h-100"><Card.Body><span className="eyebrow">PARKING UTILIZATION</span><h2>{utilization}% currently allocated</h2><ProgressBar now={utilization} className="occupancy-progress" /><div className="utilization-legend"><span><i className="is-available" /> Available {s.availableSlots}</span><span><i className="is-reserved" /> Reserved {s.reservedSlots}</span><span><i className="is-occupied" /> Occupied {s.occupiedSlots}</span></div></Card.Body></Card></Col>
      <Col lg={8}><Card className="dashboard-panel border-0"><Card.Body><div className="panel-heading"><div><span className="eyebrow">LATEST BOOKINGS</span><h2>Recent customer activity</h2></div><Link to="/admin/bookings">View all</Link></div><div className="table-responsive"><Table className="premium-table compact"><tbody>{bookings.slice(0,5).map((item) => <tr key={item.id}><td><strong>{item.bookingCode}</strong><small>{item.userName}</small></td><td>{item.vehicleNo}<small>Slot {item.slotCode}</small></td><td>{formatDateTime(item.scheduledEntryAt)}</td><td><StatusBadge status={item.status} /></td></tr>)}{!bookings.length && <tr><td>No bookings available.</td></tr>}</tbody></Table></div></Card.Body></Card></Col>
    </Row>
    <Row className="g-4 mt-2">
      <Col lg={6}><Card className="dashboard-panel border-0"><Card.Body><div className="panel-heading"><div><span className="eyebrow">SUPPORT QUEUE</span><h2>Latest complaints</h2></div><Link to="/admin/support">Open support</Link></div>{complaints.slice(0,4).map((item) => <div className="admin-list-row" key={item.id}><div><strong>{item.subject}</strong><span>{item.customerName} • {item.category}</span></div><StatusBadge status={item.status} /></div>)}{!complaints.length && <p className="text-muted">No complaints.</p>}</Card.Body></Card></Col>
      <Col lg={6}><Card className="dashboard-panel border-0"><Card.Body><div className="panel-heading"><div><span className="eyebrow">PAYMENTS</span><h2>Recent revenue records</h2></div></div>{payments.slice(0,4).map((item) => <div className="admin-list-row" key={item.id}><div><strong>{item.receiptNo}</strong><span>{item.vehicleNo} • {item.method}</span></div><strong>{formatCurrency(item.amount)}</strong></div>)}{!payments.length && <p className="text-muted">No payments completed.</p>}</Card.Body></Card></Col>
    </Row>
    <Row className="g-4 mt-2">
      <Col lg={6}><Card className="dashboard-panel border-0"><Card.Body><span className="eyebrow">BOOKING REPORT</span><h2 className="report-title">Bookings by status</h2>{(report?.bookingsByStatus || []).map((item) => <div className="admin-list-row" key={item._id}><span>{String(item._id).replaceAll("_", " ")}</span><strong>{item.count}</strong></div>)}{!report?.bookingsByStatus?.length && <p className="text-muted">Report data will appear after seeding.</p>}</Card.Body></Card></Col>
      <Col lg={6}><Card className="dashboard-panel border-0"><Card.Body><span className="eyebrow">REVENUE REPORT</span><h2 className="report-title">Payments by method</h2>{(report?.revenueByMethod || []).map((item) => <div className="admin-list-row" key={item._id}><div><strong>{item._id}</strong><span>{item.count} transaction(s)</span></div><strong>{formatCurrency(item.total)}</strong></div>)}{!report?.revenueByMethod?.length && <p className="text-muted">Revenue data will appear after completed payments.</p>}</Card.Body></Card></Col>
    </Row>
  </Container>;
}
