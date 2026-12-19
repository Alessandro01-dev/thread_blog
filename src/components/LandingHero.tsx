import Link from "next/link";
import LandingIllustration from "./LandingIllustration";

export default function LandingHero() {
  return (
    <section className="container landing-hero py-5">
      <div className="row align-items-center">
        <div className="col-12 col-md-7">
          <h1 className="landing-title">Stories worth reading</h1>
          <p className="landing-subtitle my-4">
            A place to read, write and share what you know.
          </p>
          <div className="d-flex flex-wrap gap-3">
            <Link
              href="/articles"
              className="btn btn-dark btn-lg rounded-pill px-4"
            >
              Start reading
            </Link>
            <Link
              href="/login"
              className="btn btn-outline-dark btn-lg rounded-pill px-4"
            >
              Get started
            </Link>
          </div>
        </div>
        <div className="col-md-5 d-none d-md-flex justify-content-center">
          <LandingIllustration />
        </div>
      </div>
    </section>
  );
}
