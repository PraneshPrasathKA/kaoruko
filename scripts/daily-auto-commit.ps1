param(
    [string]$RootPath = "C:\Project",
    [string]$CommitPrefix = "daily",
    [switch]$Recurse
)

$ErrorActionPreference = "Stop"

function Get-RepoFolders {
    param(
        [string]$BasePath,
        [switch]$ScanRecursively
    )

    if (-not (Test-Path $BasePath)) {
        throw "Root path not found: $BasePath"
    }

    if ($ScanRecursively) {
        $dirs = Get-ChildItem -Path $BasePath -Directory -Recurse -Force
    } else {
        $dirs = Get-ChildItem -Path $BasePath -Directory -Force
    }

    $repos = @()
    foreach ($d in $dirs) {
        if (Test-Path (Join-Path $d.FullName ".git")) {
            $repos += $d.FullName
        }
    }

    return $repos | Sort-Object -Unique
}

$today = Get-Date -Format "yyyy-MM-dd"
$repos = Get-RepoFolders -BasePath $RootPath -ScanRecursively:$Recurse

if (-not $repos -or $repos.Count -eq 0) {
    Write-Host "No git repositories found under $RootPath"
    exit 0
}

$results = @()

foreach ($repo in $repos) {
    try {
        $status = git -C $repo status --porcelain

        if (-not $status) {
            $results += [PSCustomObject]@{
                Repo = $repo
                Action = "Skipped"
                Details = "No changes"
            }
            continue
        }

        git -C $repo add -A

        $msg = "$CommitPrefix: $today"
        git -C $repo commit -m $msg | Out-Null

        $branch = (git -C $repo rev-parse --abbrev-ref HEAD).Trim()
        git -C $repo push origin $branch | Out-Null

        $results += [PSCustomObject]@{
            Repo = $repo
            Action = "Committed"
            Details = "Pushed to $branch"
        }
    } catch {
        $results += [PSCustomObject]@{
            Repo = $repo
            Action = "Error"
            Details = $_.Exception.Message
        }
    }
}

$results | Format-Table -AutoSize
