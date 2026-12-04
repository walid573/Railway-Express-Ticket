# Railway Ticket Booking System - Train Database Design

Based on docs/06-database-design.md, the train database design includes the following key components:

## 1. Core Entities for Train Operations

### Journeys (Train Services)
Represents a dated occurrence of a train service:
- `code`: Service identifier (e.g., "INTERCITY-123")
- `travelDate`: Date of service (YYYY-MM-DD)
- `origin`: Origin station/location
- `destination`: Destination station/location
- `departureAt`: Departure time
- `arrivalAt`: Arrival time
- `fareMinor`: Fare in minor currency units
- `currency`: ISO currency code (e.g., "USD", "EUR")
- `seatCapacity`: Number of seats (1-100)
- `active`: Boolean indicating if service is active
- `createdBy`: Staff user reference
- `createdAt`, `updatedAt`: Audit timestamps

### Seats
Individual seat inventory for a journey:
- `journeyId`: Foreign key to journey
- `seatNumber`: Seat identifier (1-100)
- `status`: AVAILABLE | HELD | CONFIRMED
- `heldByBookingId`: Reference to active booking (when HELD/CONFIRMED)
- `holdExpiresAt`: Hold expiration time (when HELD)
- `version`: Version counter for concurrency control
- `updatedAt`: Last update timestamp

### Bookings
Reservation records linking passengers to seats:
- `userId`: Passenger user reference
- `journeyId`: Train journey reference
- `seatNumber`: Specific seat number
- `passengerName`: Passenger name (snapshotted)
- `passengerEmail`: Passenger email (snapshotted)
- `status`: RESERVED | PAYMENT_FAILED | CONFIRMED | EXPIRED
- `amountMinor`: Snapshot of journey fare
- `currency`: Currency code snapshot
- `reservedAt`, `expiresAt`, `confirmedAt`: Timeline timestamps
- `version`: Concurrency control version
- `createdAt`, `updatedAt`: Audit timestamps

### Key Relationships

- **Journey → Seat**: One journey contains many seats (1:n)
- **Journey → Booking**: One journey has many bookings (1:n)
- **Seat → Booking**: One seat can have at most one active booking (1:1)
- **Booking → Payment**: One booking has exactly one payment (1:1)
- **Booking → EmailEvent**: One booking generates one reservation and one confirmation email

### Critical Constraints

- **Atomic Operations**: Seat allocation and booking creation use atomic transactions
- **Idempotency**: All external operations support idempotency keys
- **Unique Indexes**: Critical fields have unique indexes to prevent duplicates
- **Partial Indexes**: Used as backstop for booking uniqueness constraints
- **Versioning**: All mutable documents use version numbers for conflict resolution
- **Fare Snapshot**: Frozen at reservation time, never recalculated
- **Expiry Management**: Unpaid reservations expire automatically with seat reclamation

This design supports the complete train ticket booking workflow from journey creation through payment and notification, with appropriate constraints to prevent double booking and ensure data integrity.