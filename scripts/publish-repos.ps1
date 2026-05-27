param(
  [Parameter(Mandatory = $true)]
  [string] $Organization,

  [ValidateSet("public", "private")]
  [string] $Visibility = "public"
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$repositories = @(
  "campus-hub-gateway",
  "campus-hub-students-ms",
  "campus-hub-courses-ms",
  "campus-hub-enrollments-ms",
  "campus-hub-infra"
)

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw "GitHub CLI (gh) is required. Install it and run: gh auth login"
}

foreach ($repo in $repositories) {
  $path = Join-Path $root $repo
  $visibilityFlag = "--$Visibility"

  if (-not (Test-Path (Join-Path $path ".git"))) {
    throw "Missing local git repository at $path"
  }

  Push-Location $path
  try {
    $fullName = "$Organization/$repo"
    Write-Host "Publishing $fullName"

    gh repo view $fullName *> $null
    if ($LASTEXITCODE -ne 0) {
      gh repo create $fullName $visibilityFlag --source . --remote origin --push
    } else {
      if (-not (git remote get-url origin 2>$null)) {
        git remote add origin "https://github.com/$fullName.git"
      }
      git push -u origin main
    }
  } finally {
    Pop-Location
  }
}
