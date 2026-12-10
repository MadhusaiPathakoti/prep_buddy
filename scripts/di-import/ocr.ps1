param([string]$Dir, [string]$Out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
New-Item -ItemType Directory -Force $Out | Out-Null
Get-ChildItem $Dir -Filter *.png | Sort-Object Name | ForEach-Object {
  $dest = Join-Path $Out ($_.BaseName + '.json')
  if (Test-Path $dest) { return }
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($_.FullName)) ([Windows.Storage.StorageFile])
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bmp = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $res = Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
  $lines = @()
  foreach ($l in $res.Lines) {
    $x1=[double]::MaxValue;$y1=[double]::MaxValue;$x2=0;$y2=0
    foreach ($w in $l.Words) { $r=$w.BoundingRect; if($r.X -lt $x1){$x1=$r.X}; if($r.Y -lt $y1){$y1=$r.Y}; if(($r.X+$r.Width) -gt $x2){$x2=$r.X+$r.Width}; if(($r.Y+$r.Height) -gt $y2){$y2=$r.Y+$r.Height} }
    $lines += [pscustomobject]@{ t = $l.Text; x=[int]$x1; y=[int]$y1; w=[int]($x2-$x1); h=[int]($y2-$y1) }
  }
  [pscustomobject]@{ w=$bmp.PixelWidth; h=$bmp.PixelHeight; lines=$lines } | ConvertTo-Json -Depth 4 -Compress | Set-Content -Encoding UTF8 $dest
  $stream.Dispose()
}
"done"
