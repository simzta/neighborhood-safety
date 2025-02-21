"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import ToolCard from "../components/ToolCard";
import styles from "../styles/SearchResults.module.css";
import dataTools from "../../data/tools_test.json";

const SearchResults: React.FC = () => {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search");
  const namesParam = searchParams.get("names");
  const tagsParam = searchParams.get("tags");
  const matchAllTagsParam = searchParams.get("matchAllTags") === "true";
  const showAll = searchParams.get("showAll") === "true";

  const names = namesParam ? namesParam.split(",") : [];
  const tags = tagsParam ? tagsParam.split(",") : [];

  const nameFilteredTools =
    names.length > 0
      ? dataTools.filter((tool) => names.includes(tool.name))
      : [];

  const tagFilteredTools =
    tags.length > 0
      ? dataTools.filter((tool) =>
          matchAllTagsParam
            ? tags.every((tag) => tool.buckets.topic.includes(tag))
            : tags.some((tag) => tool.buckets.topic.includes(tag))
        )
      : [];

  const searchFilteredTools = searchQuery
    ? dataTools.filter(
        (tool) =>
          tool.name.toLowerCase() === searchQuery.toLowerCase() ||
          tool.buckets.topic.some(
            (tag) => tag.toLowerCase() === searchQuery.toLowerCase()
          )
      )
    : [];

  let filteredTools: typeof dataTools = [];

  if (showAll) {
    filteredTools = dataTools;
  } else if (names.length > 0 || tags.length > 0 || searchQuery) {
    filteredTools = Array.from(
      new Set([
        ...nameFilteredTools,
        ...tagFilteredTools,
        ...searchFilteredTools,
      ])
    );
  }

  return (
    <div className={styles.resultsContainer}>
      <h1 className={styles.resultsTitle}>
        {showAll ? "All Tools" : "Search Results"}
      </h1>
      <div className={styles.gridContainer}>
        {filteredTools.length > 0 ? (
          filteredTools.map((tool, index) => (
            <ToolCard
              key={index}
              name={tool.name}
              description={tool.description}
              image={tool.image}
              toolLastUpdated={tool.toolLastUpdated}
              url={tool.url}
              tags={tool.buckets.topic}
            />
          ))
        ) : (
          <p className={styles.noResults}>
            No tools found for the selected criteria.
          </p>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
