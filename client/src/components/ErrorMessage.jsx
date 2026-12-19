import { FiAlertTriangle } from "react-icons/fi";

const ErrorMessage = ({ message }) => {
  if (!message) {
    return null;
  }

  return (
    <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-300/80 bg-rose-50 p-4 text-rose-950 shadow-sm dark:border-rose-400/20 dark:bg-rose-400/[0.07] dark:text-rose-100">
      <FiAlertTriangle className="mt-0.5 h-5 w-5 flex-none" />
      <p className="text-sm">{message}</p>
    </div>
  );
};

export default ErrorMessage;
