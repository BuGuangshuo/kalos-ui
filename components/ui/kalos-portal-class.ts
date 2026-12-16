"use client";

import { createContext, useContext } from "react";

// Keep portalled controls in the same theme scope as their trigger.
export const KalosPortalClass = createContext<string | undefined>(undefined);
export function usePortalClass() {
  return useContext(KalosPortalClass);
}
