// src/components/CustomComponent/Notification.jsx
import { AlertCircle, CheckCircle2, X, Shield, Trash2, Info } from "lucide-react";
import { useEffect } from "react";

const Notification = ({ notification, onClose, onConfirm, onCancel }) => {
  if (!notification) return null;

  const { 
    message, 
    type, 
    isConfirm, 
    title, 
    confirmText = "Confirm", 
    cancelText = "Cancel",
    duration 
  } = notification;

  // Auto-close for regular notifications
  useEffect(() => {
    if (!isConfirm && duration && duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isConfirm, duration, onClose]);

  // Background colors with better contrast
  const bgColor = {
    error: "bg-red-50 border-red-200",
    success: "bg-green-50 border-green-200", 
    warning: "bg-orange-50 border-orange-200",
    info: "bg-blue-50 border-blue-200",
    default: "bg-gray-50 border-gray-200"
  };

  const textColor = {
    error: "text-red-800",
    success: "text-green-800",
    warning: "text-orange-800",
    info: "text-blue-800", 
    default: "text-gray-800"
  };

  const iconColor = {
    error: "text-red-500",
    success: "text-green-500",
    warning: "text-orange-500",
    info: "text-blue-500",
    default: "text-gray-500"
  };

  const currentBg = bgColor[type] || bgColor.default;
  const currentText = textColor[type] || textColor.default;
  const currentIcon = iconColor[type] || iconColor.default;

  const Icon = {
    error: AlertCircle,
    success: CheckCircle2,
    warning: AlertCircle,
    info: Info,
    default: Shield
  }[type] || Shield;

  // Regular notification (top-right)
  if (!isConfirm) {
    return (
      <div className={`fixed top-4 right-4 p-4 border rounded-lg shadow-lg z-50 ${currentBg} border-l-4 ${currentIcon} max-w-sm animate-in slide-in-from-right-full duration-300`}>
        <div className="flex items-start gap-3">
          <Icon size={20} className={`mt-0.5 flex-shrink-0 ${currentIcon}`} />
          <div className="flex-1">
            <span className={`block text-sm font-medium ${currentText}`}>{message}</span>
          </div>
          <button 
            onClick={onClose} 
            className={`flex-shrink-0 ${currentText} hover:opacity-70 transition-opacity`}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  // Confirmation popup (centered)
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className={`bg-white rounded-xl shadow-2xl max-w-md w-full mx-auto transform transition-all ${currentBg} border animate-in zoom-in duration-300`}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-full ${currentBg}`}>
              <Icon size={24} className={currentIcon} />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${currentText}`}>
                {title || "Confirmation Required"}
              </h3>
            </div>
          </div>
          
          <p className={`text-gray-700 mb-6 pl-2 ${currentText}`}>
            {message}
          </p>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium border border-gray-300 min-w-[80px]"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 text-white rounded-lg transition-colors font-medium min-w-[80px] ${
                type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                type === 'warning' ? 'bg-orange-600 hover:bg-orange-700' :
                type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;