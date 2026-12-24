// Sends www.clusterblock.app to clusterblock.app, so each browser keeps one set of high scores.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.clusterblock.app') {
      url.hostname = 'clusterblock.app';
      return Response.redirect(url.href, 302);
    }
    return env.ASSETS.fetch(request);
  },
};
