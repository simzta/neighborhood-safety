import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import "antd/dist/reset.css";
import "../styles/theme.css";
import "./globals.css";
import { ConfigProvider } from "antd";
import { antdConfig } from "../styles/antdConfig";

export const metadata = {
  title: "CPAL",
  description: "",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConfigProvider theme={antdConfig}>
      <html lang="en">
        <body>
          <NavBar />
          <div className="content">{children}</div>
          <Footer />
        </body>
      </html>
    </ConfigProvider>
  );
}
