import React, { useState } from "react";
import { RightOutlined, CloseOutlined, PlusOutlined } from "@ant-design/icons";
import styles from "../styles/ToolCard.module.css";
import { topicsDict } from "../utils/translations";

const ToolCard: React.FC<{
  name: string;
  description: string;
  image: string;
  toolLastUpdated: string;
  url: string;
  onSelect?: () => void;
  isSelected?: boolean;
  showSelect?: boolean;
  tags?: string[];
}> = ({
  name,
  description,
  image,
  toolLastUpdated,
  url,
  onSelect,
  isSelected,
  showSelect = false,
  tags = [],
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

  // Add this function to generate consistent colors for tags
  const getTagColor = (tag: string) => {
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = hash % 360;
    return `hsl(${h}, 70%, 35%)`; // Using HSL for consistent, readable colors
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
            <h2>{name}</h2>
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
          <div className={styles.tags}>
            {tags.map((tag, index) => (
              <span
                key={index}
                className={styles.tag}
                style={{ backgroundColor: getTagColor(tag) }}
              >
                {topicsDict[tag as keyof typeof topicsDict] || tag}
              </span>
            ))}
          </div>
          <div className={styles.lastUpdated}>
            Last Updated:{" "}
            {new Date(toolLastUpdated).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolCard;
