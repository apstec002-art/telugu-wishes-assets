export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/images") {
      try {
        const category = url.searchParams.get("category") || "morning";
        const apiHost = "https://" + "https://github.com";
        const apiPath = "/repos/apstec002-art/telugu-wishes-assets/contents/images/" + category;
        const ghApi = apiHost + apiPath;

        const res = await fetch(ghApi, {
          headers: {
            "User-Agent": "Cloudflare-Worker",
            "Accept": "application/vnd.github.v3+json"
          },
          cf: { cacheTtl: 300, cacheEverything: true }
        });

        if (!res.ok) {
          return new Response(
            JSON.stringify({ error: "GitHub API failed", status: res.status }),
            { status: 502, headers: { "Content-Type": "application/json" } }
          );
        }

        const files = await res.json();
        if (!Array.isArray(files)) {
          return new Response("[]", {
            headers: { "Content-Type": "application/json" }
          });
        }

        const imageUrls = files
          .filter(
            (f) =>
              f.name &&
              (f.name.endsWith(".webp") ||
                f.name.endsWith(".png") ||
                f.name.endsWith(".jpg"))
          )
          .map((f) => url.origin + "/images/" + category + "/" + f.name);

        return new Response(JSON.stringify(imageUrls), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ error: err.message }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
