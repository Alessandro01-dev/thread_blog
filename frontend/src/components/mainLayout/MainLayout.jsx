import { Col, Container, Row } from "react-bootstrap";
import CustomNavbar from "./customNavbar/CustomNavbar";
import "./MainLayout.css";
import CustomFooter from "./customFooter/CustomFooter";

const MainLayout = ({ children }) => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <CustomNavbar />
      <Container className="flex-grow-1">
        <Row className="justify-content-center">
          <Col lg={8}>
            <main className="main-container">{children}</main>
          </Col>
        </Row>
      </Container>
      <CustomFooter />
    </div>
  );
};

export default MainLayout;
