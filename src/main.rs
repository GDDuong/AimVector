#![windows_subsystem = "windows"]
#[cfg(target_os = "linux")]
mod linux;
mod polling;
mod score;
mod storage;
#[cfg(windows)]
mod win {
    use std::sync::Mutex;
    use tauri::WebviewWindow;
    use windows_sys::Win32::{
        Foundation::POINT,
        UI::WindowsAndMessaging::{GetCursorPos, GetForegroundWindow, SetCursorPos},
    };
    fn position() -> Result<POINT, String> {
        let mut pt = POINT::default();
        if unsafe { GetCursorPos(&mut pt) } == 0 {
            return Err("Cannot read mouse position".into());
        }
        Ok(pt)
    }
    struct Capture {
        origin: POINT,
        last: POINT,
        center: POINT,
        radius: i32,
    }
    static STATE: Mutex<Option<Capture>> = Mutex::new(None);
    fn foreground(window: &WebviewWindow) -> bool {
        window
            .hwnd()
            .is_ok_and(|h| h.0 == unsafe { GetForegroundWindow() })
    }
    // Compatibility path for WebView2 runtimes that deny pointer lock.
    #[tauri::command]
    pub fn capture(window: WebviewWindow, active: bool) -> bool {
        let mut state = STATE.lock().unwrap();
        if let Some(old) = state.take() {
            if foreground(&window) {
                let _ = unsafe { SetCursorPos(old.origin.x, old.origin.y) };
            }
        }
        if !active {
            return true;
        }
        if !foreground(&window) {
            return false;
        }
        let (Ok(origin), Ok(size), Ok(top)) =
            (position(), window.inner_size(), window.inner_position())
        else {
            return false;
        };
        let center = POINT {
            x: top.x + (size.width / 2) as i32,
            y: top.y + (size.height / 2) as i32,
        };
        if unsafe { SetCursorPos(center.x, center.y) } == 0 {
            return false;
        }
        *state = Some(Capture {
            origin,
            last: center,
            center,
            radius: (size.width.min(size.height) / 3) as i32,
        });
        true
    }
    #[tauri::command]
    pub fn samples(window: WebviewWindow) -> Result<Vec<(u64, i32, i32, u16)>, String> {
        let mut state = STATE.lock().unwrap();
        if !foreground(&window) {
            *state = None;
            return Err("Window lost focus".into());
        }
        let Some(p) = state.as_mut() else {
            return Ok(vec![]);
        };
        let now = position()?;
        let (dx, dy) = (now.x - p.last.x, now.y - p.last.y);
        p.last = now;
        if (now.x - p.center.x).abs().max((now.y - p.center.y).abs()) > p.radius {
            if unsafe { SetCursorPos(p.center.x, p.center.y) } == 0 {
                return Err("Cannot recenter mouse".into());
            }
            p.last = p.center;
        }
        Ok(vec![(0, dx, dy, 0)])
    }
}
#[tauri::command]
fn scores(rows: Vec<[f64; 5]>, weights: [f64; 5]) -> Vec<f64> {
    score::calculate(&rows, weights)
}
fn main() {
    #[cfg(target_os = "linux")]
    std::env::set_var("GDK_BACKEND", "x11");
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = {
        builder.invoke_handler(tauri::generate_handler![
            win::capture,
            win::samples,
            storage::read_state,
            polling::mouse_rates,
            storage::write_state,
            scores
        ])
    };
    #[cfg(target_os = "linux")]
    let builder = builder
        .on_window_event(|_, e| {
            if matches!(
                e,
                tauri::WindowEvent::Focused(false) | tauri::WindowEvent::CloseRequested { .. }
            ) {
                linux::release()
            }
        })
        .invoke_handler(tauri::generate_handler![
            linux::capture,
            linux::samples,
            storage::read_state,
            polling::mouse_rates,
            storage::write_state,
            scores
        ]);
    builder
        .run(tauri::generate_context!())
        .expect("AimVector startup failed");
}
