// Metadata only. Do not infer the USB polling rate from coalesced frame events.
#[cfg(windows)]
#[tauri::command]
pub fn mouse_rates() -> Vec<u32> {
    use std::{mem::size_of, ptr::null_mut};
    use windows_sys::Win32::UI::Input::*;
    unsafe {
        let size = size_of::<RAWINPUTDEVICELIST>() as u32;
        let mut count = 0;
        if GetRawInputDeviceList(null_mut(), &mut count, size) != 0 || count == 0 {
            return vec![];
        }
        let mut devices = vec![RAWINPUTDEVICELIST::default(); count as usize];
        let n = GetRawInputDeviceList(devices.as_mut_ptr(), &mut count, size);
        if n == u32::MAX {
            return vec![];
        }
        devices
            .iter()
            .take(n as usize)
            .filter(|d| d.dwType == RIM_TYPEMOUSE)
            .map(|d| {
                let mut len = size_of::<RID_DEVICE_INFO>() as u32;
                let mut info = RID_DEVICE_INFO {
                    cbSize: len,
                    ..Default::default()
                };
                let read = GetRawInputDeviceInfoW(
                    d.hDevice,
                    RIDI_DEVICEINFO,
                    (&mut info as *mut RID_DEVICE_INFO).cast(),
                    &mut len,
                );
                if read == u32::MAX || read == 0 || info.dwType != RIM_TYPEMOUSE {
                    0
                } else {
                    info.Anonymous.mouse.dwSampleRate
                }
            })
            .collect()
    }
}
#[cfg(target_os = "linux")]
#[tauri::command]
pub fn mouse_rates() -> Vec<u32> {
    vec![]
}
