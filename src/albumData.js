const fichiers = import.meta.glob("./assets/album/*.jpeg", {
  eager: true,
  import: "default",
});

// Nom du fichier (sans .jpeg) et légende, dans l'ordre d'affichage
const legendes = [
  ["p1", "La famille prend place, tout le monde en cercle"],
  ["p2", "Un moment d'échange devant les panneaux de la famille"],
  ["p3", "Les tout-petits aussi sont de la fête"],
  ["p4", "Côte à côte, toutes générations confondues"],
  ["p5", "Élégance et recueillement"],
  ["p6", "Le bleu et l'orange aux couleurs de la journée"],
  ["p7", "Des sourires qui font plaisir à voir"],
  ["p8", "L'assemblée à l'écoute"],
  ["p9", "Belles tenues pour un grand jour"],
  ["p10", "Un bébé dans les bras, la famille autour"],
  ["p11", "Un instant de réflexion"],
  ["p12", "La cour se remplit"],
  ["p13", "Attentifs, au fil de la journée"],
  ["p14", "Tissus assortis, famille unie"],
  ["p15", "Un sourire au milieu de l'assemblée"],
  ["p16", "Petits et grands réunis"],
  ["p17", "Ensemble, au premier rang"],
  ["p18", "Un regard vers l'objectif"],
  ["19", "Une petite sieste dans les bras"],
  ["20", "Le plaisir d'être assis ensemble"],
  ["21", "Un moment de calme"],
  ["22", "La parole circule dans la bonne humeur"],
];

export const photos = legendes.map(([nom, legende]) => ({
  nom,
  legende,
  image: fichiers[`./assets/album/${nom}.jpeg`],
}));
