export default function FormStatus({ status }) {
  if (!status.message) return null;
  const color = status.state === "error" ? "text-red-600" : "text-green-700";
  return (
    <p role="status" className={`text-sm font-medium ${color}`}>
      {status.message}
    </p>
  );
}
