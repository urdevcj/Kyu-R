export default function BrandMark({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] bg-[var(--kyu-logo-bg)] text-[var(--kyu-logo-fg)] shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-[82%] w-[82%]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9.2 25.4L16.9 10.1C17.6 8.7 19.5 8.4 20.5 9.6L28.1 18.2C30.6 17.6 33.4 17.6 35.9 18.2L43.5 9.6C44.5 8.4 46.4 8.7 47.1 10.1L54.8 25.4C57.3 30.3 57 36 54 41.1C50.4 47.1 44.3 52 37.1 55L32 48.8L26.9 55C19.7 52 13.6 47.1 10 41.1C7 36 6.7 30.3 9.2 25.4Z"
          fill="currentColor"
        />
        <circle cx="22.8" cy="33.2" r="7.7" fill="var(--kyu-logo-bg)" />
        <circle cx="41.2" cy="33.2" r="7.7" fill="var(--kyu-logo-bg)" />
        <circle cx="22.8" cy="33.2" r="3.8" fill="currentColor" />
        <circle cx="41.2" cy="33.2" r="3.8" fill="currentColor" />
        <circle cx="24" cy="32" r="1.15" fill="var(--kyu-logo-bg)" />
        <circle cx="42.4" cy="32" r="1.15" fill="var(--kyu-logo-bg)" />
        <path d="M32 37.2L36.1 41.4L32 47.1L27.9 41.4L32 37.2Z" fill="var(--kyu-logo-bg)" />
      </svg>
    </span>
  );
}
