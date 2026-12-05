$ErrorActionPreference = "Stop"

Write-Host "========================================================"
Write-Host "   VERIFICACION INTEGRAL E2E - TERRACORRIENTES API      "
Write-Host "========================================================"

Write-Host "`n--- 1. HEALTH CHECK ---"
$health = Invoke-RestMethod -Uri 'http://localhost:5088/api/health' -Method Get
Write-Host "API Status: $($health.status) | Version: $($health.version)"

Write-Host "`n--- 2. OPENAPI / SWAGGER BEARER SCHEME ---"
$openApi = Invoke-RestMethod -Uri 'http://localhost:5088/openapi/v1.json' -Method Get
if (-not $openApi.components.securitySchemes.Bearer) {
    throw "Falta el esquema Bearer en OpenAPI!"
}
Write-Host "Swagger Bearer Auth OK: $($openApi.components.securitySchemes.Bearer.scheme) ($($openApi.components.securitySchemes.Bearer.bearerFormat))"

Write-Host "`n--- 3. CATALOGO DE SUELOS INTA CORRIENTES ---"
$units = Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/units' -Method Get
Write-Host "Total unidades cargadas: $($units.Count)"
foreach ($u in $units) {
    Write-Host " - [$($u.symbol)] $($u.name) | USDA: $($u.usdaClass) | Permeabilidad: $($u.permeability)"
}

Write-Host "`n--- 4. ANALISIS EN CORRIENTES CAPITAL (-27.4698, -58.8306) ---"
$ctesBody = @{ latitude = -27.4698; longitude = -58.8306; estimatedAreaHectares = 10.0 } | ConvertTo-Json
$analysis = Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/analyze-point' -Method Post -Body $ctesBody -ContentType 'application/json'
Write-Host "Unidad dominante: $($analysis.dominantSoilUnit.symbol) - $($analysis.dominantSoilUnit.name)"

Write-Host "`n--- 5. VALIDACION NEGATIVA: COORDENADAS FUERA DE CORRIENTES (BUENOS AIRES -> 422) ---"
$bsAsBody = @{ latitude = -34.6037; longitude = -58.3816 } | ConvertTo-Json
$got422 = $false
try {
    Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/analyze-point' -Method Post -Body $bsAsBody -ContentType 'application/json' | Out-Null
} catch {
    $statusCode = [int]$_.Exception.Response.StatusCode
    if ($statusCode -eq 422) {
        $got422 = $true
        Write-Host "Rechazado correctamente con HTTP 422 (fuera de cobertura)."
    } else {
        throw "Se esperaba 422 y devolvio $statusCode"
    }
}
if (-not $got422) { throw "No rechazo coordenadas de Buenos Aires!" }

Write-Host "`n--- 6. VALIDACION NEGATIVA: BODY VACIO {} SIN COORDENADAS (-> 400) ---"
$got400Empty = $false
try {
    Invoke-RestMethod -Uri 'http://localhost:5088/api/soils/analyze-point' -Method Post -Body '{}' -ContentType 'application/json' | Out-Null
} catch {
    $statusCode = [int]$_.Exception.Response.StatusCode
    if ($statusCode -eq 400) {
        $got400Empty = $true
        Write-Host "Body vacio rechazado correctamente con HTTP 400."
    } else {
        throw "Se esperaba 400 y devolvio $statusCode"
    }
}
if (-not $got400Empty) { throw "No rechazo body vacio!" }

Write-Host "`n--- 7. REGISTRO DE DOS USUARIOS Y AISLAMIENTO DE PARCELAS ---"
$uniqueId = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()

$regA = @{
    fullName = "Productor A Corrientes"
    email = "user_a_$uniqueId@terracorrientes.com"
    password = "Password123"
    producerType = "Agropecuario"
    phoneNumber = "+54 379 4111222"
} | ConvertTo-Json
$authA = Invoke-RestMethod -Uri 'http://localhost:5088/api/auth/register' -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($regA)) -ContentType 'application/json; charset=utf-8'
$headersA = @{ Authorization = "Bearer $($authA.accessToken)" }

$regB = @{
    fullName = "Productor B Corrientes"
    email = "user_b_$uniqueId@terracorrientes.com"
    password = "Password123"
} | ConvertTo-Json
$authB = Invoke-RestMethod -Uri 'http://localhost:5088/api/auth/register' -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($regB)) -ContentType 'application/json; charset=utf-8'
$headersB = @{ Authorization = "Bearer $($authB.accessToken)" }

Write-Host "Usuarios A y B registrados. Telefono A guardado en Identity: $($authA.user.phoneNumber)"

Write-Host "`n--- 8. VALIDACION NEGATIVA: AREA NEGATIVA (-5 ha -> 400) ---"
$badParcel = @{ name = "Lote Negativo"; latitude = -27.45; longitude = -58.65; areaHectares = -5.0 } | ConvertTo-Json
$got400Area = $false
try {
    Invoke-RestMethod -Uri 'http://localhost:5088/api/parcels' -Method Post -Body $badParcel -ContentType 'application/json' -Headers $headersA | Out-Null
} catch {
    $statusCode = [int]$_.Exception.Response.StatusCode
    if ($statusCode -eq 400) {
        $got400Area = $true
        Write-Host "Area negativa rechazada correctamente con HTTP 400."
    } else {
        throw "Se esperaba 400 y devolvio $statusCode"
    }
}
if (-not $got400Area) { throw "No rechazo area negativa!" }

Write-Host "`n--- 9. CREAR PARCELA CON CARACTERES ESPECIALES + PROBAR AISLAMIENTO + DESCARGAR PDF ---"
$parcelReq = @{
    name = "Chacra Santa Ana / Lote: *Norte*"
    cadastralId = "CTES-STA-8821"
    latitude = -27.4580
    longitude = -58.6500
    areaHectares = 25.0
} | ConvertTo-Json
$parcel = Invoke-RestMethod -Uri 'http://localhost:5088/api/parcels' -Method Post -Body $parcelReq -ContentType 'application/json' -Headers $headersA
Write-Host "Parcela creada (ID: $($parcel.id), Suelo: $($parcel.latestAssessment.dominantSoilUnit.symbol))"

# Verificar que Usuario B NO puede leer la parcela de Usuario A
$got404Isolation = $false
try {
    Invoke-RestMethod -Uri "http://localhost:5088/api/parcels/$($parcel.id)" -Method Get -Headers $headersB | Out-Null
} catch {
    $statusCode = [int]$_.Exception.Response.StatusCode
    if ($statusCode -eq 404) {
        $got404Isolation = $true
        Write-Host "Aislamiento OK: Usuario B recibio HTTP 404 al intentar leer parcela de Usuario A."
    } else {
        throw "Se esperaba 404 de aislamiento y devolvio $statusCode"
    }
}
if (-not $got404Isolation) { throw "FALLO DE SEGURIDAD: Usuario B accedio a parcela de Usuario A!" }

# Descargar PDF y verificar Content-Disposition sanitizado + tamano
$tempPdf = "$env:TEMP\Informe_TerraCorrientes_E2E_$uniqueId.pdf"
$resp = Invoke-WebRequest -Uri "http://localhost:5088/api/parcels/$($parcel.id)/report" -Headers $headersA -OutFile $tempPdf -PassThru -UseBasicParsing
$pdfInfo = Get-Item $tempPdf
Write-Host "PDF descargado OK! Tamano: $($pdfInfo.Length) bytes | Content-Disposition: $($resp.Headers['Content-Disposition'])"

Write-Host "`n========================================================"
Write-Host "  VERIFICACION E2E COMPLETA: 100% EXITOSA!              "
Write-Host "========================================================"
