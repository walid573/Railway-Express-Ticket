import { ObjectId } from "mongodb";
import { paymentCollection, type Payment, type CreatePaymentData, type PaymentStatus } from "./payment.model";


const loadAllPayments = async () => {
    const cursor = paymentCollection.find({});
    const payments = await cursor.toArray();
    return payments;
}

const createPayment = async (data: CreatePaymentData): Promise<Payment> => {
    const now = new Date();
    const payment: Payment = {
        _id: new ObjectId(),
        bookingId: data.bookingId,
        providerPaymentId: data.providerPaymentId,
        amountMinor: data.amountMinor,
        currency: data.currency,
        status: data.status ?? "REQUIRES_PAYMENT",
        createdAt: now,
        updatedAt: now,
    };
    await paymentCollection.insertOne(payment);
    return payment;
}

const getPaymentsByProviderId = async (providerPaymentId: string): Promise<Payment[]> => {
    return paymentCollection.find({ providerPaymentId }).toArray();
}

const getPaymentsByBookingIds = async (bookingIds: ObjectId[]): Promise<Payment[]> => {
    if (bookingIds.length === 0) return [];
    return paymentCollection.find({ bookingId: { $in: bookingIds } }).toArray();
}

const updatePaymentStatusByProviderId = async (providerPaymentId: string, status: PaymentStatus): Promise<void> => {
    await paymentCollection.updateMany(
        { providerPaymentId },
        { $set: { status, updatedAt: new Date() } }
    );
}

export default { loadAllPayments, createPayment, getPaymentsByProviderId, getPaymentsByBookingIds, updatePaymentStatusByProviderId }
