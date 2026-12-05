"use client";

import { createContext, useContext } from "react";
import type { FieldErrors } from "@/lib/admin/action-types";

const FieldErrorsContext = createContext<FieldErrors>({});

export const FieldErrorsProvider = FieldErrorsContext.Provider;

/** Field-level errors for `name`, populated after a failed submit. */
export function useFieldErrors(name: string): string[] | undefined {
  return useContext(FieldErrorsContext)[name];
}
