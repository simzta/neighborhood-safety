import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import "./globals.css";
// import ant d styles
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
