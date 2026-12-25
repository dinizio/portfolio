import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = (error, _request, context) => {
  try {
    const digest = error && typeof error === "object" && "digest" in error ? error.digest : undefined;
    // Use the framework's route template, never the request URL, headers or error text.
    console.error(JSON.stringify({
      event: "portfolio.request_error",
      route: context.routePath,
      type: context.routeType,
      digest: typeof digest === "string" && /^\d{1,10}$/.test(digest) ? digest : undefined,
    }));
  } catch {
    // A failing diagnostic sink must not mask the original request failure.
  }
};
