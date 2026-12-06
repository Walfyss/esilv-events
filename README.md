# Events

Projet Dev Web de l'ESILV (thème 1 : gestion d'événements).

Un utilisateur peut consulter les événements et s'y inscrire. Un administrateur peut en plus créer, modifier et supprimer les événements, les catégories et les lieux.

Le projet utilise NodeJS, Express, Sequelize et PostgreSQL pour l'API, React (Vite) pour le site, et Docker Compose pour tout lancer.

Équipe : Mathis ([Walfyss](https://github.com/Walfyss)), Alexandre Martin ([martincodeomberw](https://github.com/martincodeomberw)), Lucas Eon ([Lucaseon](https://github.com/Lucaseon)).

Vidéo de démonstration : https://youtu.be/srd1mVlzDf8

## Lancer le projet

Il faut juste avoir [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et ouvert.

### 1. Récupérer le projet

```bash
git clone https://github.com/Walfyss/esilv-events.git
cd esilv-events
```

### 2. Démarrer les conteneurs

```bash
docker compose up -d
```

Cette commande lance 3 conteneurs : l'API, le site et la base de données. La première fois, chaque conteneur installe ses dépendances (`npm install`), ce qui prend environ une minute.

Pour savoir quand c'est prêt :

```bash
docker compose logs -f backend frontend
```

C'est bon quand on voit `Server listening on port 3000` et `Local: http://localhost:5173/`. On quitte les logs avec `Ctrl + C` (les conteneurs continuent de tourner).

### 3. Remplir la base de données

```bash
docker compose exec backend node seed.js
```

Cette commande crée les tables et ajoute des données de test : 2 comptes, 3 catégories, 7 lieux et 20 événements. Elle efface tout ce qu'il y avait avant, donc on peut la relancer pour repartir de zéro.

Pour créer ou mettre à jour les tables sans toucher aux données, on utilise plutôt `docker compose exec backend node migration.js`.

### 4. Ouvrir le site

Le site est sur http://localhost:5173 et l'API sur http://localhost:3000/api.

### Arrêter le projet

```bash
docker compose down
```

Les données sont gardées pour la prochaine fois. Pour supprimer aussi la base, on ajoute `-v` : `docker compose down -v`.

## Se connecter

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@esilv.fr | admin123 |
| Utilisateur | user@events.test | User123! |

On peut aussi créer son propre compte avec le bouton « Créer un compte ». Ce compte sera toujours un compte utilisateur.

## Ce qu'on peut faire

Avec le compte utilisateur, on arrive sur la liste des événements. On peut les filtrer par catégorie, voir les places restantes, s'inscrire à un événement ou se désinscrire. Quand un événement est complet, le bouton affiche « Complet » et l'inscription est refusée. La page « Mes inscriptions » montre les événements auxquels on est inscrit.

Avec le compte administrateur, on a les mêmes pages, plus un onglet « Administration » qui n'apparaît pas pour un utilisateur. On y trouve :

- les événements, les catégories et les lieux : ajouter, modifier, supprimer ;
- les utilisateurs : modifier (y compris le rôle) et supprimer. On ne crée pas de compte ici, on passe par « Créer un compte » ;
- les inscriptions : voir qui est inscrit à quoi et supprimer une inscription.

## Les droits d'accès

Les restrictions sont vérifiées par l'API. Cacher un bouton dans le site ne suffit pas, car on peut appeler l'API directement.

- Sans être connecté, on peut seulement se connecter et créer un compte. Tout le reste renvoie `401`.
- Un utilisateur qui essaie une action d'administrateur reçoit `403`.
- Un utilisateur ne voit et ne modifie que son propre profil et ses propres inscriptions (`403` sinon).
- Un utilisateur ne peut pas se donner le rôle `ADMIN`, ni à l'inscription, ni en modifiant son profil.
- Le mot de passe est hashé avec bcrypt et n'apparaît jamais dans les réponses de l'API.
- Quand on s'inscrit à un événement, l'utilisateur est lu dans le token et pas dans la requête, donc on ne peut pas inscrire quelqu'un d'autre.

## Les routes de l'API

Toutes les routes commencent par `/api`. Sauf la connexion et l'inscription, elles demandent le header `Authorization: Bearer <token>`.

| Méthode | Route | Qui peut l'utiliser |
|---|---|---|
| POST | /security/login | tout le monde |
| POST | /users | tout le monde |
| GET | /users | admin |
| GET, PATCH | /users/:id | l'utilisateur lui-même ou un admin |
| DELETE | /users/:id | admin |
| GET | /events, /events/:id | utilisateur connecté |
| POST, PATCH, DELETE | /events, /events/:id | admin |
| GET | /categories, /places | utilisateur connecté |
| POST, PATCH, DELETE | /categories, /places (et /:id) | admin |
| GET | /registrations | utilisateur connecté (ses inscriptions, toutes pour un admin) |
| POST | /registrations | utilisateur connecté, avec `{ "eventId": 1 }` |
| DELETE | /registrations/:id | celui qui s'est inscrit ou un admin |

La liste des événements accepte des filtres, un tri et une pagination, par exemple : `/events?categoryId=1&sort=-startAt&page=1&itemsPerPage=10` (le `-` devant `startAt` trie du plus récent au plus ancien). Chaque événement de la liste contient aussi `nbRegistrations`, le nombre d'inscrits, qui sert à afficher les places restantes.

En plus des codes `401` et `403`, l'API renvoie `404` si l'élément n'existe pas, `409` si on est déjà inscrit ou si l'événement est complet, et `422` si les données envoyées sont invalides.

## Tester l'API

Le fichier `backend/request.http` contient une requête pour chaque route, y compris les cas qui doivent être refusés. On l'ouvre dans VS Code avec l'extension REST Client et on clique sur « Send Request » au-dessus de chaque requête. Il faut relancer le seed avant, car les tests s'appuient sur ses données.

## Organisation du code

Le composant `frontend/src/components/table.jsx` est notre composant générique : il affiche un tableau à partir d'une liste de colonnes, avec des boutons Ajouter, Modifier et Supprimer si on les lui donne. On l'utilise dans 7 écrans : les événements, mes inscriptions, et les 5 onglets de l'administration (événements, catégories, lieux, utilisateurs, inscriptions). Selon l'écran, il est en lecture seule ou permet de modifier les lignes.

```
backend/
  server.js       démarre l'API
  seed.js         remplit la base avec les données de test
  migration.js    met à jour les tables sans effacer les données
  request.http    tests de l'API
  models/         une table par fichier (User, Event, Category, Place, Registration)
  middlewares/    vérification du token et du rôle admin
  routes/         les routes de chaque entité
frontend/src/
  App.jsx         connexion et choix de la page à afficher
  index.css       style du site
  components/     le composant Table
  views/          une page par fichier
```
