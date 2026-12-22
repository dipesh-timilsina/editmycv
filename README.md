# CreateMyCV

Browser-based CV builder with professional templates, separate section editing, whole-document editing, drag-and-drop section ordering, live A4 preview, and PDF/DOCX export.

## Features
- Professional templates: ATS Classic, Modern Two-Column, Minimalist, Corporate, Creative, Classic CV, and Photo CV.
- Edit every section independently, or switch to whole-CV mode to edit the complete document in one text editor.
- Add, remove, rename, and reorder sections by dragging cards or using arrow controls.
- Add bullet lines and edit paragraphs.
- Photo CV template supports an optional passport-proportion image upload, cropped for the preview and PDF.
- Customize font family, font sizes, text/accent colors, alignment, and line spacing.
- Live A4 preview with zoom.
- PDF export through the browser print dialog (choose Save as PDF).
- Editable DOCX export.
- Draft autosave in browser local storage.

## Deploy
Import this repository into Vercel. Choose the Other framework preset, leave the build command empty, and use the repository root as the output directory. No backend or environment variables are required.

## Notes
- The starter document is a fictional sample CV. Existing saved drafts are retained where possible; the previous prefilled Dipesh sample is migrated to the fictional sample.
- CV content and photo data are stored locally in the browser and are not sent to an CreateMyCV server.
- PDF export uses the browser print engine. Enable background graphics in the print dialog if you want template backgrounds.
- DOCX export creates a clean editable document from CV content and core typography settings. The passport photo and exact visual template styling are currently preview/PDF features and are not embedded in DOCX.
- DOCX export requires the docx library CDN, so an internet connection is needed.
- Review exported files before sending them to employers.
