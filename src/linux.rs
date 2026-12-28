// Grab only the focused app's X window. X releases this grab if it is unmapped.
use std::{ptr, sync::Mutex, time::Instant};
use x11_dl::xlib::*;
type Batch = Vec<(u64, i32, i32, u16)>;
struct Pointer {
    x: Xlib,
    display: *mut Display,
    window: Window,
    cursor: Cursor,
    origin: (i32, i32),
    pos: (i32, i32),
    start: Instant,
}
// Dedicated X connection. All access is serialized by STATE.
unsafe impl Send for Pointer {}
static STATE: Mutex<Option<Pointer>> = Mutex::new(None);
impl Drop for Pointer {
    fn drop(&mut self) {
        unsafe {
            let x = &self.x;
            let d = self.display;
            (x.XUngrabPointer)(d, CurrentTime);
            (x.XWarpPointer)(d, 0, self.window, 0, 0, 0, 0, self.origin.0, self.origin.1);
            (x.XFreeCursor)(d, self.cursor);
            (x.XCloseDisplay)(d);
        }
    }
}
#[tauri::command]
pub fn capture(window: tauri::WebviewWindow, active: bool) -> bool {
    let mut state = STATE.lock().unwrap();
    *state = None;
    if !active {
        return true;
    }
    if !window.is_focused().unwrap_or(false) {
        return false;
    }
    let Ok(x) = Xlib::open() else { return false };
    unsafe {
        let d = (x.XOpenDisplay)(ptr::null());
        if d.is_null() {
            return false;
        }
        let mut w = 0;
        let mut revert = 0;
        (x.XGetInputFocus)(d, &mut w, &mut revert);
        if w <= 1 {
            (x.XCloseDisplay)(d);
            return false;
        }
        let mut root = 0;
        let mut child = 0;
        let (mut rx, mut ry, mut a, mut b, mut mask) = (0, 0, 0, 0, 0);
        (x.XQueryPointer)(
            d, w, &mut root, &mut child, &mut rx, &mut ry, &mut a, &mut b, &mut mask,
        );
        let pix = (x.XCreateBitmapFromData)(d, w, b"\0".as_ptr().cast(), 1, 1);
        let mut color: XColor = std::mem::zeroed();
        let cursor = (x.XCreatePixmapCursor)(d, pix, pix, &mut color, &mut color, 0, 0);
        (x.XFreePixmap)(d, pix);
        let result = (x.XGrabPointer)(
            d,
            w,
            False,
            (ButtonPressMask | ButtonReleaseMask | PointerMotionMask) as u32,
            GrabModeAsync,
            GrabModeAsync,
            w,
            cursor,
            CurrentTime,
        );
        if result != GrabSuccess {
            (x.XCloseDisplay)(d);
            return false;
        }
        *state = Some(Pointer {
            x,
            display: d,
            window: w,
            cursor,
            origin: (a, b),
            pos: (a, b),
            start: Instant::now(),
        });
        true
    }
}
#[tauri::command]
pub fn samples() -> Batch {
    let mut state = STATE.lock().unwrap();
    let Some(p) = state.as_mut() else {
        return vec![];
    };
    let mut out = vec![];
    unsafe {
        let x = &p.x;
        let d = p.display;
        while (x.XPending)(d) > 0 {
            let mut e: XEvent = std::mem::zeroed();
            (x.XNextEvent)(d, &mut e);
            let t = p.start.elapsed().as_micros() as u64;
            match e.get_type() {
                MotionNotify => {
                    let pos = (e.motion.x, e.motion.y);
                    out.push((t, pos.0 - p.pos.0, pos.1 - p.pos.1, 0));
                    p.pos = pos;
                }
                ButtonPress | ButtonRelease if e.button.button == 1 => {
                    out.push((t, 0, 0, if e.get_type() == ButtonPress { 1 } else { 2 }))
                }
                _ => {}
            }
        }
        // Recenter without counting the synthetic warp as user input.
        if !out.is_empty() {
            let mut attr: XWindowAttributes = std::mem::zeroed();
            (x.XGetWindowAttributes)(d, p.window, &mut attr);
            let (a, b) = p.pos;
            if a < 120 || b < 120 || a > attr.width - 120 || b > attr.height - 120 {
                let center = (attr.width / 2, attr.height / 2);
                (x.XWarpPointer)(d, 0, p.window, 0, 0, 0, 0, center.0, center.1);
                (x.XFlush)(d);
                p.pos = center;
            }
        }
    }
    out
}
pub fn release() {
    *STATE.lock().unwrap() = None
}
