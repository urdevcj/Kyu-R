export default function BrandMark({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] bg-[var(--kyu-purple)] text-white shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-[78%] w-[78%]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15.5 10.5C15.5 9.12 16.62 8 18 8H23.5C24.88 8 26 9.12 26 10.5V25.7L43.55 10.1C44.02 9.68 44.62 9.45 45.25 9.45H53.2C55.42 9.45 56.45 12.18 54.8 13.66L36.2 30.25L55.1 50.3C56.7 52 55.5 54.75 53.17 54.75H45.55C44.84 54.75 44.17 54.45 43.69 53.92L26 34.65V53.5C26 54.88 24.88 56 23.5 56H18C16.62 56 15.5 54.88 15.5 53.5V10.5Z"
          fill="currentColor"
        />
        <circle cx="29.2" cy="30.8" r="3.1" fill="var(--kyu-teal)" />
      </svg>
    </span>
  );
}
