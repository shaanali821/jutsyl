param(
  [Parameter(Mandatory = $true)]
  [string]$SourceFolder
)

$ErrorActionPreference = "Stop"
$repoRoot = git rev-parse --show-toplevel 2>$null
if (-not $repoRoot) { throw "Run this script from inside the cloned JUTSYL repository." }
$repoRoot = (Resolve-Path $repoRoot).Path
$sourcePath = (Resolve-Path $SourceFolder).Path
$publicBooks = Join-Path $repoRoot "web/public/resources/books"
$manifestPath = Join-Path $repoRoot "web/src/data/local-resource-files.json"
New-Item -ItemType Directory -Force -Path $publicBooks | Out-Null

$batch = @(
  @{ Upload="Kieran-Healy-Data-Visualization_-A-Practical-Introduction-Princeton-University-Press-2019(1).pdf"; Catalog="Kieran-Healy-Data-Visualization_-A-Practical-Introduction-Princeton-University-Press-2019.pdf"; Stored="data-visualization-practical-introduction-healy.pdf" },
  @{ Upload="Lang-linear-algebra(1).pdf"; Catalog="Lang-linear-algebra.pdf"; Stored="linear-algebra-serge-lang.pdf" },
  @{ Upload="PROBLEM SOLVING  AND PROGRAMMING Maureen Sprankle(1).pdf"; Catalog="PROBLEM SOLVING  AND PROGRAMMING Maureen Sprankle.pdf"; Stored="problem-solving-programming-concepts-sprankle-hubbard.pdf" },
  @{ Upload="python-programming-using-problem-solving-approach-9780199480173_compress(1).pdf"; Catalog="python-programming-using-problem-solving-approach-9780199480173_compress.pdf"; Stored="python-programming-problem-solving-approach-thareja.pdf" },
  @{ Upload="Solid State Electronic Devices Ben G. Streetman  Sanjay Kumar Banerjee(1).pdf"; Catalog="Solid State Electronic Devices Ben G. Streetman  Sanjay Kumar Banerjee.pdf"; Stored="solid-state-electronic-devices-streetman-banerjee.pdf" },
  @{ Upload="thyagarajan-ghatak_lasers_fundamentals-and-practices(1).pdf"; Catalog="thyagarajan-ghatak_lasers_fundamentals-and-practices.pdf"; Stored="lasers-fundamentals-applications-thyagarajan-ghatak.pdf" }
)

$missing = @()
foreach ($item in $batch) {
  $uploadedName = $item.Upload
  $sourceFile = Join-Path $sourcePath $uploadedName
  if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) {
    $uploadedName = $item.Catalog
    $sourceFile = Join-Path $sourcePath $uploadedName
  }
  if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) { $missing += "$($item.Catalog) (also accepted: $($item.Upload))"; continue }
  $item | Add-Member -NotePropertyName ResolvedSource -NotePropertyValue $sourceFile -Force
  $item | Add-Member -NotePropertyName ResolvedFilename -NotePropertyValue $uploadedName -Force
  $stream = [System.IO.File]::OpenRead($sourceFile)
  try {
    $header = New-Object byte[] 5
    $read = $stream.Read($header, 0, 5)
    if ($read -ne 5 -or [System.Text.Encoding]::ASCII.GetString($header) -ne "%PDF-") {
      throw "Not a valid PDF file: $($item.Upload)"
    }
  } finally { $stream.Dispose() }
}
if ($missing.Count -gt 0) {
  Write-Host "These PDFs are missing from $sourcePath :" -ForegroundColor Red
  $missing | ForEach-Object { Write-Host " - $_" }
  throw "Nothing was copied because the complete six-file batch was not found."
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
foreach ($item in $batch) {
  $destination = Join-Path $publicBooks $item.Stored
  Copy-Item -LiteralPath $item.ResolvedSource -Destination $destination -Force
  $relative = "resources/books/$($item.Stored)"
  $manifest.books | Add-Member -NotePropertyName $item.Catalog -NotePropertyValue $relative -Force
  $manifest.books | Add-Member -NotePropertyName $item.Upload -NotePropertyValue $relative -Force
  Write-Host ("Copied {0} -> {1}" -f $item.ResolvedFilename, $relative)
}
$manifest.note = "Private study build. First batch and supplementary book PDFs are mapped as local static assets under web/public/resources/books/. Keep the repository and generated website artifact private."
$manifestJson = ($manifest | ConvertTo-Json -Depth 12) + [Environment]::NewLine
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))

Write-Host ""
Write-Host "Imported all $($batch.Count) additional PDFs and updated the local resource manifest." -ForegroundColor Green
Write-Host "Commit and push web/public/resources/books plus web/src/data/local-resource-files.json; then download the successful private build artifact."
