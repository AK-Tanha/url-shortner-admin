import { apiClient } from "@/lib/api-client"

export type DashboardStats = {
  totalUsers: number
  activeUsers: number
  totalUrls: number
  totalClicks: number
}

export type AdminUrl = {
  _id: string
  originalUrl: string
  shortCode: string
  title?: string
  clicks: number
  isActive: boolean
  createdAt: string
  owner?: {
    _id: string
    name: string
    email: string
    role: string
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return apiClient.get<DashboardStats>("/admin/stats")
}

export async function getRecentUrls(): Promise<AdminUrl[]> {
  return apiClient.get<AdminUrl[]>("/admin/urls")
}
