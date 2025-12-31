import { Loader2 } from "lucide-react";

// Loading overlay component
const LoadingOverlay = ({ isVisible, message = "Loading..." }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg flex items-center gap-3">
        <Loader2 className="animate-spin" size={20} />
        <span>{message}</span>
      </div>
    </div>
  );
};

export default LoadingOverlay;
