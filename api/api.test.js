import assert from "node:assert/strict";
import { test } from "node:test";
import { familles, sousFilsAbdouNdiaye } from "../src/famillesData.js";
import { construire } from "../src/genealogie.js";
import { traiterRequete } from "./handler.js";
import worker from "./worker.js";

const appeler = async (chemin, options) => {
  const reponse = traiterRequete(new Request(`http://test${chemin}`, options));
  const texte = await reponse.text();
  return { statut: reponse.status, enTetes: reponse.headers, corps: texte && JSON.parse(texte) };
};
const ids = (corps) => corps.resultats.map((r) => r.id);

test("toutes les familles et toutes les personnes du site sont présentes", async () => {
  const { corps } = await appeler("/api/statistiques");
  const nomsDe = (fils) =>
    fils.flatMap((e) => (e.fils ? [e.nom, ...nomsDe(e.fils)] : [e]));
  const compterFamilles = (fils) =>
    fils.reduce((n, e) => n + (e.fils ? 1 + compterFamilles(e.fils) : 0), 0);
  const imbriquees = familles.reduce((n, f) => n + compterFamilles(f.fils), 0);
  const noms = [
    ...familles.flatMap((f) => [f.parentName, ...nomsDe(f.fils)]),
    ...sousFilsAbdouNdiaye.flatMap((f) => f.sousFils),
  ].filter((nom) => nom !== "Sans fils");
  assert.equal(corps.nombreFamilles, familles.length + sousFilsAbdouNdiaye.length + imbriquees);
  assert.equal(corps.nombrePersonnes, noms.length);
});

test("chaque famille et chaque personne est accessible par son url", async () => {
  for (const type of ["familles", "personnes"]) {
    const { corps } = await appeler(`/api/${type}?limite=200`);
    assert.equal(corps.resultats.length, corps.total);
    for (const { id, url } of corps.resultats) {
      const detail = await appeler(url);
      assert.equal(detail.statut, 200);
      assert.equal(detail.corps.id, id);
    }
  }
});

test("on peut chercher dans chaque famille", async () => {
  const { corps } = await appeler("/api/familles?limite=200");
  for (const famille of corps.resultats) {
    const q = encodeURIComponent(famille.chef.nom);
    const r = await appeler(`/api/familles/${famille.id}/membres?q=${q}`);
    assert.equal(r.corps.resultats[0].id, famille.id);
  }
});

test("la recherche dans une famille reste dans cette famille", async () => {
  const { corps } = await appeler("/api/familles/fatou-ndiaye/membres?q=diop");
  assert.deepEqual(ids(corps), ["fatou-ndiaye--baye-diop", "fatou-ndiaye--yacine-diop"]);
});

test("accents, majuscules et ordre des mots sont ignorés", async () => {
  for (const q of ["ZEYNA", "Zéyna", "faye zeyna"]) {
    const { corps } = await appeler(`/api/personnes?q=${encodeURIComponent(q)}`);
    assert.deepEqual(ids(corps), ["oulimata-ndiaye--zeyna-faye"]);
  }
});

test("les orthographes proches sont signalées et exclues avec exact=true", async () => {
  const proche = await appeler("/api/personnes?q=mareme");
  const marieme = proche.corps.resultats.find((r) => r.nom === "Marieme Ndiaye");
  assert.equal(marieme.approximatif, true);
  assert.equal(proche.corps.resultats[0].approximatif, false);
  const exact = await appeler("/api/personnes?q=mareme&exact=true");
  assert.ok(exact.corps.resultats.every((r) => !r.approximatif));
  assert.ok(exact.corps.total < proche.corps.total);
});

test("« Sans fils » n'est pas une personne", async () => {
  const { corps } = await appeler("/api/familles/haw-penda");
  assert.deepEqual(corps.enfants, []);
  assert.equal((await appeler("/api/recherche?q=sans%20fils")).corps.personnes.total, 0);
});

test("les homonymes ne sont pas confondus", async () => {
  const { corps } = await appeler("/api/personnes/atou-ndiaye--abdou-ndiaye");
  assert.equal(corps.parent.id, "atou-ndiaye");
  assert.equal(corps.nombreEnfants, 0);
});

test("la descendance de Binta Ba est complète", async () => {
  const { corps } = await appeler("/api/familles/binta-ba");
  assert.deepEqual(
    corps.enfants.map((e) => [e.nom, e.nombreEnfants]),
    [["Ib Fall", 0], ["Anna Ndiaye", 1], ["Mareme Ndiaye", 7], ["Rougui Ndiaye", 10]],
  );
  assert.equal(corps.nombreMembres, 24);
  const ngone = await appeler("/api/personnes?q=ngone&generation=4");
  assert.equal(ngone.corps.resultats[0].parent.nom, "Seynabou Lo");
});

test("Dado relie ses deux orthographes, son parent et ses enfants", async () => {
  const { corps } = await appeler("/api/personnes/marieme-ndiaye-dite-dado");
  assert.deepEqual(corps.autresNoms, ["Maréme Ndiaye De Dado"]);
  assert.equal(corps.parent.id, "abdou-ndiaye");
  assert.equal(corps.enfants.length, 10);
  assert.equal(corps.freresEtSoeurs.length, 8);
});

test("pagination et génération", async () => {
  const p1 = await appeler("/api/personnes?limite=10");
  const p2 = await appeler("/api/personnes?limite=10&page=2");
  assert.equal(new Set([...ids(p1.corps), ...ids(p2.corps)]).size, 20);
  const g1 = await appeler("/api/personnes?generation=1");
  assert.equal(g1.corps.total, familles.length);
});

test("les erreurs sont en JSON avec le bon statut", async () => {
  for (const [chemin, statut] of [
    ["/api/familles/inconnue", 404],
    ["/api/familles/inconnue/membres", 404],
    ["/api/personnes/inconnue", 404],
    ["/api/nimporte", 404],
    ["/api/familles/binta-ba/membres/x", 404],
    ["/api/recherche", 400],
    ["/api/recherche?q=%20", 400],
    ["/api/personnes?page=0", 400],
    ["/api/personnes?limite=201", 400],
    ["/api/personnes?generation=abc", 400],
    ["/api/personnes?exact=oui", 400],
    [`/api/personnes?q=${"a".repeat(101)}`, 400],
    ["/api/familles/%E0%A4%A", 404],
  ]) {
    const r = await appeler(chemin);
    assert.equal(r.statut, statut, chemin);
    assert.ok(r.corps.erreur.message, chemin);
  }
  const post = await appeler("/api/familles", { method: "POST" });
  assert.equal(post.statut, 405);
  assert.equal(post.enTetes.get("Allow"), "GET, HEAD, OPTIONS");
});

test("une sous-famille sans parent dans les données est refusée", () => {
  assert.throws(
    () => construire(familles, [{ sousParent: "Inconnu", sousFils: [] }]),
    /sans parent/,
  );
});

test("le worker sépare l'API et le site", async () => {
  const env = { ASSETS: { fetch: () => new Response("site") } };
  const lire = async (c) => (await worker.fetch(new Request(`http://test${c}`), env)).text();
  assert.equal(await lire("/"), "site");
  assert.equal(await lire("/apiculture"), "site");
  assert.ok(JSON.parse(await lire("/api")).routes);
});
