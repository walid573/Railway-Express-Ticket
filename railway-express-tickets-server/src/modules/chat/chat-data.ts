import bookingsService from "@/modules/bookings/bookings.service";
import type { Booking } from "@/modules/bookings/bookings.model";
import { paymentCollection, type Payment } from "@/modules/payments/payment.model";
import { UserRole } from "@/shared/types";

interface ChatUser {
  id: string;
  email: string;
  role: UserRole;
}

export type ChatDataIntent = "latestBooking" | "transaction";

/** Detect questions that need real account data instead of a generic answer. */
export const detectChatDataIntents = (text: string): ChatDataIntent[] => {
  const normalized = text.toLowerCase();
  const intents: ChatDataIntent[] = [];

  if (
    /\b(latest|last|recent|newest)\s+booking\b/.test(normalized) ||
    /\bbooking\b.{0,80}\b(latest|last|recent|newest|confirmation)\b/.test(normalized) ||
    /\bconfirmation\s*(id|number|code)\b/.test(normalized) ||
    /\bbooking\s*(id|number)\b/.test(normalized) ||
    /\bmy\s+bookings?\b/.test(normalized) ||
    /\bmy\s+tickets?\b/.test(normalized) ||
    /\b(show|list|view|see|what|which|all)\b.{0,80}\bbookings?\b/.test(normalized)
  ) {
    intents.push("latestBooking");
  }

  if (
    /\btransaction\s*(id|number)?\b/.test(normalized) ||
    /\btran[\s_-]?id\b/.test(normalized) ||
    /\b(last|latest|recent)\s+payment\b/.test(normalized) ||
    /\bpayment\s*(id|reference|receipt|info|information|details)\b/.test(normalized)
  ) {
    intents.push("transaction");
  }

  return intents;
};

/**
 * Build a small, verified context block for the signed-in user. Access is
 * decided here on the server: passengers only get their own bookings and
 * payments, while operators/admins can ask for the latest system-wide payment.
 */
export const buildChatDataContext = async (user: ChatUser, text: string): Promise<string> => {
  const intents = detectChatDataIntents(text);
  if (intents.length === 0) return "";

  const isStaff = user.role === UserRole.ADMIN || user.role === UserRole.OPERATOR;
  const needsOwnBookings = intents.includes("latestBooking") || (intents.includes("transaction") && !isStaff);
  const bookings: Booking[] = needsOwnBookings ? await bookingsService.getBookingsByUserId(user.id) : [];

  const lines: string[] = [
    "Verified account data (fetched from the system for this signed-in user). Use only these facts and copy ids exactly; never invent or change an id.",
  ];

  if (intents.includes("latestBooking")) {
    const latest = bookings[0];
    if (latest) {
      lines.push(`- Latest booking confirmation id: ${latest._id.toString()}`);
      lines.push(
        `- Latest booking: journey id ${latest.journeyId.toString()}, seat ${latest.seatNumber}, passenger ${latest.passengerName}, status ${latest.status}, payment status ${latest.paymentStatus ?? "REQUIRES_PAYMENT"}, amount ${latest.amountMinor} minor units ${latest.currency}, created ${latest.createdAt.toISOString()}.`
      );
    } else {
      lines.push("- This user has no bookings yet.");
    }

    if (bookings.length > 1) {
      const recent = bookings
        .slice(0, 5)
        .map(
          (booking) =>
            `${booking._id.toString()} (seat ${booking.seatNumber}, ${booking.status}, ${booking.paymentStatus ?? "REQUIRES_PAYMENT"})`
        )
        .join("; ");
      lines.push(`- Recent bookings: ${recent}.`);
    }
  }

  if (intents.includes("transaction")) {
    let payment: Payment | null = null;

    if (isStaff) {
      lines.push("- Staff view: latest payment info across the whole system.");
      payment = await paymentCollection.findOne({}, { sort: { createdAt: -1 } });
    } else if (bookings.length > 0) {
      const payments = await paymentCollection
        .find({ bookingId: { $in: bookings.map((booking) => booking._id) } })
        .sort({ createdAt: -1 })
        .limit(1)
        .toArray();
      payment = payments[0] ?? null;
    } else {
      lines.push("- This user has no bookings yet, so no payment was found for them.");
    }

    if (payment) {
      lines.push(`- Transaction id: ${payment.providerPaymentId ?? "not recorded"}`);
      lines.push(
        `- Payment details: booking id ${payment.bookingId.toString()}, status ${payment.status}, amount ${payment.amountMinor} minor units ${payment.currency}, created ${payment.createdAt.toISOString()}.`
      );
    } else if (isStaff) {
      lines.push("- No payment record was found in the system.");
    }
  }

  return lines.join("\n");
};
