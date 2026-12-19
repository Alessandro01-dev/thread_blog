export default function Loading() {
  return (
    <div className="container py-5 text-center" role="status" aria-busy="true">
      <span className="visually-hidden">Loading article</span>
      <div className="row" aria-hidden="true">
        <div className="col placeholder-glow">
          <span
            className="placeholder d-block col-8 mx-auto my-5"
            style={{ height: "2.5rem" }}
          />
          <span
            className="placeholder d-block w-100 rounded"
            style={{ aspectRatio: "16 / 9" }}
          />

          <div className="d-flex align-items-center gap-3 my-4 text-start">
            <span
              className="placeholder rounded-circle flex-shrink-0"
              style={{ width: 48, height: 48 }}
            />
            <div className="flex-grow-1">
              <span className="placeholder d-block col-3 mb-2" />
              <span className="placeholder placeholder-sm d-block col-5" />
            </div>
          </div>

          <div className="border-bottom border-top p-3 mb-5 d-flex justify-content-between">
            <span className="placeholder col-2" />
            <span className="placeholder col-1" />
          </div>

          {Array.from({ length: 9 }, (_, index) => (
            <span
              key={index}
              className={`placeholder d-block mb-3 ${index % 4 === 3 ? "col-7" : "col-12"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
