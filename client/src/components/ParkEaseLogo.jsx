export default function ParkEaseLogo({ light = false, compact = false }) {
  return (
    <span className={`parkease-logo ${light ? "is-light" : ""} ${compact ? "is-compact" : ""}`} aria-label="ParkEase">
      <svg className="parkease-logo__symbol" viewBox="0 0 64 64" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="peGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22c58b" />
            <stop offset="1" stopColor="#246bfd" />
          </linearGradient>
        </defs>
        <path fill="url(#peGradient)" d="M32 3C18.2 3 7 14.2 7 28c0 17.7 22.3 31.3 23.3 31.9a3.3 3.3 0 0 0 3.4 0C34.7 59.3 57 45.7 57 28 57 14.2 45.8 3 32 3Z" />
        <path fill="#fff" d="M22 16h13.2c7.8 0 12.8 4.5 12.8 11.5S43 39 35.2 39H30v7h-8V16Zm8 7v9h4.8c3.2 0 5.1-1.5 5.1-4.5S38 23 34.8 23H30Z" />
      </svg>
      {!compact && (
        <span className="parkease-logo__text">
          <strong>ParkEase</strong>
          <small>Smart Parking</small>
        </span>
      )}
    </span>
  );
}
