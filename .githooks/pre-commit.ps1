# static-site-creation gate — Windows variant. Install as .git/hooks/pre-commit
# content: calls repo-root validate.ps1; FAIL = commit blocked.
$root = git rev-parse --show-toplevel
$env:GATE_STAGE = "commit"
if (Test-Path "$root/validate.ps1") {
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$root/validate.ps1"
  if ($LASTEXITCODE -ne 0) { Write-Output "GATE FAIL — fix before commit"; exit 1 }
}
exit 0
