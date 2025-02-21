"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Checkbox, Radio, Button } from "antd";

// data
import dataTools from "../../data/tools_test.json";

// components
import ToolCard from "../components/ToolCard";

// hooks
import { useToolFilters } from "../hooks/useToolFilters";

// types
import { FilterState } from "../types";

// styles
import styles from "../styles/FilteredView.module.css";

// utilities
import {
  topicsDict,
  geographiesDict,
  cadenceDict,
} from "../utils/translations";

const FilteredView = (): JSX.Element => {
  const router = useRouter();
  const {
    filteredTools,
    selectedTools,
    filters,
    counts,
    filteredCounts,
    handleFilterChange,
    handleUpdateThresholdChange,
    toggleToolSelection,
    resetFilters,
  } = useToolFilters(dataTools);

  const [hasShadow, setHasShadow] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        setHasShadow(containerRef.current.scrollTop > 0);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (window.innerWidth > 768) return;

      const sidebar = document.querySelector(`.${styles.sidebar}`);
      const toggleButton = document.querySelector(`.${styles.toggleButton}`);

      if (!sidebar || !toggleButton) return;

      if (
        isSidebarOpen &&
        !sidebar.contains(event.target as Node) &&
        !toggleButton.contains(event.target as Node)
      ) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (isSidebarOpen && window.innerWidth <= 768) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "unset";
      }

      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isSidebarOpen]);

  const handleCreatePage = () => {
    const names = selectedTools.map((tool) => tool.name).join(",");
    router.push(`/results?names=${encodeURIComponent(names)}`);
  };

  return (
    <div
      className={`${styles.container} ${
        isSidebarOpen ? styles.sidebarOpen : ""
      }`}
    >
      <button
        className={`${styles.toggleButton} ${
          isSidebarOpen ? styles.sidebarOpen : ""
        }`}
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-label="Toggle filters"
      >
        {isSidebarOpen ? "×" : "›"}
      </button>

      <div
        className={`${styles.sidebar} ${
          isSidebarOpen ? styles.open : styles.closed
        }`}
      >
        <h3
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "0",
          }}
        >
          Topics
          <div className={styles.selectAllClearAllContainer}>
            <Button
              type="link"
              onClick={() =>
                handleFilterChange(Object.keys(counts.topics), "topics")
              }
              className={styles.selectAllClearAllText}
            >
              Select all
            </Button>
            <Button
              type="link"
              onClick={() => handleFilterChange([], "topics")}
              className={styles.selectAllClearAllText}
            >
              Clear all
            </Button>
          </div>
        </h3>
        <div className={styles.tagList}>
          {Object.entries(counts.topics)
            .sort((a, b) =>
              topicsDict[a[0] as keyof typeof topicsDict].localeCompare(
                topicsDict[b[0] as keyof typeof topicsDict]
              )
            )
            .map(([tag, count]) => (
              <Checkbox
                key={tag}
                className="filtered-view-checkbox"
                checked={filters.topics.includes(tag)}
                onChange={() => handleFilterChange(tag, "topics")}
              >
                {topicsDict[tag as keyof typeof topicsDict]} ({count})
              </Checkbox>
            ))}
        </div>

        <h3
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Geography
          <Button
            type="link"
            onClick={() => handleFilterChange([], "geos")}
            className={styles.selectAllClearAllText}
          >
            Clear all
          </Button>
        </h3>
        <div className={styles.tagList}>
          {Object.entries(counts.geos)
            .sort((a, b) =>
              geographiesDict[
                a[0] as keyof typeof geographiesDict
              ].localeCompare(
                geographiesDict[b[0] as keyof typeof geographiesDict]
              )
            )
            .map(([geo]) => (
              <Checkbox
                key={geo}
                checked={filters.geos.includes(geo)}
                onChange={() => handleFilterChange(geo, "geos")}
              >
                {geographiesDict[geo as keyof typeof geographiesDict]} (
                {filteredCounts.geos[geo] || 0})
              </Checkbox>
            ))}
        </div>

        <h3
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Data Update Frequency
          <Button
            type="link"
            onClick={() => handleFilterChange([], "cadences")}
            className={styles.selectAllClearAllText}
          >
            Clear all
          </Button>
        </h3>
        <div className={styles.tagList}>
          {Object.entries(counts.cadences)
            .sort((a, b) => {
              const indexA = Object.keys(cadenceDict).indexOf(a[0]);
              const indexB = Object.keys(cadenceDict).indexOf(b[0]);
              return indexA - indexB;
            })
            .map(([cadence]) => (
              <Checkbox
                key={cadence}
                checked={filters.cadences.includes(cadence)}
                onChange={() => handleFilterChange(cadence, "cadences")}
              >
                {cadenceDict[cadence as keyof typeof cadenceDict]} (
                {filteredCounts.cadences[cadence] || 0})
              </Checkbox>
            ))}
        </div>

        <h3>Show Tools Updated Within:</h3>
        <div className={styles.tagList}>
          <Radio.Group
            className="filtered-view-radio"
            onChange={(e) =>
              handleUpdateThresholdChange(
                e.target.value as FilterState["updateThreshold"]
              )
            }
            value={filters.updateThreshold}
          >
            <Radio.Button value="all">All Time</Radio.Button>
            <Radio.Button value="6months">6 Months</Radio.Button>
            <Radio.Button value="1year">1 Year</Radio.Button>
            <Radio.Button value="2years">2 Years</Radio.Button>
          </Radio.Group>
        </div>

        <Button
          type="default"
          onClick={resetFilters}
          className={styles.resetButton}
        >
          Reset All Filters
        </Button>

        <Button
          type="primary"
          onClick={handleCreatePage}
          disabled={selectedTools.length === 0}
          className={styles.createButton}
        >
          Create My Page ({selectedTools.length})
        </Button>
      </div>

      <div
        ref={containerRef}
        className={`${styles.content} ${hasShadow ? styles.shadow : ""}`}
      >
        {filteredTools.length > 0 ? (
          <div className={styles.gridContainer}>
            {filteredTools.map((tool, index) => (
              <ToolCard
                key={index}
                name={tool.name}
                description={tool.description}
                image={tool.image}
                toolLastUpdated={tool.toolLastUpdated}
                url={tool.url}
                tags={tool.buckets.topic}
                onSelect={() => toggleToolSelection(tool)}
                isSelected={selectedTools.includes(tool)}
                showSelect={true}
              />
            ))}
          </div>
        ) : (
          <div className={styles.noResults}>
            There are no results based on your applied filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default FilteredView;
