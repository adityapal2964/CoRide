/* Reusable Badge Component */
export default function Badge({ children, status = "default", className = "", ...props }) {
  const statusStyles = {
    pending: "bg-amber-50 text-amber-700",
    accepted: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
    completed: "bg-cyan-50 text-cyan-700",
    default: "bg-gray-100 text-gray-700",
    driver: "bg-blue-50 text-blue-700",
    passenger: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
        statusStyles[status]
      } ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
