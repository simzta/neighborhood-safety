"use client";

import React, { useState, useEffect } from "react";
import SearchBar from "../components/SearchBar";
import ToolCard from "../components/ToolCard";
import styles from "../styles/Home.module.css";
import dataTools from "../../data/tools.json";

const Home: React.FC = () => {
  const [tools, setTools] = useState(dataTools);
  const [visibleTools, setVisibleTools] = useState(tools.slice(0, 4));
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % tools.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [tools.length]);

  useEffect(() => {
    const newVisibleTools = [
      ...tools.slice(activeIndex, activeIndex + 4),
      ...tools.slice(0, Math.max(0, activeIndex + 4 - tools.length)),
    ];
    setVisibleTools(newVisibleTools);
  }, [activeIndex, tools]);

  const handleSearch = (searchText: string) => {
    console.log("Search value:", searchText);
    setSearchQuery(searchText);
    const filteredTools = dataTools.filter((tool) =>
      tool.name.toLowerCase().includes(searchText.toLowerCase())
    );
    setTools(filteredTools);
  };

  const handleCardClick = () => {
    window.open(tools[activeIndex].url, "_blank");
  };

  return (
    <div className={styles.homeContainer}>
      <main className={styles.homeMain}>
        <section className={styles.homeSection}>
          <h1 className={styles.homeTitle}>CPAL Directory</h1>
          <div className={styles.homeSubtitle}>
            <div className={styles.searchContainer}>
              <span>I am looking for tools related to</span>
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>
          <h2 className={styles.homeSubtitle}>Recently Updated Tools</h2>
          <div className="custom-carousel">
            {visibleTools.map((tool, index) => (
              <div
                key={index}
                className="carousel-item active"
                onClick={handleCardClick}
              >
                <ToolCard
                  title={tool.name}
                  description={tool.description}
                  image={tool.picture}
                  lastUpdated={tool.lastUpdated}
                />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
