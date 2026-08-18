import "./globals.css";

export const metadata = {
  title: "Vortex Tiers",
  description: "Minecraft PvP tier testing platform"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}