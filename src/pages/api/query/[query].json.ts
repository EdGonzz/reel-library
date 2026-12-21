import { getMoviesByQuery } from "@/services/getMovieByQuery";
import type { APIRoute } from "astro";

export const prerender = false;

const SEARCH_CACHE_CONTROL =
  "public, max-age=1800, s-maxage=21600, stale-while-revalidate=86400";
const INVALID_QUERY_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400";

function extractQueryParam(request: Request, fallback: string): string | null {
  try {
    const pathname = new URL(request.url).pathname;
    const prefix = "/api/query/";
    const suffix = ".json";

    if (pathname.startsWith(prefix) && pathname.endsWith(suffix)) {
      const encoded = pathname.slice(prefix.length, -suffix.length);
      return decodeURIComponent(encoded);
    }
  } catch (error) {
    if (error instanceof URIError) {
      return null;
    }
  }

  return fallback;
}

export const GET: APIRoute = async ({ params, request }) => {
  const rawQuery = extractQueryParam(request, params.query ?? "");
  const query = rawQuery !== null ? rawQuery.trim() : "";

  if (!query || query.length > 100) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": INVALID_QUERY_CACHE_CONTROL },
    });
  }

  const data = await getMoviesByQuery(query);
  if (!data || Array.isArray(data)) {
    return new Response(JSON.stringify({ results: [] }), {
      status: 502,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": SEARCH_CACHE_CONTROL,
    },
  });
};
