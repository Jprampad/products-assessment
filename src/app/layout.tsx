import type { Metadata } from "next";
import "./globals.css";
import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: "Mini Product Insights Dashboard",
  description: "Internal product catalog with insights for decision-making",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
