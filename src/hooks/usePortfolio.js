import { useEffect, useMemo } from "react";
import {
  useProfileQuery,
  useProjectsQuery,
  useServicesQuery,
  useSkillsQuery,
  useTestimonialsQuery,
  useTimelineQuery,
} from "./useAdminData";
import { isShown } from "../lib/copy";

function readSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? undefined;
  } catch {
    return undefined;
  }
}

// react-query retries failed requests; until one succeeds, show what this visitor saw last time.
function useSaved(name, { data, isError, refetch }) {
  const key = `portfolio:${name}`;
  const saved = useMemo(() => readSaved(key), [key]);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Storage full or blocked: the page still works, just without the saved copy.
    }
  }, [key, data]);

  const value = data ?? saved;
  return { data: value, failed: isError && !value, retry: refetch };
}

export const useProfile = () => useSaved("profile", useProfileQuery());
export const useServices = () => useSaved("services", useServicesQuery());
export const useSkills = () => useSaved("skills", useSkillsQuery());
export const useTimeline = () => useSaved("timeline", useTimelineQuery());

const onlyActive = (result) => ({
  ...result,
  data: result.data?.filter((row) => row.active !== false),
});
export const useProjects = () => {
  const result = onlyActive(useSaved("projects", useProjectsQuery()));
  return { ...result, data: result.data?.filter(isShown) };
};
export const useTestimonials = () =>
  onlyActive(useSaved("testimonials", useTestimonialsQuery()));
