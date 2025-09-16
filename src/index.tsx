import { useState } from "react";
import ReactDOM from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { persistQueryClient } from "@tanstack/query-persist-client-core";

// Create query client with persistence
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// Set up persistence with localStorage
persistQueryClient({
  queryClient,
  persister: {
    persistClient: async (client) => {
      localStorage.setItem("tanstack-query-cache", JSON.stringify(client));
    },
    restoreClient: async () => {
      const cached = localStorage.getItem("tanstack-query-cache");
      return cached ? JSON.parse(cached) : undefined;
    },
    removeClient: async () => {
      localStorage.removeItem("tanstack-query-cache");
    },
  },
});

const QUERY_KEY = ["bug-reproduction", "repo-data"];

// Mock initial data that would be set by the observer
const INITIAL_DATA = {
  full_name: "Initial/Repository",
  description: "This is initial data set by the observer",
  subscribers_count: 0,
  stargazers_count: 0,
  forks_count: 0,
};

export default function App() {
  const [showComponent, setShowComponent] = useState(false);
  const [prefetched, setPrefetched] = useState(false);

  // Step 1: Create prefetch scenario
  const triggerPrefetch = () => {
    // This creates a query with undefined data and pending status
    queryClient.prefetchQuery({
      queryKey: QUERY_KEY,
      queryFn: async () => {
        // Slow fetch to keep it in pending state
        await new Promise((resolve) => setTimeout(resolve, 3000));
        const response = await fetch(
          "https://api.github.com/repos/TanStack/query"
        );
        return await response.json();
      },
    });
    setPrefetched(true);
  };

  // Step 2: Mount observer with initialData after prefetch
  const mountObserver = () => {
    setShowComponent(true);
  };

  const reset = () => {
    queryClient.removeQueries({ queryKey: QUERY_KEY });
    setShowComponent(false);
    setPrefetched(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ padding: "20px", fontFamily: "monospace" }}>
        <h1>isFetchedAfterMount Bug Reproduction</h1>

        <div
          style={{
            marginBottom: "20px",
            padding: "10px",
            border: "1px solid #ccc",
          }}
        >
          <h3>Steps to reproduce:</h3>
          <ol>
            <li>
              Click "1. Prefetch Query" - Creates query with undefined data, but
              starts fetching with a 3 second delay
            </li>
            <li>
              Click "2. Mount Observer with initialData" - Triggers the bug (if
              pressed before 3 seconds)
            </li>
            <li>
              If you clicked 2 before 3 seconds, you should see
              isFetchedAfterMount be true which is <strong>not expected</strong>
            </li>
            <li>
              You can now click "3. Reset" to reset the state and wait for 3
              seconds after clicking 1 to see flags set "properly"
            </li>
          </ol>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <button
            onClick={triggerPrefetch}
            disabled={prefetched}
            style={{ marginRight: "10px", padding: "10px" }}
          >
            1. Prefetch Query {prefetched ? "✓" : ""}
          </button>

          <button
            onClick={mountObserver}
            disabled={!prefetched || showComponent}
            style={{ marginRight: "10px", padding: "10px" }}
          >
            2. Mount Observer with initialData {showComponent ? "✓" : ""}
          </button>

          <button onClick={reset} style={{ padding: "10px" }}>
            Reset
          </button>
        </div>

        {showComponent && <BugReproductionComponent />}

        <ReactQueryDevtools />
      </div>
    </QueryClientProvider>
  );
}

function BugReproductionComponent() {
  const {
    data,
    error,
    isLoading,
    isFetching,
    isPending,
    isFetchedAfterMount,
    dataUpdatedAt,
  } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const response = await fetch(
        "https://api.github.com/repos/TanStack/query"
      );
      if (!response.ok) throw new Error("Failed to fetch");
      return await response.json();
    },
    initialData: INITIAL_DATA, // This triggers the bug scenario
    staleTime: 1000 * 60 * 5,
  });

  // Get query state for debugging
  const query = queryClient.getQueryCache().find({ queryKey: QUERY_KEY });
  const queryState = query?.state;

  return (
    <div
      style={{ border: "2px solid #333", padding: "20px", marginTop: "20px" }}
    >
      <h2>Query Component with initialData</h2>

      {/* Bug indicators */}
      <div
        style={{
          background: isFetchedAfterMount ? "#ffebee" : "#e8f5e8",
          padding: "15px",
          marginBottom: "20px",
          border: `2px solid ${isFetchedAfterMount ? "#f44336" : "#4caf50"}`,
        }}
      >
        <h3>🐛 Bug Indicators:</h3>
        <div>
          <strong>isFetchedAfterMount:</strong> {isFetchedAfterMount.toString()}
          {isFetchedAfterMount && " ⚠️ PREMATURE TRUE!"}
        </div>
        <div>
          <strong>isLoading:</strong> {isLoading.toString()}
        </div>
        <div>
          <strong>isPending:</strong> {isPending.toString()}
        </div>
        <div>
          <strong>isFetching:</strong> {isFetching.toString()}
        </div>
      </div>

      {/* Debug info */}
      <details style={{ marginBottom: "20px" }}>
        <summary>
          <strong>Debug Info (click to expand)</strong>
        </summary>
        <pre
          style={{ background: "#f5f5f5", padding: "10px", fontSize: "12px" }}
        >
          dataUpdatedAt: {new Date(dataUpdatedAt).toISOString()}
          {"\n"}
          dataUpdateCount: {queryState?.dataUpdateCount}
          {"\n"}
          fetchStatus: {queryState?.fetchStatus}
          {"\n"}
          status: {queryState?.status}
          {"\n"}
        </pre>
      </details>

      {/* Data display */}
      <div>
        <h4>Repository Data:</h4>
        {error ? (
          <div style={{ color: "red" }}>Error: {error.message}</div>
        ) : (
          <div>
            <div>
              <strong>Name:</strong> {data?.full_name}
            </div>
            <div>
              <strong>Description:</strong> {data?.description}
            </div>
            <div>
              <strong>Stars:</strong> {data?.stargazers_count}
            </div>
            <div>
              <strong>Forks:</strong> {data?.forks_count}
            </div>
          </div>
        )}
      </div>

      {isFetching && (
        <div
          style={{
            marginTop: "10px",
            padding: "10px",
            background: "#fff3cd",
            border: "1px solid #ffeaa7",
          }}
        >
          🔄 Fetching data...
        </div>
      )}
    </div>
  );
}

const rootElement = document.getElementById("root") as HTMLElement;
ReactDOM.createRoot(rootElement).render(<App />);
