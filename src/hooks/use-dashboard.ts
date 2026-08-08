import { useQuery } from "@tanstack/react-query"
import {
  getDashboardStats,
  getRecentUrls,
} from "@/lib/api/charts"

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  })
}

export function useRecentUrls() {
  return useQuery({
    queryKey: ["admin-urls"],
    queryFn: getRecentUrls,
  })
}
