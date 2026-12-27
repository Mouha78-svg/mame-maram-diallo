import affiche from "../assets/album/awa-gueye.jpeg";
import { programme } from "../data";
import Title from "./Title";

const Rencontre = () => {
  return (
    <section className="section rencontre" id="rencontre">
      <div className="section-center rencontre-grille">
        <img
          src={affiche}
          className="rencontre-affiche"
          width="1060"
          height="1600"
          loading="lazy"
          alt="Affiche de la 11e édition de la Journée Mame Marame, en hommage à Awa Gueye : une femme en voile bleu clair et lunettes, les mains ouvertes"
        />
        <div>
          <Title>Hommage à Awa Gueye</Title>
          <p className="rencontre-edition">
            11<sup>e</sup> édition de la Journée Mame Marame
          </p>
          <p>
            Cette année, la famille Mame Marame et la famille Binta se
            retrouvent à Diamaguène pour rendre hommage à Awa Gueye. La journée
            réunit la prière, les témoignages et l'assemblée générale de la
            famille.
          </p>
          <dl className="rencontre-infos">
            <div>
              <dt>Date</dt>
              <dd>Samedi 26 décembre 2026</dd>
            </div>
            <div>
              <dt>Lieu</dt>
              <dd>Chez Ndeye Binta Gueye, Diamaguène</dd>
            </div>
            <div>
              <dt>Marraine de la journée</dt>
              <dd>Mame Bineta</dd>
            </div>
          </dl>
          <h3>Programme de la journée</h3>
          <ol className="programme">
            {programme.map(({ heure, titre, details }) => (
              <li key={heure}>
                <span className="programme-heure">{heure}</span>
                <div>
                  <p className="programme-titre">{titre}</p>
                  {details && <p>{details}</p>}
                </div>
              </li>
            ))}
          </ol>
          <p className="rencontre-priere">
            Que Le Miséricordieux nous assiste et facilite. Amine.
          </p>
          <a href="#album" className="lien">
            Voir les photos de la rencontre
          </a>
        </div>
      </div>
    </section>
  );
};

export default Rencontre;
