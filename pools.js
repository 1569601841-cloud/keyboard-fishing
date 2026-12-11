window.FISHING_DATA = {
  layout: [
    [
      { label: "Esc", code: "Escape", u: 1.1 },
      { label: "1", code: "Digit1" }, { label: "2", code: "Digit2" }, { label: "3", code: "Digit3" },
      { label: "4", code: "Digit4" }, { label: "5", code: "Digit5" }, { label: "6", code: "Digit6" },
      { label: "7", code: "Digit7" }, { label: "8", code: "Digit8" }, { label: "9", code: "Digit9" },
      { label: "0", code: "Digit0" }, { label: "-", code: "Minus" }, { label: "=", code: "Equal" },
      { label: "⌫", code: "Backspace", u: 1.9 }
    ],
    [
      { label: "Tab", code: "Tab", u: 1.5 },
      { label: "Q", code: "KeyQ" }, { label: "W", code: "KeyW" }, { label: "E", code: "KeyE" },
      { label: "R", code: "KeyR" }, { label: "T", code: "KeyT" }, { label: "Y", code: "KeyY" },
      { label: "U", code: "KeyU" }, { label: "I", code: "KeyI" }, { label: "O", code: "KeyO" },
      { label: "P", code: "KeyP" }, { label: "[", code: "BracketLeft" }, { label: "]", code: "BracketRight" },
      { label: "\\", code: "Backslash", u: 1.5 }
    ],
    [
      { label: "Caps", code: "CapsLock", u: 1.75 },
      { label: "A", code: "KeyA" }, { label: "S", code: "KeyS" }, { label: "D", code: "KeyD" },
      { label: "F", code: "KeyF" }, { label: "G", code: "KeyG" }, { label: "H", code: "KeyH" },
      { label: "J", code: "KeyJ" }, { label: "K", code: "KeyK" }, { label: "L", code: "KeyL" },
      { label: ";", code: "Semicolon" }, { label: "'", code: "Quote" },
      { label: "Enter", code: "Enter", u: 2.25, isEnter: true }
    ],
    [
      { label: "Shift", code: "ShiftLeft", u: 2.25 },
      { label: "Z", code: "KeyZ" }, { label: "X", code: "KeyX" }, { label: "C", code: "KeyC" },
      { label: "V", code: "KeyV" }, { label: "B", code: "KeyB" }, { label: "N", code: "KeyN" },
      { label: "M", code: "KeyM" }, { label: ",", code: "Comma" }, { label: ".", code: "Period" },
      { label: "/", code: "Slash" }, { label: "Shift", code: "ShiftRight", u: 2.75 }
    ],
    [
      { label: "Ctrl", code: "ControlLeft", u: 1.3 },
      { label: "Opt", code: "AltLeft", u: 1.3 },
      { label: "Cmd", code: "MetaLeft", u: 1.4 },
      { label: "Space", code: "Space", u: 6.2 },
      { label: "Cmd", code: "MetaRight", u: 1.4 },
      { label: "Opt", code: "AltRight", u: 1.3 },
      { label: "Fn", code: "Fn", u: 1.3 }
    ]
  ],

  // 精简为 1-3 字的纯字词（诗歌骰子质感，不给长句子）
  wordPools: {
    silver: [
      "晚风", "凉水", "旧耳机", "窗外", "低云", "句号", "借伞", "纸杯",
      "橘猫", "光斑", "冷茶", "雨滴", "走神", "刚醒", "空格", "路过",
      "静音", "石子", "走廊", "发呆", "微风", "玻璃", "一格电", "白水"
    ],
    koi: [
      "午睡", "未寄", "微喜", "雨停", "忘存", "轻声", "明天", "折角",
      "傍晚", "听雨", "半句", "喘气", "晃神", "留白", "漂浮", "失重",
      "暗涌", "余温", "微光", "慢拍"
    ],
    ink: [
      "算了", "重写", "不发", "晚点", "放着", "微倦", "无事", "沉底",
      "未读", "停顿", "空白", "回声"
    ]
  }
};
