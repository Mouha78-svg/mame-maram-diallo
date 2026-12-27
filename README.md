# Mame Maram Diallo

Site de la famille Mame Maram Diallo (React + Vite), avec une API de recherche généalogique.

```
npm install
npm run dev      # site et API sur http://localhost:5173
npm test         # tests de l'API
```

## API

En lecture seule, réponses en JSON, sans authentification.

| Route | Rôle |
|---|---|
| `GET /api` | Liste des routes et paramètres |
| `GET /api/recherche?q=diop` | Recherche dans les familles et les personnes |
| `GET /api/familles` | Toutes les familles (filtre : `q`) |
| `GET /api/familles/{id}` | Une famille, ses enfants et ses sous-familles |
| `GET /api/familles/{id}/membres?q=fatou` | Recherche dans une famille, descendants compris |
| `GET /api/personnes` | Toutes les personnes (filtre : `q`) |
| `GET /api/personnes/{id}` | Parent, enfants, frères et sœurs |
| `GET /api/statistiques` | Chiffres clés |

Paramètres des listes : `q`, `exact=true` (exclut les orthographes proches), `page`,
`limite` (50 par défaut, 200 au maximum), et `generation` (1 à 4) pour les personnes et les membres.

La recherche ignore accents et majuscules. Une orthographe à une lettre près est
acceptée et signalée par `"approximatif": true`.

## Modifier les familles

Les données sont dans `src/famillesData.js`, utilisé par le site et par l'API.
Un enfant s'écrit `"Nom"`, ou `{ nom: "Nom", fils: [...] }` si ses propres enfants sont connus.
Les identifiants viennent des noms : corriger un nom change son URL dans l'API.
