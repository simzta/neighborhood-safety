import { Tool } from "../../types/tool";
import SearchResults from "../../views/SearchResults";

// Define the prop types
interface SearchResultsProps {
  selectedNames: string[];
  selectedTags: string[];
  tools: Tool[];
}

export default function Page() {
  return <SearchResults />;
}
