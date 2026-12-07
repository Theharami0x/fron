import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";

// A proper popup instead of the browser's "localhost says..." box.
//   const confirm = useConfirm();
//   const answer = await confirm({ title, message, confirmText, cancelText, tone: "danger",
//                                  input: { label, placeholder, required } });
//   answer === false  -> the person pressed Cancel / Esc
//   answer.value      -> text typed in the optional input ("" when there is no input)
const ConfirmContext = createContext(() => Promise.resolve(false));

export function ConfirmProvider({ children }) {
  const [dlg, setDlg] = useState(null);
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const confirmBtn = useRef(null);

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        setText("");
        setTouched(false);
        setDlg({ ...opts, resolve });
      }),
    []
  );

  const close = (answer) => {
    dlg.resolve(answer);
    setDlg(null);
  };

  const submit = () => {
    if (dlg.input?.required && !text.trim()) { setTouched(true); return; }
    close({ value: text.trim() });
  };

  useEffect(() => {
    if (!dlg) return undefined;
    const onKey = (e) => { if (e.key === "Escape") { dlg.resolve(false); setDlg(null); } };
    window.addEventListener("keydown", onKey);
    if (!dlg.input) confirmBtn.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [dlg]);

  const danger = dlg?.tone === "danger";

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dlg && (
        <div className="dialog-bg" onClick={() => close(false)}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" onClick={(e) => e.stopPropagation()}>
            <div className={`dialog-icon ${danger ? "danger" : ""}`}><Icon name={danger ? "alert" : "check"} size={22} /></div>
            <h2 id="dlg-title">{dlg.title || "Are you sure?"}</h2>
            {dlg.message && <p className="dialog-text">{dlg.message}</p>}
            {dlg.input && (
              <label className="dialog-field">
                {dlg.input.label}
                <textarea
                  rows="3"
                  autoFocus
                  maxLength={300}
                  placeholder={dlg.input.placeholder || ""}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                {touched && dlg.input.required && !text.trim() && <span className="field-error">Please write a short reason.</span>}
              </label>
            )}
            <div className="dialog-actions">
              <button type="button" className="btn ghost" onClick={() => close(false)}>{dlg.cancelText || "Cancel"}</button>
              <button type="button" ref={confirmBtn} className={`btn ${danger ? "danger-solid" : "primary"}`} onClick={submit}>
                {dlg.confirmText || "Yes, continue"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
