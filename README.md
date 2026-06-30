# Web2PDF

Web2PDF is a powerful Chrome extension that allows you to seamlessly convert any web page to a high-quality, single-page PDF document. 

## Features

- **Single-Page PDF Capture**: Instantly convert any web page into a beautifully formatted, continuous PDF without awkward page breaks.
- **Preview Studio**: Preview the generated PDF before saving it.
- **Download as HTML**: Download the current page directly as an HTML file from the Preview Studio.
- **Desktop Emulation**: Forces responsive mobile sites to render in full desktop layout for better PDF generation.

## How to Install (Developer Mode)

Since this extension is not yet available on the Chrome Web Store, you can easily install it locally using Chrome's Developer Mode.

1. **Download the code:** Clone this repository to a new folder on your computer.
2. **Open Extensions in Chrome:**
   - Click the three dots (menu) in the top-right corner of Google Chrome.
   - Go to **Extensions** > **Manage Extensions**.
   - Alternatively, type `chrome://extensions/` directly into your address bar and press Enter.
3. **Enable Developer Mode:** Turn on the **Developer mode** toggle switch in the top-right corner of the Extensions page.
4. **Load the Extension:**
   - Click the **Load unpacked** button that appears in the top-left.
   - Select the folder where you extracted the Web2PDF files (the folder containing the `manifest.json` file).
5. **Pin the Extension:** Click the puzzle piece icon next to your profile picture in Chrome and click the pin icon next to Web2PDF to keep it accessible in your toolbar.

## Usage

- **To save a page as a PDF:** Navigate to the page you want to capture, click the Web2PDF icon in your toolbar, and click **Open Preview Studio**. From there, you can preview the PDF and save it.
- **To download the current page as HTML:** Open the Preview Studio and click **Download HTML**.

## Permissions Used

- `activeTab`: To access the URL of the current tab for PDF generation.
- `debugger`: To interact with the Chrome DevTools Protocol to measure the page and generate the PDF without page breaks.
- `downloads`: To save the generated PDF and HTML files to your computer.

## License

MIT License
