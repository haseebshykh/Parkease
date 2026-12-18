import { Card, Container } from "react-bootstrap";

const customerPrivacy = [
  ["Information we collect", "ParkEase collects account details, email address, CNIC, booking records, vehicle information, complaint and feedback submissions, and payment records required to provide parking services."],
  ["Why information is used", "Booking and vehicle information is used to verify parking access, prevent duplicate active sessions, calculate actual-time billing, issue receipts and resolve customer-support requests."],
  ["Protection and access", "Passwords are securely hashed, CNIC values are masked on normal screens, and role-based access limits customer, operator and administrator permissions. Customer information is not shared without authorization."],
  ["Customer responsibility", "Customers must protect their login credentials, provide accurate information and report suspected unauthorized account access to ParkEase immediately."],
  ["Complaints and feedback", "Support records are stored for review, resolution and service improvement. Approved feedback may appear as a public testimonial without exposing sensitive account information."]
];

const customerTerms = [
  ["48-hour booking limit", "A parking slot may only be reserved for a valid future entry time within the next 48 hours."],
  ["Five-minute check-in grace period", "A confirmed booking automatically expires if check-in is not completed within five minutes after the reserved entry time. The slot is then released for another customer."],
  ["Vehicle information", "Customers must provide the correct vehicle type and registration number for every booking. Different vehicles may be used for different bookings."],
  ["Actual-time billing", "The final payment is calculated by the backend from the actual operator-recorded check-in and checkout times using the applicable hourly rate and billing increment."],
  ["Cancellation and expiration", "Cancelled or expired bookings cannot be checked in. Misuse, duplicate active vehicle sessions, false information or payment avoidance may result in booking rejection or account restriction."]
];

const operatorPrivacy = [
  ["Customer confidentiality", "Operators must keep customer CNIC, email, phone number, vehicle information, booking details and payment information confidential."],
  ["Prohibited copying", "Operators must not take screenshots for personal use, copy records outside ParkEase or share customer information with unauthorized people."],
  ["Account security", "Operators must use only their own authorized account, must not share login credentials and must log out after completing work on a shared device."],
  ["Limited access", "Operators may access only the information required for assigned entry, parking, payment, exit and support duties."],
  ["Incident reporting", "Suspected data misuse, unauthorized access or security concerns must be reported immediately. Unauthorized modification of customer or payment records may result in account suspension or disciplinary action."]
];

const operatorTerms = [
  ["Authorized account use", "Operators must use their own authorized ParkEase account and follow all security and operational procedures."],
  ["Verification and check-in", "Customer and vehicle details must be verified before check-in, and the correct actual entry time must be recorded through the approved workflow."],
  ["Billing and payment", "Operators must not manually alter calculated billing values without authorization and must confirm payment before completing checkout."],
  ["Slot control", "An occupied slot must not be released without completing the correct checkout process. System problems and incorrect slot statuses must be reported immediately."],
  ["Prohibited activity", "Operators must not create fake bookings, payments or checkout records, share customer information with third parties or misuse ParkEase data. Violations may result in suspension or further administrative action."]
];

export default function Legal({ type, audience = "customer" }) {
  const privacy = type === "privacy";
  const operator = audience === "operator";
  const sections = operator ? (privacy ? operatorPrivacy : operatorTerms) : (privacy ? customerPrivacy : customerTerms);
  const title = `${operator ? "Operator" : "Customer"} ${privacy ? "Privacy Policy" : "Terms and Conditions"}`;

  return <Container className="page-space">
    <div className="premium-page-title">
      <span className="eyebrow">PARKEASE LEGAL</span>
      <h1>{title}</h1>
      <p>{operator ? "Operational responsibilities, confidentiality and authorized system use." : "Clear rules for secure accounts, reservations, parking access and fair billing."}</p>
    </div>
    <Card className="support-form-card legal-card border-0"><Card.Body>
      {sections.map(([heading, text], index) => <section className="legal-section" key={heading}><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{heading}</h2><p>{text}</p></div></section>)}
      <section className="legal-contact"><h2>Questions or support</h2><p>Contact ParkEase at <a href="mailto:parkease@gmail.com">parkease@gmail.com</a> or <a href="tel:03216134521">03216134521</a>.</p></section>
    </Card.Body></Card>
  </Container>;
}
