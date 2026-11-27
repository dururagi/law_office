param(
  [switch]$NoOpen
)

# ============================================================================
#  '업무사례_이주락', '업무사례_이보라' 처럼 이름이 '업무사례_' 로 시작하는
#  모든 폴더의 최신 내용을 cases-fallback.js 로 옮겨 담습니다.
#
#  내 컴퓨터에서 index.html 을 그냥 열면 브라우저 보안 때문에 폴더를 읽지
#  못하므로, 이 사본을 대신 씁니다. (배포된 사이트에서는 폴더를 직접 읽습니다)
#
#  ※ 변호사를 새로 추가하실 때는 '업무사례_이름' 폴더를 만들고,
#    admin 의 [④ 변호사 소개] 에서 그 폴더 이름을 적어 주시면 됩니다.
#    이 파일은 고치지 않으셔도 됩니다.
# ============================================================================

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$outputPath = Join-Path $root 'cases-fallback.js'

# '업무사례' 로 시작하는 폴더를 모두 찾습니다
$prefix = ([char]0xC5C5 + [char]0xBB34 + [char]0xC0AC + [char]0xB840)   # 업무사례
$caseDirs = @(Get-ChildItem -LiteralPath $root -Directory | Where-Object { $_.Name.StartsWith($prefix) } | Sort-Object Name)

if ($caseDirs.Count -eq 0) {
  Write-Host "No case folders found (folder name must start with '$prefix')."
}

$utf8Strict = New-Object System.Text.UTF8Encoding($false, $true)
$payload = [ordered]@{}
$totalTxt = 0
$totalImg = 0

foreach ($dir in $caseDirs) {
  $all = @(Get-ChildItem -LiteralPath $dir.FullName -File | Where-Object { -not $_.Name.StartsWith('_') } | Sort-Object Name)
  $txtFiles = @($all | Where-Object { $_.Extension -ieq '.txt' })
  $imgFiles = @($all | Where-Object { '.png', '.jpg', '.jpeg', '.webp' -contains $_.Extension.ToLower() })

  $fileNames = @()
  $texts = [ordered]@{}
  foreach ($file in $txtFiles) {
    $fileNames += $file.Name
    try   { $text = [System.IO.File]::ReadAllText($file.FullName, $utf8Strict) }
    catch { $text = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::Default) }
    $texts[$file.Name] = $text
  }
  foreach ($img in $imgFiles) { $fileNames += $img.Name }

  $payload[$dir.Name] = [ordered]@{ files = $fileNames; texts = $texts }
  $totalTxt += $txtFiles.Count
  $totalImg += $imgFiles.Count
  Write-Host ("  {0} : {1} case(s), {2} image(s)" -f $dir.Name, $txtFiles.Count, $imgFiles.Count)
}

$json = $payload | ConvertTo-Json -Depth 5

$header = @'
/*
   미리보기용 사본입니다 — preview.ps1 이 '업무사례_...' 폴더들을 읽어 자동으로 만듭니다.
   직접 고치지 마세요. 배포된 사이트에서는 이 파일 대신 실제 폴더를 읽습니다.
*/
'@

$javascript = $header + "`r`nwindow.CASES_FALLBACK = " + $json + ";`r`n"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($outputPath, $javascript, $utf8NoBom)

Write-Host ("Updated local preview: {0} folder(s), {1} case(s), {2} image(s)." -f $caseDirs.Count, $totalTxt, $totalImg)

if (-not $NoOpen) {
  Start-Process (Join-Path $root 'index.html')
}
