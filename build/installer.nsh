; SFides — tuỳ chỉnh trình cài đặt Windows (NSIS)
;  1) Cài mới: thư mục mặc định ở ổ cứng D, E, F… (ổ cố định đầu tiên khác C); máy chỉ có ổ C thì cài vào C như thường.
;     Cài lại/nâng cấp: giữ nguyên thư mục đã cài trước đó. Người dùng vẫn bấm "Duyệt" để chọn nơi khác.
;  2) Dữ liệu người dùng nằm ở <thư mục cài>\data → khi gỡ cài đặt (hoặc nâng cấp) KHÔNG được xóa thư mục "data".

!macro customInit
  ${If} $hasPerUserInstallation == "0"
  ${AndIf} $hasPerMachineInstallation == "0"
    Push $0
    Push $1
    Push $2
    StrCpy $1 0
    sfDriveLoop:
      StrCpy $2 "DEFGHIJKLMNOPQRSTUVWXYZ" 1 $1
      StrCmp $2 "" sfDriveDone
      System::Call 'kernel32::GetDriveTypeW(w "$2:\")i.r0'
      IntCmp $0 3 sfDriveFound
      IntOp $1 $1 + 1
      Goto sfDriveLoop
    sfDriveFound:
      StrCpy $INSTDIR "$2:\${APP_FILENAME}"
    sfDriveDone:
    Pop $2
    Pop $1
    Pop $0
  ${EndIf}
!macroend

!macro customRemoveFiles
  SetOutPath $TEMP
  FindFirst $0 $1 "$INSTDIR\*.*"
  sfRmLoop:
    StrCmp $1 "" sfRmDone
    StrCmp $1 "." sfRmNext
    StrCmp $1 ".." sfRmNext
    StrCmp $1 "data" sfRmNext
    IfFileExists "$INSTDIR\$1\*.*" 0 +3
      RMDir /r "$INSTDIR\$1"
      Goto sfRmNext
    Delete "$INSTDIR\$1"
  sfRmNext:
    FindNext $0 $1
    Goto sfRmLoop
  sfRmDone:
  FindClose $0
  RMDir "$INSTDIR"
!macroend
