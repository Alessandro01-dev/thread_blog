import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div
      className="container d-flex flex-column align-items-center justify-content-center text-center py-5"
      style={{ minHeight: "60vh" }}
    >
      <div className="d-flex align-items-center mb-4">
        <h1 className="display-6 fw-semibold m-0 pe-3 me-3 border-end">404</h1>
        <p className="m-0">This page could not be found.</p>
      </div>
      <Link href="/" className="btn btn-dark">
        Back to the homepage
      </Link>
    </div>
  );
}
