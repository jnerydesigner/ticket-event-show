"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      closeButton
      richColors
      position="top-right"
      toastOptions={{
        classNames: {
          toast: "rounded-xl border border-border bg-white shadow-lg",
          title: "text-sm font-bold text-on-surface",
          description: "text-xs text-on-surface-variant",
        },
      }}
      {...props}
    />
  );
}
