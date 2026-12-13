/**
 * The AfterThePromise seal.
 * A navy shield with a gold inner ring and a paper check whose stroke runs past
 * the seal edge and becomes an orange quotation tick: "a promise, then verified".
 */
export function SealMark({ size = 40, className = "" }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 52 50"
      role="img"
      aria-label="AfterThePromise seal"
    >
      <path
        d="M24 2.6 42.6 9v16.4c0 9.7-7.5 17.6-18.6 20.1C12.9 43 5.4 35.1 5.4 25.4V9L24 2.6Z"
        fill="var(--logo-shield, #0E1B33)"
      />
      <path
        d="M24 6.8 38.7 11.7v13.6c0 8-6.1 14.5-14.7 16.7-8.6-2.2-14.7-8.7-14.7-16.7V11.7L24 6.8Z"
        fill="none"
        stroke="#B98A2E"
        strokeWidth="1.1"
        opacity="0.9"
      />
      <path
        d="M14.8 24.6l6.6 6.5L33 17.9"
        fill="none"
        stroke="var(--logo-check, #F6F2EA)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33 17.9 41.2 8.4"
        fill="none"
        stroke="#E8620F"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M41.2 8.4c1.7-1.9 3.6-2.3 4.9-1.7"
        fill="none"
        stroke="#E8620F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo({ size = 40, onNavy = false, withWordmark = true }) {
  return (
    <span className={`brand${onNavy ? " logo--on-navy" : ""}`}>
      <SealMark size={size} />
      {withWordmark && (
        <span className="wordmark">
          AfterThe<em>Promise</em>
        </span>
      )}
    </span>
  );
}
