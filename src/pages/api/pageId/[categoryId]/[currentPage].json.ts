import { getMoviesByCategory } from "@/services/getMoviesByCategory";
import type { APIRoute } from "astro";

export const prerender = false;

const LIST_CACHE_CONTROL =
  "public, max-age=1800, s-maxage=21600, stale-while-revalidate=86400";

export const GET: APIRoute = async ({ params }) => {
  const categoryID = params?.categoryId ?? "";
  const currentPage = params?.currentPage ?? "";
  const parsedPage = Number.parseInt(currentPage, 10);

  if (
    !/^\d+$/.test(categoryID) ||
    !/^\d+$/.test(currentPage) ||
    parsedPage < 1 ||
    parsedPage > 500
  ) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    });
  }

  const data = await getMoviesByCategory(categoryID, `${parsedPage}`);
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
      "Cache-Control": LIST_CACHE_CONTROL,
    },
  });
};
