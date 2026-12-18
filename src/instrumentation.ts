/**
 * Logs as JSON (logs.ts), tracing and error reports for the site's server, started once per process by Next.
 *
 * Traces: OpenTelemetry to OTEL_EXPORTER_OTLP_ENDPOINT (the data plane's collector); each call to
 * the API carries a traceparent, so the trace continues through the edge and the service.
 *
 * Error reports: Sentry, only with SENTRY_DSN. Events carry the error's type and stack and the
 * route, never the message, query string, cookies or headers.
 */
import { registerOTel } from "@vercel/otel";
import * as Sentry from "@sentry/nextjs";
import { COMPONENT } from "./component";
import { reportEveryMinute } from "./events";
import { jsonLogs } from "./logs";

export function register(): void {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.NODE_ENV === "production") jsonLogs();
    reportEveryMinute();
  }
  registerOTel({ serviceName: process.env.OTEL_SERVICE_NAME ?? COMPONENT });
  if (process.env.SENTRY_DSN && process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.SENTRY_ENVIRONMENT,
      initialScope: { tags: { component: COMPONENT } },
      beforeSend(event) {
        for (const e of event.exception?.values ?? []) e.value = undefined;
        event.message = undefined;
        if (event.request)
          event.request = { method: event.request.method, url: event.request.url?.split("?")[0] };
        return event;
      },
    });
  }
}

export const onRequestError = Sentry.captureRequestError;
