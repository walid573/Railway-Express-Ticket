import { Router } from "express";
import { randomUUID } from 'node:crypto';
import { ObjectId } from 'mongodb';
import paymentController from "./payment.controller";
import paymentService from "./payment.service";
import bookingsService from '@/modules/bookings/bookings.service';
import SSLCommerzPayment from 'sslcommerz-lts';
import dotenv from 'dotenv';
dotenv.config();

export const paymentRouter = Router();

paymentRouter.get('/', paymentController.getAllPayments);

const getSSLCommerzInstance = () => {
    const sslcz = new SSLCommerzPayment(process.env.SSLCOMMERCE_STORE_ID, process.env.SSLCOMMMERCE_STORE_PASS, process.env.SSLCOMMERCE_STORE_IS_LIVE === 'true');
    return sslcz;
}

paymentRouter.post('/init', async (req,res)=>{
     console.log('Payment init payload:', JSON.stringify(req.body));
     const bookingIds: string[] = Array.isArray(req.body?.bookingIds) ? req.body.bookingIds : [];
     if (bookingIds.length === 0 || bookingIds.some(id => !ObjectId.isValid(String(id)))) {
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid bookingIds are required' } });
        return;
     }

     const bookings = await Promise.all(bookingIds.map(id => bookingsService.getBookingById(String(id))));
     if (bookings.some(booking => !booking)) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found' } });
        return;
     }

     const totalMinor = bookings.reduce((sum, booking) => sum + (booking?.amountMinor ?? 0), 0);
     const currency = bookings[0]!.currency;
     const tranId = `TXN-${randomUUID()}`;
     console.log('Payment init total:', totalMinor, currency, 'tran_id:', tranId);

     const data = {
        total_amount: totalMinor / 100,
        currency,
        tran_id: tranId,
        success_url:`${process.env.SERVER_HOST_URL}/api/v1/payments/success`,
        fail_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/failure`,
        cancel_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/cancel`,
        ipn_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/ipn`,
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };
     
       getSSLCommerzInstance().init(data).then(async apiResponse => {
        await Promise.all(bookings.map(booking => paymentService.createPayment({
            bookingId: booking!._id,
            providerPaymentId: tranId,
            amountMinor: booking!.amountMinor,
            currency: booking!.currency,
        })));
        const GatewayPageURL = apiResponse.GatewayPageURL;
        res.send({url: GatewayPageURL});
        console.log('Redirecting to: ', GatewayPageURL);
    }).catch(error => {
        console.error('Payment init failed:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Payment initiation failed' } });
        }
    });

})



paymentRouter.post('/success', async (req,res)=>{
    console.log('Payment success payload:', JSON.stringify(req.body));
    const clientUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000';

    try {
        const validationResponse = await getSSLCommerzInstance().validate({ val_id: req.body?.val_id });
        console.log('after validation', validationResponse);

        if (validationResponse?.status !== 'VALID') {
            res.redirect(`${clientUrl}/payment/failure`);
            return;
        }

        const tranId = String(validationResponse.tran_id ?? req.body?.tran_id ?? '');
        if (!tranId) {
            res.redirect(`${clientUrl}/payment/failure`);
            return;
        }
        const payments = await paymentService.getPaymentsByProviderId(tranId);
        await paymentService.updatePaymentStatusByProviderId(tranId, "SUCCEEDED");
        await Promise.all(payments.map(payment => bookingsService.updatePaymentStatus(
            payment.bookingId.toString(),
            'SUCCEEDED'
        )));
        console.log('Updated booking payment statuses for tran_id:', tranId);

        res.redirect(`${clientUrl}/payment/success`);
    } catch (error) {
        console.error('Payment validation failed:', error);
        res.redirect(`${clientUrl}/payment/failure`);
    }
})

paymentRouter.post('/failure', async (req,res)=>{
    console.log('Payment failure payload:', JSON.stringify(req.body));
    res.redirect(`${process.env.CLIENT_HOST_URL}/payment/failure`);
})

paymentRouter.post('/cancel', async (req,res)=>{
    console.log('Payment cancel payload:', JSON.stringify(req.body));
    res.redirect(`${process.env.CLIENT_HOST_URL}/payment/cancel`);
})
paymentRouter.post('/ipn', async (req,res)=>{
    console.log('Payment IPN payload:', JSON.stringify(req.body));
    res.sendStatus(200);
    const clientUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000';

    try {
        const validationResponse = await getSSLCommerzInstance().validate({ val_id: req.body?.val_id });
        console.log('after validation', validationResponse);

        if (validationResponse?.status !== 'VALID') {
            res.redirect(`${clientUrl}/payment/failure`);
            return;
        }

        const tranId = String(validationResponse.tran_id ?? req.body?.tran_id ?? '');
        if (!tranId) {
            res.redirect(`${clientUrl}/payment/failure`);
            return;
        }
        const payments = await paymentService.getPaymentsByProviderId(tranId);
        await paymentService.updatePaymentStatusByProviderId(tranId, "SUCCEEDED");
        await Promise.all(payments.map(payment => bookingsService.updatePaymentStatus(
            payment.bookingId.toString(),
            'SUCCEEDED'
        )));
        console.log('Updated booking payment statuses for tran_id:', tranId);

        res.redirect(`${clientUrl}/payment/success`);
    } catch (error) {
        console.error('Payment validation failed:', error);
        res.redirect(`${clientUrl}/payment/failure`);
    }
})