import "@/styles/globals.css";
import "@/styles/globals.scss";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { StorefrontProviders } from "@/storefront/providers";

export const metadata = {
  title: "MediaMarkt Online-Shop",
  description:
    "MediaMarkt-Storefront mit Socket.IO, Kontrollpanel und Checkout-Zuständen."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>
        <StorefrontProviders>
          {children}
        </StorefrontProviders>
      </body>
    </html>
  );
}
