$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$uvicorn = Join-Path $root "ai-engine\.venv\Scripts\uvicorn.exe"

if (-not (Test-Path $uvicorn)) {
    Write-Error "Virtual environment not found. Create it with: py -m venv ai-engine\.venv && .\ai-engine\.venv\Scripts\pip.exe install -r ai-engine\requirements.txt"
    exit 1
}

Set-Location (Join-Path $root "ai-engine")
Write-Host "Starting InternAI Python FastAPI Engine on http://localhost:8000 ..." -ForegroundColor Cyan
& $uvicorn app:app --host 0.0.0.0 --port 8000 --reload
