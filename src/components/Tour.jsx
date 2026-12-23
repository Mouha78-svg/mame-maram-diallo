const Tour = ({ image, date, title, info }) => {
  return (
    <article className="tour">
      <img
        src={image}
        width="1280"
        height="720"
        loading="lazy"
        alt=""
      />
      <div>
        <h3>{title}</h3>
        <p className="tour-date">{date}</p>
        <p>{info}</p>
      </div>
    </article>
  );
};

export default Tour;
