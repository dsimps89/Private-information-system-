# Private Information | Independent guide

An English-language preparation tool based on the supplied CAO-507.1 (May 2015). Confirm the current accepted template, distribution rights, legal text, privacy requirements and signing procedure with the receiving court before public use. The terms govern this independent tool only. This package does not include Ontario authorization, court credentials or access to case files.

## Publish a draft-only copy

1. Extract the ZIP. For a local preview, open index.html in a modern browser. No build or installation is needed.
2. In a dedicated GitHub repository, upload the extracted files together at the root of the main branch. Make sure index.html is at the root. Never upload completed applications, IDs, secrets or evidence.
3. In Settings → Pages, select Deploy from a branch, main and /(root), then Save. Open the published HTTPS URL when ready. See [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Leave integration.js disabled and the connect-src policy unchanged on GitHub. Verify with fictional data. Check consent, back/edit, PDF download, clearing and mobile layout. Only static files should load.

The app keeps entries in memory. Hosting services can see ordinary page requests. Browser history, autofill, extensions and downloaded files are outside the app’s control. Use a trusted device. No trackers, remote scripts or external font requests are needed. External links open separate sites.

## Add to a portal

Copy the complete folder to an approved static route such as /private-information/. Keep file names and relative paths intact. Link the route from a service card or use the iframe below. Open portal-example.html to test embedding. The frame isolates the styles and does not exchange form data with the parent via messages.

```html
<a href="/private-information/">Prepare a Private Information</a>
<iframe title="Private Information application guide"
        src="/private-information/index.html" referrerpolicy="no-referrer"
        style="width:100%;height:90vh;border:0;display:block"></iframe>
```

Use a trusted host under the operator’s control for production. Restrict framing via a server Content-Security-Policy frame-ancestors directive to approved origins and permit that frame in the parent’s frame-src policy. Avoid session replay and third-party scripts. The independent status stays visible. The official portal handles accounts, identity proof, payments, searches and announcements. No portal session, case number or ID is requested here.

## Optional delivery adapter for the receiving team

This is a proposed interface tested with a simulated response. It is not a published Ontario API. GitHub Pages cannot run the receiver. Enable only on an approved HTTPS host with a matching backend, after confirming it may receive unsigned applications. If signatures, different form revisions or other files are required, adapt the flow before enabling.

1. Implement POST /api/private-information on the same origin or adapt transmit() to an approved server gateway. Keep authentication secrets on the server. Enforce authentication, authorization, request origin and CSRF protections, rate limits, allowed court codes, PDF type and size, malware checks, deduplication and secure retention. Avoid logging personal data. Review accessibility, language, privacy and security with the operator.
2. The browser sends multipart/form-data with application (unsigned five-page PDF) and court (code), session credentials, X-Requested-With and Idempotency-Key. Require an explicit user confirmation. Acknowledge durable receipt with HTTP 2xx and JSON such as `{"status":"received","receipt":"TEST-123"}`. Receipt identifiers must contain 1–100 ASCII letters, digits, dots, underscores or hyphens. A receipt proves delivery only. On ambiguous failure check the receiving system before resending.
3. Change connect-src 'none' to connect-src 'self' in index.html on the authorized host only. In integration.js replace the delivery object with enabled set to true, courts set to an approved list of objects with code and name strings, and notice set to approved privacy wording covering recipient, purpose, disclosure, retention and contact details. All three are required. Update the independent service text if the operator changes.
4. In staging, test cancellation, successful receipt, timeout, duplicate prevention, rejection and expired sessions with synthetic data before any real use. The interface locks sending after one attempt per page load. The server must handle duplicates across reloads.

## Form notes

- original.pdf is the supplied fillable source. template.js embeds the same five pages with static printing fields, corrected phone spacing and statement layout. The application exports a flattened, unsigned draft. Signatures, signing dates and judicial fields remain blank.
- Required markers are guide validation choices. Review unanswered fields and court requirements separately. The form has nine witness rows. Long statements flow to page 3. Excess text and characters unsupported by the PDF font trigger a warning. Use the supplied form or ask the court about additional pages if necessary.
- [Ontario private prosecution guidance](https://www.ontario.ca/page/private-prosecutions) and [Ontario Courts Public Portal](https://courts.ontario.ca/portal/home).
- Bundled pdf-lib 1.17.1, Raleway and Source Sans 3 include their licence files.
