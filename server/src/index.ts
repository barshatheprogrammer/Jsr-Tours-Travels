import path from "path";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { adminAuthRouter } from "./routes/adminAuth";
import { adminDataRouter } from "./routes/adminData";
import { aiPlannerRouter } from "./routes/aiPlanner";
import { authRouter } from "./routes/auth";
import { bookingsRouter } from "./routes/bookings";
import { callbacksRouter } from "./routes/callbacks";
import { chatbotRouter } from "./routes/chatbot";
import { couponsRouter } from "./routes/coupons";
import { currencyRouter } from "./routes/currency";
import { distanceRouter } from "./routes/distance";
import { enquiriesRouter } from "./routes/enquiries";
import { healthRouter } from "./routes/health";
import { newsletterRouter } from "./routes/newsletter";
import { paymentsRouter } from "./routes/payments";
import { reviewsRouter } from "./routes/reviews";
import { weatherRouter } from "./routes/weather";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), "..", ".env.local") });

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

app.set("trust proxy", 1);
app.use(
  cors({
    origin: CLIENT_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));

app.get("/", (_req, res) => {
  res.json({
    service: "JSR Tours and Travels Backend API",
    status: "running",
    health: "/api/health",
  });
});

app.use("/api/admin/auth", adminAuthRouter);
app.use("/api/admin/data", adminDataRouter);
app.use("/api/ai-planner", aiPlannerRouter);
app.use("/api/auth", authRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/callbacks", callbacksRouter);
app.use("/api/chatbot", chatbotRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/currency", currencyRouter);
app.use("/api/distance", distanceRouter);
app.use("/api/enquiries", enquiriesRouter);
app.use("/api/health", healthRouter);
app.use("/api/newsletter", newsletterRouter);
app.use("/api/payments/razorpay", paymentsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/weather", weatherRouter);

app.listen(PORT, () => {
  console.log(`JSR Backend Server listening on http://localhost:${PORT}`);
});
