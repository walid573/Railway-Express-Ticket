import { paymentRouter } from "@/modules/payments/payment.routes";
import { trainRouter } from "@/modules/train/train.routes";
import { Router } from "express";


const router = Router();

router.use('/trains', trainRouter);
router.use('/payments', paymentRouter);
router.use('/train', trainRouter);

export default router;