import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Icon from "./Icon.jsx";

// Pop-up message at the top of the screen: green for success, red for "not done / please fill".
//   const toast = useToast();  toast.success("Booking successful!");  toast.error("Please enter your name");
const ToastContext = createContext({ success() {}, error() {} });

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const next = useRef(0);

  const remove = useCallback((id) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const push = useCallback((type, message) => {
    const id = ++next.current;
    setItems((list) => [...list.slice(-2), { id, type, message }]); // at most 3 on screen
    setTimeout(() => remove(id), type === "error" ? 7000 : 5000);
  }, [remove]);

  const api = useMemo(() => ({ success: (m) => push("success", m), error: (m) => push("error", m) }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="snacks" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`snack ${t.type}`} role={t.type === "error" ? "alert" : "status"}>
            <Icon name={t.type === "error" ? "alert" : "check"} size={20} />
            <span>{t.message}</span>
            <button type="button" aria-label="Close message" onClick={() => remove(t.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
