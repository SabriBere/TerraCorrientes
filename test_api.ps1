$ErrorActionPreference = "Stop"

Write-Host "========================================================"
Write-Host "       PRUEBA INTEGRAL E2E - TERRACORRIENTES API       "
Write-Host "========================================================"

Write-Host "`n--- 1. HEALTH CHECK ---"
$health = Invoke-RestMethod -Uri 'http://localhost:5088/api/health' -Method Get
Write-Host "API Status: $($health.status) | Versión: $($health.version)"

Write-Host "`n--- 2. CATÁLOGO DE SUELOS INTA CORRIENTES ---"
$units = Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/units' -Method Get
Write-Host "Total unidades cargadas: $($units.Count)"
foreach ($u in $units) {
    Write-Host " - [$($u.symbol)] $($u.name) -> Clase USDA: $($u.usdaClass) ($($u.subclassLimitation))"
}

Write-Host "`n--- 3. ANÁLISIS AGROLÓGICO POR PUNTO (SANTA ANA) ---"
$pointReq = @{
    latitude = -27.4580
    longitude = -58.6500
    estimatedAreaHectares = 25.0
} | ConvertTo-Json

$analysis = Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/analyze-point' -Method Post -Body $pointReq -ContentType 'application/json'
Write-Host "Unidad Dominante: $($analysis.dominantSoilUnit.name) ($($analysis.dominantSoilUnit.symbol))"
Write-Host "Clase USDA: $($analysis.dominantSoilUnit.usdaClass) | Textura: $($analysis.dominantSoilUnit.surfaceTexture) | pH: $($analysis.dominantSoilUnit.phRange)"
Write-Host "Scores Agrológicos: Agrícola: $($analysis.agriculturalScore)/100 | Ganadero: $($analysis.livestockScore)/100 | Forestal: $($analysis.forestryScore)/100"
Write-Host "Receptividad Ganadera Estimada: $($analysis.carryingCapacity)"
Write-Host "Cultivos Aptos: $($analysis.dominantSoilUnit.recommendedCrops)"

Write-Host "`n--- 4. AUTENTICACIÓN (REGISTRO Y LOGIN) ---"
$uniqueId = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$testEmail = "productor_$uniqueId@terracorrientes.com"
$testPassword = "Password123!"

$regReq = @{
    fullName = "Ing. Agronomo Correntino"
    email = $testEmail
    password = $testPassword
    producerType = "Agropecuario"
} | ConvertTo-Json

$auth = Invoke-RestMethod -Uri 'http://localhost:5088/api/auth/register' -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($regReq)) -ContentType 'application/json; charset=utf-8'
Write-Host "Usuario registrado exitosamente: $($auth.user.fullName) (Email: $($auth.user.email))"

$token = $auth.token
Write-Host "Token JWT emitido: $($token.Substring(0, 35))... (Longitud: $($token.Length))"

$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "`n--- 5. GUARDAR PARCELA EVALUADA ---"
$parcelReq = @{
    name = "Chacra Santa Ana - Lote Los Citrus"
    cadastralId = "CTES-STA-8821"
    latitude = -27.4580
    longitude = -58.6500
    areaHectares = 25.0
} | ConvertTo-Json

$parcel = Invoke-RestMethod -Uri 'http://localhost:5088/api/parcels' -Method Post -Body $parcelReq -ContentType 'application/json' -Headers $headers
Write-Host "Parcela creada exitosamente en la cuenta del usuario!"
Write-Host "ID Parcela: $($parcel.id)"
Write-Host "Nombre: $($parcel.name)"
Write-Host "Superficie: $($parcel.areaHectares) Ha"
Write-Host "Suelo Dominante: $($parcel.latestAssessment.dominantSoilUnit.name)"

Write-Host "`n--- 6. OBTENER LISTADO DE PARCELAS DEL USUARIO ---"
$userParcels = Invoke-RestMethod -Uri 'http://localhost:5088/api/parcels' -Method Get -Headers $headers
Write-Host "Total parcelas guardadas en la cuenta: $($userParcels.Count)"
foreach ($p in $userParcels) {
    Write-Host " - $($p.name) (Suelo: $($p.dominantSoilSymbol), Score Agrícola: $($p.agriculturalScore))"
}

Write-Host "`n--- 7. GENERACIÓN Y DESCARGA DE INFORME TÉCNICO EN PDF (QuestPDF) ---"
$tempPdf = "$env:TEMP\Informe_Tecnico_TerraCorrientes_$uniqueId.pdf"
Invoke-WebRequest -Uri "http://localhost:5088/api/parcels/$($parcel.id)/report" -Headers $headers -OutFile $tempPdf

$pdfFileInfo = Get-Item $tempPdf
Write-Host "Informe PDF generado y descargado exitosamente!"
Write-Host "Ruta local: $tempPdf"
Write-Host "Tamaño del archivo: $($pdfFileInfo.Length) bytes"

Write-Host "`n========================================================"
Write-Host " ¡VERIFICACIÓN E2E DE LA API RESTFUL 100% EXITOSA! "
Write-Host "========================================================"
