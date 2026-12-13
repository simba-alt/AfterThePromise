export default function StatCards({ counts }) {
  const items = [
    { label: "Completed", value: counts.Completed, color: "var(--green)" },
    { label: "In Progress", value: counts["In Progress"], color: "var(--blue)" },
    { label: "Delayed", value: counts.Delayed, color: "var(--red)" },
    { label: "Unverified", value: counts.Unverified, color: "var(--gray)" },
  ];

  return (
    <div className="stats">
      <div className="stat stat--total">
        <p className="stat-label">Total Promises</p>
        <p className="stat-num">{counts.total}</p>
        <span className="stat-bar" />
      </div>

      {items.map((item) => (
        <div key={item.label} className="stat">
          <p className="stat-label">
            <i style={{ background: item.color }} />
            {item.label}
          </p>
          <p className="stat-num" style={{ color: item.color }}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
