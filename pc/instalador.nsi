; Instalador de Hub: para el usuario actual, sin pedir administrador
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!define V "1.14.1"
!define CLAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\Hub-Planificador"
Name "Hub"
OutFile "../salida/Hub-Instalador.exe"
InstallDir "$LOCALAPPDATA\Programs\Hub Planificador"
RequestExecutionLevel user
SetCompressor /SOLID /FINAL lzma
SetCompressorDictSize 64
ManifestDPIAware true
VIProductVersion "${V}.0"
VIAddVersionKey "ProductName" "Hub"
VIAddVersionKey "FileDescription" "Instalador de Hub"
VIAddVersionKey "FileVersion" "${V}"
VIAddVersionKey "LegalCopyright" "Hub"
!define MUI_ICON "recursos/icono.ico"
!define MUI_UNICON "recursos/icono.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Hub.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir Hub"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

!macro CerrarHub
  ; si Hub está abierto no se puede reemplazar: se avisa en vez de cerrarlo a la fuerza
  reintentar:
  IfFileExists "$INSTDIR\Hub.exe" 0 seguir
  ClearErrors
  FileOpen $0 "$INSTDIR\Hub.exe" a
  IfErrors 0 cerrar
  MessageBox MB_RETRYCANCEL|MB_ICONINFORMATION "Hub está abierto. Cerralo y tocá Reintentar." /SD IDCANCEL IDRETRY reintentar
  Abort
  cerrar:
  FileClose $0
  seguir:
!macroend

Section
  SetShellVarContext current
  !insertmacro CerrarHub
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "../salida/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Hub.lnk" "$INSTDIR\Hub.exe"
  CreateShortcut "$DESKTOP\Hub.lnk" "$INSTDIR\Hub.exe"
  WriteRegStr HKCU "${CLAVE}" "DisplayName" "Hub"
  WriteRegStr HKCU "${CLAVE}" "DisplayVersion" "${V}"
  WriteRegStr HKCU "${CLAVE}" "Publisher" "Hub"
  WriteRegStr HKCU "${CLAVE}" "DisplayIcon" "$INSTDIR\Hub.exe"
  WriteRegStr HKCU "${CLAVE}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CLAVE}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CLAVE}" "NoModify" 1
  WriteRegDWORD HKCU "${CLAVE}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${CLAVE}" "EstimatedSize" $0
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  !insertmacro CerrarHub
  ; los datos (AppData\Roaming) no se tocan
  Delete "$SMPROGRAMS\Hub.lnk"
  Delete "$DESKTOP\Hub.lnk"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${CLAVE}"
  DeleteRegKey HKCU "Software\Classes\AppUserModelId\com.hub.planificador"
SectionEnd
