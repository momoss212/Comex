// US_01 — Inscription "prévenu du lancement" via Brevo (double opt-in).
// La clé API Brevo reste côté serveur : variables d'environnement Netlify
// BREVO_API_KEY, BREVO_LIST_ID, BREVO_DOI_TEMPLATE_ID (+ BREVO_REDIRECT_URL
// optionnelle). Aucune clé dans le navigateur ni dans Git.

const BREVO_DOI_URL =
  "https://api.brevo.com/v3/contacts/doubleOptinConfirmation";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "method_not_allowed" });
  }

  let email = "";
  try {
    email = String(JSON.parse(event.body || "{}").email || "").trim();
  } catch {
    return json(400, { error: "invalid_email" });
  }
  if (!EMAIL_RE.test(email)) {
    return json(400, { error: "invalid_email" });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID);
  if (!apiKey || !listId || !templateId) {
    console.error("Configuration Brevo manquante (variables d'environnement).");
    return json(500, { error: "not_configured" });
  }

  const host = event.headers && (event.headers.host || event.headers.Host);
  const redirectionUrl =
    process.env.BREVO_REDIRECT_URL ||
    (host ? `https://${host}/confirmation.html` : null);
  if (!redirectionUrl) {
    console.error("URL de redirection Brevo introuvable.");
    return json(500, { error: "not_configured" });
  }

  let response;
  try {
    response = await fetch(BREVO_DOI_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
        includeListIds: [listId],
        templateId,
        redirectionUrl,
      }),
    });
  } catch (error) {
    console.error("Appel Brevo impossible :", error.message);
    return json(502, { error: "brevo_unreachable" });
  }

  // 201 : demande créée, email de confirmation envoyé.
  // 204 : contact déjà connu de Brevo — pas de doublon, pas d'erreur affichée.
  if (response.status === 201 || response.status === 204) {
    return json(200, { ok: true });
  }

  console.error("Brevo a refusé la demande, statut", response.status);
  return json(502, { error: "brevo_error" });
};
