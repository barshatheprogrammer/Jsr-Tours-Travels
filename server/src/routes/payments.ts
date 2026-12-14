import crypto from "crypto";
import { Router } from "express";
import { mutateDb, readDb } from "../lib/db/store";

export const paymentsRouter = Router();

paymentsRouter.post("/", async (req, res) => {
  try {
    const enabled = process.env.ENABLE_ONLINE_PAYMENTS === "true";
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!enabled || !keyId || !keySecret) {
      res.status(503).json({
        configured: false,
        error:
          "Online Razorpay payment collection is disabled until business verification, quotation confirmation, and gateway credentials are configured.",
      });
      return;
    }

    const body = (req.body || {}) as {
      action?: "create_order" | "verify_payment";
      bookingReference?: string;
      paymentType?: "advance" | "full";
      amountInr?: number;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (body.action === "verify_payment") {
      if (!body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
        res.status(400).json({ error: "Missing payment verification fields." });
        return;
      }
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
        .digest("hex");

      if (expected !== body.razorpay_signature) {
        res.status(400).json({ error: "Invalid payment signature." });
        return;
      }

      mutateDb((db) => {
        const pay = db.payments.find((p) => p.gatewayOrderId === body.razorpay_order_id);
        if (pay) {
          pay.status = "captured";
          pay.gatewayPaymentId = body.razorpay_payment_id;
        }
        if (body.bookingReference) {
          const bkg = db.bookings.find((b) => b.referenceCode === body.bookingReference);
          if (bkg) {
            bkg.status = "Confirmed";
            bkg.bookingStage = "confirmed_booking";
            bkg.updatedAt = new Date().toISOString();
          }
        }
      });

      res.json({ ok: true, verified: true });
      return;
    }

    const db = readDb();
    const booking = db.bookings.find((b) => b.referenceCode === body.bookingReference);
    if (!booking) {
      res.status(404).json({ error: "Booking reference not found." });
      return;
    }
    if (booking.status !== "Payment Pending" && booking.status !== "Awaiting Confirmation") {
      res.status(400).json({
        error:
          "Online payment is only permitted for bookings with a confirmed quotation awaiting payment.",
      });
      return;
    }

    const amountInr = Number(body.amountInr || 0);
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      res.status(400).json({ error: "Invalid payment amount." });
      return;
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: "INR",
        receipt: booking.referenceCode,
      }),
    });

    if (!orderRes.ok) {
      res.status(502).json({ error: "Razorpay order creation failed." });
      return;
    }

    const order = (await orderRes.json()) as { id: string; amount: number };
    const receiptNumber = `RCPT-${Date.now()}`;

    mutateDb((draft) => {
      draft.payments.unshift({
        id: `pay-${Date.now()}`,
        bookingReference: booking.referenceCode,
        gateway: "razorpay",
        gatewayOrderId: order.id,
        amountInr: Math.round(amountInr),
        paymentType: body.paymentType || "advance",
        status: "created",
        receiptNumber,
        createdAt: new Date().toISOString(),
      });
    });

    res.json({ ok: true, keyId, order });
  } catch {
    res.status(500).json({ error: "Payment service error." });
  }
});
