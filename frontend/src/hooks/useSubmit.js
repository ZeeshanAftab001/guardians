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
      let message;
      if (err.status === 429) message = "Too many attempts. Please wait a minute and try again.";
      else if (err.errors) message = Object.values(err.errors)[0][0];
      else if (!err.status) message = "Could not reach the server. Check your connection and try again.";
      else message = err.message;

      setStatus({ state: "error", message });
      return false;
    }
  };

  return [status, submit];
}
