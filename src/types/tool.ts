export interface Tool {
  name: string;
  description: string;
  url: string;
  pillar: string;
  buckets: {
    topic: string[];
    audience?: string;
    status?: string;
    cadence?: string;
    geography?: string[];
  };
  image: string;
  toolCreated: string;
  toolLastUpdated: string;
  dataLastUpdated: string;
}
