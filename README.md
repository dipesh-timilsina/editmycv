# EditMyCV

Browser-only CV editor hosted on GitHub and Vercel.

## Features
- Import DOCX and render the Word document using docx-preview.
- Edit text directly in rendered paragraphs and export an updated DOCX.
- Import selectable-text PDFs, keep the original page artwork, and edit text fragments with positioned overlays.
- Export edited PDFs.
- No EditMyCV backend or API key.

## Deploy
Import this repository into Vercel, select Other, leave the build command empty and set output directory to the repository root.

## Fidelity and limitations
- DOCX export edits text in the original Word XML, preserving document-level structure, paragraph properties, numbering and most existing styles. If a paragraph contains several differently formatted text runs, edited text is placed in the first run's formatting. Review complex paragraphs, headers, footers and embedded objects in Word.
- PDF export covers changed text with a white rectangle and draws replacement text over the original page. This is best for plain backgrounds; complex backgrounds, unusual fonts, and long replacements may need manual review.
- Scanned PDFs are not OCR processed.
- PDF.js may split a visual line into multiple editable fragments.
- DOCX-to-PDF export is not included. Export DOCX and use Word or LibreOffice to save as PDF.
- CDN libraries require internet access.

## Privacy
Files are processed in the browser and are not sent to an EditMyCV server.