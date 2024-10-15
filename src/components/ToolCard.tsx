import React from "react";
import { Card } from "antd";

const ToolCard: React.FC<{
  title: string;
  description: string;
  image: string;
  lastUpdated: string;
  url: string;
}> = ({ title, description, image, lastUpdated, url }) => {
  const handleCardClick = () => {
    window.open(url, "_blank"); // Open the tool's URL in a new tab
  };

  return (
    <Card
      hoverable
      style={{
        width: 300,
        height: 450,
        margin: "16px",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
        position: "relative",
        overflow: "hidden",
        backgroundImage: `url('${image}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-10px)";
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0 8px 16px rgba(0, 0, 0, 0.2)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0 4px 8px rgba(0, 0, 0, 0.1)";
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.8)",
            padding: "8px",
            borderRadius: "8px",
            marginBottom: "8px",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#333" }}>
            {title}
          </h2>
        </div>
        <div
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.8)",
            padding: "8px",
            borderRadius: "8px",
            marginBottom: "24px",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        >
          <p style={{ margin: 0, fontSize: "1rem", color: "#333" }}>
            {description}
          </p>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "8px",
            left: "8px",
            fontSize: "0.75rem",
            color: "#aaa",
          }}
        >
          Last Updated:{" "}
          {new Date(lastUpdated).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </div>
      </div>
    </Card>
  );
};

export default ToolCard;
