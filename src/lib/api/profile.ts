import { apiClient } from "@/lib/api-client"

export type Profile = {
  _id: string
  name: string
  email: string
  role: "SUPERADMIN" | "USER"
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export async function getProfile(): Promise<Profile> {
  return apiClient.get<Profile>("/users/me")
}

export async function updateProfile(data: {
  name?: string
  email?: string
  password?: string
}): Promise<Profile> {
  return apiClient.patch<Profile>("/users/me", data)
}
