param($BlockingUrl = "http://localhost:8080/catalog", $StreamingUrl = "http://localhost:8081/catalog")

function Measure-Ttfb {
    param([string]$Url, [string]$Label)

    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $request = [System.Net.HttpWebRequest]::Create($Url)
        $request.Method = "GET"
        $request.Timeout = 60000
        $request.AllowAutoRedirect = $true

        $response = $request.GetResponse()
        $ttfbMs = $sw.ElapsedMilliseconds
        $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
        $firstChunk = ""
        $buffer = New-Object char[] 8192
        $read = $reader.Read($buffer, 0, $buffer.Length)
        if ($read -gt 0) {
            $firstChunk = -join $buffer[0..($read - 1)]
        }

        $remaining = $reader.ReadToEnd()
        $reader.Close()
        $response.Close()
        $totalMs = $sw.ElapsedMilliseconds

        return [PSCustomObject]@{
            App = $Label
            Url = $Url
            TtfbMs = $ttfbMs
            TotalMs = $totalMs
            BodyDelayedMs = ($totalMs - $ttfbMs)
            FirstChunkHasHeader = ($firstChunk -match '<header')
            FirstChunkHasFooter = ($firstChunk -match '<footer')
            DemoMode = $response.Headers['X-Demo-Mode']
        }
    }
    catch {
        return [PSCustomObject]@{
            App = $Label
            Url = $Url
            TtfbMs = -1
            TotalMs = -1
            BodyDelayedMs = -1
            FirstChunkHasHeader = $false
            FirstChunkHasFooter = $false
            DemoMode = "ERROR: $($_.Exception.Message)"
        }
    }
}

Write-Host "Measuring TTFB (expect CATALOG_DELAY_MS ~2000)..." -ForegroundColor Cyan
Write-Host ""

# Warm streaming route (Twig compile) then measure
Invoke-WebRequest -Uri $StreamingUrl -TimeoutSec 60 -UseBasicParsing | Out-Null

$blocking = Measure-Ttfb -Url $BlockingUrl -Label "blocking"
$streaming = Measure-Ttfb -Url $StreamingUrl -Label "streaming"

@($blocking, $streaming) | Format-Table -AutoSize

Write-Host ""
Write-Host "Acceptance criteria (dev Docker):" -ForegroundColor Yellow
Write-Host "  blocking  TTFB >= 1800 ms (full page blocked)"
Write-Host "  streaming TTFB < blocking TTFB - 500 ms (layout first)"
Write-Host "  streaming body arrives later (TotalMs - TtfbMs >= 1500 ms)"
Write-Host "  streaming first 8KB chunk contains header AND footer"

$pass = $true
if ($blocking.TtfbMs -lt 1800) {
    Write-Host "FAIL: blocking TTFB too low ($($blocking.TtfbMs) ms)" -ForegroundColor Red
    $pass = $false
}
if ($streaming.TtfbMs -lt 0) {
    Write-Host "FAIL: streaming request error" -ForegroundColor Red
    $pass = $false
}
elseif ($streaming.TtfbMs -ge ($blocking.TtfbMs - 500)) {
    Write-Host "FAIL: streaming TTFB not sufficiently faster than blocking ($($streaming.TtfbMs) vs $($blocking.TtfbMs) ms)" -ForegroundColor Red
    $pass = $false
}
if ($streaming.BodyDelayedMs -lt 1500) {
    Write-Host "FAIL: body not delayed after layout ($($streaming.BodyDelayedMs) ms gap)" -ForegroundColor Red
    $pass = $false
}
if (-not $streaming.FirstChunkHasHeader -or -not $streaming.FirstChunkHasFooter) {
    Write-Host "FAIL: streaming first chunk missing header/footer in first 8KB" -ForegroundColor Red
    $pass = $false
}

if ($pass) {
    Write-Host "PASS: streaming demo criteria met" -ForegroundColor Green
    Write-Host "  Layout TTFB: $($streaming.TtfbMs) ms | Full page: $($streaming.TotalMs) ms | Blocking TTFB: $($blocking.TtfbMs) ms"
    exit 0
}

Write-Host "NEEDS WORK: run docker compose up and npm run build in shared/react-catalog" -ForegroundColor Red
exit 1
