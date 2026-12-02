; Custom installer settings for Dust & Dynasties
; Note: "&&" shows as one "&" on the installer screens
; electron-builder adds this file to its own installer script

!ifndef BUILD_UNINSTALLER
  ; Finish page after installing
  !define MUI_FINISHPAGE_TITLE "Successfully installed Dust && Dynasties"
  !define MUI_FINISHPAGE_TEXT "Dust && Dynasties is ready to play.$\r$\n$\r$\nTick Open now to start the game, or click Finish to close this window."
  !define MUI_FINISHPAGE_RUN_TEXT "Open now"
!else
  ; Finish page after uninstalling
  !define MUI_UNFINISHPAGE_NOAUTOCLOSE
  !define MUI_FINISHPAGE_TITLE "Dust && Dynasties has been removed"
  !define MUI_FINISHPAGE_TEXT "Dust && Dynasties and all its files have been removed from this computer.$\r$\n$\r$\nClick Finish to close this window."
!endif

; Skip the "install for everyone or just me" page, always install just for this user (no admin needed)
!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

; Show the list of files being removed while uninstalling,
; and fix the "Dust Dynasties 0.1.0" text at the bottom of both windows (the & went missing)
!macro customHeader
  !ifdef BUILD_UNINSTALLER
    ShowUninstDetails show
  !endif
  BrandingText "Dust && Dynasties ${VERSION}"
!macroend
