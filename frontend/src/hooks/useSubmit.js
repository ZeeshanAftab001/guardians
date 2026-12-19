import { useState } from "react";
import { api } from "../lib/api";

export function useSubmit(path, successMessage) {
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const submit = async (body) => {
    setStatus({ state: "sending", message: "" });
    try {
      await api(path, { method: "POST", body });
      setStatus({ state: "done", message: successMessage });
      return true;
    } catch (err) {
      setStatus({ state: "error", message: err.message });
      return false;
    }
  };

  return [status, submit];
}
