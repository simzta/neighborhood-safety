"use client";

import React, { useState, useEffect } from "react";
import { Checkbox, Radio, Button } from "antd";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import ToolCard from "../components/ToolCard";
import dataTools from "../../data/tools.json";
import styles from "../styles/FilteredView.module.css";
import { Tool } from "../types/tool";

const FilteredView: React.FC = () => {
  const [filteredTools, setFilteredTools] = useState<Tool[]>(dataTools);
  const [selectedTools, setSelectedTools] = useState<Tool[]>(dataTools);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [updateThreshold, setUpdateThreshold] = useState<string>("all");
  const router = useRouter();

  // Get unique tags and their counts
  const tagCounts = dataTools.reduce((acc: { [key: string]: number }, tool) => {
    tool.tags.forEach((tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
    });
    return acc;
  }, {});

  // Filter tools based on selected criteria
  useEffect(() => {
    let filtered = dataTools;

    if (selectedTags.length > 0) {
      filtered = filtered.filter((tool) =>
        tool.tags.some((tag) => selectedTags.includes(tag))
      );
    }

    // Date filtering logic
    if (updateThreshold !== "all") {
      const now = new Date();
      const thresholds: { [key: string]: number } = {
        "6months": 180,
        "1year": 365,
        "2years": 730,
      };

      filtered = filtered.filter((tool) => {
        const toolDate = new Date(tool.lastUpdated);
        const daysDifference = Math.floor(
          (now.getTime() - toolDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysDifference <= thresholds[updateThreshold];
      });
    }

    setFilteredTools(filtered);
    setSelectedTools(filtered);
  }, [selectedTags, updateThreshold]);

  const handleTagChange = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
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
      <div className={styles.sidebar}>
        <h3>Tags</h3>
        <div className={styles.tagList}>
          {Object.entries(tagCounts).map(([tag, count]) => (
            <Checkbox
              key={tag}
              checked={selectedTags.includes(tag)}
              onChange={() => handleTagChange(tag)}
            >
              {tag} ({count})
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
            setSelectedTags([]);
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

      <div className={styles.content}>
        <div className={styles.gridContainer}>
          {filteredTools.length > 0 ? (
            filteredTools.map((tool, index) => (
              <div key={index} className={styles.cardWrapper}>
                <ToolCard
                  title={tool.name}
                  description={tool.description}
                  image={tool.picture}
                  lastUpdated={tool.lastUpdated}
                  url={tool.url}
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
