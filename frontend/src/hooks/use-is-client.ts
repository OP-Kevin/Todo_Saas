"use client";

import { useSyncExternalStore } from "react";

/** True after hydration; false on the server. Avoids setState-in-effect for theme/UI gates. */
export function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
