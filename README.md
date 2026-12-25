# Comex

Projet de commerce en cours de définition.

## Objectif

À préciser ensemble :

- Qu'est-ce que le commerce vend ?
- À qui s'adresse-t-il ?
- Vente en ligne, en boutique, ou les deux ?
- Paiement et livraison : comment ?

## Structure envisagée

```text
Comex/
├── README.md
├── .gitignore
├── docs/        # notes, cahier des charges, maquettes
├── src/         # code du projet
└── assets/      # logos, images produits
```

## Inscription au lancement (US_01, Brevo double opt-in)

Le formulaire `#newsletter-form` envoie l'email à la fonction serveur
`netlify/functions/subscribe.js`, qui appelle l'API Brevo
`POST /v3/contacts/doubleOptinConfirmation`. Brevo envoie l'email de
confirmation ; l'adresse n'entre dans la liste qu'après le clic, puis
l'utilisateur arrive sur `confirmation.html`. La clé API ne doit jamais
être dans le navigateur ni dans Git.

Configuration à faire par le porteur du projet :

1. Compte Brevo, liste **« Lancement Comex »** : noter son id numérique.
2. Modèle d'email **double opt-in** actif dans Brevo, avec le lien de
   confirmation `{{ params.DOIurl }}` : noter son id numérique.
3. Clé API Brevo (SMTP & API > Clés API).
4. Hébergement Netlify connecté à ce dépôt (publish `.`, functions
   `netlify/functions`, voir `netlify.toml`), puis variables
   d'environnement dans Netlify — jamais dans le code :
   `BREVO_API_KEY` (secret), `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID`,
   et optionnellement `BREVO_REDIRECT_URL`
   (sinon `https://<domaine>/confirmation.html`).
5. Compléter `confidentialite.html` (responsable, contact, durée de
   conservation) avant la mise en ligne.

Tests automatisés de la fonction (Brevo simulé) : `node --test tests/subscribe.test.js`.
En local, `npx serve .` ne lance pas la fonction : utiliser
`npx netlify dev` avec un fichier `.env` (voir `.env.example`, jamais
committé) pour tester l'inscription de bout en bout.

## Prochaines étapes

1. Définir l'offre et le public cible.
2. Choisir la stack technique.
3. Créer une première version simple (page d'accueil + catalogue).
4. Ajouter le panier et le paiement.
5. Déployer et tester avec de vrais utilisateurs.
