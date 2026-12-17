"use client";

import { useQuery } from "@tanstack/react-query";
import { getExperiences } from "@/services/api-client";

export function useExperiences() {
  return useQuery({
    queryKey: ["experiences", "sample"],
    queryFn: () => getExperiences(),
    networkMode: "always",
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
