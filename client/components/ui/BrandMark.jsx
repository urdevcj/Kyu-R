export default function BrandMark({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{
        backgroundColor: "var(--md-sys-color-primary)",
        WebkitMaskImage: "url(/app_icon.svg)",
        maskImage: "url(/app_icon.svg)",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}
