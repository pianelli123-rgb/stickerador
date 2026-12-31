!include "WordFunc.nsh"

; Si ya hay una Stickerador instalada, avisar antes de reemplazarla.
; En las actualizaciones automaticas (modo silencioso) no pregunta nada.
!macro customInit
  ${ifNot} ${Silent}
    ReadRegStr $R0 HKCU "${UNINSTALL_REGISTRY_KEY}" "DisplayVersion"
    ${if} $R0 != ""
      ${VersionCompare} "$R0" "${VERSION}" $R1
      ${if} $R1 == 0
        MessageBox MB_YESNO|MB_ICONQUESTION "Stickerador $R0 ya está instalada.$\n$\n¿Querés reinstalarla?" IDYES seguir
      ${elseif} $R1 == 1
        MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "Tenés instalada la $R0, que es más nueva que este instalador (${VERSION}).$\n$\nSí: instalar la versión vieja ${VERSION}$\nNo: quedarte con la actual $R0" IDYES seguir
      ${else}
        MessageBox MB_YESNO|MB_ICONQUESTION "Ya tenés instalada la versión $R0.$\n$\n¿Querés reemplazarla por la ${VERSION}?" IDYES seguir
      ${endif}
      Quit
      seguir:
    ${endif}
  ${endif}
!macroend
