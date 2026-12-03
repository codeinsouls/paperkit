# Paperkit PDF tools

A free, browser-first PDF utility website built with React, Vite, and `pdf-lib`. PDF processing happens locally in the user's browser; files are not uploaded to an application server.

## PDF toolbox

The menu follows the seven groups in the reference: Organize PDF, Optimize PDF, Convert to PDF, Convert from PDF, Edit PDF, PDF Security, and PDF Intelligence.

The menu lists 35 tools: 33 are available now and two PDF Intelligence tools are marked Planned. AI-assisted summarization and improved translation are not currently available; they are reserved for a future release. Available tools use free libraries and browser capabilities; there are no paid APIs or file-processing servers.

**Important limitations:** compression first resaves the PDF with object streams and uses a lossy image-only fallback only if it is smaller; if neither reduces the file, the original is returned. OCR adds a searchable text layer but accuracy varies and downloads its worker and English data from jsDelivr; Office conversions extract text only and do not preserve layout, images, charts, or spreadsheet structure; PDF-to-Excel exports text lines rather than inferring tables; PDF/A readiness is a metadata report, not a conversion or compliance certificate; form filling supports text, choice, and checkbox fields; redaction only finds selectable text and flattens every page to images. PDF-to-Word and PDF-to-PowerPoint exports are editable text, not faithful page-layout conversions.

The signature-image tool places an image and is not a certificate-based digital signature. Compare checks selectable text, not visual layout. Repair is best-effort resaving, not a guarantee of recovering damaged files. Crop applies the same margin to all pages. Review all generated files before relying on them.

## Google search indexing

The site publishes `robots.txt` and `sitemap.xml` at its root, with canonical URLs and page metadata for the live Vercel domain. To ask Google to crawl it:

1. Add `https://paperkit-amber.vercel.app/` as a URL-prefix property in [Google Search Console](https://search.google.com/search-console/).
2. Verify ownership using the HTML-tag or HTML-file method offered by Search Console.
3. In Search Console, submit `https://paperkit-amber.vercel.app/sitemap.xml` and use URL Inspection to request indexing of the homepage.
4. Add useful, original guidance and examples for visitors over time. Technical setup does not guarantee indexing or rankings, and thin or repetitive pages are unlikely to help.

If the site moves to a custom domain, update the canonical URLs, sitemap, robots sitemap reference, and structured data in `index.html` before deployment.

## AdSense readiness

AdSense ads are not installed yet. This project cannot guarantee acceptance: Google reviews the live site, its content, traffic, ownership, account details, and ad implementation. The site currently identifies **Paperkit** as a product name operated by an individual in India; use your accurate legal identity and account details when applying, and do not present this brand as a registered company.

Before applying or enabling ads:

1. Publish on a site/domain you control and complete Google's ownership and site review steps.
2. Keep the About, Contact, Privacy, and Terms pages accurate and reachable from the footer. Update the privacy notice if hosting, fonts, analytics, or advertising changes.
3. If you enable AdSense, disclose Google's and any other ad vendors' cookie/personalized-ad practices and opt-out choices. For users in the EEA, UK, and Switzerland, configure a Google-certified consent management platform and the consent choices required by Google's current rules before serving applicable ads.
4. Add the exact `ads.txt` line from your AdSense account at the site root after Google gives you a publisher ID. Do not publish a made-up ID. Google describes `ads.txt` as recommended, not mandatory.
5. Keep ads clearly distinguishable from tools, navigation, and download controls. Do not place ads in pop-ups or encourage clicks. Never click your own ads, buy artificial traffic, or use automated traffic sources.
6. Review Google's current content and publisher policies regularly. Do not publish or promote prohibited content or use the tools to create deceptive or forged documents.

The tools do not upload, publish, or host user PDFs. Do not add advertising to a tool dialog or position it so users could mistake an ad for a processing or download control.

Official references (policies can change):

- [AdSense Program policies](https://support.google.com/adsense/answer/48182)
- [Google Publisher Policies](https://support.google.com/adsense/answer/10502938)
- [Required privacy-policy disclosures](https://support.google.com/adsense/answer/1348695)
- [Consent Management Platform guidance](https://support.google.com/adsense/answer/7670013)
- [Ads.txt guide](https://support.google.com/adsense/answer/12171612)

## Run locally

Install Node.js 20 or newer, then run:

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Deploy for free on Vercel

1. Create an empty GitHub repository, then from this project directory run the following, replacing the remote URL with your repository:

   ```bash
   git init
   git add .
   git commit -m "Initial Paperkit PDF tools"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

2. Sign in at [vercel.com](https://vercel.com) and choose **Add New → Project**.
3. Import the GitHub repository. Vercel detects Vite automatically; use `npm run build` as the build command and `dist` as the output directory.
4. Select **Deploy**. Future pushes to `main` will trigger new deployments.

Alternatively, run `npx vercel` from the project directory to deploy a preview, then `npx vercel --prod` to deploy to production. Follow the prompts to link the project. The free Hobby plan is intended for personal, non-commercial use; check Vercel's current plan terms before publishing a commercial service.

## Notes

- Split PDF and PDF to PNG produce multiple downloads. Some browsers may ask before allowing multiple downloads.
- Browser memory limits apply to very large files. Encrypted PDFs and unsupported/corrupted documents may fail to process.
- The Google Fonts import is optional; the site falls back to system sans-serif fonts if the font service is unavailable.
