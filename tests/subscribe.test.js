// Tests de la fonction d'inscription (Brevo simulé).
// Lancer : node --test tests/subscribe.test.js
const test = require("node:test");
const assert = require("node:assert");

process.env.BREVO_API_KEY = "test-key";
process.env.BREVO_LIST_ID = "12";
process.env.BREVO_DOI_TEMPLATE_ID = "34";
process.env.BREVO_REDIRECT_URL = "https://comex.example/confirmation.html";

const { handler } = require("../netlify/functions/subscribe.js");

function event(email) {
  return {
    httpMethod: "POST",
    headers: { host: "comex.example" },
    body: JSON.stringify({ email }),
  };
}

test("email invalide : 400, aucun appel Brevo", async () => {
  let called = false;
  global.fetch = async () => {
    called = true;
    return { status: 201 };
  };
  for (const email of ["", "test@", "test@domaine"]) {
    const res = await handler(event(email));
    assert.strictEqual(res.statusCode, 400);
  }
  assert.strictEqual(called, false);
});

test("email valide : appel DOI Brevo et succès seulement si 201", async () => {
  let payload;
  global.fetch = async (url, options) => {
    assert.strictEqual(
      url,
      "https://api.brevo.com/v3/contacts/doubleOptinConfirmation"
    );
    assert.strictEqual(options.headers["api-key"], "test-key");
    payload = JSON.parse(options.body);
    return { status: 201 };
  };
  const res = await handler(event("visiteur@example.fr"));
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(payload, {
    email: "visiteur@example.fr",
    includeListIds: [12],
    templateId: 34,
    redirectionUrl: "https://comex.example/confirmation.html",
  });
});

test("adresse déjà connue (204) : succès sans doublon ni erreur", async () => {
  global.fetch = async () => ({ status: 204 });
  const res = await handler(event("visiteur@example.fr"));
  assert.strictEqual(res.statusCode, 200);
});

test("échec Brevo ou réseau : 502, pas de faux succès", async () => {
  global.fetch = async () => ({ status: 400 });
  assert.strictEqual((await handler(event("a@b.fr"))).statusCode, 502);
  global.fetch = async () => {
    throw new Error("network down");
  };
  assert.strictEqual((await handler(event("a@b.fr"))).statusCode, 502);
});
