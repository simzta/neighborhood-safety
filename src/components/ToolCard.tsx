import React from "react";
import { Card } from "antd";

const ToolCard: React.FC<{ title: string; description: string }> = ({
  title,
  description,
}) => {
  return (
    <Card
      title={
        <div
          style={{
            whiteSpace: "normal",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </div>
      }
      style={{
        width: 300,
        height: 325,
        margin: "16px",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
        background:
          "linear-gradient(to bottom, rgba(0, 95, 115, 0.1), rgba(0, 95, 115, 0.3))",
      }}
      hoverable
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
      <p>{description}</p>
    </Card>
  );
};

export default ToolCard;
