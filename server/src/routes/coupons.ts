import { Router } from "express";
import { readDb } from "../lib/db/store";
import { sanitizeText } from "../lib/security";

export const couponsRouter = Router();

couponsRouter.get("/", (_req, res) => {
  const db = readDb();
  const activeCoupons = db.coupons.filter((c) => c.isActive);
  res.json({ coupons: activeCoupons });
});

couponsRouter.post("/validate", (req, res) => {
  try {
    const body = (req.body || {}) as {
      code?: string;
      packageSlug?: string;
      quotedAmountInr?: number;
    };

    const code = sanitizeText(body.code, 40).toUpperCase();
    if (!code) {
      res.status(400).json({ valid: false, message: "Enter a coupon code." });
      return;
    }

    const db = readDb();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code);

    if (!coupon || !coupon.isActive) {
      res.status(404).json({
        valid: false,
        message: "Coupon code is invalid or currently inactive.",
      });
      return;
    }

    const now = Date.now();
    if (now < new Date(coupon.validFrom).getTime() || now > new Date(coupon.validUntil).getTime()) {
      res.status(400).json({
        valid: false,
        message: "This coupon code is outside its validity window.",
      });
      return;
    }

    if (coupon.usageLimit !== null && coupon.timesUsed >= coupon.usageLimit) {
      res.status(400).json({
        valid: false,
        message: "This coupon has reached its maximum usage limit.",
      });
      return;
    }

    if (
      coupon.eligiblePackageSlugs.length > 0 &&
      body.packageSlug &&
      !coupon.eligiblePackageSlugs.includes(body.packageSlug)
    ) {
      res.status(400).json({
        valid: false,
        message: "Coupon is not applicable to the selected tour package.",
      });
      return;
    }

    const amount = Number(body.quotedAmountInr || 0);
    if (amount > 0 && amount < coupon.minBookingAmountInr) {
      res.status(400).json({
        valid: false,
        message: `Minimum quotation amount of ₹${coupon.minBookingAmountInr.toLocaleString("en-IN")} required.`,
      });
      return;
    }

    let estimatedDiscount = 0;
    if (amount > 0) {
      estimatedDiscount =
        coupon.discountType === "percentage"
          ? Math.round((amount * coupon.discountValue) / 100)
          : Math.round(coupon.discountValue);
      if (coupon.maxDiscountInr) {
        estimatedDiscount = Math.min(estimatedDiscount, coupon.maxDiscountInr);
      }
    }

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        title: coupon.title,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minBookingAmountInr: coupon.minBookingAmountInr,
        maxDiscountInr: coupon.maxDiscountInr,
      },
      estimatedDiscountInr: estimatedDiscount,
      message: `Coupon ${coupon.code} is valid and will be verified against your final written quotation.`,
    });
  } catch {
    res.status(500).json({ valid: false, message: "Coupon verification failed." });
  }
});
