/**
 * Minimal local HTTP server that wraps the Lambda handler, so you can exercise
 * the *real* API path (not the in-browser mock) during development:
 *
 *   npm run dev:api          # starts http://localhost:8787
 *   VITE_API_URL=http://localhost:8787 npm run dev
 *
 * This is a dev convenience only — in production API Gateway / a Function URL
 * invokes the same `handler` directly, so no server code like this is deployed.
 */
import { createServer } from "node:http";
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { handler } from "./handler";

const PORT = Number(process.env.PORT ?? 8787);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method !== "GET" || url.pathname !== "/tickets") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Not found" }));
    return;
  }

  const search = url.searchParams.get("search");
  const event = {
    queryStringParameters: search === null ? undefined : { search },
  } as unknown as APIGatewayProxyEventV2;

  const result = await handler(event);
  const { statusCode = 200, headers = {}, body = "" } = result as {
    statusCode?: number;
    headers?: Record<string, string>;
    body?: string;
  };

  res.writeHead(statusCode, headers);
  res.end(body);
});

server.listen(PORT, () => {
  console.log(`Tickets API listening on http://localhost:${PORT}/tickets`);
});
