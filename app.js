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
const message = document.getElementById("newsletter-message");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!looksValid) {
    message.textContent = "Vérifie ton adresse email, elle semble incomplète.";
    return;
  }
  // Pas encore de backend : on confirme côté navigateur uniquement.
  message.textContent = "Merci ! On te préviendra au lancement.";
  form.reset();
});
