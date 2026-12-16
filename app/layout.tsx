import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./workspace.css";
export const metadata: Metadata = {
  title: {
    default: "CENT.GG — CEnT-S exam preparation",
    template: "%s | CENT.GG",
  },
  description:
    "Prepare for the CEnT-S with original questions, timed mock exams and a personal study workspace.",
};
const themeScript =
  "try{document.documentElement.dataset.theme=localStorage.getItem('cent-theme')==='light'?'light':'dark'}catch(e){}";
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
