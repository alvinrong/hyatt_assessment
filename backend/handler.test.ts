/**
 * Lightweight smoke test for the Lambda handler using only Node's built-in
 * `assert` module — run with `npm run test:backend` (no test framework needed).
 */
import assert from "node:assert/strict";
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { handler } from "./handler";
import { TICKETS } from "../shared/fixtures";

function makeEvent(search?: string): APIGatewayProxyEventV2 {
  return {
    queryStringParameters: search === undefined ? undefined : { search },
  } as unknown as APIGatewayProxyEventV2;
}

async function invoke(search?: string) {
  const res = await handler(makeEvent(search));
  // APIGatewayProxyResultV2 can be a string or an object; we always return an object.
  assert.ok(typeof res === "object" && res !== null, "expected structured result");
  const result = res as { statusCode: number; body: string };
  return {
    statusCode: result.statusCode,
    payload: JSON.parse(result.body) as {
      data: typeof TICKETS;
      meta: { total: number; search: string | null };
    },
  };
}

let passed = 0;
async function test(name: string, fn: () => Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

async function run() {
  console.log("handler GET /tickets");

  await test("returns all tickets with no search param", async () => {
    const { statusCode, payload } = await invoke();
    assert.equal(statusCode, 200);
    assert.equal(payload.data.length, TICKETS.length);
    assert.equal(payload.meta.search, null);
  });

  await test("filters by subject (case-insensitive)", async () => {
    const { payload } = await invoke("password");
    assert.ok(payload.data.length >= 1);
    assert.ok(
      payload.data.every((t) =>
        `${t.subject} ${t.requester}`.toLowerCase().includes("password"),
      ),
    );
  });

  await test("filters by requester", async () => {
    const { payload } = await invoke("Marcus Lee");
    assert.ok(payload.data.length >= 2);
    assert.ok(payload.data.every((t) => t.requester === "Marcus Lee"));
  });

  await test("trims whitespace and treats blank as no filter", async () => {
    const { payload } = await invoke("   ");
    assert.equal(payload.data.length, TICKETS.length);
    assert.equal(payload.meta.search, null);
  });

  await test("returns empty array for no matches", async () => {
    const { payload } = await invoke("zzz-no-match-zzz");
    assert.equal(payload.data.length, 0);
    assert.equal(payload.meta.total, 0);
  });

  console.log(`\n${passed} passed`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
