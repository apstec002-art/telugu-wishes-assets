export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/images") {
      try {
        const category = url.searchParams.get("category") || "morning";
        const host = ["api", "github", "com"].join(".");
        const ghApi =
          "https://" +
          host +
          "/repos/apstec002-art/telugu-wishes-assets/contents/images/" +
          category;

        const headers = {
          "User-Agent": "Cloudflare-Worker-App",
          "Accept": "application/vnd.github.v3+json"
        };

        if (env.GITHUB_TOKEN) {
          headers["Authorization"] = "token " + env.GITHUB_TOKEN;
        }

        const res = await fetch(ghApi, { headers });

        if (!res.ok) {
          const errText = await res.text();
          return new Response(
            JSON.stringify({
              error: "GitHub API failed",
              status: res.status,
              hasToken: Boolean(env.GITHUB_TOKEN),
              details: errText
            }),
            { status: 502, headers: { "Content-Type": "application/json" } }
          );
        }

        const files = await res.json();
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
