# #087 — Snake Mail Merge (Intermediate)

Mail-merge tool: one letter template + a recipient list becomes many personalised letters. (Project name kept exactly as specified.)

## Features
- Template with `{placeholder}` fields, auto-detected and shown as clickable insert chips.
- Recipient list as pasted CSV (header row = field names), with quoted-value support for commas inside fields.
- Validation: short template, malformed CSV, duplicate/invalid headers, wrong field counts, template fields missing from the CSV, and empty values for used fields — all with clear errors.
- Parsed recipient table, letter-by-letter preview with previous/next, download one letter or all letters as `.txt`, copy to clipboard.
- Draft (template + CSV) saved in `localStorage`.

## Run
Open `index.html` directly in a browser (`file://` works). No server or internet needed.

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript (hand-written CSV parser), inline SVG logo, `localStorage`. No CDN, external assets, or APIs.

## Honest limits
- **Local only (labelled in the UI):** nothing is emailed or uploaded; "merge" produces text files/previews only.
- The prefilled recipients are labelled sample data.
- CSV dialect is simple comma/quote handling; very exotic spreadsheets may need cleanup first.

Built by MITHAIGHAR TOUFIQ
