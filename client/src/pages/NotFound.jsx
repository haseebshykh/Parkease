import { Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <Container className="page-space text-center">
      <div className="not-found-card shadow-sm">
        <h1>404</h1>
        <h3>Page not found</h3>
        <p className="text-muted">The page you are looking for does not exist in ParkEase.</p>
        <Button as={Link} to="/">
          Back to Home
        </Button>
      </div>
    </Container>
  );
}
