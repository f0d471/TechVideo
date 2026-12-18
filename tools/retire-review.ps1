# Remove superseded renders only after verifying a complete replacement.
param([Parameter(Mandatory)][ValidateRange(1,4)][int]$Episode,[switch]$Apply)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path -LiteralPath "$PSScriptRoot\..").Path
function Get-VerifiedPath([string]$relative) {
  $p = $repo
  foreach($part in $relative.Split('/')) {
    if($part -in @('', '.', '..') -or $part.Contains('\')){throw $part}
    $p = Join-Path $p $part
    $item = Get-Item -LiteralPath $p -Force
    if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){throw $p}
  }
  if((Resolve-Path -LiteralPath $p).Path -ne $p -or !$p.StartsWith("$repo\")){throw $p}
  return $p
}
function Read-Record([string]$relative){ Get-Content -LiteralPath (Get-VerifiedPath $relative) -Raw -Encoding utf8 | ConvertFrom-Json }
$id = "ep0$Episode-review"
$dir = ".cache/$id/$Episode"
$out = "out/Review/EP0$Episode"
$p = Read-Record "$out/probe.json"
$r = (Read-Record "$out/review.json").summary
$m = Read-Record "videos/$id/build/manifest.json"
$perf = Read-Record "$dir/film/performance.json"
if($p.file -notlike "$out/*.mp4" -or $p.sha -ne $r.hash -or $r.minSSIM -lt .96 -or $r.minCorrelation -le .85 -or $r.maxLagSamples12k -gt 1 -or $r.chapters -ne $m.segments.Count -or $p.streams[0].nb_frames -ne $m.totalFrames -or (Get-FileHash -LiteralPath (Get-VerifiedPath $p.file)).Hash -ne $p.sha){throw "Unverified review"}
if($perf.shots.Count -ne $m.segments.Count -or $perf.shots[-1].b -ne $m.totalFrames){throw "Incomplete plan"}
$keep = @($perf.shots.id)
foreach($ref in @("releases/Unit01/$Episode/origin.json","$dir/preview/performance.json")){
 if(Test-Path -LiteralPath "$repo/$ref"){
   $data = Read-Record $ref
   $keep += @($data.shots.id) + @($data.origin.shots.id)
 }
}
$root = ".cache/shots/$id"
foreach($key in $perf.shots.id){
 if($key -notmatch '^[a-f0-9]{64}$'){throw 'Invalid ID'}
 $null = Get-VerifiedPath "$root/$key"
}
$bytes=0L
$count=0
foreach($candidate in Get-ChildItem -LiteralPath (Get-VerifiedPath $root) -Directory){
 if($candidate.Name -notmatch '^[a-f0-9]{64}$' -or $candidate.Name -in $keep){continue}
 $target = Get-VerifiedPath "$root/$($candidate.Name)"
 $files = @(Get-ChildItem -LiteralPath $target -Force)
 if($files.Where({$_.PSIsContainer -or ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $_.Name -notmatch '^(?:(?:\d+\.jpg|[a-f0-9]{64}\.mp4)(?:\.sha)?|timing\.ffconcat)$'}).Count){continue}
 $bytes+=($files|Measure-Object Length -Sum).Sum
 $count++
 if($Apply){
   foreach($f in $files){Remove-Item -LiteralPath $f.FullName}
   if(!(Get-ChildItem -LiteralPath $target -Force)){Remove-Item -LiteralPath $target}
 }
}
[pscustomobject]@{Episode=$Episode;Applied=$Apply.IsPresent;Superseded=$count;Bytes=$bytes}
