import tour1 from "./assets/actu-1.jpeg";
import tour2 from "./assets/maram-herro.jpeg";
export const pageLinks = [
  { id: 6, href: "#rencontre", text: "Hommage" },
  { id: 1, href: "#about", text: "La famille" },
  { id: 2, href: "#recherche", text: "Recherche" },
  { id: 3, href: "#famille", text: "Arbre" },
  { id: 4, href: "#services", text: "Services" },
  { id: 5, href: "#tours", text: "Actualités" },
];
export const socialLinks = [
  { id: 1, href: "https://www.twitter.com", icon: "fab fa-twitter", nom: "Twitter" },
  { id: 2, href: "https://www.twitter.com", icon: "fab fa-facebook", nom: "Facebook" },
  { id: 3, href: "https://www.twitter.com", icon: "fab fa-whatsapp", nom: "WhatsApp" },
];
export const services = [
  {
    id: 1,
    title: "La cotisation annuelle",
    sousTitre: "Un effort commun",
    text: "Afin de concrétiser nos projets ambitieux sans subir de pression financière à la dernière minute, nous mettons en place une cotisation annuelle unique pour chaque membre. Cette participation collective est le moteur de notre trésorerie ; elle nous permettra de sécuriser les réservations et d'anticiper les dépenses logistiques bien en amont. C'est un investissement nécessaire qui garantit non seulement la qualité de notre événement, mais qui symbolise aussi l'engagement concret de chacun envers la réussite de cette grande réunion.",
  },
  {
    id: 2,
    title: "Les rencontres mensuelles",
    sousTitre: "Garder le lien",
    text: "Pour que notre dynamique ne s'essouffle pas, nous instaurons un rendez-vous mensuel incontournable, qu'il se tienne en présentiel ou par visioconférence selon les disponibilités. Ces réunions ne servent pas uniquement à régler les détails organisationnels, elles sont surtout l'occasion de maintenir le contact et de renforcer notre cohésion tout au long de l'année. C’est un moment privilégié pour échanger nos idées, valider les étapes franchies ensemble et s'assurer que tout le monde avance au même rythme vers notre objectif.",
  },
  {
    id: 3,
    title: "La transparence financière",
    sousTitre: "La base de la confiance",
    text: "Parce que la gestion de l'argent familial exige une confiance absolue, nous nous engageons à une transparence totale sur l'utilisation de chaque centime récolté dans la caisse. Un bilan comptable clair et détaillé sera présenté systématiquement à chaque réunion, accompagné des justificatifs pour toutes les dépenses effectuées ou prévues. Chaque membre aura un droit de regard permanent sur les comptes, nous assurant ainsi que les fonds servent exclusivement aux intérêts de notre famille, sans aucune zone d'ombre.",
  },
];

export const programme = [
  { heure: "10h – 10h30", titre: "Arrivée et mise en place" },
  { heure: "11h", titre: "Kamil et prières" },
  { heure: "12h10", titre: "Mise en place du bureau de séance" },
  {
    heure: "12h30 – 14h",
    titre: "Hommage et témoignages à Awa Gueye",
    details:
      "Présentation des familles Mame Marame et Binta, puis rapport moral : rappel des objectifs de l'ADMM, difficultés rencontrées et échanges.",
  },
  { heure: "14h – 15h", titre: "Pause, prière et déjeuner" },
  {
    heure: "15h",
    titre: "Assemblée générale : bilan général 2026",
    details:
      "Bilans des financements, des activités et actions sociales, de l'organisation et de la trésorerie. Discussion sur la réorganisation des tours mensuels et adoption par l'AG.",
  },
  { heure: "17h30", titre: "Organisation des tours 2027" },
];

export const tours = [
  {
    id: 1,
    image: tour1,
    date: "20 décembre 2025",
    title: "Le rendez-vous sacré de l'année",
    info: "Chaque année, ce moment privilégié nous permet de briser la distance pour nous retrouver et célébrer ensemble la force inaltérable de nos liens du sang. C'est une tradition incontournable qui rythme nos vies et nous offre l'occasion précieuse de tisser, saison après saison, le fil unique de notre histoire commune.",
  },
  {
    id: 2,
    image: tour2,
    date: "20 décembre 2025",
    title: "Un héritage à préserver",
    info: "Au-delà de la fête, cette réunion annuelle a pour vocation essentielle de transmettre nos valeurs et notre culture familiale aux plus jeunes générations qui grandissent. Elle garantit que, malgré le temps qui passe, l'esprit de solidarité et le sentiment d'appartenance continuent de s'enraciner durablement au sein de notre grand foyer.",
  },
];
