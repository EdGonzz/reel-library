import { getDetailsMovie } from "@/services/getDetailsMovie";
import type { APIRoute } from "astro";

export const prerender = false;

const MOVIE_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
const NOT_FOUND_CACHE_CONTROL = "public, max-age=600, s-maxage=3600";

export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? "";

  if (!/^\d+$/.test(id)) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    });
  }

  const data = await getDetailsMovie(id);
  if (!data || Array.isArray(data) || typeof data.id !== "number") {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": NOT_FOUND_CACHE_CONTROL },
    });
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": MOVIE_CACHE_CONTROL,
    },
  });
};
