import { useEffect, useState } from "react";
import "./ToastHost.css";

function ToastHost() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const originalAlert = window.alert;
    const showMessage = (event) => setMessage(String(event.detail || ""));
    const replacementAlert = (text) => window.dispatchEvent(new CustomEvent("skillswap:notice", { detail: text }));
    window.addEventListener("skillswap:notice", showMessage);
    window.alert = replacementAlert;
    return () => { window.removeEventListener("skillswap:notice", showMessage); window.alert = originalAlert; };
  }, []);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 4500);
    return () => clearTimeout(timer);
  }, [message]);

  return message ? <div className="app-notice" role="status">{message}</div> : null;
}

export default ToastHost;
