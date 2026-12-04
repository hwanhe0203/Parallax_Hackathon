$ErrorActionPreference = "Stop"

$root = (Get-Location).Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:4173/")
$listener.Start()
Write-Output "말씀잇다 개발 서버: http://localhost:4173/"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestedPath = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart("/"))
        if ([string]::IsNullOrWhiteSpace($requestedPath)) {
            $requestedPath = "index.html"
        }

        $allowedFiles = @("index.html", "style.css", "app.js")
        if ($requestedPath -notin $allowedFiles) {
            $context.Response.StatusCode = 404
            $context.Response.Close()
            continue
        }

        $filePath = Join-Path $root $requestedPath
        if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
            $context.Response.StatusCode = 404
            $context.Response.Close()
            continue
        }

        $contentType = switch ([System.IO.Path]::GetExtension($filePath)) {
            ".html" { "text/html; charset=utf-8" }
            ".css" { "text/css; charset=utf-8" }
            ".js" { "text/javascript; charset=utf-8" }
        }
        $content = [System.IO.File]::ReadAllBytes($filePath)
        $context.Response.ContentType = $contentType
        $context.Response.ContentLength64 = $content.Length
        $context.Response.OutputStream.Write($content, 0, $content.Length)
        $context.Response.Close()
    }
}
finally {
    $listener.Stop()
    $listener.Close()
}
