export interface Faq {
  question: string;
  answer: string;
  keywords: string[];
  patterns?: RegExp[];
}

// Sample internal FAQ for the Railway Express ticketing system.
export const faqs: Faq[] = [
  {
    question: "How do I book a ticket?",
    answer: "Search trains, choose a train, enter passenger details, then complete payment. Each passenger gets one booking and one seat.",
    keywords: ["book", "booking", "reserve", "ticket"],
  },
  {
    question: "How many passengers can I book at once?",
    answer: "You can book up to the number of available seats on the train. Every passenger gets their own booking and seat number.",
    keywords: ["passenger", "passengers", "how many", "seat"],
  },
  {
    question: "How do I pay for my booking?",
    answer: "After selecting trains you are taken to checkout, where payment is completed through the SSLCommerz gateway using a card, bank transfer or mobile banking.",
    keywords: ["pay", "payment", "checkout", "gateway", "sslcommerz", "card"],
  },
  {
    question: "Where can I see my bookings?",
    answer: "Open Dashboard and select My bookings. After a successful payment you can also use the View my bookings button on the payment success page.",
    keywords: ["my booking", "view booking", "find booking", "see booking", "dashboard"],
  },
  {
    question: "Can I cancel a booking and get a refund?",
    answer: "A reserved booking can be cancelled from the booking details, but a confirmed booking cannot be cancelled. We do not have a refund policy, so cancellations do not qualify for a refund.",
    keywords: ["cancel", "refund", "cancel booking", "money back"],
  },
  {
    question: "Do you run trains after midnight?",
    answer: "No. We do not operate trains after midnight until 6 am.",
    keywords: ["midnight", "6am", "6 am", "night train", "after hours", "late night"],
    patterns: [/\b(?:0?[1-5]|12)\s?(?:am|a\.m\.)\b/i],
  },
  {
    question: "How long is a seat reserved before it expires?",
    answer: "A seat is held for 15 minutes after reservation. If payment is not completed in that time, the hold expires and the seat can be booked by someone else.",
    keywords: ["expire", "expired", "hold", "reservation time", "how long"],
  },
  {
    question: "What do payment statuses mean?",
    answer: "REQUIRES_PAYMENT means payment is still due, SUCCEEDED means payment was confirmed, FAILED means the attempt failed, and CANCELED means it was cancelled.",
    keywords: ["payment status", "requires payment", "succeeded", "failed", "canceled"],
  },
  {
    question: "Do I need an account to book?",
    answer: "Yes. You need to register and sign in before you can book a ticket or view your bookings.",
    keywords: ["account", "register", "sign up", "login", "sign in"],
  },
  {
    question: "What is a train code or journey ID?",
    answer: "A train code such as REX-101 identifies a train service. Each journey also has an ID used internally for bookings.",
    keywords: ["train code", "journey id", "journey", "train id"],
  },
];

export const findRelevantFaqs = (text: string): Faq[] => {
  const normalized = text.toLowerCase();
  return faqs
    .filter(
      (faq) =>
        faq.keywords.some((keyword) => normalized.includes(keyword)) ||
        (faq.patterns?.some((pattern) => pattern.test(text)) ?? false)
    )
    .slice(0, 3);
};
