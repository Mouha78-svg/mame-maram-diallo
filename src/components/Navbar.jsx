import { useEffect, useRef, useState } from "react";
import logo from "../assets/logo-marque.png";
import { pageLinks } from "../data";

const Navbar = () => {
  const [ouvert, setOuvert] = useState(false);
  const bouton = useRef(null);

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current.focus();
    };
    document.addEventListener("keydown", fermer);
    return () => document.removeEventListener("keydown", fermer);
  }, [ouvert]);

  return (
    <header className="navbar">
      <nav className="section-center nav-center" aria-label="Menu principal">
        <a href="#home" className="nav-marque" onClick={() => setOuvert(false)}>
          <img src={logo} width="192" height="170" alt="" />
          Mame Maram Diallo
        </a>
        <button
          ref={bouton}
          type="button"
          className="nav-toggle"
          aria-expanded={ouvert}
          aria-controls="nav-links"
          onClick={() => setOuvert(!ouvert)}
        >
          {ouvert ? "Fermer" : "Menu"}
        </button>
        <ul className={`nav-links${ouvert ? " ouvert" : ""}`} id="nav-links">
          {pageLinks.map((link) => (
            <li key={link.id}>
              <a
                href={link.href}
                className="nav-link"
                onClick={() => setOuvert(false)}
              >
                {link.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
