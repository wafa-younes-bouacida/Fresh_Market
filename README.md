# Fresh Market

Fresh Market est une application web de marché alimentaire développée avec Angular. Elle permet de consulter un catalogue de produits, de gérer les catégories et les produits côté administration, et de composer un panier côté client.

## Fonctionnalités

- Catalogue de produits avec recherche, filtres par catégorie et prix, tri et pagination.
- Consultation des détails d’un produit.
- Inscription et connexion des clients.
- Gestion des produits et des catégories réservée à l’administrateur.
- Panier client : ajout de produits, modification des quantités, suppression d’articles et vidage du panier.
- Interface responsive en français.

## Technologies

- Angular 21 et TypeScript
- JSON Server pour l’API de développement
- RxJS
- Vitest via le test runner Angular

## Prérequis

- Node.js et npm, dans des versions compatibles avec Angular 21.
- Un navigateur web récent.

## Installation et lancement

Depuis la racine du dépôt :

```bash
cd fresh-market
npm install
npm start
```

Cette commande démarre l’application Angular et l’API JSON Server en parallèle :

- Application : <http://localhost:4200>
- API : <http://localhost:3000>

L’API utilise le fichier `fresh-market/db.json` comme base de données locale. Les collections principales sont `produits`, `categories`, `users` et `panier`.

Pour démarrer uniquement l’API :

```bash
npm run start:api
```

## Routes principales

| Route | Accès | Description |
| --- | --- | --- |
| `/` | Public | Catalogue des produits |
| `/login` | Public | Connexion |
| `/register` | Public | Inscription client |
| `/panier` | Client connecté | Consultation et gestion du panier |
| `/product-form` | Administrateur | Création d’un produit |
| `/product-form/:id` | Administrateur | Modification d’un produit |

La gestion des catégories est accessible depuis la barre de navigation de l’administrateur.

## Vérification

Construire l’application :

```bash
npm run build
```

Lancer les tests sans mode interactif :

```bash
npm test -- --watch=false
```

## Structure du projet

```text
fresh-market/
├── db.json
├── public/
└── src/
    └── app/
        ├── components/
        ├── guards/
        ├── models/
        ├── pages/
        └── services/
```

## Note de sécurité

Ce projet utilise JSON Server et un stockage local destinés au développement et à la démonstration. Les mots de passe et les données ne sont pas gérés selon les exigences d’une application de production. Ne réutilisez pas de mots de passe personnels et ne déployez pas cette configuration telle quelle.
