Add-Type -AssemblyName System.Drawing

$srcPath = "d:\portfolio core\portflio\public\gojo-runner.png"
$bytes = [System.IO.File]::ReadAllBytes($srcPath)
$ms = New-Object System.IO.MemoryStream(,$bytes)
$bmp = [System.Drawing.Bitmap]::FromStream($ms)

$targetW = 64
$targetH = 64
$newBmp = New-Object System.Drawing.Bitmap $targetW, $targetH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($newBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($bmp, 0, 0, $targetW, $targetH)

$destPath = "d:\portfolio core\portflio\public\gojo-runner.png"
$ms.Dispose()
$bmp.Dispose()
$newBmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Dispose()
$g.Dispose()

Write-Output "Optimized gojo-runner.png size: $((Get-Item $destPath).Length) bytes"

