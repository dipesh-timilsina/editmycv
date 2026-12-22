# EditMyCV

A browser-based CV editor built with plain HTML, CSS and JavaScript. Designed for GitHub + Vercel static hosting.

## Features
- Import text-based PDF and DOCX files in the browser.
- Detect common CV section headings and turn content into editable sections.
- Edit section headings and content, reorder sections, and add/remove sections.
- Live preview with Classic and Modern styles.
- Generate a ChatGPT prompt and import the response manually.
- Save multiple CVs in IndexedDB on the current browser/device.
- Export a clean A4 PDF.
- No account, backend, API key or CV upload server.

## Deploy to Vercel
1. Import this GitHub repository into Vercel.
2. Framework preset: **Other**.
3. Build command: leave empty.
4. Output directory: `.`.
5. Deploy.

Every push to the connected GitHub branch triggers a new deployment.

## Important limitations
- PDF import extracts selectable text. Scanned/image-only PDFs are not OCR-processed in this initial version.
- DOCX import extracts text; it does not preserve the original Word layout.
- The editor reconstructs a clean editable document from detected sections. Exact pixel-level preservation of the uploaded PDF/DOCX layout is not guaranteed.
- Local drafts are stored in IndexedDB and do not sync between browsers or devices. Users should download their PDFs and keep their original files.
- PDF.js, Mammoth.js and jsPDF are loaded from public CDNs, so the first app load requires internet access.

## Privacy
The app does not send uploaded CV files or edited content to an EditMyCV backend. The browser downloads third-party libraries from CDNs. The ChatGPT workflow only copies a prompt when the user explicitly clicks the button and opens ChatGPT separately.
