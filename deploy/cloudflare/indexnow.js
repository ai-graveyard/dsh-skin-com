export default {
  fetch(request, env) {
    const url = new URL(request.url);
    const key = env.INDEXNOW_KEY;

    if (
      key &&
      url.hostname === "dshskin.com" &&
      url.pathname === `/${key}.txt` &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      return new Response(request.method === "HEAD" ? null : key, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
