import { useState } from "react";
import { genealogie } from "../genealogie";
import Title from "./Title";

const racines = genealogie.familles
  .filter((famille) => !famille.parente)
  .map((famille) => famille.chef);

const enfantsDe = (personne) => personne.famille?.enfants ?? [];

const idsOuvrables = genealogie.personnes
  .filter((personne) => enfantsDe(personne).length > 0)
  .map((personne) => personne.id);

const Branche = ({ personne, ouvertes, basculer }) => {
  const enfants = enfantsDe(personne);
  const ouverte = ouvertes.has(personne.id);
  const classe = `noeud noeud-${personne.generation}`;

  if (enfants.length === 0) {
    return (
      <li>
        <span className={classe}>
          <span className="noeud-nom">{personne.nom}</span>
          {personne.generation === 1 && <small>Sans enfant</small>}
        </span>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        className={`${classe} noeud-parent`}
        aria-expanded={ouverte}
        onClick={() => basculer(personne.id)}
      >
        <span className="noeud-nom">{personne.nom}</span>
        <small>
          {enfants.length} {enfants.length > 1 ? "enfants" : "enfant"}
        </small>
        <span className="noeud-signe" aria-hidden="true">
          {ouverte ? "−" : "+"}
        </span>
      </button>
      {ouverte && (
        <ul>
          {enfants.map((enfant) => (
            <Branche
              key={enfant.id}
              personne={enfant}
              ouvertes={ouvertes}
              basculer={basculer}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

const Familles = () => {
  const [ouvertes, setOuvertes] = useState(() => new Set(["abdou-ndiaye"]));
  const toutOuvert = ouvertes.size === idsOuvrables.length;

  const basculer = (id) => {
    const suivantes = new Set(ouvertes);
    if (!suivantes.delete(id)) suivantes.add(id);
    setOuvertes(suivantes);
  };

  return (
    <section className="section" id="famille">
      <div className="section-center">
        <div className="arbre-tete">
          <Title>Arbre généalogique</Title>
          <p>Touchez un nom pour voir ses enfants.</p>
          <button
            type="button"
            className="btn"
            onClick={() => setOuvertes(new Set(toutOuvert ? [] : idsOuvrables))}
          >
            {toutOuvert ? "Fermer tout l'arbre" : "Ouvrir tout l'arbre"}
          </button>
        </div>
        <div className="arbre">
          <p className="noeud noeud-0">
            <span className="noeud-nom">Mame Maram Diallo</span>
            <small>{racines.length} enfants</small>
          </p>
          <ul>
            {racines.map((personne) => (
              <Branche
                key={personne.id}
                personne={personne}
                ouvertes={ouvertes}
                basculer={basculer}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Familles;
