import {
  genealogie,
  membres,
  normaliser,
  scorePersonne,
} from "../src/genealogie.js";

const LIMITE_DEFAUT = 50;
const LIMITE_MAX = 200;
const REQUETE_MAX = 100;

const EN_TETES = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "X-Content-Type-Options": "nosniff",
};

class ErreurApi extends Error {
  constructor(statut, code, message) {
    super(message);
    this.statut = statut;
    this.code = code;
  }
}

const json = (corps, statut = 200, enTetes = {}) =>
  new Response(JSON.stringify(corps, null, 2), {
    status: statut,
    headers: {
      ...EN_TETES,
      "Cache-Control": statut === 200 ? "public, max-age=300" : "no-store",
      ...enTetes,
    },
  });

// --- Représentations JSON ---

const lienPersonne = (p) => ({
  id: p.id,
  nom: p.nom,
  url: `/api/personnes/${p.id}`,
});

const lienFamille = (f) => ({
  id: f.id,
  nom: f.nom,
  url: `/api/familles/${f.id}`,
});

const resumePersonne = (p) => ({
  ...lienPersonne(p),
  autresNoms: p.autresNoms,
  generation: p.generation,
  parent: p.familleOrigine && lienPersonne(p.familleOrigine.chef),
  nombreEnfants: p.famille?.enfants.length ?? 0,
});

const resumeFamille = (f) => ({
  ...lienFamille(f),
  chef: lienPersonne(f.chef),
  familleParente: f.parente && lienFamille(f.parente),
  nombreEnfants: f.enfants.length,
  nombreMembres: membres(f).length,
});

const detailFamille = (f) => ({
  ...resumeFamille(f),
  enfants: f.enfants.map(resumePersonne),
  sousFamilles: f.enfants
    .filter((e) => e.famille)
    .map((e) => resumeFamille(e.famille)),
});

const detailPersonne = (p) => ({
  ...resumePersonne(p),
  famille: p.famille && lienFamille(p.famille),
  familleOrigine: p.familleOrigine && lienFamille(p.familleOrigine),
  enfants: (p.famille?.enfants ?? []).map(lienPersonne),
  freresEtSoeurs: (p.familleOrigine?.enfants ?? [])
    .filter((e) => e !== p)
    .map(lienPersonne),
});

// --- Paramètres ---

function lireEntier(params, nom, defaut, max = Number.MAX_SAFE_INTEGER) {
  const brut = params.get(nom);
  if (brut === null) return defaut;
  const valeur = Number(brut);
  if (!/^\d+$/.test(brut) || valeur < 1 || valeur > max) {
    const borne =
      max === Number.MAX_SAFE_INTEGER ? "supérieur ou égal à 1" : `entre 1 et ${max}`;
    throw new ErreurApi(
      400,
      "parametre_invalide",
      `« ${nom} » doit être un entier ${borne}.`,
    );
  }
  return valeur;
}

function lireRequete(params, obligatoire = false) {
  const brut = params.get("q");
  if (brut === null && !obligatoire) return null;
  if ((brut ?? "").length > REQUETE_MAX) {
    throw new ErreurApi(
      400,
      "parametre_invalide",
      `« q » ne doit pas dépasser ${REQUETE_MAX} caractères.`,
    );
  }
  const requete = normaliser(brut ?? "");
  if (!requete) {
    throw new ErreurApi(
      400,
      "parametre_invalide",
      "« q » doit contenir au moins une lettre ou un chiffre.",
    );
  }
  return requete;
}

function lireExact(params) {
  const brut = params.get("exact") ?? "false";
  if (brut !== "true" && brut !== "false") {
    throw new ErreurApi(
      400,
      "parametre_invalide",
      "« exact » doit valoir true ou false.",
    );
  }
  return brut === "true";
}

function chercherPersonnes(liste, params, obligatoire = false) {
  const requete = lireRequete(params, obligatoire);
  const exact = lireExact(params);
  const generation = lireEntier(params, "generation", null);
  const filtrees = generation
    ? liste.filter((p) => p.generation === generation)
    : liste;
  if (requete === null) return filtrees.map(resumePersonne);
  return filtrees
    .map((p) => ({ p, score: scorePersonne(p, requete, exact) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ p, score }) => ({
      ...resumePersonne(p),
      approximatif: score === 20,
    }));
}

function chercherFamilles(params, obligatoire = false) {
  const requete = lireRequete(params, obligatoire);
  const exact = lireExact(params);
  if (requete === null) return genealogie.familles.map(resumeFamille);
  return genealogie.familles
    .map((f) => ({ f, score: scorePersonne(f.chef, requete, exact) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ f, score }) => ({
      ...resumeFamille(f),
      approximatif: score === 20,
    }));
}

function paginer(resultats, params) {
  const page = lireEntier(params, "page", 1);
  const limite = lireEntier(params, "limite", LIMITE_DEFAUT, LIMITE_MAX);
  return {
    total: resultats.length,
    page,
    limite,
    pages: Math.ceil(resultats.length / limite),
    resultats: resultats.slice((page - 1) * limite, page * limite),
  };
}

function trouver(liste, id, type) {
  const element = liste.find((e) => e.id === id);
  if (!element) {
    throw new ErreurApi(404, "introuvable", `${type} introuvable : ${id}`);
  }
  return element;
}

// --- Routes ---

const accueil = () => ({
  nom: "API généalogique de la famille Mame Maram Diallo",
  routes: {
    "/api/recherche?q=": "Rechercher dans les familles et les personnes",
    "/api/familles": "Lister les familles, ou les filtrer avec q",
    "/api/familles/{id}": "Détail d'une famille",
    "/api/familles/{id}/membres":
      "Membres d'une famille et leurs descendants, avec recherche par q",
    "/api/personnes": "Lister les personnes, ou les filtrer avec q",
    "/api/personnes/{id}": "Parent, enfants, frères et sœurs d'une personne",
    "/api/statistiques": "Chiffres clés de l'arbre",
  },
  parametres: {
    q: "Nom recherché, sans tenir compte des accents ni des majuscules",
    exact: "true pour exclure les orthographes proches",
    generation: "Personnes et membres : 1, 2 ou 3",
    page: "Numéro de page (listes)",
    limite: `Résultats par page (listes), ${LIMITE_DEFAUT} par défaut, ${LIMITE_MAX} au maximum`,
  },
});

const recherche = (params) => {
  const familles = chercherFamilles(params, true);
  const personnes = chercherPersonnes(genealogie.personnes, params, true);
  return {
    q: params.get("q"),
    familles: paginer(familles, params),
    personnes: paginer(personnes, params),
  };
};

const statistiques = () => {
  const parGeneration = {};
  for (const { generation } of genealogie.personnes) {
    parGeneration[generation] = (parGeneration[generation] ?? 0) + 1;
  }
  return {
    nombreFamilles: genealogie.familles.length,
    nombrePersonnes: genealogie.personnes.length,
    personnesParGeneration: parGeneration,
    famillesLesPlusNombreuses: [...genealogie.familles]
      .sort((a, b) => b.enfants.length - a.enfants.length)
      .slice(0, 5)
      .map(resumeFamille),
  };
};

function router(chemin, params) {
  const [ressource, id, sousRessource, ...reste] = chemin;
  if (reste.length === 0) {
    if (!ressource) return accueil();
    if (!id) {
      if (ressource === "recherche") return recherche(params);
      if (ressource === "statistiques") return statistiques();
      if (ressource === "familles") {
        return paginer(chercherFamilles(params), params);
      }
      if (ressource === "personnes") {
        return paginer(chercherPersonnes(genealogie.personnes, params), params);
      }
    } else if (ressource === "familles") {
      if (!sousRessource) {
        return detailFamille(trouver(genealogie.familles, id, "Famille"));
      }
      if (sousRessource === "membres") {
        const famille = trouver(genealogie.familles, id, "Famille");
        return {
          famille: lienFamille(famille),
          ...paginer(chercherPersonnes(membres(famille), params), params),
        };
      }
    } else if (ressource === "personnes" && !sousRessource) {
      return detailPersonne(trouver(genealogie.personnes, id, "Personne"));
    }
  }
  throw new ErreurApi(404, "route_inconnue", "Route inconnue. Voir /api.");
}

export const estRouteApi = (chemin) =>
  chemin === "/api" || chemin.startsWith("/api/");

export function traiterRequete(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: EN_TETES });
  }
  try {
    if (request.method !== "GET" && request.method !== "HEAD") {
      throw new ErreurApi(
        405,
        "methode_non_autorisee",
        "Cette API est en lecture seule : utilisez GET.",
      );
    }
    const url = new URL(request.url);
    const chemin = url.pathname.split("/").filter(Boolean).slice(1);
    const reponse = json(router(chemin, url.searchParams));
    return request.method === "HEAD"
      ? new Response(null, { headers: reponse.headers })
      : reponse;
  } catch (erreur) {
    const connue = erreur instanceof ErreurApi;
    if (!connue) console.error(erreur);
    return json(
      {
        erreur: {
          code: connue ? erreur.code : "erreur_interne",
          message: connue ? erreur.message : "Erreur interne.",
        },
      },
      connue ? erreur.statut : 500,
      erreur.statut === 405 ? { Allow: "GET, HEAD, OPTIONS" } : {},
    );
  }
}
