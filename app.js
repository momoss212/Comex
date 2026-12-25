// Comex — page d'accueil (première version)

document.getElementById("year").textContent = new Date().getFullYear();

let cartCount = 0;
const cartCountEl = document.getElementById("cart-count");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    cartCount += 1;
    cartCountEl.textContent = cartCount;
    showToast("Ajouté au panier (démo, produits bientôt disponibles)");
  });
});

const form = document.getElementById("newsletter-form");
const emailInput = document.getElementById("newsletter-email");
const submitButton = document.getElementById("newsletter-submit");
const message = document.getElementById("newsletter-message");

// US_01 — envoi à la fonction serveur, qui appelle Brevo en double opt-in.
// Aucun succès affiché sans réponse positive du serveur (donc de Brevo).
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!looksValid) {
    message.textContent = "Vérifie ton adresse email, elle semble incomplète.";
    return;
  }

  submitButton.disabled = true;
  message.textContent = "";
  try {
    const response = await fetch("/.netlify/functions/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      throw new Error("subscribe_failed");
    }
    message.textContent =
      "Vérifie ta boîte mail pour confirmer ton inscription.";
    form.reset();
  } catch {
    // L'adresse reste dans le champ pour réessayer facilement.
    message.textContent =
      "L'inscription n'a pas fonctionné, réessaie dans un instant.";
  } finally {
    submitButton.disabled = false;
  }
});
