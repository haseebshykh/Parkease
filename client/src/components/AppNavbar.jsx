import { Button, Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ParkEaseLogo from "./ParkEaseLogo.jsx";

function RoleLinks({ role }) {
  if (role === "admin") {
    return <>
      <Nav.Link as={NavLink} to="/admin">Dashboard</Nav.Link>
      <Nav.Link as={NavLink} to="/admin/slots">Slots</Nav.Link>
      <Nav.Link as={NavLink} to="/admin/bookings">Bookings</Nav.Link>
      <Nav.Link as={NavLink} to="/admin/users">Users & Operators</Nav.Link>
      <Nav.Link as={NavLink} to="/admin/support">Support</Nav.Link>
    </>;
  }
  if (role === "operator") {
    return <>
      <Nav.Link as={NavLink} to="/operator">Operations</Nav.Link>
      <Nav.Link as={NavLink} to="/operator/occupied">Occupied Slots</Nav.Link>
      <Nav.Link as={NavLink} to="/operator/transactions">Transactions</Nav.Link>
      <NavDropdown title="Support & Legal" className="nav-support-menu">
        <NavDropdown.Item as={NavLink} to="/operator/support">Complaint Box</NavDropdown.Item>
        <NavDropdown.Item as={NavLink} to="/operator/privacy">Privacy Policy</NavDropdown.Item>
        <NavDropdown.Item as={NavLink} to="/operator/terms">Terms and Conditions</NavDropdown.Item>
      </NavDropdown>
    </>;
  }
  return <>
    <Nav.Link as={NavLink} to="/dashboard">Dashboard</Nav.Link>
    <Nav.Link as={NavLink} to="/slots">Find Parking</Nav.Link>
    <Nav.Link as={NavLink} to="/history">My Bookings</Nav.Link>
    <NavDropdown title="Support & Legal" className="nav-support-menu">
      <NavDropdown.Item as={NavLink} to="/support?tab=complaint">Complaint Box</NavDropdown.Item>
      <NavDropdown.Item as={NavLink} to="/support?tab=feedback">Customer Feedback</NavDropdown.Item>
      <NavDropdown.Item as={NavLink} to="/support?tab=contact">Contact Us</NavDropdown.Item>
      <NavDropdown.Divider />
      <NavDropdown.Item as={NavLink} to="/privacy">Privacy Policy</NavDropdown.Item>
      <NavDropdown.Item as={NavLink} to="/terms">Terms and Conditions</NavDropdown.Item>
    </NavDropdown>
  </>;
}

export default function AppNavbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <Navbar expand="xl" className="navbar-premium" sticky="top" data-bs-theme="dark">
      <Container fluid="xl">
        <Navbar.Brand as={NavLink} to="/" className="py-0"><ParkEaseLogo light /></Navbar.Brand>
        <Navbar.Toggle aria-controls="parkease-nav" />
        <Navbar.Collapse id="parkease-nav">
          <Nav className="mx-auto align-items-xl-center gap-xl-1">
            <Nav.Link as={NavLink} to="/">Home</Nav.Link>
            {currentUser ? <RoleLinks role={currentUser.role} /> : <>
              <Nav.Link as={NavLink} to="/slots">Available Slots</Nav.Link>
              <Nav.Link href="/#services">Services</Nav.Link>
              <Nav.Link href="/#about">About</Nav.Link>
              <Nav.Link as={NavLink} to="/support?tab=contact">Contact</Nav.Link>
            </>}
          </Nav>

          <div className="nav-account-area">
            <div className="nav-contact-block" aria-label="ParkEase contact information">
              <a href="mailto:parkease@gmail.com" title="Email ParkEase"><span aria-hidden="true">✉</span><span>parkease@gmail.com</span></a>
              <a href="tel:03216134521" title="Call ParkEase"><span aria-hidden="true">☎</span><span>03216134521</span></a>
            </div>
            <Nav className="align-items-xl-center gap-2">
              {currentUser ? (
                <NavDropdown title={<span><span className="nav-role-dot" />{currentUser.name}</span>} align="end" className="user-menu">
                  <NavDropdown.Header>{currentUser.role.toUpperCase()} ACCOUNT</NavDropdown.Header>
                  <NavDropdown.ItemText className="small text-muted">{currentUser.email}</NavDropdown.ItemText>
                  {currentUser.role === "user" && <NavDropdown.Item as={NavLink} to="/settings">Settings & Change Password</NavDropdown.Item>}
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>Sign out securely</NavDropdown.Item>
                </NavDropdown>
              ) : <>
                <Button as={NavLink} to="/login" variant="outline-light" className="nav-auth-btn">Login</Button>
                <Button as={NavLink} to="/register" className="btn-mint nav-auth-btn">Create account</Button>
              </>}
            </Nav>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
