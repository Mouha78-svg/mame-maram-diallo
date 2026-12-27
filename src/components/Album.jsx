import { useRef, useState } from "react";
import { photos } from "../albumData";
import Title from "./Title";

const Album = () => {
  const [index, setIndex] = useState(null);
  const fenetre = useRef(null);
  const photo = photos[index];

  const ouvrir = (i) => {
    setIndex(i);
    fenetre.current.showModal();
  };
  const avancer = (pas) =>
    setIndex((i) => (i + pas + photos.length) % photos.length);
  const auClavier = (e) => {
    if (e.key === "ArrowLeft") avancer(-1);
    if (e.key === "ArrowRight") avancer(1);
  };

  return (
    <section className="section" id="album">
      <div className="section-center">
        <Title>L'album de la rencontre</Title>
        <p className="album-date">
          <time dateTime="2026-12-26">Samedi 26 décembre 2026</time>, Diamaguène
        </p>
        <p className="album-intro">
          La famille s'est réunie pour la 11<sup>e</sup> édition de la Journée
          Mame Marame, en hommage à Awa Gueye. Voici {photos.length} photos pour
          garder le souvenir de cette journée. Touchez une photo pour la voir en
          grand.
        </p>
        <ul className="album">
          {photos.map(({ nom, legende, image }, i) => (
            <li key={nom}>
              <button type="button" onClick={() => ouvrir(i)}>
                <img
                  src={image}
                  width="1600"
                  height="1200"
                  loading="lazy"
                  alt=""
                />
                <span>{legende}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog
        ref={fenetre}
        className="visionneuse"
        aria-label="Photo en grand"
        onKeyDown={auClavier}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onClose={() => setIndex(null)}
      >
        {photo && (
          <div className="visionneuse-contenu">
            <img src={photo.image} alt="" />
            <p aria-live="polite">
              {photo.legende}
              <small>
                26 décembre 2026, photo {index + 1} sur {photos.length}
              </small>
            </p>
            <div className="visionneuse-actions">
              <button type="button" onClick={() => avancer(-1)}>
                Précédente
              </button>
              <button type="button" onClick={() => avancer(1)}>
                Suivante
              </button>
              <button type="button" onClick={() => fenetre.current.close()}>
                Fermer
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default Album;
