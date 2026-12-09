const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api/v1"

export type RegisterRequest = {
  email: string
  password: string
}

type ErrorEnvelope = {
  error?: {
    code?: string
    message?: string
  }
}

function readErrorEnvelope(value: unknown): ErrorEnvelope {
  if (typeof value !== "object" || value === null) return {}

  const root = value as Record<string, unknown>
  if (typeof root.error !== "object" || root.error === null) return {}

  const error = root.error as Record<string, unknown>
  return {
    error: {
      code: typeof error.code === "string" ? error.code : undefined,
      message: typeof error.message === "string" ? error.message : undefined,
    },
  }
}

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
    message?: string
  ) {
    super(message ?? "Something went wrong. Please try again.")
  }
}

export async function registerPassenger(payload: RegisterRequest) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const envelope = readErrorEnvelope(await response.json().catch(() => null))
    throw new ApiRequestError(
      response.status,
      envelope.error?.code,
      envelope.error?.message
    )
  }
}

export type LoginRequest = {
  email: string
  password: string
}

export type TokenResponse = {
  accessToken: string
  tokenType: "Bearer"
}

const tokenKey = "railway-express:access-token"

export function setAccessToken(token: string) {
  sessionStorage.setItem(tokenKey, token)
}

export function getAccessToken() {
  return sessionStorage.getItem(tokenKey)
}

export function clearAccessToken() {
  sessionStorage.removeItem(tokenKey)
}

export async function login(payload: LoginRequest): Promise<TokenResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const envelope = readErrorEnvelope(await response.json().catch(() => null))
    throw new ApiRequestError(
      response.status,
      envelope.error?.code,
      envelope.error?.message
    )
  }

  const body: unknown = await response.json()
  if (
    typeof body !== "object" ||
    body === null ||
    !("accessToken" in body) ||
    typeof body.accessToken !== "string"
  ) {
    throw new ApiRequestError(500, undefined, "Invalid token response.")
  }

  return { accessToken: body.accessToken, tokenType: "Bearer" }
}

export type User = {
  id: string
  email: string
  role: "passenger" | "operator" | "admin"
  image: string | null
  createdAt: string
  updatedAt: string
}

export async function getMe(): Promise<User> {
  const token = getAccessToken()
  if (!token) {
    throw new ApiRequestError(401, "UNAUTHENTICATED", "No token available.")
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    if (response.status === 401) {
      clearAccessToken()
    }
    const envelope = readErrorEnvelope(await response.json().catch(() => null))
    throw new ApiRequestError(
      response.status,
      envelope.error?.code,
      envelope.error?.message
    )
  }

  const body: unknown = await response.json()
  if (
    typeof body !== "object" ||
    body === null ||
    !("id" in body) ||
    typeof body.id !== "string"
  ) {
    throw new ApiRequestError(500, undefined, "Invalid user response.")
  }

  return body as User
}

export function signOut() {
  clearAccessToken()
}

// Generic API request helper
export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    if (response.status === 401) {
      clearAccessToken()
    }
    const envelope = readErrorEnvelope(await response.json().catch(() => null))
    throw new ApiRequestError(
      response.status,
      envelope.error?.code,
      envelope.error?.message
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const body: unknown = await response.json()
  return body as T
}

// Admin users types
export interface AdminUser {
  id: string
  email: string
  role: "passenger" | "operator" | "admin"
  image?: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminUsersResponse {
  users: AdminUser[]
  total: number
  page: number
  pageSize: number
}

export interface AdminDashboardStats {
  journeys: { total: number; active: number; inactive: number }
  bookings: {
    total: number
    byStatus: Record<string, number>
    byPaymentStatus: Record<string, number>
  }
  payments: {
    succeeded: {
      count: number
      byCurrency: { currency: string; amountMinor: number }[]
    }
  }
}

export async function getAdminStats(): Promise<AdminDashboardStats> {
  const response = await apiRequest<{ data: AdminDashboardStats }>("/admin/stats")
  return response.data
}

export interface UpdateUserRoleRequest {
  role: "passenger" | "operator" | "admin"
}

// Admin API functions
export async function getAdminUsers(params?: {
  page?: number
  pageSize?: number
  search?: string
}): Promise<AdminUsersResponse> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set("page", params.page.toString())
  if (params?.pageSize) searchParams.set("pageSize", params.pageSize.toString())
  if (params?.search) searchParams.set("search", params.search)

  const query = searchParams.toString()
  return apiRequest<AdminUsersResponse>(`/admin/users${query ? `?${query}` : ""}`)
}

export async function updateUserRole(userId: string, role: "passenger" | "operator" | "admin"): Promise<AdminUser> {
  return apiRequest<AdminUser>(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  })
}

// Journey/Train types
export interface Journey {
  _id: string
  code: string
  travelDate: string
  origin: string
  destination: string
  departureAt: string
  arrivalAt: string
  fareMinor: number
  currency: string
  seatCapacity: number
  active: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface CreateJourneyRequest {
  code: string
  travelDate: string
  origin: string
  destination: string
  departureAt: string
  arrivalAt: string
  fareMinor: number
  currency: string
  seatCapacity: number
  active?: boolean
}

export interface UpdateJourneyRequest {
  code?: string
  travelDate?: string
  origin?: string
  destination?: string
  departureAt?: string
  arrivalAt?: string
  fareMinor?: number
  currency?: string
  seatCapacity?: number
  active?: boolean
}

export interface JourneysResponse {
  data: Journey[]
}

// Journey/Train API functions
export async function getJourneys(): Promise<JourneysResponse> {
  return apiRequest<JourneysResponse>("/journeys")
}

export async function getActiveJourneys(): Promise<JourneysResponse> {
  return apiRequest<JourneysResponse>("/journeys/active")
}

export async function searchJourneys(origin: string, destination: string, date: string): Promise<JourneysResponse> {
  const params = new URLSearchParams({ origin, destination, date })
  return apiRequest<JourneysResponse>(`/journeys/search?${params.toString()}`)
}

export async function getJourneyById(id: string): Promise<{ data: Journey }> {
  return apiRequest<{ data: Journey }>(`/journeys/${id}`)
}

export async function createJourney(payload: CreateJourneyRequest): Promise<{ data: Journey }> {
  return apiRequest<{ data: Journey }>("/journeys", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function updateJourney(id: string, payload: UpdateJourneyRequest): Promise<{ data: Journey }> {
  return apiRequest<{ data: Journey }>(`/journeys/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export async function deleteJourney(id: string): Promise<void> {
  return apiRequest<void>(`/journeys/${id}`, {
    method: "DELETE",
  })
}

// Booking types
export type BookingStatus = "RESERVED" | "PAYMENT_FAILED" | "CONFIRMED" | "EXPIRED"
export type PaymentStatus = "REQUIRES_PAYMENT" | "SUCCEEDED" | "FAILED" | "CANCELED"

export interface Booking {
  id: string
  userId: string
  journeyId: string
  seatNumber: number
  passengerName: string
  passengerEmail: string
  status: BookingStatus
  paymentStatus: PaymentStatus
  amountMinor: number
  currency: string
  /** Shared transaction id for a multi-seat checkout; null when no payment exists yet. */
  tranId?: string | null
  reservedAt: string
  expiresAt: string
  confirmedAt?: string | null
  version: number
  createdAt: string
  updatedAt: string
}

export interface CreateBookingRequest {
  journeyId: string
  seatNumber: number
  passengerName: string
  passengerEmail: string
}

export interface BookingResponse {
  data: Booking
}

export interface BookingsResponse {
  data: Booking[]
}

// Booking API functions
export async function createBooking(
  payload: CreateBookingRequest,
  idempotencyKey?: string
): Promise<Booking> {
  const response = await apiRequest<BookingResponse>("/bookings", {
    method: "POST",
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    body: JSON.stringify(payload),
  })
  return response.data
}

export async function getBookingById(id: string): Promise<Booking> {
  const response = await apiRequest<BookingResponse>(`/bookings/${encodeURIComponent(id)}`)
  return response.data
}

export async function getMyBookings(): Promise<BookingsResponse> {
  return apiRequest<BookingsResponse>("/bookings/my")
}

export async function getAllBookings(): Promise<BookingsResponse> {
  return apiRequest<BookingsResponse>("/bookings")
}

export async function getBookingsByJourneyId(journeyId: string): Promise<BookingsResponse> {
  return apiRequest<BookingsResponse>(`/bookings/journey/${encodeURIComponent(journeyId)}`)
}

export async function deleteBooking(id: string): Promise<void> {
  return apiRequest<void>(`/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function sendChatMessage(text: string): Promise<{ msg: string }> {
  return apiRequest<{ msg: string }>("/chat/general", {
    method: "POST",
    body: JSON.stringify({ text }),
  })
}
