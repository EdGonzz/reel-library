import { API_TOKEN } from "astro:env/server";
import { PUBLIC_DETAILS_MOVIE } from "astro:env/server";

export type MovieFetchResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; reason: "not_found" | "upstream_error"; status?: number };

export async function getDetailsMovieResult<T = any>(
  movieID: string,
  params?: string
): Promise<MovieFetchResult<T>> {
  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: API_TOKEN ?? "",
    },
  };

  try {
    const response = await fetch(
      `${PUBLIC_DETAILS_MOVIE}${movieID}${params ?? ""}`,
      options
    );

    if (response.status === 404) {
      return { ok: false, reason: "not_found", status: 404 };
    }

    if (!response.ok) {
      let message = response.statusText;
      try {
        const errorData = await response.json();
        if (errorData?.status_message) {
          message = errorData.status_message;
        }
      } catch {
        // Ignore non-JSON error body from upstream.
      }
      console.error(
        `Error fetching data (${response.status}): ${message}`
      );
      return { ok: false, reason: "upstream_error", status: response.status };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch (error) {
    //PENDIENTE AÑADIR UNA FORMA DE MOSTRAR LOS ERRORES
    console.error(error);
    return { ok: false, reason: "upstream_error" };
  }
}

export async function getDetailsMovie(movieID: string, params?: string) {
  const result = await getDetailsMovieResult(movieID, params);
  return result.ok ? result.data : [];
}
