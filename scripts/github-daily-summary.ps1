param(
    [Parameter(Mandatory = $true)]
    [string]$GitHubUsername,

    [string]$Date = (Get-Date -Format "yyyy-MM-dd"),

    [string]$Token = $env:GITHUB_TOKEN
)

$ErrorActionPreference = "Stop"

if (-not $Token) {
    throw "GitHub token missing. Set GITHUB_TOKEN environment variable or pass -Token."
}

$headers = @{
    Authorization = "Bearer $Token"
    Accept = "application/vnd.github+json"
    "X-GitHub-Api-Version" = "2022-11-28"
}

$query = "author:$GitHubUsername committer-date:>=$Date"
$encodedQuery = [System.Uri]::EscapeDataString($query)
$url = "https://api.github.com/search/commits?q=$encodedQuery&per_page=100"

$response = Invoke-RestMethod -Method Get -Uri $url -Headers $headers

if (-not $response.items) {
    Write-Host "No commits found for $GitHubUsername on or after $Date"
    exit 0
}

$rows = foreach ($item in $response.items) {
    [PSCustomObject]@{
        Repo = $item.repository.full_name
        Sha = $item.sha.Substring(0, 7)
        Message = ($item.commit.message -split "`n")[0]
        Time = $item.commit.author.date
        Url = $item.html_url
    }
}

$rows | Sort-Object Time | Format-Table -AutoSize

$summary = $rows | Group-Object Repo | Select-Object Name, Count
Write-Host ""
Write-Host "Daily Summary"
$summary | Format-Table -AutoSize
