# Portfolio monitoring

## Enable and verify uptime checks

1. In GitHub → Settings → Secrets and variables → Actions → Variables, set the repository variable `SITE_URL` to the canonical public HTTPS origin, without credentials, path, query or fragment. The deployed server's environment is **not** shared with Actions.
2. Enable GitHub Actions failure notifications for the account responsible for the schedule. Run **Portfolio uptime** manually from Actions after merging and confirm success. Check the scheduled run history, too: schedules run on the default branch, can be delayed or disabled after inactivity, and consume runner minutes. Check the existing allowance and keep paid overages disabled.
3. To check locally, set the same `SITE_URL` and run `bun monitoring/uptime.mjs`. For offline tests use `bun test monitoring/monitoring.test.mjs`.

Every half hour the probe requires HTTP 200 without redirects, the author's name and a published post link on the homepage, and the About heading. Update the expected markers if that content changes. Each request has a 10-second timeout and one retry after five seconds. A failed run reports the path and failure category, not the response body. Check DNS/TLS and proxy routing for network errors, then compare the latest deployment and service logs. Rerun after recovery. Actions notifications depend on user settings; this is not continuous paging.

## Server request errors

Next.js calls `src/instrumentation.ts` for server request exceptions. The service's stderr receives a `portfolio.request_error` JSON line with route template, operation type, and numeric Next digest when available. For a systemd service named `portfolio`, inspect recent events with:

```sh
journalctl -u portfolio --since '1 hour ago' --grep 'portfolio.request_error'
```

Use the actual unit name and correlate timestamps and repeated digests with the deployment and protected framework logs. Verify capture in staging by reproducing a known server exception and checking the journal. Restrict access to the journal: Next's own diagnostics are separate from these sanitized events. This records server failures, not browser exceptions or every HTTP error response, and does not send per-exception notifications.
