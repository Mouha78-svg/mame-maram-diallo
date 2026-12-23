import { estRouteApi, traiterRequete } from "./handler.js";

// Point d'entrée Cloudflare : l'API répond sur /api, le site sur le reste.
export default {
  fetch(request, env) {
    return estRouteApi(new URL(request.url).pathname)
      ? traiterRequete(request)
      : env.ASSETS.fetch(request);
  },
};
