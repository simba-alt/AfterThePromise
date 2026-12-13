import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertIcon, CheckIcon, InfoIcon } from "./icons";
import { playChime } from "@/lib/sound";

const ToastContext = createContext(() => {});

export function useToast() {
  return useContext(ToastContext);
}

const ICONS = {
  success: <CheckIcon size={17} />,
  error: <AlertIcon size={17} />,
  info: <InfoIcon size={17} />,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const toast = useCallback((message, type = "success") => {
    counter.current += 1;
    const id = counter.current;
    setToasts((list) => [...list, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id));
    }, 3000);
    if (type === "success") playChime();
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`toast ${item.type}`}>
            <span className="toast-icon">{ICONS[item.type] || ICONS.info}</span>
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
