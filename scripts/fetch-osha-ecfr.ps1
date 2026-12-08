# Fetches and cleans eCFR section texts for the ETCP-relevant OSHA paragraphs.
$ProgressPreference = 'SilentlyContinue'
$targets = @('1910.28', '1910.140', '1910.132', '1910.147', '1910.184', '1926.501', '1926.502', '1926.251', '1926.1413')
$dir = 'C:/Users/pbcar/Documents/Default Project/research_notes/OSHA'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
foreach ($s in $targets) {
  $part = if ($s -like '1910*') { '1910' } else { '1926' }
  $url = "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-29?part=$part&section=$s"
  try {
    $r = Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 60
    $html = $r.Content
    # strip tags, decode entities, collapse whitespace
    $t = $html -replace '<script[\s\S]*?</script>', '' -replace '<[^>]+>', ' '
    $t = $t -replace '&sect;', ' [sec] ' -replace '&minus;', '-' -replace '&nbsp;', ' ' -replace '&amp;', '&' -replace '&quot;', '"' -replace '&#39;', "'"
    $t = ($t -replace '\s+', ' ').Trim()
    $out = Join-Path $dir ($s + '-ecfr.txt')
    Set-Content -Path $out -Value $t -Encoding UTF8
    "{0}: {1} chars" -f $s, $t.Length
  } catch {
    "{0}: FAILED {1}" -f $s, $_.Exception.Message
  }
}