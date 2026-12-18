import { createClient } from "@supabase/supabase-js";

export type FakeReply = {
  status?: number;
  body?: unknown;
  /** Total rows matching the filter, sent back the way PostgREST does (`Content-Range`). */
  count?: number;
};

export type FakeRequest = { method: string; table: string; params: URLSearchParams };

/**
 * A real Supabase client whose network layer is replaced, so tests can assert
 * the exact PostgREST request (filters, order, limit/offset) each query sends.
 */
export function createFakeSupabase(reply: (request: FakeRequest) => FakeReply) {
  const requests: FakeRequest[] = [];

  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const request = {
      method: init?.method ?? "GET",
      table: url.pathname.split("/").pop()!,
      params: url.searchParams,
    };
    requests.push(request);

    const { status = 200, body = [], count } = reply(request);
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (count !== undefined) headers["content-range"] = `*/${count}`;

    return new Response(request.method === "HEAD" ? null : JSON.stringify(body), { status, headers });
  };

  const client = createClient("http://supabase.test", "test-anon-key", {
    auth: { persistSession: false },
    global: { fetch },
  });

  return { client, requests };
}
