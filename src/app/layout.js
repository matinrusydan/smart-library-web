import "./globals.css";
import { themeInitScript } from "./theme-init";
import { BRAND_NAME } from "@/lib/branding";

export const metadata = {
  title: BRAND_NAME,
  description: "Sistem informasi perpustakaan sekolah",
};

export default function RootLayout({ children }) {
  return <html lang="id" data-theme="light" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: themeInitScript }} />{children}</body></html>;
}
