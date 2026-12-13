export default function SkeletonGrid({ count = 3 }) {
  return (
    <div className="card-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="skeleton" style={{ width: 70, height: 18 }} />
            <div className="skeleton" style={{ width: 96, height: 26, borderRadius: 999 }} />
          </div>
          <div className="skeleton" style={{ width: "88%", height: 24, marginTop: 22 }} />
          <div className="skeleton" style={{ width: "60%", height: 24, marginTop: 8 }} />
          <div className="skeleton" style={{ width: "70%", height: 16, marginTop: 20 }} />
          <div className="skeleton" style={{ width: "45%", height: 16, marginTop: 10 }} />
          <div className="skeleton" style={{ width: "100%", height: 14, marginTop: 22 }} />
          <div className="skeleton" style={{ width: "84%", height: 14, marginTop: 8 }} />
          <div className="row" style={{ marginTop: 26, gap: 8 }}>
            <div className="skeleton" style={{ width: 120, height: 48, borderRadius: 12 }} />
            <div className="skeleton" style={{ width: 74, height: 48, borderRadius: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
