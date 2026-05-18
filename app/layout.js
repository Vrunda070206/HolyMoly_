import { Poppins, Quicksand, Pacifico } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: '--font-poppins' });
const quicksand = Quicksand({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: '--font-quicksand' });
const pacifico = Pacifico({ subsets: ["latin"], weight: ["400"], variable: '--font-pacifico' });

export const metadata = {
  title: "HolyMoly | Aesthetic Crochet Boutique",
  description: "A super cute, aesthetic, girly crochet e-commerce website.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${quicksand.variable} ${pacifico.variable}`}>
        {children}
      </body>
    </html>
  );
}
