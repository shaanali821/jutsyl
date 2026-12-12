# Import first book batch into the private JUTSYL study build

The repository has been verified as **private**. This workflow copies the 18 PDFs from a local folder into the static website's resources directory and maps the catalogue filenames to those local files. The PDFs are not uploaded by the script unless they already exist on your computer in the source folder.

## Steps on Windows

1. Clone or pull the latest private repository so it includes `tools/import-book-batch-1.ps1`.
2. Put all 18 uploaded PDFs into one folder on your PC. Preserve the filenames that were uploaded in the chat, including their `(2)` or `(3)` suffixes.
3. Open PowerShell in the cloned JUTSYL repository and run:

   ```powershell
   git pull origin main
   Set-ExecutionPolicy -Scope Process Bypass
   .\tools\import-book-batch-1.ps1 -SourceFolder "C:\PATH\TO\YOUR\BOOK-BATCH-1"
   ```

4. Review the staged files and confirm the remote repository is still private:

   ```powershell
   git status
   ```

5. Commit and push the imported PDFs and manifest:

   ```powershell
   git add web/public/resources/books web/src/data/local-resource-files.json
   git commit -m "Add private book batch 1 PDFs"
   git push origin main
   ```

6. Check the GitHub Actions **Web build** workflow. After it succeeds, download the `jutsyl-web-dist` artifact for local/private use.

The script validates that all 18 expected files exist and have a PDF header before copying any of them. It stores them under `web/public/resources/books/`, updates `web/src/data/local-resource-files.json`, and creates an attribution notice for the openly licensed Don Johnson title.

## Keep the build private

Do not publish the generated static website or share its artifact publicly. A static build includes files from `web/public/` and anyone who receives that build can access those PDFs. Keeping the GitHub repository private does not make a separately shared or deployed copy private.

The site now has a Book Credits & Acknowledgements section for the first batch. That section is cataloguing and attribution; it does not imply that a PDF is hosted until the local importer has been run and the resulting commit includes the PDF binary files.
