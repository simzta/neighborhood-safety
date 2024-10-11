"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ToolCard from "../components/ToolCard";
import styles from "../styles/SearchResults.module.css";
import dataTools from "../../data/tools.json";
import { Tool } from "../types/tool";

const SearchResults: React.FC = () => {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("term") || "";
  const [filteredTools, setFilteredTools] = useState<Tool[]>([]);

  // refactor classNames so that if theres less than 4 tools, it shows 1 column per card so that spacing is always good
  useEffect(() => {
    if (searchTerm) {
      const results = dataTools.filter((tool) =>
        tool.tags.map((t) => t.toLowerCase()).includes(searchTerm.toLowerCase())
      );
      setFilteredTools(results);
    }
  }, [searchTerm]);

  return (
    <div className={styles.resultsContainer}>
      <h1 className={styles.resultsTitle}>
        Tools for &quot;{searchTerm}&quot;
      </h1>
      <div className={styles.gridContainer}>
        {filteredTools.length > 0 ? (
          filteredTools.map((tool, index) => (
            <ToolCard
              key={index}
              title={tool.name}
              description={tool.description}
              image={tool.picture}
              lastUpdated={tool.lastUpdated}
            />
          ))
        ) : (
          <p className={styles.noResults}>
            No tools found for &quot;{searchTerm}&quot;
          </p>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
