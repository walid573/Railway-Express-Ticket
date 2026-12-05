import { ObjectId } from "mongodb";
import { paymentCollection, type Payment, type CreatePaymentData } from "./payment.model";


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

export default { loadAllPayments, createPayment }
