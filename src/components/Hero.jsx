import photo from "../assets/maram-herro.jpeg";

const Hero = () => {
  return (
    <section className="hero" id="home">
      <div className="section-center hero-texte">
        <h1>
          La famille <span>Mame Maram Diallo</span>
        </h1>
        <div>
          <p>Quatre générations, un arbre et des retrouvailles chaque année.</p>
          <div className="hero-actions">
            <a href="#recherche" className="btn">
              Chercher un parent
            </a>
            <a href="#famille" className="lien">
              Voir l'arbre
            </a>
          </div>
        </div>
      </div>
      <img
        src={photo}
        className="hero-photo"
        width="1280"
        height="720"
        fetchPriority="high"
        alt="Des membres de la famille assis sous une tente lors d'une réunion"
      />
    </section>
  );
};

export default Hero;
