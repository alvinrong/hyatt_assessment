import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { TICKETS } from "../shared/fixtures";
import { searchTickets } from "../shared/search";

/**
 * AWS Lambda handler for: GET /tickets?search=<term>
 *
 * - Returns the ticket collection as JSON.
 * - Supports an optional `search` query parameter that filters tickets by Subject or Requester (case-insensitive).
 * - Data is served from an in-memory fixture for this exercise.
 *   See the README for how this would be backed by Amazon DocumentDB in production.
 *
 * Wired for an HTTP API (API Gateway v2 / Lambda Function URL) payload, which is the common modern setup. 
 * The logic is transport-agnostic and easy to adapt to a REST API (v1) event if needed.
 */

export const handler = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const corsHeaders = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const rawSearch = event.queryStringParameters?.search;
    const search = typeof rawSearch === "string" ? rawSearch : undefined;

    const tickets = searchTickets(TICKETS, search);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        data: tickets,
        meta: {
          total: tickets.length,
          search: search?.trim() || null,
        },
      }),
    };
  } catch (error) {
    console.error("Failed to handle GET /tickets", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
