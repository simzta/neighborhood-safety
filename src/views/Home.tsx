"use client";

import React, { useState, useEffect } from "react";
import SearchBar from "../components/SearchBar";
import ToolCard from "../components/ToolCard";
import styles from "../styles/Home.module.css";
import dataTools from "../../data/tools_test.json";
import AdvancedSearchModal from "../components/AdvancedSearchModal";
import { useRouter } from "next/navigation";
import { topicsDict } from "src/utils/translations";

const Home: React.FC = () => {
  const [tools, setTools] = useState(dataTools);
  const [visibleTools, setVisibleTools] = useState(tools.slice(0, 4));
  const [randomTools, setRandomTools] = useState(tools.slice(0, 4));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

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

  useEffect(() => {
    const shuffledTools = [...tools].sort(() => Math.random() - 0.5);
    setRandomTools(shuffledTools.slice(0, 4));
  }, [tools]);

  const handleSearch = (searchText: string) => {
    const topicKey =
      Object.entries(topicsDict).find(
        ([_, value]) => value.toLowerCase() === searchText.toLowerCase()
      )?.[0] || searchText;

    const query = new URLSearchParams({
      names: "",
      tags: topicKey,
      matchAllTags: "false",
    }).toString();

    if (searchText) {
      const filteredTools = dataTools.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchText.toLowerCase()) ||
          tool.buckets.topic.some((topic) => {
            const topicValue = topicsDict[topic as keyof typeof topicsDict];
            return topicValue?.toLowerCase() === searchText.toLowerCase();
          })
      );
      setTools(filteredTools);
      router.push(`/results?${query}`);
    } else {
      setTools([]);
      router.push(`/results?${query}`);
    }
  };

  const handleAdvancedSearch = (
    names: string[],
    tags: string[],
    matchAllTags: boolean
  ) => {
    const query = new URLSearchParams({
      names: names.join(","),
      tags: tags.join(","),
      matchAllTags: matchAllTags.toString(),
    }).toString();
    router.push(`/results?${query}`);
  };

  return (
    <div className={styles.homeContainer}>
      <main className={styles.homeMain}>
        <section className={styles.homeSection}>
          <h1 className={styles.homeTitle}>CPAL Directory</h1>
          <div className={styles.homeSubtitleSearchBar}>
            <div className={styles.searchContainer}>
              <div className={styles.searchContainerText}>
                I am looking for tools related to
              </div>
              <SearchBar
                onSearch={handleSearch}
                onAdvancedSearch={() => setIsModalOpen(true)}
              />
            </div>
          </div>
          <div className="custom-carousel">
            <h2 className={styles.homeSubtitle}>Featured Tools:</h2>
            {randomTools.map((tool, index) => (
              <div
                key={index}
                className={`${styles["carousel-item"]} carousel-animate ${
                  index === activeIndex ? "active" : ""
                }`}
              >
                <ToolCard
                  name={tool.name}
                  description={tool.description}
                  image={tool.image}
                  toolLastUpdated={tool.toolLastUpdated}
                  url={tool.url}
                  tags={tool.buckets.topic}
                />
              </div>
            ))}
          </div>
          <div className="custom-carousel">
            <h2 className={styles.homeSubtitle}>Recently Updated Tools:</h2>
            {visibleTools.map((tool, index) => (
              <div
                key={index}
                className={`${styles["carousel-item"]} carousel-animate ${
                  index === activeIndex ? "active" : ""
                }`}
              >
                <ToolCard
                  name={tool.name}
                  description={tool.description}
                  image={tool.image}
                  toolLastUpdated={tool.toolLastUpdated}
                  url={tool.url}
                  tags={tool.buckets.topic}
                />
              </div>
            ))}
          </div>
        </section>
      </main>
      <AdvancedSearchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSearch={handleAdvancedSearch}
      />
    </div>
  );
};

export default Home;
