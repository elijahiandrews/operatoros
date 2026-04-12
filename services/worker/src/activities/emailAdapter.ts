import { Resend } from "resend";

export type EmailDeliveryResult = {
  provider: "mock" | "resend";
  status: "MOCK_SENT" | "RESEND_SENT" | "RESEND_FAILED";
  id?: string;
  error?: string;
};

// Singleton configuration
const RESEND_API_KEY = process.env["RESEND_API_KEY"];
const TEST_EMAIL_ADDRESS = process.env["TEST_EMAIL_ADDRESS"];
const EMAIL_PROVIDER = process.env["EMAIL_PROVIDER"] ?? "mock";

const canUseResend =
  EMAIL_PROVIDER === "resend" && RESEND_API_KEY && TEST_EMAIL_ADDRESS;

if (EMAIL_PROVIDER === "resend" && !canUseResend) {
  console.warn(
    "[email-adapter] WARNING: EMAIL_PROVIDER is 'resend' but credentials (RESEND_API_KEY or TEST_EMAIL_ADDRESS) are missing. Falling back to 'mock'."
  );
}

const resendClient = canUseResend ? new Resend(RESEND_API_KEY) : null;

/**
 * Sends a reminder email via Resend or a Mock fallback based on environment.
 */
export async function sendArReminderEmail(
  invoiceId: string,
  targetEmail: string,
  amountDollars: string,
  daysOverdue: number
): Promise<EmailDeliveryResult> {
  const subject = `Payment Reminder: $${amountDollars} overdue by ${daysOverdue} days`;
  const textBody = `
Hello,

This is an automated reminder that invoice ${invoiceId} is currently overdue by ${daysOverdue} days.
Amount Due: $${amountDollars}

To test the system and mark this as paid, run:
curl -X PATCH http://127.0.0.1:3001/invoices/${invoiceId}/pay

Thank you,
OperatorOS Billing
  `.trim();

  if (canUseResend && resendClient && TEST_EMAIL_ADDRESS) {
    try {
      const { data, error } = await resendClient.emails.send({
        // Resend sandbox only allows sending FROM onboarding@resend.dev TO the verified email address
        from: "Acme <onboarding@resend.dev>",
        to: [TEST_EMAIL_ADDRESS],
        subject: subject,
        text: textBody,
        reply_to: "noreply@operatoros.demo",
      });

      if (error) {
        console.error("[email-adapter] Resend failed:", error);
        return {
          provider: "resend",
          status: "RESEND_FAILED",
          error: error.message,
        };
      }

      console.log(`[EMAIL SENT VIA RESEND] To: ${TEST_EMAIL_ADDRESS} (Original Target: ${targetEmail}) | Invoice: ${invoiceId} | ID: ${data?.id}`);
      return {
        provider: "resend",
        status: "RESEND_SENT",
        id: data?.id,
      };
    } catch (err: any) {
      console.error("[email-adapter] Resend threw an error:", err);
      return {
        provider: "resend",
        status: "RESEND_FAILED",
        error: err.message,
      };
    }
  }

  // --- MOCK MODE FALLBACK ---
  console.log(`
=================[ MOCK EMAIL ]=================
To: ${targetEmail} (Mocked)
Subject: ${subject}
Body:
${textBody}
=================================================
`);

  return {
    provider: "mock",
    status: "MOCK_SENT",
  };
}
