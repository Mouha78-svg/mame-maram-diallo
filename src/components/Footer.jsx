import { pageLinks, socialLinks } from "../data";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="section-center">
        <ul className="footer-liens">
          {pageLinks.map((link) => (
            <li key={link.id}>
              <a href={link.href}>{link.text}</a>
            </li>
          ))}
        </ul>
        <ul className="footer-liens">
          {socialLinks.map((link) => (
            <li key={link.id}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                aria-label={link.nom}
              >
                <i className={link.icon} aria-hidden="true"></i>
              </a>
            </li>
          ))}
        </ul>
        <p>
          © {new Date().getFullYear()} Famille Mame Maram Diallo. Tous droits
          réservés.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
