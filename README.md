# TP8 – API REST avec Laravel : gestion d'une bibliothèque

Application de gestion du catalogue de livres d'une bibliothèque :

- **backend/** : API REST Laravel 12 (PHP 8.2+) connectée à une base **MariaDB** ;
- **frontend/** : interface web HTML / Bootstrap 5 / JavaScript qui consomme l'API avec `fetch()` ;
- **postman/** : collection Postman des scénarios de test de l'API.

Le frontend n'accède jamais directement à la base de données : il communique uniquement avec l'API en HTTP/JSON.

## Modèle de données

Table `livres` :

| Colonne      | Type                     | Contraintes              |
|--------------|--------------------------|--------------------------|
| `id`         | BIGINT UNSIGNED          | clé primaire, auto-incrément |
| `titre`      | VARCHAR(255)             | obligatoire              |
| `auteur`     | VARCHAR(150)             | obligatoire              |
| `prix`       | DECIMAL(10,2) UNSIGNED   | obligatoire, ≥ 0         |
| `quantite`   | INT UNSIGNED             | obligatoire, ≥ 0         |
| `created_at` / `updated_at` | TIMESTAMP | gérés par Laravel     |

## Points de terminaison de l'API

Base : `http://127.0.0.1:8000/api`

| Méthode     | URL              | Action                          | Succès | Erreurs      |
|-------------|------------------|---------------------------------|--------|--------------|
| GET         | `/livres`        | Lister le catalogue             | 200    | –            |
| GET         | `/livres/{id}`   | Consulter un livre              | 200    | 404          |
| POST        | `/livres`        | Ajouter un livre                | 201    | 422          |
| PUT         | `/livres/{id}`   | Modification complète           | 200    | 404, 422     |
| PATCH       | `/livres/{id}`   | Modification partielle          | 200    | 404, 422     |
| DELETE      | `/livres/{id}`   | Supprimer un livre              | 200    | 404          |

Envoyer l'en-tête `Accept: application/json` (et `Content-Type: application/json` pour POST, PUT et PATCH).

## Architecture du backend

| Élément | Fichier | Rôle |
|---------|---------|------|
| Migration | `database/migrations/..._create_livres_table.php` | Structure de la table `livres` |
| Modèle | `app/Models/Livre.php` | Accès aux données (Eloquent), `$fillable`, `$casts` |
| Validation | `app/Http/Requests/StoreLivreRequest.php`, `UpdateLivreRequest.php` | Règles et messages d'erreur (422) |
| Contrôleur | `app/Http/Controllers/Api/LivreController.php` | Actions index, show, store, update, destroy |
| Ressource | `app/Http/Resources/LivreResource.php` | Format JSON des réponses |
| Routes | `routes/api.php` | `Route::apiResource('livres', ...)` |
| Erreurs | `bootstrap/app.php` | Réponse JSON 404 « Livre introuvable. » |
| CORS | `config/cors.php` | Autorise le frontend `http://127.0.0.1:5500` |

## Prérequis

- PHP 8.2 ou plus récent et Composer ;
- MariaDB (par exemple via XAMPP) en cours d'exécution sur le port 3306 ;
- VS Code avec l'extension **Live Server** (ou tout serveur statique sur le port 5500) ;
- Postman (facultatif, pour les tests).

## Installation et lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/haytamtscf1-lab/tp8-bibliotheque.git
cd tp8-bibliotheque/backend
```

### 2. Installer le backend

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Le fichier `.env` n'est pas versionné. Adapter si besoin les identifiants de la base dans `.env` :

```
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bibliotheque
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Créer la base et les tables

```bash
php artisan migrate
```

Si la base `bibliotheque` n'existe pas, Laravel propose de la créer : répondre `yes`.

Ajouter éventuellement des livres de départ avec Tinker :

```bash
php artisan tinker
```

```php
App\Models\Livre::create(['titre' => 'Le Petit Prince', 'auteur' => 'Antoine de Saint-Exupéry', 'prix' => 45.50, 'quantite' => 10]);
App\Models\Livre::create(['titre' => "L'Étranger", 'auteur' => 'Albert Camus', 'prix' => 60, 'quantite' => 5]);
```

### 4. Lancer l'API

```bash
php artisan serve
```

L'API est disponible sur `http://127.0.0.1:8000/api/livres`.

### 5. Lancer le frontend

Ouvrir le dossier du projet dans VS Code, puis clic droit sur `frontend/index.html` → **Open with Live Server**.
La page s'ouvre sur `http://127.0.0.1:5500/frontend/index.html`.

> L'adresse doit commencer par `http://127.0.0.1:5500` : c'est l'origine autorisée dans `backend/config/cors.php`.
> Après toute modification de ce fichier, exécuter `php artisan config:clear`.

### 6. Tester avec Postman

Dans Postman (vue locale), ouvrir le dossier `postman/` : la collection **TP8 Bibliothèque** contient les requêtes de test.
La variable de collection `base_url` vaut `http://127.0.0.1:8000/api`.

## Organisation Git

- `main` : version stable ;
- `dev` : branche d'intégration ;
- une branche `feature/...` par fonctionnalité, fusionnée dans `dev` par pull request, puis `dev` fusionnée dans `main` par une pull request finale.
