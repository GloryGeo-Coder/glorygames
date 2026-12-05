$ErrorActionPreference='Stop'
$editor='C:\Program Files\Unity\Hub\Editor\6000.3.21f1\Editor\Unity.exe'
$game=(Resolve-Path "$PSScriptRoot\..\..\apps\web\public\games\high-spead-racer").Path
$temp=Join-Path $env:TEMP ('wga-'+[guid]::NewGuid().ToString('N').Substring(0,10))
$project=Join-Path $temp 'Project'
New-Item -Type Directory "$project\Packages","$project\ProjectSettings" | Out-Null
Copy-Item -Recurse -LiteralPath "$PSScriptRoot\Assets" -Destination $project
Copy-Item "$PSScriptRoot\Packages\manifest.json" "$project\Packages"
Copy-Item "$PSScriptRoot\ProjectSettings\ProjectVersion.txt" "$project\ProjectSettings"
python "$PSScriptRoot\export_models.py" "$project\Assets\Resources"
if($LASTEXITCODE){throw 'Model conversion failed'}
$previous=$env:WGA_OUT
$env:WGA_OUT=Join-Path $temp 'Garage'
$log=Join-Path $temp 'editor.log'
Write-Host "Building the Unity garage locally. Private build log is at $log"
try {
 $p=Start-Process -FilePath $editor -ArgumentList "-batchmode -nographics -quit -projectPath ""$project"" -buildTarget WebGL -executeMethod GarageBuild.Build -logFile ""$log""" -WindowStyle Hidden -Wait -PassThru
 if($p.ExitCode){throw "Unity build stopped ($($p.ExitCode)). Keep the editor log private. Check Hub licensing and Web build support."}
 $files=@{}
 foreach($suffix in 'loader.js','framework.js.unityweb','wasm.unityweb','data.unityweb'){
   $f=Get-Item -LiteralPath "$env:WGA_OUT\Build\Garage.$suffix"
   if(!$f.Length -or $f.Length -ge 25MB){throw "Invalid output size for $suffix"}
   $files[$suffix]=$f
 }
 $hash=($files.Values | Sort-Object Name | Get-FileHash | ForEach-Object {$_.Hash.Substring(0,8)}) -join ''
 $dest=Join-Path $game "unity/$hash"
 New-Item -Type Directory -Force $dest | Out-Null
 foreach($f in $files.Values){Copy-Item -LiteralPath $f.FullName -Destination $dest}
 Set-Content -Encoding ASCII -LiteralPath "$game\garage-build.js" -Value "window.garageBuild = '$hash';"
 Write-Host "Unity Web garage built and staged locally. Build $hash"
} finally {$env:WGA_OUT=$previous}
