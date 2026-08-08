import { apiClient } from "@/lib/api-client"

export type User = {
  _id: string
  name: string
  email: string
  role: "SUPERADMIN" | "USER"
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export async function getUsers(): Promise<User[]> {
  return apiClient.get<User[]>("/admin/users")
}

export async function updateRole(
  id: string,
  role: "SUPERADMIN" | "USER"
): Promise<User> {
  return apiClient.patch<User>(`/admin/users/${id}/role`, { role })
}

export async function updateStatus(
  id: string,
  isActive: boolean
): Promise<User> {
  return apiClient.patch<User>(`/admin/users/${id}/status`, { isActive })
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`/admin/users/${id}`)
}
