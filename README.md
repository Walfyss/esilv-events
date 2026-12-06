# Events

Application de gestion d'événements (thème 1) : les utilisateurs consultent les événements et gèrent leurs inscriptions, les administrateurs gèrent les événements, les catégories et les lieux.

- Back : NodeJS, Express, Sequelize, PostgreSQL, JWT
- Front : React (Vite)

## Lancement

Prérequis : Docker Desktop installé et démarré.

1. Cloner le projet

```bash
git clone https://github.com/Walfyss/esilv-events.git
cd esilv-events
```

2. Lancer la base de données, l'API et le front

```bash
docker compose up
```

Au premier lancement les conteneurs font un `npm install`, ça prend environ une minute. C'est prêt quand on voit `Server listening on port 3000` et l'adresse de Vite dans les logs.

3. Dans un autre terminal, créer les tables et remplir la base avec les données de test

```bash
docker compose exec backend node seed.js
```

Attention : `seed.js` vide la base et la recrée. Pour juste créer ou mettre à jour les tables sans toucher aux données : `docker compose exec backend node migration.js`

4. Ouvrir http://localhost:5173

- Front : http://localhost:5173
- API : http://localhost:3000/api

Pour tout arrêter : `docker compose down` (avec `-v` pour supprimer aussi la base).

## Comptes de test

Créés par `seed.js` :

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Admin | admin@esilv.fr | admin123 |
| User | user@events.test | User123! |

On peut aussi créer un compte depuis la page d'inscription (il aura le rôle USER).

## Fonctionnalités

User :
- créer un compte, se connecter, se déconnecter
- voir les événements, les filtrer par catégorie, voir les places restantes
- s'inscrire et se désinscrire (pas de double inscription, pas d'inscription si l'événement est complet)
- voir ses inscriptions dans "Mes inscriptions"

Admin, en plus :
- onglet Administration : ajouter, modifier et supprimer les événements, les catégories et les lieux
- voir toutes les inscriptions et gérer les users (liste, changement de rôle, suppression) via l'API, voir `backend/request.http`

## Sécurité et droits

- les mots de passe sont hashés avec bcrypt et ne sont jamais renvoyés par l'API
- toutes les routes sauf l'inscription et le login demandent un token JWT (`Authorization: Bearer <token>`)
- un user ne voit et ne supprime que ses propres inscriptions, et ne voit et ne modifie que son propre profil
- un user ne peut pas se donner le rôle ADMIN, ni à l'inscription ni en modifiant son profil
- le `userId` d'une inscription vient du token, jamais du body
- créer, modifier ou supprimer des événements, catégories et lieux, lister ou supprimer des users : admin seulement (403 sinon)

## API

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | /api/security/login | public |
| POST | /api/users | public (inscription) |
| GET | /api/users | admin |
| GET, PATCH | /api/users/:id | le user lui-même ou admin |
| DELETE | /api/users/:id | admin |
| GET | /api/events, /api/events/:id | connecté |
| POST, PATCH, DELETE | /api/events, /api/events/:id | admin |
| GET | /api/categories, /api/categories/:id | connecté |
| POST, PATCH, DELETE | /api/categories, /api/categories/:id | admin |
| GET | /api/places, /api/places/:id | connecté |
| POST, PATCH, DELETE | /api/places, /api/places/:id | admin |
| GET | /api/registrations | connecté (ses inscriptions, l'admin voit tout) |
| POST | /api/registrations | connecté |
| DELETE | /api/registrations/:id | celui qui s'est inscrit ou admin |

`GET /api/events` accepte des filtres, un tri et une pagination, par exemple `?categoryId=1&sort=-startAt&page=1&itemsPerPage=10`. Chaque événement renvoie aussi `nbRegistrations` (nombre d'inscrits).

Les requêtes de test sont dans `backend/request.http` (extension REST Client de VS Code). Lancer `seed.js` avant.

## Composant générique

`frontend/src/components/table.jsx` : tableau qui affiche n'importe quelle liste à partir d'une liste de colonnes. Si on lui passe `onAdd`, `onEdit` ou `onDelete`, il permet aussi d'ajouter, modifier et supprimer des lignes, sinon il est en lecture seule.

Il est utilisé pour les pages admin (événements, catégories, lieux), la liste des événements et la page "Mes inscriptions".

## Vidéo de démo

Lien : à ajouter
