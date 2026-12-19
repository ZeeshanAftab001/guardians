import { useEffect } from "react";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | The Guardians` : "The Guardians | For people, with people";
  }, [title]);
}
