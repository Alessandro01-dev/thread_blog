"use client";

import { Toaster } from "react-hot-toast";

export default function ToasterProvider() {
  return (
    <Toaster
      toastOptions={{
        style: {
          background: "var(--bs-body-bg)",
          color: "var(--bs-body-color)",
          border: "1px solid var(--app-border)",
        },
      }}
    />
  );
}
