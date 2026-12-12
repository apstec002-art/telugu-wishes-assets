export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Dynamic folder listing endpoint: /api/images?category=morning
    if (url.pathname === "/api/images") {
      const category = url.searchParams.get("category") || "morning";
      const ghApi = `https://github.com{category}`;

      const res = await fetch(ghApi, {
        headers: { "User-Agent": "Cloudflare-Worker" },
        cf: { cacheTtl: 300, cacheEverything: true }
      });

      if (!res.ok) {
        return new Response("[]", {
          headers: { "Content-Type": "application/json" }
        });
      }

      const files = await res.json();
      const imageUrls = files
        .filter(f => f.name.endsWith(".webp") || f.name.endsWith(".png") || f.name.endsWith(".jpg"))
        .map(f => `${url.origin}/images/${category}/${f.name}`);

      return new Response(JSON.stringify(imageUrls), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // Serve all static images normally
    return env.ASSETS.fetch(request);
  }
};
