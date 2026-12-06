"use client";

import React from "react";
import { AxisAuthProvider } from "@/context/AxisAuthContext";
import { AuthGate } from "@/components/auth/AuthGate";
import { AxisOsApp } from "@/components/AxisOsApp";

export default function HomePage() {
  return (
    <AxisAuthProvider>
      <AuthGate>
        <AxisOsApp />
      </AuthGate>
    </AxisAuthProvider>
  );
}
