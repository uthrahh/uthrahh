import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { RevealObserver } from "@/components/Reveal";
import { Footer } from "@/components/Footer";
import { ProjectModalProvider } from "@/components/ProjectModalProvider";
import { ResumeModalProvider } from "@/components/ResumeModalProvider";
import { SmoothScroll } from "@/components/story/SmoothScroll";
import { StoryChrome } from "@/components/story/StoryChrome";
import { Cursor } from "@/components/story/Cursor";
import { site } from "@/lib/data/site";
import { siteUrl } from "@/lib/siteUrl";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} · ${site.title}`,
    template: `%s · ${site.name}`,
  },
  description: site.positioning,
  keywords: [
    "Pavithra Uthrah",
    "Freelance App Developer",
    "Freelance Web Developer",
    "Application Developer",
    "Next.js",
    "React",
    "Django",
    "FastAPI",
    "Data Engineer",
    "PySpark",
    "SQL",
    "Delta Lake",
    "Databricks",
    "Power BI",
    "VIT",
  ],
  authors: [{ name: site.name, url: site.github }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: `${site.name} · ${site.title}`,
    description: site.positioning,
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · ${site.title}`,
    description: site.positioning,
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <ResumeModalProvider>
          <ProjectModalProvider>
            <CommandPaletteProvider>
              <RevealObserver />
              <SmoothScroll
                chrome={
                  <>
                    <StoryChrome />
                    <Cursor />
                  </>
                }
              >
                <main>{children}</main>
                <div className="night bg-paper">
                  <Footer />
                </div>
              </SmoothScroll>
            </CommandPaletteProvider>
          </ProjectModalProvider>
        </ResumeModalProvider>
      </body>
    </html>
  );
}
