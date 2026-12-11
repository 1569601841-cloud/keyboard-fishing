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

  // 完整保留原版全部词条，并在此基础上叠加发散扩展词
  wordPools: {
    silver: [
      // 原版保留
      "晚风", "走神", "半杯凉水", "旧耳机", "云很低", "路过", "不想解释",
      "刚好", "没关系", "窗外的树", "一颗句号", "借来的伞", "白开水", "听见雨声",
      "暂停", "多余的空格", "轻轻的", "没有然后", "一格电", "走廊尽头", "刚醒",
      "冷掉的茶", "午后光斑", "楼下橘猫", "纸杯", "雨滴", "慢吞吞", "静音",
      "生锈的回形针", "半块饼干屑", "一根猫毛", "磨平的橡皮", "褪色的小票", "松掉的螺丝",
      // 扩展发散
      "冰美式", "自动门", "便利店", "电梯", "折扇", "玻璃球", "晾衣绳", "糖纸",
      "末班车", "铁栏杆", "红绿灯", "热包子", "薄荷糖", "青苔", "纸飞机",
      "塑料袋", "旧船票", "蝉鸣", "路灯", "天桥", "电风扇", "西瓜皮",
      "白衬衫", "邮筒", "台阶", "窗帘", "盐汽水", "水泥地", "落叶",
      "奶茶杯", "门缝", "玻璃罐", "橘子皮", "打火机", "雨棚", "铃铛"
    ],
    koi: [
      // 原版保留
      "星期三的午睡", "忘记保存", "一点点喜欢", "慢慢来", "没寄出的信",
      "发呆十分钟", "明天再说", "微小的快乐", "假装在思考", "雨停之前",
      "折了一角的纸", "傍晚六点半", "没说完的话", "偷偷喘口气",
      // 扩展发散
      "失重", "偷懒", "银河", "海盐", "漂流瓶", "打盹", "鲸落", "霓虹",
      "倒影", "潮汐", "慢半拍", "萤火", "打哈欠", "微醺", "梦游", "云海",
      "闪电", "回音", "琥珀", "烟火", "捉迷藏", "发芽", "融化", "起飞",
      "翻墙", "潜逃", "冒泡", "打水漂", "偏航", "冬眠", "晒太阳", "偷吃",
      "眨眼", "荡秋千", "私奔", "吹泡泡", "迷路", "越狱", "开花", "留白"
    ],
    ink: [
      // 原版保留
      "算了", "未读", "重写", "不发", "晚点", "放着", "停顿", "空白", "沉底", "回声",
      "有点累", "无事", "先放一放",
      // 扩展发散
      "撤回", "草稿箱", "缓存", "待机", "死机", "断点", "空行", "重启",
      "离线", "挂机", "折叠", "缓冲", "两点半", "过期", "借口", "秘密",
      "伏笔", "余温", "失联", "暂停键", "白噪音", "黑屏", "防沉迷",
      "摸鱼", "划水", "逃票", "缺席", "延迟", "空窗", "无解", "待定"
    ]
  }
};
