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

  // 手机竖屏专属：标准 4 行手机原生键盘布局（10 列大键，拇指好按）
  mobileLayout: [
    [
      { label: "Q", code: "KeyQ" }, { label: "W", code: "KeyW" }, { label: "E", code: "KeyE" },
      { label: "R", code: "KeyR" }, { label: "T", code: "KeyT" }, { label: "Y", code: "KeyY" },
      { label: "U", code: "KeyU" }, { label: "I", code: "KeyI" }, { label: "O", code: "KeyO" },
      { label: "P", code: "KeyP" }
    ],
    [
      { label: "A", code: "KeyA" }, { label: "S", code: "KeyS" }, { label: "D", code: "KeyD" },
      { label: "F", code: "KeyF" }, { label: "G", code: "KeyG" }, { label: "H", code: "KeyH" },
      { label: "J", code: "KeyJ" }, { label: "K", code: "KeyK" }, { label: "L", code: "KeyL" }
    ],
    [
      { label: "⇧", code: "ShiftLeft", u: 1.35 },
      { label: "Z", code: "KeyZ" }, { label: "X", code: "KeyX" }, { label: "C", code: "KeyC" },
      { label: "V", code: "KeyV" }, { label: "B", code: "KeyB" }, { label: "N", code: "KeyN" },
      { label: "M", code: "KeyM" },
      { label: "⌫", code: "Backspace", u: 1.35 }
    ],
    [
      { label: "123", code: "Digit1", u: 1.9 },
      { label: "空格", code: "Space", u: 5.2 },
      { label: "换行", code: "Enter", u: 2.3, isEnter: true }
    ]
  ],

  // 严格 ≤ 2 字：一半现代诗常用经典意象词 + 一半日常器物与轻巧发散词
  wordPools: {
    silver: [
      // 现代诗经典意象
      "晚风", "暮色", "细雨", "灯火", "雾气", "窗台", "月光", "渡口",
      "屋檐", "山风", "草木", "星屑", "低云", "海浪", "树影", "雨声",
      "水洼", "落叶", "青苔", "风铃", "纸船", "石子", "光斑", "微风",
      // 日常器物与街景
      "凉水", "纸杯", "白水", "冷茶", "借伞", "橘猫", "句号", "窗外",
      "走廊", "玻璃", "电梯", "折扇", "糖纸", "路灯", "天桥", "邮筒",
      "台阶", "窗帘", "门缝", "雨棚", "耳机", "钥匙", "小票", "船票",
      "冰块", "气泡", "薄荷", "阳台", "书签", "信封", "茶杯", "咖啡"
    ],
    koi: [
      // 现代诗感官与抒情
      "余温", "微凉", "潮汐", "倒影", "暗涌", "微光", "留白", "归途",
      "云海", "萤火", "琥珀", "烟火", "回音", "远方", "星河", "轻声",
      "雨停", "傍晚", "微喜", "听雨",
      // 轻巧动作与生活瞬间
      "午睡", "未寄", "折角", "半句", "喘气", "晃神", "漂浮", "失重",
      "慢拍", "走神", "刚醒", "发呆", "偷懒", "打盹", "微醺", "梦游",
      "发芽", "融化", "起飞", "冒泡", "冬眠", "私奔", "迷路", "开花"
    ],
    ink: [
      // 现代诗时间与留白
      "长夜", "黄昏", "空巷", "沉底", "回声", "空白", "停顿", "余烬",
      "孤灯", "寂静", "旧信", "秋水", "深海", "夜色", "微倦", "无事",
      // 克制的日常/摸鱼隐喻
      "算了", "重写", "不发", "晚点", "放着", "未读", "静音", "撤回",
      "待机", "空行", "离线", "折叠", "过期", "秘密", "伏笔", "失联",
      "摸鱼", "划水", "逃票", "缺席", "散场", "下班", "空格", "路过"
    ]
  }
};
