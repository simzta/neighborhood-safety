export type UpdateThreshold = "all" | "6months" | "1year" | "2years";

export interface FilterState {
  topics: string[];
  geos: string[];
  cadences: string[];
  statuses: string[];
  updateThreshold: UpdateThreshold;
}

export interface ToolCounts {
  topics: Record<string, number>;
  geos: Record<string, number>;
  cadences: Record<string, number>;
}
