import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import { ReplitConnectors } from "@replit/connectors-sdk";
import {
  SubmitCvRequestBody,
  SubmitCvRequestResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const connectors = new ReplitConnectors();

const cvRequestRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many requests. Please try again later." });
  },
});

function encodeBodyLines(body: string): string {
  const encoded = Buffer.from(body, "utf8").toString("base64");
  return encoded.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function buildRawCvRequest(email: string, reason: string): string {
  const body = [
    "A visitor requested Juhi's CV.",
    `Please send the CV to: ${email}`,
    `Reason: ${reason || "Not provided"}`,
  ].join("\r\n");
  const mimeMessage = [
    "To: juhidwivedi73@gmail.com",
    `Reply-To: ${email}`,
    "Subject: New CV request from the portfolio",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    encodeBodyLines(body),
  ].join("\r\n");

  return Buffer.from(mimeMessage, "utf8").toString("base64url");
}

router.post("/cv-request", cvRequestRateLimit, async (req, res): Promise<void> => {
  const parsed = SubmitCvRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a valid email address." });
    return;
  }

  const { email, reason, website } = parsed.data;
  if (website?.trim()) {
    res.json(SubmitCvRequestResponse.parse({ sent: false }));
    return;
  }

  const normalizedEmail = email.trim();
  if (!normalizedEmail || /[\r\n]/.test(normalizedEmail)) {
    res.status(400).json({ error: "Please provide a valid email address." });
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
          raw: buildRawCvRequest(normalizedEmail, reason?.trim() ?? ""),
        }),
      },
    );

    if (!response.ok) {
      req.log.warn(
        { statusCode: response.status },
        "Gmail refused a CV request notification",
      );
      res.status(502).json({ error: "CV request delivery failed. Please try again." });
      return;
    }

    res.json(SubmitCvRequestResponse.parse({ sent: true }));
  } catch (error) {
    req.log.error(
      { errorName: error instanceof Error ? error.name : "UnknownError" },
      "CV request notification could not be delivered",
    );
    res.status(502).json({ error: "CV request delivery failed. Please try again." });
  }
});

export default router;
