import { paymentCollection } from "./payment.model";


const loadAllPayments = async () => {
    const cursor = paymentCollection.find({});
    const payments = await cursor.toArray();
    return payments;
}

export default { loadAllPayments }