import { familles, sousFilsAbdouNdiaye } from "./famillesData.js";

// Texte affiché sur le site quand une personne n'a pas d'enfant : ce n'est pas un nom.
const SANS_ENFANT = "Sans fils";

// Même personne écrite différemment dans les deux listes de famillesData.js :
// nom dans la fratrie d'Abdou Ndiaye -> nom comme parent de sa propre famille.
const AUTRES_ECRITURES = {
  "Maréme Ndiaye De Dado": "Mariéme Ndiaye Dite Dado",
};

export const normaliser = (texte) =>
  texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const slug = (texte) => normaliser(texte).replaceAll(" ", "-");

export function construire(racines, sousFamilles) {
  const listeFamilles = [];
  const personnes = new Map();

  const ajouterPersonne = (personne) => {
    if (personnes.has(personne.id)) {
      throw new Error(`Identifiant en double : ${personne.id}`);
    }
    personnes.set(personne.id, personne);
    return personne;
  };

  const sousFamillesReliees = new Set();

  const ajouterFamille = (chef, fils) => {
    const famille = {
      id: chef.id,
      nom: `Famille ${chef.nom}`,
      chef,
      enfants: [],
      parente: chef.familleOrigine,
    };
    chef.famille = famille;
    listeFamilles.push(famille);

    for (const entree of fils) {
      const nomListe = entree.nom ?? entree;
      if (nomListe === SANS_ENFANT) continue;
      // La liste séparée des sous-familles ne concerne que les enfants d'Abdou Ndiaye.
      // Ailleurs, un même nom désigne un homonyme (ex. Abdou Ndiaye, enfant d'Atou).
      const nomChef = AUTRES_ECRITURES[nomListe] ?? nomListe;
      const sous =
        famille.id === "abdou-ndiaye"
          ? sousFamilles.find(
              (f) => normaliser(f.sousParent) === normaliser(nomChef),
            )
          : undefined;
      const nom = sous ? sous.sousParent : nomListe;
      const enfant = ajouterPersonne({
        id: sous ? slug(nom) : `${famille.id}--${slug(nom)}`,
        nom,
        autresNoms: nom === nomListe ? [] : [nomListe],
        generation: chef.generation + 1,
        familleOrigine: famille,
        famille: null,
      });
      famille.enfants.push(enfant);
      if (sous) {
        sousFamillesReliees.add(sous);
        ajouterFamille(enfant, sous.sousFils);
      } else if (entree.fils) {
        ajouterFamille(enfant, entree.fils);
      }
    }
    return famille;
  };

  for (const { parentName, fils } of racines) {
    const chef = ajouterPersonne({
      id: slug(parentName),
      nom: parentName,
      autresNoms: [],
      generation: 1,
      familleOrigine: null,
      famille: null,
    });
    ajouterFamille(chef, fils);
  }

  const orphelines = sousFamilles.length - sousFamillesReliees.size;
  if (orphelines > 0) {
    throw new Error(
      `${orphelines} sous-famille(s) sans parent correspondant`,
    );
  }

  return { familles: listeFamilles, personnes: [...personnes.values()] };
}

// Le chef de famille, ses enfants, puis leurs descendants.
export function membres(famille) {
  return [
    famille.chef,
    ...famille.enfants.flatMap((e) => (e.famille ? membres(e.famille) : [e])),
  ];
}

// Vrai si une seule lettre est ajoutée, retirée ou remplacée.
function uneLettreDecart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let fa = a.length;
  let fb = b.length;
  while (fa > i && fb > i && a[fa - 1] === b[fb - 1]) {
    fa--;
    fb--;
  }
  return fa - i <= 1 && fb - i <= 1;
}

function scoreNom(nom, requete, exact) {
  const cible = normaliser(nom);
  if (cible === requete) return 100;
  if (cible.startsWith(requete)) return 80;

  const mots = cible.split(" ");
  let score = 60;
  for (const terme of requete.split(" ")) {
    if (mots.some((mot) => mot.startsWith(terme))) continue;
    if (cible.includes(terme)) {
      score = Math.min(score, 40);
    } else if (
      !exact &&
      terme.length >= 5 &&
      mots.some((mot) => mot.length >= 5 && uneLettreDecart(mot, terme))
    ) {
      score = Math.min(score, 20);
    } else {
      return 0;
    }
  }
  return score;
}

// 0 = pas de correspondance ; 20 = orthographe proche ; 100 = nom identique.
export const scorePersonne = (personne, requete, exact = false) =>
  Math.max(
    ...[personne.nom, ...personne.autresNoms].map((nom) =>
      scoreNom(nom, requete, exact),
    ),
  );

export const genealogie = construire(familles, sousFilsAbdouNdiaye);
