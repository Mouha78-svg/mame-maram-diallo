import { estRouteApi, traiterRequete } from "./handler.js";

// Sert la même API en local avec `npm run dev` et `npm run preview`.
async function middleware(req, res, next) {
  try {
    const url = new URL(req.originalUrl ?? req.url, "http://localhost");
    if (!estRouteApi(url.pathname)) return next();
    const reponse = traiterRequete(new Request(url, { method: req.method }));
    res.statusCode = reponse.status;
    reponse.headers.forEach((valeur, nom) => res.setHeader(nom, valeur));
    res.end(await reponse.text());
  } catch (erreur) {
    next(erreur);
  }
}

export const apiLocale = () => ({
  name: "api-genealogie",
  configureServer(server) {
    server.middlewares.use(middleware);
  },
  configurePreviewServer(server) {
    server.middlewares.use(middleware);
  },
});
