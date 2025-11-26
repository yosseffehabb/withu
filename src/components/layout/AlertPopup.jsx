import { useEffect, useState } from "react";
import { X, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

const variantStyles = {
  error: {
    icon: AlertTriangle,
    bgColor: "bg-destructive/10",
    iconBg: "bg-destructive",
    iconColor: "text-destructive-foreground",
    borderColor: "border-destructive/20",
  },
  success: {
    icon: CheckCircle,
    bgColor: "bg-green-100",
    iconBg: "bg-green-600",
    iconColor: "text-white",
    borderColor: "border-green-200",
  },
  info: {
    icon: Info,
    bgColor: "bg-blue-100",
    iconBg: "bg-blue-600",
    iconColor: "text-white",
    borderColor: "border-blue-200",
  },
};

const AlertPopup = ({
  title,
  message,
  onClose,
  variant = "error",
  autoClose = true,
  autoCloseTime = 8000,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const styles = variantStyles[variant] || variantStyles.error;
  const IconComponent = styles.icon;

  // Handle closing animation
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Wait for exit animation to complete
  };

  // Auto-close after set time
  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        handleClose();
      }, autoCloseTime);

      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseTime]);

  // Keyboard event listener for ESC key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            className={cn(
              "mx-auto w-full max-w-md overflow-hidden rounded-lg border bg-white shadow-lg",
              styles.borderColor,
            )}
          >
            <div className={cn("flex items-center gap-3 p-4", styles.bgColor)}>
              <div
                className={cn(
                  "flex-shrink-0 rounded-full p-2",
                  styles.iconBg,
                  styles.iconColor,
                )}
              >
                <IconComponent className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              </div>
              <button
                onClick={handleClose}
                className="interactive-focus rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 text-left">
              <p className="text-accessible-base mb-4 text-gray-700">
                {message}
              </p>

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="interactive-focus large-touch-target mr-2"
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AlertPopup;
