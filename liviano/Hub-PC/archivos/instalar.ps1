# Instala Hub para este usuario, sin pedir administrador.
# Baja el motor oficial de Electron desde GitHub, comprueba que sea el original y le agrega Hub.
$ErrorActionPreference = 'Stop'
# Textos en el idioma de Windows: español, portugués o inglés.
$t = switch ((Get-UICulture).TwoLetterISOLanguageName) {
    'es' { @{
        falta = 'Falta la carpeta "archivos". Descomprimí todo el ZIP y probá de nuevo.'
        bits = 'Hub necesita Windows de 64 bits.'
        abierto = 'Hub está abierto. Cerralo y probá de nuevo.'
        actualiza = 'Actualizando Hub...'
        baja = 'Descargando (unos 160 MB). Puede tardar unos minutos...'
        rota = 'La descarga llegó dañada. Probá de nuevo.'
        instala = 'Instalando...'
        listo = 'Listo. Hub quedó en tu escritorio.'
        no = 'No se pudo instalar: '
    } }
    'pt' { @{
        falta = 'Falta a pasta "archivos". Extraia todo o ZIP e tente de novo.'
        bits = 'O Hub precisa do Windows de 64 bits.'
        abierto = 'O Hub está aberto. Feche e tente de novo.'
        actualiza = 'Atualizando o Hub...'
        baja = 'Baixando (uns 160 MB). Pode demorar alguns minutos...'
        rota = 'O arquivo baixado chegou com defeito. Tente de novo.'
        instala = 'Instalando...'
        listo = 'Pronto. O Hub está na sua área de trabalho.'
        no = 'Não foi possível instalar: '
    } }
    default { @{
        falta = 'The "archivos" folder is missing. Extract the whole ZIP and try again.'
        bits = 'Hub needs 64-bit Windows.'
        abierto = 'Hub is open. Close it and try again.'
        actualiza = 'Updating Hub...'
        baja = 'Downloading (about 160 MB). It may take a few minutes...'
        rota = 'The download arrived damaged. Try again.'
        instala = 'Installing...'
        listo = 'Done. Hub is on your desktop.'
        no = 'Could not install: '
    } }
}
$ProgressPreference = 'SilentlyContinue'
$version = '45.8.2'
$suma = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
$origen = $PSScriptRoot
$url = "https://github.com/electron/electron/releases/download/v$version/electron-v$version-win32-x64.zip"
$destino = Join-Path $env:LOCALAPPDATA 'Programs\Hub Planificador'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('hub-' + [Guid]::NewGuid().ToString('N'))
try {
    if (-not (Test-Path -LiteralPath (Join-Path $origen 'app.asar'))) { throw $t.falta }
    if (-not [Environment]::Is64BitOperatingSystem) { throw $t.bits }
    $exe = Join-Path $destino 'Hub.exe'
    if (Get-Process -Name 'Hub' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe }) { throw $t.abierto }

    # Si el motor ya está (mismo número de versión), solo se cambia la app: no se baja nada.
    $marca = Join-Path $destino 'version'
    $ultimo = Join-Path $destino 'vulkan-1.dll'
    if ((Test-Path -LiteralPath $exe) -and (Test-Path -LiteralPath $ultimo) -and (Test-Path -LiteralPath $marca) -and ((Get-Content -LiteralPath $marca -Raw).Trim() -eq $version)) {
        Write-Host $t.actualiza
        Copy-Item -LiteralPath (Join-Path $origen 'app.asar') -Destination (Join-Path $destino 'resources') -Force
        Copy-Item -LiteralPath (Join-Path $origen 'icono.ico') -Destination $destino -Force
    } else {
        New-Item -ItemType Directory -Path $tmp | Out-Null
        $zip = Join-Path $tmp 'motor.zip'
        Write-Host $t.baja
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        (New-Object Net.WebClient).DownloadFile($url, $zip)
        if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $suma) { throw $t.rota }

        Write-Host $t.instala
        $nuevo = Join-Path $tmp 'hub'
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $nuevo)
        Rename-Item -LiteralPath (Join-Path $nuevo 'electron.exe') -NewName 'Hub.exe'
        $rec = Join-Path $nuevo 'resources'
        Remove-Item -LiteralPath (Join-Path $rec 'default_app.asar') -ErrorAction SilentlyContinue
        Copy-Item -LiteralPath (Join-Path $origen 'app.asar') -Destination $rec
        Copy-Item -LiteralPath (Join-Path $origen 'icono.ico') -Destination $nuevo
        New-Item -ItemType Directory -Force -Path $destino | Out-Null
        Copy-Item -Path (Join-Path $nuevo '*') -Destination $destino -Recurse -Force
    }

    $ws = New-Object -ComObject WScript.Shell
    foreach ($carpeta in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
        $a = $ws.CreateShortcut((Join-Path $carpeta 'Hub.lnk'))
        $a.TargetPath = $exe
        $a.WorkingDirectory = $destino
        $a.IconLocation = (Join-Path $destino 'icono.ico')
        $a.Save()
    }
    Start-Process -FilePath $exe
    Write-Host ''
    Write-Host $t.listo -ForegroundColor Green
} catch {
    Write-Host ''
    Write-Host ($t.no + $_.Exception.Message) -ForegroundColor Yellow
    exit 1
} finally {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
