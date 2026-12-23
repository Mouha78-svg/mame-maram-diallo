import { genealogie } from "../genealogie";
import Title from "./Title";

const racines = genealogie.familles.filter((famille) => !famille.parente);

const Noms = ({ personnes }) => (
  <ul className="noms">
    {personnes.map((personne) => (
      <li key={personne.id}>{personne.nom}</li>
    ))}
  </ul>
);

const Branche = ({ famille }) => {
  const avecEnfants = famille.enfants.filter((e) => e.famille?.enfants.length);
  const sansEnfants = famille.enfants.filter((e) => !avecEnfants.includes(e));

  if (avecEnfants.length === 0) {
    return (
      <article className="branche">
        <h3>{famille.chef.nom}</h3>
        {sansEnfants.length > 0 ? (
          <Noms personnes={sansEnfants} />
        ) : (
          <p>Sans enfant</p>
        )}
      </article>
    );
  }

  return (
    <article className="branche branche-grande">
      <h3>{famille.chef.nom}</h3>
      <p>Ses enfants et leurs familles</p>
      <div className="sous-branches">
        {avecEnfants.map((enfant) => (
          <section key={enfant.id} className="sous-branche">
            <h4>{enfant.nom}</h4>
            <Noms personnes={enfant.famille.enfants} />
          </section>
        ))}
        {sansEnfants.map((enfant) => (
          <section key={enfant.id} className="sous-branche">
            <h4>{enfant.nom}</h4>
          </section>
        ))}
      </div>
    </article>
  );
};

const Familles = () => {
  return (
    <section className="section" id="famille">
      <div className="section-center">
        <Title>Arbre généalogique</Title>
        {racines.map((famille) => (
          <Branche key={famille.id} famille={famille} />
        ))}
      </div>
    </section>
  );
};

export default Familles;
