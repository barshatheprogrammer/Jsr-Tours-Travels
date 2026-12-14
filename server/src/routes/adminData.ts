import { Router, type Request } from "express";
import { appendAuditLog, mutateDb, readDb } from "../lib/db/store";
import { verifyAdminSession } from "../lib/security";

export const adminDataRouter = Router();

function requireAdmin(req: Request) {
  return verifyAdminSession(req.cookies?.jsr_admin_session);
}

adminDataRouter.get("/", (req, res) => {
  const session = requireAdmin(req);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const db = readDb();

  // CSV Export support for Enquiries & Bookings
  const exportType = typeof req.query.export === "string" ? req.query.export : null;
  if (exportType === "enquiries") {
    const header =
      "Reference,Name,Mobile,Email,Destination,TravelDate,Travellers,Budget,TripType,Status,CreatedAt";
    const rows = db.enquiries.map((e) =>
      [
        e.referenceCode,
        `"${e.fullName.replace(/"/g, '""')}"`,
        e.mobile,
        e.email || "",
        `"${e.destination.replace(/"/g, '""')}"`,
        e.travelDate || "",
        e.travellersCount,
        `"${(e.budgetRange || "").replace(/"/g, '""')}"`,
        `"${(e.tripType || "").replace(/"/g, '""')}"`,
        e.status,
        e.createdAt,
      ].join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="jsr-enquiries.csv"');
    res.send([header, ...rows].join("\n"));
    return;
  }

  if (exportType === "bookings") {
    const header =
      "Reference,Customer,Mobile,Email,Package,Destination,TravelDate,Adults,Children,Stage,Status,CreatedAt";
    const rows = db.bookings.map((b) =>
      [
        b.referenceCode,
        `"${b.fullName.replace(/"/g, '""')}"`,
        b.mobile,
        b.email,
        `"${(b.packageTitle || "").replace(/"/g, '""')}"`,
        `"${b.destination.replace(/"/g, '""')}"`,
        b.travelDate,
        b.adults,
        b.children,
        b.bookingStage,
        b.status,
        b.createdAt,
      ].join(",")
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="jsr-bookings.csv"');
    res.send([header, ...rows].join("\n"));
    return;
  }

  const verifiedRevenueInr = db.payments
    .filter((p) => p.status === "captured")
    .reduce((sum, p) => sum + p.amountInr, 0);

  res.json({
    overview: {
      totalEnquiries: db.enquiries.length,
      newEnquiries: db.enquiries.filter((e) => e.status === "New Enquiry").length,
      totalBookings: db.bookings.length,
      confirmedBookings: db.bookings.filter((b) => b.status === "Confirmed").length,
      pendingBookings: db.bookings.filter(
        (b) => b.status !== "Confirmed" && b.status !== "Cancelled"
      ).length,
      totalCustomers: new Set([
        ...db.enquiries.map((e) => e.mobile),
        ...db.bookings.map((b) => b.mobile),
      ]).size,
      verifiedRevenueInr,
      newsletterSubscribers: db.subscribers.filter((s) => s.isSubscribed).length,
      callbackRequests: db.callbacks.filter((c) => c.status === "pending").length,
    },
    destinations: db.destinations,
    packages: db.packages,
    vehicles: db.vehicles,
    enquiries: db.enquiries,
    bookings: db.bookings,
    coupons: db.coupons,
    reviews: db.reviews,
    callbacks: db.callbacks,
    subscribers: db.subscribers,
    blogPosts: db.blogPosts,
    gallery: db.gallery,
    payments: db.payments,
    notifications: db.notifications.slice(0, 100),
    auditLogs: db.auditLogs.slice(0, 100),
    chatbotKB: db.chatbotKB,
    settings: db.settings,
  });
});

adminDataRouter.patch("/", (req, res) => {
  const session = requireAdmin(req);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const body = req.body as {
      entity:
        | "enquiry"
        | "booking"
        | "callback"
        | "review"
        | "coupon"
        | "package"
        | "destination"
        | "blog"
        | "gallery"
        | "vehicle"
        | "chatbotKB"
        | "settings";
      id?: string;
      data: Record<string, unknown>;
    };

    mutateDb((db) => {
      if (body.entity === "settings") {
        db.settings = { ...db.settings, ...(body.data as Partial<typeof db.settings>) };
      } else if (body.entity === "enquiry" && body.id) {
        const item = db.enquiries.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data, { updatedAt: new Date().toISOString() });
      } else if (body.entity === "booking" && body.id) {
        const item = db.bookings.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data, { updatedAt: new Date().toISOString() });
      } else if (body.entity === "callback" && body.id) {
        const item = db.callbacks.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "review" && body.id) {
        const item = db.reviews.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "coupon" && body.id) {
        const item = db.coupons.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "package" && body.id) {
        const item = db.packages.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "destination" && body.id) {
        const item = db.destinations.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "blog" && body.id) {
        const item = db.blogPosts.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "gallery" && body.id) {
        const item = db.gallery.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "vehicle" && body.id) {
        const item = db.vehicles.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      } else if (body.entity === "chatbotKB" && body.id) {
        const item = db.chatbotKB.find((x) => x.id === body.id);
        if (item) Object.assign(item, body.data);
      }

      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: `UPDATE_${body.entity.toUpperCase()}`,
        entityType: body.entity,
        entityId: body.id,
        details: `Updated ${body.entity} ${body.id || "settings"}`,
      });
    });

    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Update failed." });
  }
});

adminDataRouter.post("/", (req, res) => {
  const session = requireAdmin(req);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const body = req.body as {
      entity: "coupon" | "package" | "blog" | "gallery" | "chatbotKB" | "destination";
      data: Record<string, unknown>;
    };

    const createdId = `${body.entity.slice(0, 3)}-${Date.now()}`;
    mutateDb((db) => {
      const record = { id: createdId, ...body.data };
      if (body.entity === "coupon") db.coupons.unshift(record as never);
      else if (body.entity === "package") db.packages.unshift(record as never);
      else if (body.entity === "blog") db.blogPosts.unshift(record as never);
      else if (body.entity === "gallery") db.gallery.unshift(record as never);
      else if (body.entity === "chatbotKB") db.chatbotKB.unshift(record as never);
      else if (body.entity === "destination") db.destinations.push(record as never);

      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: `CREATE_${body.entity.toUpperCase()}`,
        entityType: body.entity,
        entityId: createdId,
        details: `Created new ${body.entity}`,
      });
    });

    res.status(201).json({ ok: true, id: createdId });
  } catch {
    res.status(500).json({ error: "Creation failed." });
  }
});

adminDataRouter.delete("/", (req, res) => {
  const session = requireAdmin(req);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (session.role === "support") {
    res.status(403).json({ error: "Insufficient permissions for deletion." });
    return;
  }

  const entity = typeof req.query.entity === "string" ? req.query.entity : null;
  const id = typeof req.query.id === "string" ? req.query.id : null;
  if (!entity || !id) {
    res.status(400).json({ error: "Missing entity or id." });
    return;
  }

  mutateDb((db) => {
    if (entity === "coupon") db.coupons = db.coupons.filter((x) => x.id !== id);
    else if (entity === "blog") db.blogPosts = db.blogPosts.filter((x) => x.id !== id);
    else if (entity === "gallery") db.gallery = db.gallery.filter((x) => x.id !== id);
    else if (entity === "review") db.reviews = db.reviews.filter((x) => x.id !== id);
    else if (entity === "package") db.packages = db.packages.filter((x) => x.id !== id);
    else if (entity === "chatbotKB") db.chatbotKB = db.chatbotKB.filter((x) => x.id !== id);

    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: `DELETE_${entity.toUpperCase()}`,
      entityType: entity,
      entityId: id,
      details: `Deleted ${entity} (${id})`,
    });
  });

  res.json({ ok: true });
});
