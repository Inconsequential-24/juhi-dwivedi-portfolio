import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import { ReplitConnectors } from "@replit/connectors-sdk";
import {
  SubmitContactMessageBody,
  SubmitContactMessageResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const connectors = new ReplitConnectors();

const contactRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many messages. Please try again later." });
  },
});

function encodeBodyLines(body: string): string {
  const encoded = Buffer.from(body, "utf8").toString("base64");
  return encoded.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function buildRawMessage(name: string, email: string, message: string): string {
  const body = `Name: ${name}\r\nEmail: ${email}\r\n\r\n${message}`;
  const mimeMessage = [
    "To: juhidwivedi73@gmail.com",
    `Reply-To: ${email}`,
    "Subject: New message from your portfolio",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    encodeBodyLines(body),
  ].join("\r\n");

  return Buffer.from(mimeMessage, "utf8").toString("base64url");
}

router.post("/contact", contactRateLimit, async (req, res): Promise<void> => {
  const parsed = SubmitContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check your name, email, and message." });
    return;
  }

  const { name, email, message, website } = parsed.data;
  if (website?.trim()) {
    res.json(SubmitContactMessageResponse.parse({ sent: false }));
    return;
  }

  if (!name.trim() || !message.trim() || /[\r\n]/.test(email)) {
    res.status(400).json({ error: "Please check your name, email, and message." });
    return;
  }

  try {
    const response = await connectors.proxy(
      "google-mail",
      "/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw: buildRawMessage(name.trim(), email.trim(), message.trim()),
        }),
      },
    );

    if (!response.ok) {
      req.log.warn(
        { statusCode: response.status },
        "Gmail refused a portfolio contact message",
      );
      res.status(502).json({ error: "Message delivery failed. Please try again." });
      return;
    }

    res.json(SubmitContactMessageResponse.parse({ sent: true }));
  } catch (error) {
    req.log.error(
      { errorName: error instanceof Error ? error.name : "UnknownError" },
      "Portfolio contact message could not be delivered",
    );
    res.status(502).json({ error: "Message delivery failed. Please try again." });
  }
});

export default router;
