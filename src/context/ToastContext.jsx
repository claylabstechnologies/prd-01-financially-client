import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Info, X, AlertTriangle } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    resolve: null,
  });

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3500) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type, duration }]);

      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  // Promise-based custom confirmation dialog
  const confirmDelete = useCallback((message, title = 'Confirm Delete') => {
    return new Promise((resolve) => {
      setConfirmState({
        isOpen: true,
        title,
        message,
        resolve,
      });
    });
  }, []);

  const handleConfirmClose = (result) => {
    if (confirmState.resolve) {
      confirmState.resolve(result);
    }
    setConfirmState({ isOpen: false, title: '', message: '', resolve: null });
  };

  const styles = {
    success: {
      bg: 'bg-white border-emerald-200',
      icon: <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />,
      bar: 'bg-emerald-500',
      text: 'text-gray-800',
    },
    error: {
      bg: 'bg-white border-red-200',
      icon: <XCircle size={18} className="text-red-600 shrink-0" />,
      bar: 'bg-red-500',
      text: 'text-gray-800',
    },
    info: {
      bg: 'bg-white border-blue-200',
      icon: <Info size={18} className="text-blue-600 shrink-0" />,
      bar: 'bg-blue-500',
      text: 'text-gray-800',
    },
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmDelete }}>
      {children}

      {/* Custom Delete Confirmation Modal */}
      {confirmState.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          onClick={() => handleConfirmClose(false)}
        >
          <div
            className="bg-white rounded-2xl border border-red-100 shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-gray-900">{confirmState.title}</h3>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                  {confirmState.message}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-sm transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Right Floating Alert Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const style = styles[toast.type] || styles.info;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg ${style.bg} transition-all duration-300`}
            >
              <div className="flex items-start gap-3 px-4 py-3.5">
                <div className="mt-0.5">{style.icon}</div>
                <p className={`text-sm font-medium flex-1 leading-snug ${style.text}`}>
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Smooth Shrinking Loader Bar */}
              <div className="w-full h-1 bg-gray-100">
                <div
                  className={`h-full ${style.bar} animate-toast-shrink`}
                  style={{ animationDuration: `${toast.duration}ms` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);