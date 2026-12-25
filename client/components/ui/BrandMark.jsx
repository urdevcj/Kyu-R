export default function BrandMark({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] bg-[var(--kyu-purple)] text-white shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-[76%] w-[76%]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 13V51M19 32L43 14M19 32L43 50"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43 14L48 10"
          stroke="var(--kyu-teal)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
