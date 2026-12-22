# EditMyCV

EditMyCV is a browser-based CV builder with professional templates, structured editable sections, live A4 preview, and PDF/DOCX export.

## Features
- Start with a ready-made CV and choose from ATS Classic, Modern Two-Column, Minimalist, Corporate, Creative, or the classic single-column style based on the owner's existing CV.
- Edit your name, headline, contact details, and section content.
- Add, remove, rename, and reorder sections.
- Add bullet lines and edit paragraphs.
- Customize font family, body and name sizes, text and accent colors, line spacing, and alignment.
- Preview changes live in an A4 document view and adjust zoom.
- Export PDF through the browser print dialog (choose Save as PDF).
- Export an editable DOCX document.
- Automatically save the current draft in browser local storage.

## Deploy
Import this repository into Vercel. Choose the Other framework preset, leave the build command empty, and use the repository root as the output directory. No backend or environment variables are required.

## Notes
- EditMyCV is a client-side app. CV content stays in the user's browser local storage; it is not uploaded to an EditMyCV server.
- DOCX export uses the selected content and core typography settings. It is a clean generated document, not a byte-for-byte copy of the browser preview.
- PDF export uses the browser's print engine. In the print dialog, choose Save as PDF and enable background graphics if you want template accent backgrounds.
- The DOCX export library is loaded from a CDN, so an internet connection is needed for that feature.
- This is an initial rebuild. Review exported documents before sending them to employers.
