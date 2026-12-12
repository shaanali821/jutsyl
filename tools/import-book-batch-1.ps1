param(
  [Parameter(Mandatory = $true)]
  [string]$SourceFolder
)

$ErrorActionPreference = "Stop"

$repoRoot = (git rev-parse --show-toplevel 2>$null)
if (-not $repoRoot) {
  throw "Run this script from inside the cloned JUTSYL repository."
}
$repoRoot = (Resolve-Path $repoRoot).Path
$sourcePath = (Resolve-Path $SourceFolder).Path
$publicBooks = Join-Path $repoRoot "web/public/resources/books"
$manifestPath = Join-Path $repoRoot "web/src/data/local-resource-files.json"
New-Item -ItemType Directory -Force -Path $publicBooks | Out-Null

$batch = @(
  @{ Upload="ENGINEERING MECHANICS STATICS R. C. HIBBELER(3).pdf"; Catalog="ENGINEERING MECHANICS STATICS R. C. HIBBELER.pdf"; Stored="engineering-mechanics-statics-hibbeler.pdf" },
  @{ Upload="ENGINEERING MECHANICS VOL1 STATICS J.L. MERIAM(2).pdf"; Catalog="ENGINEERING MECHANICS VOL1 STATICS J.L. MERIAM.pdf"; Stored="engineering-mechanics-statics-meriam.pdf" },
  @{ Upload="ENGINEERING MECHANICS VOLUME 2 DYNAMICS J. L. MERIAM  L. G. KRAIGE  J. N. BOLTON(2).pdf"; Catalog="ENGINEERING MECHANICS VOLUME 2 DYNAMICS J. L. MERIAM  L. G. KRAIGE  J. N. BOLTON.pdf"; Stored="engineering-mechanics-dynamics-meriam.pdf" },
  @{ Upload="ENGINEERING PHYSICS P.S. Aithal H. J. Ravindra(2).pdf"; Catalog="ENGINEERING PHYSICS P.S. Aithal H. J. Ravindra.pdf"; Stored="engineering-physics-aithal-ravindra.pdf" },
  @{ Upload="Fundamentals_of_Electrical_Engineering_I_9648(2).pdf"; Catalog="Fundamentals_of_Electrical_Engineering_I_9648.pdf"; Stored="fundamentals-electrical-engineering-i.pdf" },
  @{ Upload="Gilbert_Strang_Linear_Algebra_and_Its_Applicatio_230928_225121(2).pdf"; Catalog="Gilbert_Strang_Linear_Algebra_and_Its_Applicatio_230928_225121.pdf"; Stored="linear-algebra-applications-strang.pdf" },
  @{ Upload="Griffiths - Introduction to quantum mechanics(2).pdf"; Catalog="Griffiths - Introduction to quantum mechanics.pdf"; Stored="introduction-quantum-mechanics-griffiths.pdf" },
  @{ Upload="how-to-solve-it-by-computer-r-g-dromey-for-unit-1(2).pdf"; Catalog="how-to-solve-it-by-computer-r-g-dromey-for-unit-1.pdf"; Stored="how-to-solve-it-by-computer-dromey.pdf" },
  @{ Upload="Information Dashboard Design BY STEPHEN FEW(2).pdf"; Catalog="Information Dashboard Design BY STEPHEN FEW.pdf"; Stored="information-dashboard-design-few.pdf" },
  @{ Upload="Introduction to SOLID STATE CHARLES kittel(2).pdf"; Catalog="Introduction to SOLID STATE CHARLES kittel.pdf"; Stored="introduction-solid-state-physics-kittel.pdf" },
  @{ Upload="advanced-engineering-mathematics_by-erwin-kreyszig-__10th_edition-1(2).pdf"; Catalog="advanced-engineering-mathematics_by-erwin-kreyszig-__10th_edition-1.pdf"; Stored="advanced-engineering-mathematics-kreyszig.pdf" },
  @{ Upload="Beiser_Concepts of Modern Physics_2003_MP(2).pdf"; Catalog="Beiser_Concepts of Modern Physics_2003_MP.pdf"; Stored="concepts-modern-physics-beiser.pdf" },
  @{ Upload="Data Preprocessing(2).pdf"; Catalog="Data Preprocessing.pdf"; Stored="data-preprocessing-extract.pdf" },
  @{ Upload="Data Visualization Principles and Practice Alexandru Telea SECOND EDITION(2).pdf"; Catalog="Data Visualization Principles and Practice Alexandru Telea SECOND EDITION.pdf"; Stored="data-visualization-principles-practice-telea.pdf" },
  @{ Upload="ELECTRICAL AND ELECTRONICS ENGINEERING CATALOGUE 2017(2).pdf"; Catalog="ELECTRICAL AND ELECTRONICS ENGINEERING CATALOGUE 2017.pdf"; Stored="pearson-electrical-electronics-catalogue-2017.pdf" },
  @{ Upload="elementary_linear_algebra_10th_edition(2).pdf"; Catalog="elementary_linear_algebra_10th_edition.pdf"; Stored="elementary-linear-algebra-anton-rorres.pdf" },
  @{ Upload="ENGINEERING MECHANICS DYNAMICS R. C. Hibbeler(3).pdf"; Catalog="ENGINEERING MECHANICS DYNAMICS R. C. Hibbeler.pdf"; Stored="engineering-mechanics-dynamics-hibbeler.pdf" },
  @{ Upload="Engineering Mechanics Statics 5th Edition Textbook(2).pdf"; Catalog="Engineering Mechanics Statics 5th Edition Textbook.pdf"; Stored="engineering-mechanics-statics-bedford-fowler.pdf" },
  @{ Upload="[Kernighan-Ritchie]The_C_Programming_Language(1).pdf"; Catalog="[Kernighan-Ritchie]The_C_Programming_Language.pdf"; Stored="the-c-programming-language-kernighan-ritchie.pdf" }
)

$missing = @()
foreach ($item in $batch) {
  $uploadedName = $item.Upload
  $sourceFile = Join-Path $sourcePath $uploadedName
  if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) {
    $uploadedName = $item.Catalog
    $sourceFile = Join-Path $sourcePath $uploadedName
  }
  if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) {
    $missing += "$($item.Catalog) (also accepted: $($item.Upload))"
    continue
  }
  $item | Add-Member -NotePropertyName ResolvedSource -NotePropertyValue $sourceFile -Force
  $item | Add-Member -NotePropertyName ResolvedFilename -NotePropertyValue $uploadedName -Force
  $stream = [System.IO.File]::OpenRead($sourceFile)
  try {
    $header = New-Object byte[] 5
    $read = $stream.Read($header, 0, 5)
    if ($read -ne 5 -or [System.Text.Encoding]::ASCII.GetString($header) -ne "%PDF-") {
      throw "Not a valid PDF file: $($item.Upload)"
    }
  } finally {
    $stream.Dispose()
  }
}
if ($missing.Count -gt 0) {
  Write-Host "The following PDFs were not found in $sourcePath :" -ForegroundColor Red
  $missing | ForEach-Object { Write-Host " - $_" }
  throw "Nothing copied because the batch is incomplete. Put the listed PDFs into one source folder and run again."
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if (-not $manifest.books) { $manifest | Add-Member -NotePropertyName books -NotePropertyValue (@{}) }
foreach ($item in $batch) {
  $destination = Join-Path $publicBooks $item.Stored
  Copy-Item -LiteralPath $item.ResolvedSource -Destination $destination -Force
  $relative = "resources/books/$($item.Stored)"
  $manifest.books | Add-Member -NotePropertyName $item.Catalog -NotePropertyValue $relative -Force
  $manifest.books | Add-Member -NotePropertyName $item.Upload -NotePropertyValue $relative -Force
  Write-Host ("Copied {0} -> {1}" -f $item.ResolvedFilename, $relative)
}
$manifest.note = "First private book batch imported. PDFs are local static assets under web/public/resources/books/. This catalogue is intended for the repository owner's private study build; do not deploy or share the website bundle publicly without confirming rights for each file."
$manifestJson = ($manifest | ConvertTo-Json -Depth 12) + [Environment]::NewLine
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))

$attribution = @"
FUNDAMENTALS OF ELECTRICAL ENGINEERING I
Author: Don Johnson
Source: Open Textbooks for Hong Kong / The Open University of Hong Kong
Original source page: https://www.opentextbooks.org.hk/certificates-and-diplomas/18070
Licence: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
Licence terms: https://creativecommons.org/licenses/by-sa/4.0/

The source PDF's original copyright and licence notices are retained. No changes are made to that PDF.
"@
$attribution | Set-Content -LiteralPath (Join-Path $publicBooks "FUNDAMENTALS-OF-ELECTRICAL-ENGINEERING-I-ATTRIBUTION.txt") -Encoding utf8

Write-Host ""
Write-Host "Imported all $($batch.Count) PDFs and updated the local-resource manifest." -ForegroundColor Green
Write-Host "Review files and private repository status before committing. Do not publish the built bundle publicly."
