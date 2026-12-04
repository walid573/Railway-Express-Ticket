import { Request, Response } from "express";
import paymentService from "./payment.service";

const getAllPayments = async(req:Request, res: Response) => {
  const payments = await paymentService.loadAllPayments();
  res.json(payments);
}


export default { getAllPayments}