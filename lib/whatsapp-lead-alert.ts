// Server-side only: send an approved template to the site owner's WhatsApp.
export type WhatsAppAlertStatus = "accepted" | "failed" | "not_configured";

export async function sendWhatsAppLeadAlert(lead: {
  name: string;
  phone: string;
  courseTitle: string;
}): Promise<WhatsAppAlertStatus> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const recipient = (process.env.WHATSAPP_ALERT_TO?.trim() ?? "").replace(/^\+/, "");
  const template = process.env.WHATSAPP_ALERT_TEMPLATE?.trim() ?? "";
  const version = process.env.WHATSAPP_GRAPH_API_VERSION?.trim() ?? "";
  const language = process.env.WHATSAPP_ALERT_LANGUAGE?.trim() || "en_US";
  if (!token || !phoneId || !recipient || !template || !version) return "not_configured";
  if (!/^\d{1,40}$/.test(phoneId) || !/^\d{7,15}$/.test(recipient) || !/^v\d{1,3}\.\d{1,2}$/.test(version) || !/^[a-z0-9_]{1,512}$/.test(template) || !/^[a-zA-Z_]{2,20}$/.test(language)) {
    console.error("WhatsApp alert configuration is invalid");
    return "failed";
  }
  const singleLine = (value: string) => value.replace(/\s+/g, " ").trim();
  const parameters = [lead.name, lead.phone, lead.courseTitle].map((value) => ({ type: "text", text: singleLine(value) }));
  try {
    const response = await fetch("https://graph.facebook.com/" + version + "/" + phoneId + "/messages", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "template",
        template: { name: template, language: { code: language }, components: [{ type: "body", parameters }] },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("WhatsApp alert was rejected", response.status);
      return "failed";
    }
    const body = await response.json().catch(() => null) as { messages?: { id?: string }[] } | null;
    if (!body?.messages?.[0]?.id) {
      console.error("WhatsApp alert returned no message id");
      return "failed";
    }
    // Accepted by Meta means queued, not a confirmed delivery.
    return "accepted";
  } catch {
    console.error("WhatsApp alert could not be sent");
    return "failed";
  }
}
