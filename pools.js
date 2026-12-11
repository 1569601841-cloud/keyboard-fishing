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

  // 严格 ≤ 2 字的纯双字词库：完整保留原两字版全部词条，并在此基础上跨维度发散扩展
  wordPools: {
    silver: [
      // 原两字版保留
      "晚风", "凉水", "窗外", "低云", "句号", "借伞", "纸杯", "橘猫",
      "光斑", "冷茶", "雨滴", "走神", "刚醒", "空格", "路过", "静音",
      "石子", "走廊", "发呆", "微风", "玻璃", "白水",
      // 两字发散扩展（器物、食物、街景、自然）
      "电梯", "折扇", "糖纸", "青苔", "蝉鸣", "路灯", "天桥", "邮筒",
      "台阶", "窗帘", "落叶", "门缝", "雨棚", "铃铛", "耳机", "钥匙",
      "小票", "橡皮", "衬衫", "船票", "冰块", "气泡", "薄荷", "橘子",
      "海浪", "屋檐", "阳台", "书签", "信封", "纽扣", "茶杯", "咖啡",
      "面包", "风铃", "树影", "水洼", "斑马", "鸽子", "纸船", "云朵"
    ],
    koi: [
      // 原两字版保留
      "午睡", "未寄", "微喜", "雨停", "忘存", "轻声", "明天", "折角",
      "傍晚", "听雨", "半句", "喘气", "晃神", "留白", "漂浮", "失重",
      "暗涌", "余温", "微光", "慢拍",
      // 两字发散扩展（动作、奇思、感官、轻幽默）
      "偷懒", "银河", "海盐", "打盹", "鲸落", "霓虹", "倒影", "潮汐",
      "萤火", "微醺", "梦游", "云海", "闪电", "回音", "琥珀", "烟火",
      "发芽", "融化", "起飞", "翻墙", "潜逃", "冒泡", "偏航", "冬眠",
      "偷吃", "眨眼", "私奔", "迷路", "越狱", "开花", "起风", "失眠",
      "放空", "打鼾", "撒盐", "跳水", "仰泳", "发亮", "摇晃", "逃跑"
    ],
    ink: [
      // 原两字版保留
      "算了", "重写", "不发", "晚点", "放着", "微倦", "无事", "沉底",
      "未读", "停顿", "空白", "回声",
      // 两字发散扩展（时间、电脑摸鱼隐喻、情绪留白）
      "撤回", "缓存", "待机", "死机", "断点", "空行", "重启", "离线",
      "挂机", "折叠", "缓冲", "过期", "借口", "秘密", "伏笔", "失联",
      "黑屏", "摸鱼", "划水", "逃票", "缺席", "延迟", "空窗", "无解",
      "待定", "卡顿", "静音", "归档", "撤销", "跳过", "散场", "下班"
    ]
  }
};
