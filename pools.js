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

  // 140 个跨维度高发散度短词：日常器物 / 都市切片 / 奇思动作 / 轻幽默 / 电脑打工人隐喻
  wordPools: {
    silver: [
      "晚风", "冰美式", "自动门", "橘猫", "旧耳机", "便利店", "电梯", "折扇",
      "玻璃球", "晾衣绳", "糖纸", "末班车", "铁栏杆", "红绿灯", "热包子", "薄荷糖",
      "青苔", "纸飞机", "塑料袋", "旧船票", "蝉鸣", "路灯", "天桥", "电风扇",
      "西瓜皮", "白衬衫", "橡皮屑", "小票", "邮筒", "台阶", "窗帘", "盐汽水",
      "回形针", "水泥地", "落叶", "奶茶杯", "门缝", "玻璃罐", "橘子皮", "打火机",
      "雨棚", "凉水", "借伞", "纸杯", "冷茶", "雨滴", "一格电", "走廊", "石子", "铃铛"
    ],
    koi: [
      "失重", "偷懒", "银河", "海盐", "漂流瓶", "打盹", "鲸落", "霓虹",
      "折角", "倒影", "潮汐", "慢半拍", "萤火", "打哈欠", "微醺", "梦游",
      "云海", "闪电", "回音", "琥珀", "烟火", "捉迷藏", "发芽", "融化",
      "起飞", "翻墙", "潜逃", "冒泡", "打水漂", "偏航", "冬眠", "晒太阳",
      "偷吃", "眨眼", "荡秋千", "私奔", "吹泡泡", "迷路", "越狱", "开花",
      "起风", "失眠", "放空", "晃神", "留白", "微喜", "雨停", "傍晚", "午睡", "半句"
    ],
    ink: [
      "算了", "未读", "撤回", "草稿箱", "缓存", "静音", "待机", "死机",
      "断点", "空行", "重启", "离线", "挂机", "未保存", "折叠", "缓冲",
      "星期三", "六点半", "两点半", "过期", "借口", "秘密", "伏笔", "余温",
      "失联", "暂停键", "白噪音", "黑屏", "防沉迷", "摸鱼", "划水", "逃票",
      "缺席", "延迟", "回声", "沉底", "空窗", "无解", "待定", "不发"
    ]
  }
};
