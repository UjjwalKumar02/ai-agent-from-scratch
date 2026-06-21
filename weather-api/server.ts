import http from "http";

const PORT = 3000;

const server = http.createServer((req, res) => {
  const url = req.url;

  if (!url) {
    res.writeHead(400, {
      "Content-Type": "application/json",
    });
    return res.end(JSON.stringify({ error: "Invalid request" }));
  }

  // GET "/city/:city-name"
  const match = url.match(/^\/city\/([^/]+)$/);
  if (req.method === "GET" && match) {
    const city = decodeURIComponent(match[1] ?? "");

    res.writeHead(200, {
      "Content-Type": "application/json",
    });

    return res.end(
      JSON.stringify({
        city,
        temperature: Math.floor(Math.random() * 100),
        units: "Celsius",
      }),
    );
  }

  // For other routes
  res.writeHead(404, {
    "Content-Type": "application/json",
  });
  res.end(
    JSON.stringify({
      error: "Route not found",
    }),
  );
});

server.listen(PORT, () => {
  console.log(`Weather api is running on ${PORT}`);
});
