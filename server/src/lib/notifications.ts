import { BUSINESS_INFO } from "./business-config";
import type { NotificationLog } from "../types/travel";

export interface NotificationDispatchInput {
  referenceCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  summary: string;
  statusLabel: string;
  skipEmail?: boolean;
}

export async function dispatchConfiguredNotifications(
  input: NotificationDispatchInput
): Promise<NotificationLog[]> {
  const logs: NotificationLog[] = [];
  const now = new Date().toISOString();

  // 1. Always log dashboard notification
  logs.push({
    id: `notif-${Date.now()}-dash`,
    referenceCode: input.referenceCode,
    channel: "dashboard",
    recipient: BUSINESS_INFO.email,
    subject: `New ${input.referenceCode} (${input.statusLabel})`,
    status: "sent",
    detail: `${input.customerName} (${input.customerPhone}) — ${input.summary}`,
    createdAt: now,
  });

  // 2. Email via Resend (skipped when handled client-side by EmailJS to avoid duplicate notifications)
  const resendKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || BUSINESS_INFO.email;
  const fromEmail = process.env.EMAIL_FROM || "JSR Tours and Travels <noreply@jsrtoursandtravels.com>";

  if (input.skipEmail) {
    logs.push({
      id: `notif-${Date.now()}-email`,
      referenceCode: input.referenceCode,
      channel: "email",
      recipient: adminEmail,
      subject: `Reference ${input.referenceCode}`,
      status: "sent",
      detail: "Email notification dispatched via EmailJS (server email skipped to avoid duplicates).",
      createdAt: now,
    });
  } else if (resendKey) {
    try {
      const targetRecipients = [adminEmail];
      if (input.customerEmail) targetRecipients.push(input.customerEmail);

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: targetRecipients,
          subject: `JSR Tours & Travels Reference ${input.referenceCode} — ${input.statusLabel}`,
          text: [
            `Reference: ${input.referenceCode}`,
            `Customer: ${input.customerName}`,
            `Mobile: ${input.customerPhone}`,
            `Status: ${input.statusLabel}`,
            `Details: ${input.summary}`,
            `Support: ${BUSINESS_INFO.phoneDisplay} | ${BUSINESS_INFO.email}`,
          ].join("\n"),
        }),
      });
      logs.push({
        id: `notif-${Date.now()}-email`,
        referenceCode: input.referenceCode,
        channel: "email",
        recipient: targetRecipients.join(", "),
        subject: `Reference ${input.referenceCode}`,
        status: res.ok ? "sent" : "failed",
        detail: res.ok ? "Email confirmation dispatched via Resend." : `Resend HTTP ${res.status}`,
        createdAt: now,
      });
    } catch (err) {
      logs.push({
        id: `notif-${Date.now()}-email`,
        referenceCode: input.referenceCode,
        channel: "email",
        recipient: adminEmail,
        subject: `Reference ${input.referenceCode}`,
        status: "failed",
        detail: err instanceof Error ? err.message : "Email dispatch error",
        createdAt: now,
      });
    }
  } else {
    logs.push({
      id: `notif-${Date.now()}-email`,
      referenceCode: input.referenceCode,
      channel: "email",
      recipient: input.customerEmail || adminEmail,
      subject: `Reference ${input.referenceCode}`,
      status: "unconfigured",
      detail: "RESEND_API_KEY not configured. Saved to Admin Dashboard instead.",
      createdAt: now,
    });
  }

  // 3. WhatsApp Business Cloud API (if configured)
  const waPhoneId = process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID;
  const waToken = process.env.WHATSAPP_BUSINESS_ACCESS_TOKEN;
  const waTemplate = process.env.WHATSAPP_TEMPLATE_ENQUIRY_NAME || "jsr_enquiry_confirmation";

  if (waPhoneId && waToken) {
    try {
      const cleanPhone = input.customerPhone.replace(/\+/g, "");
      const res = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${waToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: cleanPhone,
          type: "template",
          template: {
            name: waTemplate,
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: input.customerName },
                  { type: "text", text: input.referenceCode },
                  { type: "text", text: input.statusLabel },
                ],
              },
            ],
          },
        }),
      });
      logs.push({
        id: `notif-${Date.now()}-wa`,
        referenceCode: input.referenceCode,
        channel: "whatsapp_business",
        recipient: input.customerPhone,
        subject: `Template ${waTemplate}`,
        status: res.ok ? "sent" : "failed",
        detail: res.ok ? "WhatsApp Business template delivered." : `Meta Graph HTTP ${res.status}`,
        createdAt: now,
      });
    } catch (err) {
      logs.push({
        id: `notif-${Date.now()}-wa`,
        referenceCode: input.referenceCode,
        channel: "whatsapp_business",
        recipient: input.customerPhone,
        subject: `Template ${waTemplate}`,
        status: "failed",
        detail: err instanceof Error ? err.message : "WhatsApp API error",
        createdAt: now,
      });
    }
  } else {
    logs.push({
      id: `notif-${Date.now()}-wa`,
      referenceCode: input.referenceCode,
      channel: "whatsapp_business",
      recipient: input.customerPhone,
      subject: `Template ${waTemplate}`,
      status: "unconfigured",
      detail: "WhatsApp Business Cloud API credentials not configured; click-to-chat URL provided to customer.",
      createdAt: now,
    });
  }

  // 4. SMS via MSG91 (if configured)
  const msg91Key = process.env.MSG91_AUTH_KEY;
  if (msg91Key && process.env.MSG91_TEMPLATE_ID) {
    logs.push({
      id: `notif-${Date.now()}-sms`,
      referenceCode: input.referenceCode,
      channel: "sms",
      recipient: input.customerPhone,
      subject: `SMS Confirmation ${input.referenceCode}`,
      status: "queued",
      detail: "MSG91 credentials detected; ready for DLT-approved payload dispatch.",
      createdAt: now,
    });
  } else {
    logs.push({
      id: `notif-${Date.now()}-sms`,
      referenceCode: input.referenceCode,
      channel: "sms",
      recipient: input.customerPhone,
      subject: `SMS Confirmation ${input.referenceCode}`,
      status: "unconfigured",
      detail: "MSG91_AUTH_KEY / MSG91_TEMPLATE_ID not configured.",
      createdAt: now,
    });
  }

  return logs;
}
