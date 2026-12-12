# JUTSYL PDF storage: Cloudflare R2 setup

This guide keeps PDF binaries out of Git and stores them in Cloudflare R2. The website and Android app can share the same HTTPS PDF URLs.

## 1. Create the bucket

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Open **R2 Object Storage** and create a bucket named `jutsyl-pdfs` (or another globally unique name if prompted).
3. Use the **Standard** storage class for frequently accessed course resources.
4. Upload a small test PDF first. Use predictable object keys, for example:
   - `pyq/semester-1/engineering-mathematics-2024.pdf`
   - `pyq/semester-1/engineering-chemistry-2024.pdf`
   - `books/engineering-mechanics.pdf`

Do not put API tokens, account secrets, or private student data in the bucket.

## 2. Enable public read access for public academic PDFs

For a simple development test, open the bucket's **Settings → Public access → Public Development URL** and enable it. Confirm public access as requested by Cloudflare. Copy the generated base URL.

Cloudflare documents the `r2.dev` URL as intended for development and says it is rate-limited. For a production deployment, connect a domain you control under **Settings → Custom Domains** (for example, `pdfs.yourdomain.example`). A custom domain requires control of that domain and DNS. See [Cloudflare public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).

Only make files public if they are intended for public distribution. Public bucket URLs are accessible to anyone who has the URL; they are not a login or paywall.

## 3. Test a single object

After uploading a test PDF, open its object URL in a private/incognito browser window. Confirm the PDF loads without a login. Copy the base URL only; do not send API credentials or secret access keys.

A public object URL typically has this shape:

```text
https://<your-public-bucket-host>/pyq/semester-1/engineering-mathematics-2024.pdf
```

The exact host is assigned by Cloudflare or your custom domain. Do not use a guessed URL.

## 4. Connect the React website

Once the public base URL exists, configure the Vite app with an environment variable named `VITE_PDF_BASE_URL`. For local development, create `web/.env.local` (do not commit secrets):

```text
VITE_PDF_BASE_URL=https://<your-actual-public-bucket-host>
```

This is a public URL, not a secret. Do not put R2 access keys in a `VITE_*` variable; Vite exposes those values to browser users.

Use an explicit resource-to-object-key manifest rather than guessing filenames from titles. For example:

```ts
const pdfObjects: Record<string, string> = {
  "btech-1-sem-engineering-mathematics-1-bsm01-2024":
    "pyq/semester-1/engineering-mathematics-2024.pdf",
};
const base = import.meta.env.VITE_PDF_BASE_URL?.replace(/\/$/, "");
const pdfUrl = base && pdfObjects[resource.id]
  ? `${base}/${pdfObjects[resource.id]}`
  : undefined;
```

Only show an **Open PDF** action when the resource has a mapped object key and the URL has been tested. Use an embedded PDF view for desktop/mobile browsers or a dedicated PDF viewer component; retain a clear open-in-new-tab fallback.

## 5. Connect the Android app

Use the same object URL for a resource. For Android, open the HTTPS URL in a PDF-capable viewer or download the PDF to app cache and render it with a PDF viewer library. Do not embed R2 secret keys in the APK. If the app uses a WebView, test PDF handling on real devices because Android WebView does not reliably render raw PDF files natively across all versions; a dedicated PDF renderer or a browser/custom-tab fallback is safer.

## 6. Cost notes

Cloudflare's current R2 pricing page lists a free monthly allocation of 10 GB-month of Standard storage, 1 million Class A operations, 10 million Class B operations, and free internet egress. Usage beyond the free allocation is billed. Review [current R2 pricing](https://developers.cloudflare.com/r2/pricing/) before uploading a large collection.

## 7. Deployment checklist

- [ ] Create bucket and upload one test PDF.
- [ ] Enable public read only for PDFs intended to be public.
- [ ] Copy the real public base URL.
- [ ] Test the object URL in an incognito browser.
- [ ] Add explicit object keys to the JUTSYL resource manifest.
- [ ] Configure the production base URL in the website deployment environment.
- [ ] Connect Android resources to the same HTTPS URLs.
- [ ] Verify every file opens and is attributed appropriately.

**Important:** Creating the bucket alone does not upload the PDFs or connect them to the app. The app integration should be considered complete only after real object URLs have been configured and tested.
