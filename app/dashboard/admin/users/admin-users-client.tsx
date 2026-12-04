"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { getAccessToken, apiRequest } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Search, User } from "lucide-react"

type UserRole = "passenger" | "operator" | "admin"

interface UserData {
  id: string
  email: string
  role: UserRole
  image?: string | null
  createdAt: string
  updatedAt: string
}

interface UsersResponse {
  users: UserData[]
  total: number
  page: number
  pageSize: number
}

const roleOptions: { value: UserRole; label: string }[] = [
  { value: "passenger", label: "Passenger" },
  { value: "operator", label: "Operator" },
  { value: "admin", label: "Admin" },
]

const roleColors: Record<UserRole, string> = {
  passenger: "bg-blue-100 text-blue-800",
  operator: "bg-purple-100 text-purple-800",
  admin: "bg-red-100 text-red-800",
}

export function AdminUsersClient() {
  const router = useRouter()
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

  const pageSize = 10

  const fetchUsers = useCallback(async (): Promise<UsersResponse | undefined> => {
    const token = getAccessToken()
    if (!token) {
      router.push("/login?next=/dashboard/admin/users")
      return undefined
    }

    const response = await apiRequest<UsersResponse>(
      `/admin/users?page=${currentPage}&pageSize=${pageSize}&search=${encodeURIComponent(searchQuery)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    return response
  }, [currentPage, searchQuery, router])

  useEffect(() => {
    let mounted = true
    
    const loadUsers = async () => {
      setLoading(true)
      setError(null)
      
      try {
        const response = await fetchUsers()
        if (mounted && response) {
          setUsers(response.users ?? [])
          setTotalPages(Math.ceil((response.total ?? 0) / pageSize))
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to fetch users")
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadUsers()
    
    return () => {
      mounted = false
    }
  }, [fetchUsers])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
  }

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setUpdatingUserId(userId)
    try {
      const token = getAccessToken()
      if (!token) return

      await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      })

      // Update local state
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: newRole, updatedAt: new Date().toISOString() } : user
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role")
    } finally {
      setUpdatingUserId(null)
    }
  }

  if (loading && users.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-8">
          <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            User Management
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Manage user roles and permissions.
          </p>
        </header>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-muted rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <header className="mb-8">
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          User Management
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Manage user roles and permissions. Changes take effect immediately.
        </p>
      </header>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500 bg-red-50 p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Search and filters */}
      <form onSubmit={handleSearch} className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search users by email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-white text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            aria-label="Search users"
          />
        </div>
      </form>

      {/* Users table */}
      <div className="rounded-lg border border-border bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="grid">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Registered
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full overflow-hidden flex items-center justify-center bg-muted">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <User className="size-5 text-muted-foreground" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">{user.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                        disabled={updatingUserId === user.id}
                        className={cn(
                          "rounded-lg border border-border bg-white px-3 py-1.5 text-sm font-medium transition-colors",
                          "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                          "cursor-pointer",
                          roleColors[user.role]
                        )}
                        aria-label={`Change role for ${user.email}`}
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                        {updatingUserId === user.id ? "Updating..." : "Active"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  currentPage === 1
                    ? "text-muted-foreground cursor-not-allowed"
                    : "text-foreground hover:bg-secondary"
                )}
                aria-label="Previous page"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  currentPage === totalPages
                    ? "text-muted-foreground cursor-not-allowed"
                    : "text-foreground hover:bg-secondary"
                )}
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}