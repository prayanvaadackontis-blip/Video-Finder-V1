
export interface VideoResult {
  title: string;
  url: string;
  channel?: string;
  description?: string;
  thumbnail?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SearchState {
  isSearching: boolean;
  query: string;
  results: VideoResult[];
  error: string | null;
  agentResponse: string;
  sources: GroundingChunk[];
}
