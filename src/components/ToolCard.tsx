import React, { useState } from "react";
import { Card } from "antd";
import { RightOutlined, CloseOutlined, PlusOutlined } from "@ant-design/icons";
import styles from "../styles/ToolCard.module.css";

const ToolCard: React.FC<{
  title: string;
  description: string;
  image: string;
  lastUpdated: string;
  url: string;
  onSelect?: () => void;
  isSelected?: boolean;
  showSelect?: boolean;
}> = ({
  title,
  description,
  image,
  lastUpdated,
  url,
  onSelect,
  isSelected,
  showSelect = false,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCardFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleExternalLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(url, "_blank");
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.();
  };

  return (
    <div
      className={`${styles.cardContainer} ${isFlipped ? styles.flipped : ""}`}
      onClick={handleCardFlip}
    >
      <div className={styles.cardFace + " " + styles.front}>
        <div
          className={styles.cardImage}
          style={{ backgroundImage: `url('${image}')` }}
        >
          <div className={styles.cardTitle}>
            <h2>{title}</h2>
          </div>
          <button
            className={styles.cornerButton}
            onClick={handleExternalLink}
            title="Navigate to tool"
          >
            <RightOutlined />
          </button>
          {showSelect && (
            <button
              onClick={handleSelectClick}
              className={`${styles.selectButton} ${
                isSelected ? styles.selected : ""
              }`}
              title={isSelected ? "Remove from selection" : "Add to selection"}
            >
              {isSelected ? <CloseOutlined /> : <PlusOutlined />}
            </button>
          )}
        </div>
      </div>
      <div className={styles.cardFace + " " + styles.back}>
        <div className={styles.backContent}>
          <button
            className={styles.cornerButton}
            onClick={handleExternalLink}
            title="Navigate to tool"
          >
            <RightOutlined />
          </button>
          <div className={styles.description}>{description}</div>
          <div className={styles.lastUpdated}>
            Last Updated:{" "}
            {new Date(lastUpdated).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolCard;
