import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import "antd/dist/antd";
import "./globals.css";
import "antd/dist/reset.css";

export const metadata = {
  title: "CPAL",
  description: "",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <div className="content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
