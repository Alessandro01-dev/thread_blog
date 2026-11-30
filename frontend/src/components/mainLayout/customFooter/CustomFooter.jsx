import "./CustomFooter.css";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import Logo from "../../../assets/Logo";

const CustomFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-main-container mt-auto py-4">
      <Container>
        <Row className="w-100 justify-content-center mx-0">
          <Col lg={8}>
            <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
              <Link to="/" className="footer-logo-container">
                <Logo className="d-inline-block align-top" />
              </Link>

              <div className="d-flex align-items-center gap-4 small">
                <Link
                  to="/"
                  className="text-dark text-decoration-none footer-link"
                >
                  Home
                </Link>
                <Link
                  to="/login"
                  className="text-dark text-decoration-none footer-link"
                >
                  Sign In
                </Link>
              </div>
            </div>

            <hr className="my-3 text-secondary opacity-25" />

            <div className="text-center text-sm-start">
              <p className="text-secondary small mb-0">
                © {currentYear} Thread Blog. All rights reserved.
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default CustomFooter;
