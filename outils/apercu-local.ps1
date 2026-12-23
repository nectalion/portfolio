# Aperçu local du portfolio : petit serveur web sur ce PC, puis ouverture du navigateur.
# Lancé par apercu-local.cmd (double-clic). Fermer la fenêtre pour arrêter.
# Nécessaire pour voir les galeries photo en local : un fichier ouvert par double-clic
# ne peut pas lire le contenu d'un dossier.
param([switch]$SansNavigateur)

$racine =[IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)).TrimEnd('\') + '\'
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png'; '.webp' = 'image/webp'
  '.gif' = 'image/gif'; '.avif' = 'image/avif'; '.svg' = 'image/svg+xml'; '.pdf' = 'application/pdf'
  '.mp4' = 'video/mp4'; '.webm' = 'video/webm'
}

# Premier port libre entre 8080 et 8099
$serveur = $null
foreach ($port in 8080..8099) {
  $essai = New-Object System.Net.HttpListener
  $essai.Prefixes.Add("http://localhost:$port/")
  try { $essai.Start(); $serveur = $essai; break } catch { $essai.Close() }
}
if (-not $serveur) { Write-Host "Aucun port libre entre 8080 et 8099." ; Read-Host "Entrée pour fermer" ; exit 1 }

$adresse = "http://localhost:$port/index.html"
Write-Host ""
Write-Host "  Aperçu du portfolio : $adresse"
Write-Host "  Les photos et vidéos ajoutées dans images/projets/... apparaissent en rechargeant la page (F5)."
Write-Host "  Fermer cette fenêtre pour arrêter l'aperçu."
Write-Host ""
if (-not $SansNavigateur) { Start-Process $adresse }

$utf8 = New-Object System.Text.UTF8Encoding $false
while ($serveur.IsListening) {
  $ctx = $serveur.GetContext()
  $rep = $ctx.Response
  try {
    $chemin = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($chemin -eq '/') { $chemin = '/index.html' }
    $fichier = [IO.Path]::GetFullPath((Join-Path $racine ($chemin.TrimStart('/') -replace '/', '\')))
    $rep.Headers.Add('Cache-Control', 'no-store')

    if (-not ($fichier + '\').StartsWith($racine, [StringComparison]::OrdinalIgnoreCase)) {
      $rep.StatusCode = 403
    }
    elseif (Test-Path -LiteralPath $fichier -PathType Container) {
      # Liste du dossier : c'est elle que lit js/galerie.js
      $liens = Get-ChildItem -LiteralPath $fichier | ForEach-Object {
        '<a href="' + [Uri]::EscapeDataString($_.Name) + '">' + [Net.WebUtility]::HtmlEncode($_.Name) + '</a><br>'
      }
      $octets = $utf8.GetBytes('<!doctype html><meta charset="utf-8"><body>' + ($liens -join '') + '</body>')
      $rep.ContentType = 'text/html; charset=utf-8'
      $rep.OutputStream.Write($octets, 0, $octets.Length)
    }
    elseif (Test-Path -LiteralPath $fichier -PathType Leaf) {
      $ext = [IO.Path]::GetExtension($fichier).ToLower()
      $rep.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $octets = [IO.File]::ReadAllBytes($fichier)
      $debut = 0
      $fin = $octets.Length - 1
      # Vidéo : le navigateur la demande par morceaux. On en envoie 1 Mo à la fois,
      # pour que le serveur reste libre de répondre aux autres demandes.
      if ($ctx.Request.Headers['Range'] -match '^bytes=(\d+)-(\d*)$' -and [int]$Matches[1] -le $fin) {
        $debut = [int]$Matches[1]
        if ($Matches[2]) { $fin = [Math]::Min($fin, [int]$Matches[2]) }
        $fin = [Math]::Min($fin, $debut + 1MB - 1)
        $rep.StatusCode = 206
        $rep.Headers.Add('Content-Range', "bytes $debut-$fin/$($octets.Length)")
      }
      $rep.Headers.Add('Accept-Ranges', 'bytes')
      $rep.OutputStream.Write($octets, $debut, $fin - $debut + 1)
    }
    else {
      $rep.StatusCode = 404
    }
  } catch {
    $rep.StatusCode = 500
  } finally {
    $rep.Close()
  }
}
