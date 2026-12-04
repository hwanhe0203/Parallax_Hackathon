$ErrorActionPreference = "Stop"

$sourceFiles = @("index.html", "style.css", "app.js")
foreach ($file in $sourceFiles) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
        throw "필수 파일을 찾을 수 없습니다: $file"
    }
}

$html = Get-Content -LiteralPath "index.html" -Raw
foreach ($asset in @("style.css", "app.js")) {
    if ($html -notmatch [regex]::Escape($asset)) {
        throw "index.html에서 필수 자산을 찾을 수 없습니다: $asset"
    }
}

$outputDirectory = Join-Path (Get-Location) "dist"
New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
foreach ($file in $sourceFiles) {
    Copy-Item -LiteralPath $file -Destination (Join-Path $outputDirectory $file) -Force
}

Write-Output "빌드 완료: dist\index.html 및 정적 자산을 만들었습니다."
