import CustomNavbar from "./CustomNavbar";
import CustomFooter from "./CustomFooter";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <CustomNavbar />
      <div className="container flex-grow-1">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <main className="main-container">{children}</main>
          </div>
        </div>
      </div>
      <CustomFooter />
    </div>
  );
}
