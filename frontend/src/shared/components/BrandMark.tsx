interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { container: "h-10 w-10 min-w-10", icon: "h-5 w-5", strokeWidth: 2.1 },
  md: { container: "h-12 w-12 min-w-12", icon: "h-6 w-6", strokeWidth: 2.1 },
  lg: { container: "h-14 w-14 min-w-12", icon: "h-7 w-7", strokeWidth: 2.1 },
};

export default function BrandMark({
  size = "md",
  className = "",
}: BrandMarkProps) {
  const styles = sizeMap[size];

  return (
    <div
      className={`grid place-items-center rounded-2xl bg-gradient-to-br from-blue-400 via-cyan-300 to-indigo-500 text-slate-950 shadow-lg shadow-blue-500/20 ${styles.container} ${className}`}
    >
      <svg
        className={styles.icon}
        fill="none"
        stroke="currentColor"
        strokeWidth={styles.strokeWidth}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 6.75A2.25 2.25 0 0 1 6.25 4.5h11.5A2.25 2.25 0 0 1 20 6.75v10.5A2.25 2.25 0 0 1 17.75 19.5H6.25A2.25 2.25 0 0 1 4 17.25V6.75Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 8.5h8M8 12h8M8 15.5h4"
        />
      </svg>
    </div>
  );
}
