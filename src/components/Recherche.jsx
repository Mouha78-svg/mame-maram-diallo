import { useEffect, useState } from "react";
import Title from "./Title";

const DELAI_SAISIE = 250;

const lireApi = async (url, signal) => {
  const reponse = await fetch(url, { signal });
  if (!reponse.ok) throw new Error(`Erreur ${reponse.status}`);
  return reponse.json();
};

const construireUrl = (nom, familleId) => {
  const params = new URLSearchParams({ limite: 200 });
  if (nom) params.set("q", nom);
  return familleId
    ? `/api/familles/${familleId}/membres?${params}`
    : `/api/personnes?${params}`;
};

const Recherche = () => {
  const [familles, setFamilles] = useState([]);
  const [nom, setNom] = useState("");
  const [familleId, setFamilleId] = useState("");
  const [reponse, setReponse] = useState({ url: null });

  // Une saisie sans lettre ni chiffre serait refusée par l'API.
  const nomValide = /[\p{L}\p{N}]/u.test(nom) ? nom.trim() : "";
  const url = nomValide || familleId ? construireUrl(nomValide, familleId) : null;

  useEffect(() => {
    const controleur = new AbortController();
    lireApi("/api/familles?limite=200", controleur.signal)
      .then((corps) => setFamilles(corps.resultats))
      .catch(() => {}); // La recherche par nom reste possible sans cette liste.
    return () => controleur.abort();
  }, []);

  useEffect(() => {
    if (!url) return;
    const controleur = new AbortController();
    const minuteur = setTimeout(() => {
      lireApi(url, controleur.signal)
        .then((corps) => setReponse({ url, resultats: corps.resultats }))
        .catch(() => {
          if (!controleur.signal.aborted) setReponse({ url, erreur: true });
        });
    }, DELAI_SAISIE);
    return () => {
      clearTimeout(minuteur);
      controleur.abort();
    };
  }, [url]);

  const resultats = (url && reponse.url === url && reponse.resultats) || [];

  let message;
  if (!url) message = "Tapez un nom ou choisissez une famille.";
  else if (reponse.url !== url) message = "Recherche en cours…";
  else if (reponse.erreur)
    message = "La recherche est indisponible. Réessayez dans un instant.";
  else if (resultats.length === 0) message = "Aucune personne trouvée.";
  else
    message = `${resultats.length} personne${resultats.length > 1 ? "s" : ""} trouvée${resultats.length > 1 ? "s" : ""}`;

  const voirFamille = (id) => {
    setNom("");
    setFamilleId(id);
  };

  return (
    <section className="section" id="recherche">
      <div className="section-center">
        <Title>Rechercher un parent</Title>
        <form
          className="recherche-form"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="recherche-champ">
            Nom
            <input
              type="search"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex. Fatou Ndiaye"
              maxLength={100}
              autoComplete="off"
            />
          </label>
          <label className="recherche-champ">
            Famille
            <select
              value={familleId}
              onChange={(e) => setFamilleId(e.target.value)}
            >
              <option value="">Toutes les familles</option>
              {familles.map((famille) => (
                <option key={famille.id} value={famille.id}>
                  {famille.chef.nom}
                </option>
              ))}
            </select>
          </label>
        </form>

        <p className="recherche-message" role="status">
          {message}
        </p>

        <ul className="recherche-resultats">
          {resultats.map((personne) => (
            <li key={personne.id} className="recherche-personne">
              <strong className="recherche-nom">{personne.nom}</strong>
              {personne.parent && (
                <span>Parent : {personne.parent.nom}</span>
              )}
              {personne.approximatif && (
                <span className="recherche-proche">Orthographe proche</span>
              )}
              {personne.nombreEnfants > 0 && personne.id !== familleId && (
                <button
                  type="button"
                  className="recherche-lien"
                  onClick={() => voirFamille(personne.id)}
                >
                  Voir sa famille ({personne.nombreEnfants}{" "}
                  {personne.nombreEnfants > 1 ? "enfants" : "enfant"})
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Recherche;
