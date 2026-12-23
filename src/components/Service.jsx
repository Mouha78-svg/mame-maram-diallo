const Service = ({ title, sousTitre, text }) => {
  return (
    <article className="service">
      <div>
        <h3>{title}</h3>
        <p className="service-sous-titre">{sousTitre}</p>
      </div>
      <p>{text}</p>
    </article>
  );
};

export default Service;
