// SPDX-License-Identifier: MPL-2.0
// This module adapts text input and the display buffer. All rasterization is in main/ui.c.

export const themes = ['system', 'light', 'dark']         ;

const encoder = new TextEncoder();
const controls = /[\x00-\x09\x0b-\x1f\x7f-\x9f]/;

export async function createUI(binary             ) {
  const { instance } = await WebAssembly.instantiate(binary);
  const ui = instance.exports                 ;
  const input = new Uint8Array(ui.memory.buffer, ui.ui_input(), 513);
  const pixels = new Uint8Array(ui.memory.buffer, ui.ui_frame(), 240 * 320 / 8);
  // Return a borrowed view, valid until the next render on this instance.
  const notes = ({ text, saved, size = 15, start = text.length, end = text.length, writable = true, available = true }      ) => {
    if (text.length > 512 || controls.test(text) || !text.isWellFormed() ||
        !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end ||
        end > text.length || !text.slice(0, start).isWellFormed() || !text.slice(0, end).isWellFormed()) return;
    const bytes = encoder.encode(text);
    if (bytes.length > 512) return;
    const flags = (available ? writable ? 1 : 0 : 4) | (text === saved ? 0 : 2);
    input.set(bytes);
    input[bytes.length] = 0;
    ui.ui_notes(input.byteOffset, encoder.encode(text.slice(0, start)).length,
      encoder.encode(text.slice(0, end)).length, flags, size);
    return pixels;
  };
  // The firmware adapter supplies real readings. The browser only reports its own runtime.
  function system(state           , size = 15, firmware                                     ,
                  display                                 ) {
    if (state.page === 'Settings') {
      ui.ui_settings(state.selection, size, themes.indexOf(display?.theme ?? 'system'), +(display?.saved === false));
      return pixels;
    }
    const page = ['Splash', 'Home', 'Status', 'About'].indexOf(state.page);
    if (page < 0) throw Error('Expected a system page');
    let detail = 0, target = 0;
    if (firmware) {
      const a = encoder.encode(firmware.detail + '\0'), b = encoder.encode(firmware.target + '\0');
      if (a.length + b.length > input.length) throw Error('Invalid system details');
      input.set(a);
      input.set(b, a.length);
      detail = input.byteOffset;
      target = detail + a.length;
    }
    ui.ui_system(page, state.selection, size, state.identity, +state.storage, detail, target);
    return pixels;
  }
  function adjust(action               , size        , theme       ) {
    return action <= 10 ? { size: ui.ui_adjust(action, size), theme }
      : { size, theme: themes[ui.ui_adjust(action, themes.indexOf(theme))] };
  }
  function timer(view                       , size = 15) {
    const flags = view ? +view.running | (+view.writable << 1) | (+!!view.error << 2) : 0;
    ui.ui_timer(view?.remaining ?? 0, view?.duration ?? 0, flags, size);
    return pixels;
  }
  function device(selection        , size        , supported        , ready        , enabled        ) {
    ui.ui_device(selection, size, supported, ready, enabled);
    return pixels;
  }
  function finder(selection        , size        , state        , blocked         , mesh = false) {
    ui.ui_finder(selection, size, state, +blocked, +mesh);
    return pixels;
  }
  function power(selection        , size        , flags        , battery        ) {
    ui.ui_power(selection, size, flags, battery);
    return pixels;
  }
  function sleep(size        ) {
    ui.ui_sleep(size);
    return pixels;
  }
  function widgets(layout            , value        , caption        , focus        , size        ) {
    if (layout.length !== 144 || !/^[ -~]{0,16}$/.test(value) || !/^[ -~]{0,20}$/.test(caption))
      throw Error('Invalid widget frame');
    input.set(layout);
    input.set(encoder.encode(value + '\0'), 144);
    input.set(encoder.encode(caption + '\0'), 161);
    ui.ui_widgets(input.byteOffset, input.byteOffset + 144, input.byteOffset + 161, focus, size);
    return pixels;
  }
  function launcher(selection        , size        , title        ) {
    if (!/^[ -~]{1,15}$/.test(title)) throw Error('Invalid app title');
    input.set(encoder.encode(title + '\0'));
    ui.ui_launcher(selection, size, input.byteOffset);
    return pixels;
  }
  function sheet(lines            , size        ) {
    if (lines.length !== 768) throw Error('Invalid sheet');
    new Uint8Array(ui.memory.buffer, ui.ui_input(), lines.length).set(lines);
    ui.ui_sheet(ui.ui_input(), size);
    return pixels;
  }
  function language(it         ) { ui.ui_language(+it); }
  function calendarText(offset        , value        , limit        ) {
    if (value.length > limit || /[^ -~]/.test(value)) throw Error('Invalid calendar field');
    input.set(encoder.encode(value + '\0'), offset);
    return input.byteOffset + offset;
  }
  function calendar(now        , stamp        , title        , hint        , mode        , lead        , size        ) {
    ui.ui_calendar(calendarText(0, now, 16), calendarText(17, stamp, 16),
      calendarText(34, title, 14), calendarText(49, hint, 16), mode, lead, size);
    return pixels;
  }
  function pending(size        ) {
    ui.ui_pending(size, 1);
    return pixels;
  }
  function reminder(title        , stamp        , size        ) {
    input.fill(0, 0, 80);
    encoder.encodeInto(title, input.subarray(0, 79));
    ui.ui_reminder(input.byteOffset, calendarText(80, stamp, 16), size);
    return pixels;
  }
  function clock(stamp        , zone        , hint        , mode        , automatic         , size        ) {
    ui.ui_clock(calendarText(0, stamp, 16), calendarText(17, zone, 9), calendarText(27, hint, 19), mode, +automatic, size);
    return pixels;
  }
  return Object.assign(notes, { widgets, launcher, system, sheet, language, adjust, timer, device, finder, power, sleep, calendar, pending, reminder, clock });
}
