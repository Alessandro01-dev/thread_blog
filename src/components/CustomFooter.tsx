import Link from "next/link";
import Logo from "./Logo";

export default function CustomFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-main-container mt-auto py-4">
      <div className="container">
        <div className="row w-100 justify-content-center mx-0">
          <div className="col-lg-8">
            <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
              <Link href="/" className="footer-logo-container">
                <Logo className="d-inline-block align-top" />
              </Link>

              <div className="d-flex align-items-center gap-4 small">
                <Link
                  href="/"
                  className="text-body text-decoration-none footer-link"
                >
                  Home
                </Link>
                <Link
                  href="/login"
                  className="text-body text-decoration-none footer-link"
                >
                  Sign In
                </Link>
              </div>
            </div>

            <hr className="my-3 text-body-secondary opacity-25" />

            <div className="text-center text-sm-start">
              <p className="text-body-secondary small mb-0">
                © {currentYear} Thread Blog. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
