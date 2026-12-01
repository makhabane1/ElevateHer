import type { Metadata } from "next";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";
import "./globals.css";

export const metadata: Metadata = {
  title: "ElevateHer — Elevating Women. Empowering Futures.",
  description:
    "ElevateHer empowers women to enter, develop and thrive in technology with technical education, mentorship, career pathways, community and opportunities.",
  applicationName: "ElevateHer",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ElevateHer",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
  themeColor: "#7047eb",
};

const noFlashScript = `(function(){try{var t=localStorage.getItem('eh-theme');var d=t==='dark'||(t===null&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
