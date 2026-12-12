# Running the JUTSYL web artifact on Windows

The `jutsyl-web-dist` GitHub Actions artifact contains the compiled production website in a ZIP file.

## Important: extract the ZIP first

Do not open `index.html` directly from the ZIP/RAR archive or from a temporary `Rar$...` folder. React/Vite production builds use JavaScript modules, and browsers may block them when loaded from a `file://` URL, resulting in a blank page.

1. In Downloads, right-click `jutsyl-web-dist.zip` and choose **Extract All...**.
2. Open the extracted folder. It should contain `index.html` and an `assets` folder.
3. Start a local static web server from that extracted folder.

### Option A — Python

Open PowerShell in the extracted folder and run:

```powershell
py -m http.server 8000
```

If `py` is not recognized, try `python -m http.server 8000`.

4. In Opera, open **http://localhost:8000**.
5. Keep the PowerShell window open while using the site. Press Ctrl+C to stop the server.

### Option B — VS Code Live Server

Open the extracted folder in VS Code, install the **Live Server** extension if needed, right-click `index.html`, and choose **Open with Live Server**.

## If the page is still blank

Open Developer Tools with F12, choose **Console**, and inspect the first red error. Confirm that `index.html` and the `assets` folder are both present in the extracted directory.
