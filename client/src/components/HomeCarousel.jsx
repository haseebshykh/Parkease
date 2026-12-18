import { Carousel } from "react-bootstrap";

const slides = [
  {
    image: "/images/carousel-smart-parking.jpg",
    title: "Smart Parking Made Simple",
    text: "Reserve an available parking slot and enjoy a convenient parking experience."
  },
  {
    image: "/images/carousel-24-7.jpg",
    title: "Open 24 Hours a Day",
    text: "ParkEase provides reliable parking access throughout the day and night."
  },
  {
    image: "/images/carousel-actual-billing.jpg",
    title: "Pay for Your Actual Parking Time",
    text: "Your final bill is calculated according to your real check-in and checkout time."
  },
  {
    image: "/images/carousel-secure-parking.jpg",
    title: "Secure and Organized Parking",
    text: "Manage your booking, vehicle and payment information through one reliable system."
  }
];

export default function HomeCarousel() {
  return (
    <Carousel className="home-carousel" interval={5000} pause="hover" touch indicators controls fade>
      {slides.map((slide) => (
        <Carousel.Item key={slide.title}>
          <img className="home-carousel__image" src={slide.image} alt={slide.title} width="1600" height="900" />
          <div className="home-carousel__overlay" />
          <Carousel.Caption>
            <span>PARKEASE EXPERIENCE</span>
            <h2>{slide.title}</h2>
            <p>{slide.text}</p>
          </Carousel.Caption>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}
