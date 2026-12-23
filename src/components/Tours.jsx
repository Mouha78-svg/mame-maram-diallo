import { tours } from "../data";
import Title from "./Title";
import Tour from "./Tour";

const Tours = () => {
  return (
    <section className="section" id="tours">
      <div className="section-center">
        <Title>Toutes les actualités</Title>
        <div className="tours">
          {tours.map((tour) => (
            <Tour key={tour.id} {...tour} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Tours;
