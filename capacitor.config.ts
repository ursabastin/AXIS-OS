import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.ursabastin.axisos",
  appName: "AxisOS",
  webDir: "mobile-shell",
  server: {
    cleartext: true,
    androidScheme: "https",
  },
  android: {
    backgroundColor: "#F8F9FA",
    allowMixedContent: true,
  },
};

export default config;
