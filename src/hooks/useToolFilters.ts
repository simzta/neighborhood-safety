import { useState, useEffect, useMemo } from "react";

// types
import { Tool, FilterState, ToolCounts } from "../types";

// utilities
import {
  topicsDict,
  geographiesDict,
  cadenceDict,
} from "../utils/translations";

interface UseToolFiltersReturn {
  filteredTools: Tool[];
  selectedTools: Tool[];
  filters: FilterState;
  counts: ToolCounts;
  filteredCounts: {
    geos: Record<string, number>;
    cadences: Record<string, number>;
  };
  handleFilterChange: (
    value: string | string[],
    filterType: keyof Omit<FilterState, "updateThreshold">
  ) => void;
  handleUpdateThresholdChange: (
    threshold: FilterState["updateThreshold"]
  ) => void;
  toggleToolSelection: (tool: Tool) => void;
  resetFilters: () => void;
}

export const useToolFilters = (initialTools: Tool[]): UseToolFiltersReturn => {
  const [filteredTools, setFilteredTools] = useState<Tool[]>(initialTools);
  const [selectedTools, setSelectedTools] = useState<Tool[]>(initialTools);
  const [filters, setFilters] = useState<FilterState>({
    topics: [],
    geos: [],
    cadences: [],
    statuses: [],
    updateThreshold: "all",
  });

  const counts = useMemo<ToolCounts>(
    () =>
      initialTools.reduce(
        (acc: ToolCounts, tool) => {
          tool.buckets.topic.forEach((tag) => {
            if (tag in topicsDict) {
              acc.topics[tag] = (acc.topics[tag] ?? 0) + 1;
            }
          });
          tool.buckets.geography?.forEach((geo) => {
            if (geo in geographiesDict) {
              acc.geos[geo] = (acc.geos[geo] ?? 0) + 1;
            }
          });
          if (tool.buckets.cadence && tool.buckets.cadence in cadenceDict) {
            acc.cadences[tool.buckets.cadence] =
              (acc.cadences[tool.buckets.cadence] ?? 0) + 1;
          }
          return acc;
        },
        { topics: {}, geos: {}, cadences: {} } as ToolCounts
      ),
    [initialTools]
  );

  // Filtered counts calculation
  const filteredCounts = useMemo(
    () =>
      filteredTools.reduce(
        (
          acc: {
            geos: Record<string, number>;
            cadences: Record<string, number>;
          },
          tool
        ) => {
          tool.buckets.geography?.forEach((geo) => {
            if (geo in geographiesDict) {
              acc.geos[geo] = (acc.geos[geo] ?? 0) + 1;
            }
          });
          if (tool.buckets.cadence && tool.buckets.cadence in cadenceDict) {
            acc.cadences[tool.buckets.cadence] =
              (acc.cadences[tool.buckets.cadence] ?? 0) + 1;
          }
          return acc;
        },
        { geos: {}, cadences: {} }
      ),
    [filteredTools]
  );

  useEffect(() => {
    let filtered = initialTools;

    if (filters.topics.length > 0) {
      filtered = filtered.filter((tool) =>
        tool.buckets.topic.some(
          (tag) => filters.topics.includes(tag) && tag in topicsDict
        )
      );
    }

    if (filters.geos.length > 0) {
      filtered = filtered.filter((tool) =>
        filters.geos.every(
          (geo) =>
            tool.buckets.geography?.includes(geo) && geo in geographiesDict
        )
      );
    }

    if (filters.cadences.length > 0) {
      filtered = filtered.filter((tool) =>
        filters.cadences.every(
          (cadence) =>
            tool.buckets.cadence === cadence && cadence in cadenceDict
        )
      );
    }

    if (filters.updateThreshold !== "all") {
      const now = new Date();
      const thresholds: Record<string, number> = {
        "6months": 180,
        "1year": 365,
        "2years": 730,
      };

      filtered = filtered.filter((tool) => {
        const toolDate = new Date(tool.toolLastUpdated);
        const daysDifference = Math.floor(
          (now.getTime() - toolDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysDifference <= thresholds[filters.updateThreshold];
      });
    }

    setFilteredTools(filtered);
    setSelectedTools(filtered);
  }, [filters, initialTools]);

  const handleFilterChange = (
    value: string | string[],
    filterType: keyof Omit<FilterState, "updateThreshold">
  ): void => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: Array.isArray(value)
        ? value // If array passed, use it directly (for Select all/Clear all)
        : prev[filterType].includes(value as string)
        ? prev[filterType].filter((t) => t !== value)
        : [...prev[filterType], value],
    }));
  };

  const handleUpdateThresholdChange = (
    threshold: FilterState["updateThreshold"]
  ): void => {
    setFilters((prev) => ({
      ...prev,
      updateThreshold: threshold,
    }));
  };

  const toggleToolSelection = (tool: Tool): void => {
    setSelectedTools((prev) =>
      prev.includes(tool)
        ? prev.filter((t) => t.name !== tool.name)
        : [...prev, tool]
    );
  };

  const resetFilters = (): void => {
    setFilters({
      topics: [],
      geos: [],
      cadences: [],
      statuses: [],
      updateThreshold: "all",
    });
    setSelectedTools([]);
  };

  return {
    filteredTools,
    selectedTools,
    filters,
    counts,
    filteredCounts,
    handleFilterChange,
    handleUpdateThresholdChange,
    toggleToolSelection,
    resetFilters,
  };
};
