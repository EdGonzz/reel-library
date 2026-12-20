import { getDetailsMovieResult } from "@/services/getDetailsMovie";
import type { DetailsMovie } from "@/types/apiDetailsMovies";
import type { APIRoute } from "astro";

export const prerender = false;

const MOVIE_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
// Malformed IDs (e.g. crawler/bot probes) can never become valid, so cache longer at the edge.
const INVALID_ID_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400";
// Confirmed TMDB 404s use a shorter TTL in case a movie entry is later added.
const NOT_FOUND_CACHE_CONTROL = "public, max-age=600, s-maxage=3600";

export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? "";

  if (!/^\d+$/.test(id)) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": INVALID_ID_CACHE_CONTROL },
    });
  }

  const result = await getDetailsMovieResult<DetailsMovie>(id);
  if (!result.ok) {
    if (result.reason === "not_found") {
      return new Response(null, {
        status: 404,
        headers: { "Cache-Control": NOT_FOUND_CACHE_CONTROL },
      });
    }

    return new Response(
      JSON.stringify({ error: "Upstream service unavailable" }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const data = result.data;
  if (!data || typeof data.id !== "number") {
    return new Response(
      JSON.stringify({ error: "Invalid upstream response" }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": MOVIE_CACHE_CONTROL,
    },
  });
};
