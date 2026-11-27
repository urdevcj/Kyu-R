import { useEffect, useState, useCallback } from "react";
import { useAdminStore } from "../store";
import { getScheduledAccess } from "../services/admin.service";

export function useScheduledAccess() {
  const { scheduledAccess, setScheduledAccess, isWithinScheduledAccess } =
    useAdminStore();
  const [allowed, setAllowed] = useState(true);
  const [checked, setChecked] = useState(false);

  const checkAccess = useCallback(() => {
    const result = isWithinScheduledAccess();
    setAllowed(result);
    return result;
  }, [isWithinScheduledAccess]);

  useEffect(() => {
    async function loadAndCheck() {
      try {
        if (!scheduledAccess) {
          const data = await getScheduledAccess();
          setScheduledAccess(data);
        }
      } catch {
        // If the fetch fails, default to allowing access so users
        // are not locked out by a network error.
        setAllowed(true);
      } finally {
        setChecked(true);
        checkAccess();
      }
    }

    loadAndCheck();
  }, []);

  useEffect(() => {
    if (!scheduledAccess?.enabled) return;

    // Re-evaluate access every minute so the UI reflects window changes
    // without requiring a page reload.
    const interval = setInterval(() => {
      checkAccess();
    }, 60_000);

    return () => clearInterval(interval);
  }, [scheduledAccess, checkAccess]);

  return { allowed, checked, checkAccess };
}