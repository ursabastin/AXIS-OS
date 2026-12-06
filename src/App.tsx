import React from "react";
import { AxisAuthProvider } from "@/context/AxisAuthContext";
import { AuthGate } from "@/components/auth/AuthGate";
import { AxisOsApp } from "@/components/AxisOsApp";
import { DesktopAuthBridgePage } from "@/components/auth/DesktopAuthBridgePage";

export function App() {
  const params = new URLSearchParams(window.location.search);
  // Special loopback route opened inside real Chrome/Edge by Electron main.cjs
  if (params.get("desktop_auth") === "1") {
    return <DesktopAuthBridgePage nonce={params.get("nonce") ?? ""} />;
  }

  return (
    <AxisAuthProvider>
      <AuthGate>
        <AxisOsApp />
      </AuthGate>
    </AxisAuthProvider>
  );
}
