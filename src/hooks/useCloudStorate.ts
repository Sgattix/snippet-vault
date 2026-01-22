import axios from "axios";
import { useEffect, useState } from "react";

export function useCloudStorage<T>(initialValue: T) {
  const [state, setState] = useState<T>(initialValue);

  useEffect(() => {
    // Simulate fetching from cloud storage
    const fetchData = async () => {
      const data = await axios.get("/api/snippets");
      setState(data.data);
    };

    fetchData();
  }, []);

  return [state, setState] as const;
}
