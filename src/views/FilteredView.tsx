"use client";

import React, { useState, useEffect } from "react";
import { Checkbox, Radio, Button } from "antd";
import { useRouter } from "next/navigation";
import ToolCard from "../components/ToolCard";
import dataTools from "../../data/tools_test.json";
import styles from "../styles/FilteredView.module.css";
import { Tool } from "../types/tool";
import {
  topicsDict,
  geographiesDict,
  cadenceDict,
  statusDict,
} from "../utils/translations";

const FilteredView: React.FC = () => {
  const [filteredTools, setFilteredTools] = useState<Tool[]>(dataTools);
  const [selectedTools, setSelectedTools] = useState<Tool[]>(dataTools);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedGeos, setSelectedGeos] = useState<string[]>([]);
  const [selectedCadences, setSelectedCadences] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [updateThreshold, setUpdateThreshold] = useState<string>("all");
  const [hasShadow, setHasShadow] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const counts = dataTools.reduce(
    (
      acc: {
        topics: { [key: string]: number };
        geos: { [key: string]: number };
        cadences: { [key: string]: number };
      },
      tool
    ) => {
      tool.buckets.topic.forEach((tag) => {
        if (tag in topicsDict) {
          acc.topics[tag] = (acc.topics[tag] || 0) + 1;
        }
      });
      tool.buckets.geography?.forEach((geo) => {
        if (geo in geographiesDict) {
          acc.geos[geo] = (acc.geos[geo] || 0) + 1;
        }
      });
      if (tool.buckets.cadence && tool.buckets.cadence in cadenceDict) {
        acc.cadences[tool.buckets.cadence] =
          (acc.cadences[tool.buckets.cadence] || 0) + 1;
      }
      return acc;
    },
    { topics: {}, geos: {}, cadences: {} }
  );

  const filteredCounts = filteredTools.reduce(
    (
      acc: {
        geos: { [key: string]: number };
        cadences: { [key: string]: number };
      },
      tool
    ) => {
      tool.buckets.geography?.forEach((geo) => {
        if (geo in geographiesDict) {
          acc.geos[geo] = (acc.geos[geo] || 0) + 1;
        }
      });
      if (tool.buckets.cadence && tool.buckets.cadence in cadenceDict) {
        acc.cadences[tool.buckets.cadence] =
          (acc.cadences[tool.buckets.cadence] || 0) + 1;
      }
      return acc;
    },
    { geos: {}, cadences: {} }
  );

  useEffect(() => {
    let filtered = dataTools;

    if (selectedTopics.length > 0) {
      filtered = filtered.filter((tool) =>
        tool.buckets.topic.some(
          (tag) => selectedTopics.includes(tag) && tag in topicsDict
        )
      );
    }

    if (selectedGeos.length > 0) {
      filtered = filtered.filter((tool) =>
        selectedGeos.every(
          (geo) =>
            tool.buckets.geography?.includes(geo) && geo in geographiesDict
        )
      );
    }

    if (selectedCadences.length > 0) {
      filtered = filtered.filter((tool) =>
        selectedCadences.every(
          (cadence) =>
            tool.buckets.cadence === cadence && cadence in cadenceDict
        )
      );
    }

    if (updateThreshold !== "all") {
      const now = new Date();
      const thresholds: { [key: string]: number } = {
        "6months": 180,
        "1year": 365,
        "2years": 730,
      };

      filtered = filtered.filter((tool) => {
        const toolDate = new Date(tool.toolLastUpdated);
        const daysDifference = Math.floor(
          (now.getTime() - toolDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysDifference <= thresholds[updateThreshold];
      });
    }

    setFilteredTools(filtered);
    setSelectedTools(filtered);
  }, [
    selectedTopics,
    selectedGeos,
    selectedCadences,
    selectedStatuses,
    updateThreshold,
  ]);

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

  const handleFilterChange = (
    value: string,
    filterType: "topics" | "geos" | "cadences" | "statuses"
  ) => {
    const setterMap = {
      topics: setSelectedTopics,
      geos: setSelectedGeos,
      cadences: setSelectedCadences,
      statuses: setSelectedStatuses,
    };

    setterMap[filterType]((prev) =>
      prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]
    );
  };

  const toggleToolSelection = (tool: Tool) => {
    setSelectedTools((prev) =>
      prev.includes(tool)
        ? prev.filter((t) => t.name !== tool.name)
        : [...prev, tool]
    );
  };

  const handleCreatePage = () => {
    const names = selectedTools.map((tool) => tool.name).join(",");
    router.push(`/results?names=${encodeURIComponent(names)}`);
  };

  return (
    <div className={styles.container}>
      <button
        className={`${styles.toggleButton} ${
          isSidebarOpen ? styles.sidebarOpen : ""
        }`}
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-label="Toggle filters"
      >
        {isSidebarOpen ? "×" : "☰"}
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
          }}
        >
          Topics
          <div>
            <Button
              type="link"
              onClick={() => setSelectedTopics(Object.keys(counts.topics))}
              className={styles.selectAllClearAllText}
              style={{ marginRight: "8px" }}
            >
              Select all
            </Button>
            <Button
              type="link"
              onClick={() => setSelectedTopics([])}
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
                checked={selectedTopics.includes(tag)}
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
            onClick={() => setSelectedGeos([])}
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
                checked={selectedGeos.includes(geo)}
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
            onClick={() => setSelectedCadences([])}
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
                checked={selectedCadences.includes(cadence)}
                onChange={() => handleFilterChange(cadence, "cadences")}
              >
                {cadenceDict[cadence as keyof typeof cadenceDict]} (
                {filteredCounts.cadences[cadence] || 0})
              </Checkbox>
            ))}
        </div>

        <h3>Show Tools Updated Within:</h3>
        <Radio.Group
          onChange={(e) => setUpdateThreshold(e.target.value)}
          value={updateThreshold}
          className={styles.dateFilter}
        >
          <Radio.Button value="all">All Time</Radio.Button>
          <Radio.Button value="6months">6 Months</Radio.Button>
          <Radio.Button value="1year">1 Year</Radio.Button>
          <Radio.Button value="2years">2 Years</Radio.Button>
        </Radio.Group>

        <Button
          type="default"
          onClick={() => {
            setSelectedTopics([]);
            setSelectedGeos([]);
            setSelectedCadences([]);
            setSelectedStatuses([]);
            setSelectedTools([]);
            setUpdateThreshold("all");
          }}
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
        <div className={styles.gridContainer}>
          {filteredTools.length > 0 ? (
            filteredTools.map((tool, index) => (
              <div key={index} className={styles.cardWrapper}>
                <ToolCard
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
              </div>
            ))
          ) : (
            <div className={styles.noResults}>
              There are no results based on your applied filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilteredView;
