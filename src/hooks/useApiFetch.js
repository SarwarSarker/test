"use client";

import apihelper from "@/utils/apiHelper";
import { getAccessToken } from "@/utils/helper";
import { useEffect, useState, useCallback } from "react";

const useApiFetch = (url) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(0);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = getAccessToken();
      const response = await apihelper.get(url, {
        headers: {
          "x-access-token": token,
        },
      });
      if (response.success && response.statusCode === 200) {
        setData(response.data);
      } else {
        setError(response.message);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError(error.message || "Failed to fetch data.");
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [url, reloadFlag, fetchData]);

  // Manual refetch function
  const refetch = () => setReloadFlag((f) => f + 1);

  return { data, isLoading, error, refetch };
};

export default useApiFetch;
