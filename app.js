(() => {
  "use strict";

  const app = document.getElementById("app");
  const toastHost = document.getElementById("toast-host");
  const LS_ENTRIES = "idiary.entries.v1";
  const LS_LANG = "idiary.lang";
  const LS_WEATHER = "idiary.weather.v1";
  const LS_AI_KEY = "idiary.deepseek.key";
  const WEATHER_TTL = 30 * 60 * 1000;

  const ICON_PATHS = {
    home: '<path d="M4.2 10.7 12 4.4l7.8 6.3"/><path d="M6.4 9.4v9.9h11.2V9.4"/><path d="M10 19.3v-5.1h4v5.1"/>',
    calendar: '<rect x="4" y="5.6" width="16" height="14.4" rx="2.4"/><path d="M8.2 3.6v4M15.8 3.6v4M4 10.2h16"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.1"/><path d="m15.4 15.4 4.1 4.1"/>',
    compose: '<path d="m4.8 19.2 4.2-1L19.3 7.9a2.18 2.18 0 0 0-3.1-3.1L5.9 15.1l-1.1 4.1Z"/><path d="m14.1 6.9 3.1 3.1"/>',
    close: '<path d="m6.2 6.2 11.6 11.6M17.8 6.2 6.2 17.8"/>',
    back: '<path d="M14.7 5.4 8.1 12l6.6 6.6"/>',
    check: '<path d="m5.2 12.5 4.2 4.1L18.9 7"/>',
    more: '<circle cx="5.4" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="18.6" cy="12" r="1.25" fill="currentColor" stroke="none"/>',
    chevronLeft: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    copy: '<rect x="8.2" y="8.2" width="11" height="11" rx="2"/><path d="M15.8 8.2V6.6a2 2 0 0 0-2-2H6.6a2 2 0 0 0-2 2v7.2a2 2 0 0 0 2 2h1.6"/>',
    trash: '<path d="M5.2 7.4h13.6M9.3 7.4V5.3h5.4v2.1M7 7.4l.8 11.1h8.4L17 7.4M10.4 10.6v4.8M13.6 10.6v4.8"/>',
    export: '<path d="M12 4.2v10.6M7.8 8.6 12 4.4l4.2 4.2"/><path d="M5 14.4v4a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6v-4"/>',
    import: '<path d="M12 14.8V4.2M7.8 10.4 12 14.6l4.2-4.2"/><path d="M5 14.4v4a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6v-4"/>',
    clock: '<circle cx="12" cy="12" r="7.4"/><path d="M12 7.8v4.5l3.1 1.8"/>',
    quote: '<path d="M9.4 6.4C6.7 7.8 5.2 9.9 5.2 12.7c0 2.4 1.2 4 3.1 4 1.6 0 2.7-1.1 2.7-2.6 0-1.4-1-2.4-2.3-2.4-.3 0-.6 0-.8.1.1-1.3.9-2.5 2.3-3.4l-.8-2Zm8.8 0c-2.7 1.4-4.2 3.5-4.2 6.3 0 2.4 1.2 4 3.1 4 1.6 0 2.7-1.1 2.7-2.6 0-1.4-1-2.4-2.3-2.4-.3 0-.6 0-.8.1.1-1.3.9-2.5 2.3-3.4l-.8-2Z"/>',
    list: '<path d="M8.4 6h11.4M8.4 12h11.4M8.4 18h11.4"/><circle cx="4.2" cy="6" r=".9" fill="currentColor" stroke="none"/><circle cx="4.2" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="4.2" cy="18" r=".9" fill="currentColor" stroke="none"/>',
    book: '<path d="M4.8 5.2h6.1a2.6 2.6 0 0 1 2.6 2.6v11.1H7.4a2.6 2.6 0 0 1-2.6-2.6V5.2Z"/><path d="M15.8 7.8h3.4v11.1h-3.4M7.7 9h3.1M7.7 11.8h3.1"/>',
    sparkle: '<path d="M12 3.4c.7 4.8 3 7.1 7.8 7.8-4.8.7-7.1 3-7.8 7.8-.7-4.8-3-7.1-7.8-7.8 4.8-.7 7.1-3 7.8-7.8Z"/><path d="M18.9 4.2c.2 1.3.8 1.9 2.1 2.1-1.3.2-1.9.8-2.1 2.1-.2-1.3-.8-1.9-2.1-2.1 1.3-.2 1.9-.8 2.1-2.1Z"/>',
    pin: '<path d="M12 21s6.4-5.3 6.4-10.1A6.4 6.4 0 0 0 5.6 10.9C5.6 15.7 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.2"/>',
    key: '<circle cx="8.1" cy="15.9" r="3.6"/><path d="m10.7 13.3 8.1-8.1M16 8l2.1 2.1M18.6 5.4 20.7 7.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6"/>',
    cloud: '<path d="M6.7 18.4h10a3.4 3.4 0 0 0 .5-6.8 5.3 5.3 0 0 0-10.2 1.1 3 3 0 0 0-.3 5.7Z"/>',
    partly: '<circle cx="8" cy="8" r="2.7"/><path d="M8 2.8v1.5M2.8 8h1.5M4.3 4.3l1.1 1.1M11.7 4.3l-1.1 1.1"/><path d="M9.8 18.5h8a3 3 0 0 0 .4-6 4.7 4.7 0 0 0-9 .9 2.7 2.7 0 0 0 .6 5.1Z"/>',
    rain: '<path d="M6.7 14.9h10a3.4 3.4 0 0 0 .5-6.8A5.3 5.3 0 0 0 7 9.2a3 3 0 0 0-.3 5.7Z"/><path d="m8.2 18-.9 2.2M12 18l-.9 2.2M15.8 18l-.9 2.2"/>',
    snow: '<path d="M6.7 13.7h10a3.4 3.4 0 0 0 .5-6.8A5.3 5.3 0 0 0 7 8a3 3 0 0 0-.3 5.7Z"/><path d="M8 18h.1M12 20h.1M16 18h.1M10 21h.1M14 17h.1"/>',
    fog: '<path d="M6.7 12.8h10a3.4 3.4 0 0 0 .5-6.8A5.3 5.3 0 0 0 7 7.1a3 3 0 0 0-.3 5.7Z"/><path d="M4.5 16h15M7 19h10"/>',
    storm: '<path d="M6.7 14.2h10a3.4 3.4 0 0 0 .5-6.8A5.3 5.3 0 0 0 7 8.5a3 3 0 0 0-.3 5.7Z"/><path d="m12.3 16-2 3h3l-2 3"/>',
    music: '<path d="M9.4 18.2V6.8l9.2-2.1v11.1"/><ellipse cx="7.1" cy="18.2" rx="2.35" ry="1.85"/><ellipse cx="16.3" cy="15.8" rx="2.35" ry="1.85"/>',
    play: '<path d="m8.4 5.8 9.6 6.2-9.6 6.2V5.8Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.2 5.5h2.2v13H8.2zM13.6 5.5h2.2v13h-2.2z" fill="currentColor" stroke="none"/>',
    previous: '<path d="M7 5.6v12.8M18.4 6.2 9.7 12l8.7 5.8V6.2Z"/>',
    next: '<path d="M17 5.6v12.8M5.6 6.2 14.3 12l-8.7 5.8V6.2Z"/>',
    image: '<rect x="3.8" y="5" width="16.4" height="14" rx="2.4"/><circle cx="9" cy="10" r="1.7"/><path d="m5.5 17 4.2-4.1 3.1 3 2.4-2.4 3.3 3.5"/>',
  };

  function icon(name, size = 20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
  }

  const I18N = {
    zh: {
      htmlLang: "zh-CN",
      months: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
      monthsShort: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
      weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
      weekdaysShort: ["日", "一", "二", "三", "四", "五", "六"],
      weekHead: ["一", "二", "三", "四", "五", "六", "日"],
      searchPlaceholder: "搜索",
      emptyHome: "还是空白",
      emptySearch: "没有找到",
      emptyDay: "这一天还没有记录",
      editorPlaceholder: "此刻…",
      save: "保存",
      back: "返回",
      more: "更多",
      menu: "菜单",
      edit: "编辑",
      delete: "删除这一篇",
      confirmDelete: "再点一次删除",
      copy: "复制文字",
      copied: "已复制",
      deleted: "已删除",
      saved: "已保存",
      format: "格式",
      font: "字体",
      fontSerif: "宋体",
      fontSans: "默认",
      fontMono: "等宽",
      bold: "粗体",
      italic: "斜体",
      underline: "下划线",
      strike: "删除线",
      heading: "标题",
      quote: "引用",
      list: "列表",
      symbols: "符号",
      clearFormat: "清除格式",
      exportBook: "导出日记本",
      exportEntry: "导出这一篇",
      exportedDoc: "文档已导出",
      noExport: "还没有可以导出的日记",
      saveFailed: "文件保存失败",
      bookTitle: "日记本",
      aiSummary: "AI 总结",
      aiMonth: "本月",
      aiYear: "今年",
      aiEntry: "这一篇",
      aiTitle: "总结",
      aiLoading: "正在读你的日记…",
      aiEmpty: "这段时间还没有日记",
      aiNeedsKey: "需要 DeepSeek API 密钥",
      aiSetKey: "设置 API 密钥",
      aiRegenerate: "重新生成",
      aiCopy: "复制总结",
      aiCopied: "已复制",
      aiFailed: "总结失败",
      aiKeyInvalid: "API 密钥无效",
      aiNetwork: "网络连接失败",
      aiRetry: "重试",
      sectionAi: "AI",
      sectionData: "数据",
      getKey: "获取密钥",
      music: "音乐",
      ambientMusic: "轻音乐",
      localMusic: "本地音乐",
      chooseLocalMusic: "选择本地音乐",
      noLocalMusic: "还没有本地音乐",
      playMusic: "播放",
      pauseMusic: "暂停",
      previousTrack: "上一首",
      nextTrack: "下一首",
      musicError: "无法播放这段音乐",
      photo: "照片",
      addPhoto: "添加照片",
      removePhoto: "移除照片",
      photoError: "无法读取这张照片",
      morningLight: "晨光",
      afterRain: "雨后",
      nightSail: "夜航",
      deepseekSettings: "DeepSeek 设置",
      deepseekKey: "API 密钥",
      saveKey: "保存密钥",
      clearKey: "清除密钥",
      keySaved: "密钥已保存",
      keyCleared: "密钥已清除",
      apiKeyPlaceholder: "sk-…",
      weatherLocating: "定位中",
      weatherUnavailable: "获取天气",
      weatherRetry: "点击重试",
      weatherConditions: {
        clear: "晴", partly: "晴间多云", cloudy: "阴", fog: "雾", drizzle: "小雨",
        rain: "雨", snow: "雪", thunder: "雷雨", unknown: "天气"
      },
      mood: "心情",
      moods: ["很低落", "低落", "平静", "不错", "开心"],
      export: "导出备份",
      import: "导入备份",
      clear: "清空所有日记",
      confirmClear: "再点一次清空",
      cleared: "已清空",
      exported: "备份已导出",
      imported: "备份已导入",
      importFailed: "备份无法读取",
      language: "语言",
      today: "今天",
      calendar: "日历",
      search: "搜索",
      compose: "写日记",
      nav: "主导航",
      previousMonth: "上个月",
      nextMonth: "下个月",
      close: "关闭",
      menuButton: "更多选项",
    },
    en: {
      htmlLang: "en",
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      weekdaysShort: ["S", "M", "T", "W", "T", "F", "S"],
      weekHead: ["M", "T", "W", "T", "F", "S", "S"],
      searchPlaceholder: "Search",
      emptyHome: "Nothing written yet",
      emptySearch: "No entries found",
      emptyDay: "Nothing on this day",
      editorPlaceholder: "Start here…",
      save: "Save",
      back: "Back",
      more: "More",
      menu: "Menu",
      edit: "Edit",
      delete: "Delete this entry",
      confirmDelete: "Tap again to delete",
      copy: "Copy text",
      copied: "Copied",
      deleted: "Deleted",
      saved: "Saved",
      format: "Format",
      font: "Font",
      fontSerif: "Serif",
      fontSans: "Default",
      fontMono: "Mono",
      bold: "Bold",
      italic: "Italic",
      underline: "Underline",
      strike: "Strikethrough",
      heading: "Heading",
      quote: "Quote",
      list: "List",
      symbols: "Symbols",
      clearFormat: "Clear formatting",
      exportBook: "Export diary",
      exportEntry: "Export this entry",
      exportedDoc: "Document downloaded",
      noExport: "Nothing to export yet",
      saveFailed: "Could not save the file",
      bookTitle: "Diary",
      aiSummary: "AI summary",
      aiMonth: "This month",
      aiYear: "This year",
      aiEntry: "This entry",
      aiTitle: "Summary",
      aiLoading: "Reading your diary…",
      aiEmpty: "No entries in this period",
      aiNeedsKey: "A DeepSeek API key is needed",
      aiSetKey: "Set API key",
      aiRegenerate: "Regenerate",
      aiCopy: "Copy summary",
      aiCopied: "Copied",
      aiFailed: "Summary failed",
      aiKeyInvalid: "Invalid API key",
      aiNetwork: "Network unavailable",
      aiRetry: "Try again",
      sectionAi: "AI",
      sectionData: "Data",
      getKey: "Get key",
      music: "Music",
      ambientMusic: "Ambient",
      localMusic: "Local",
      chooseLocalMusic: "Choose local music",
      noLocalMusic: "No local music yet",
      playMusic: "Play",
      pauseMusic: "Pause",
      previousTrack: "Previous",
      nextTrack: "Next",
      musicError: "Could not play that track",
      photo: "Photo",
      addPhoto: "Add photo",
      removePhoto: "Remove photo",
      photoError: "Could not read that photo",
      morningLight: "Morning Light",
      afterRain: "After Rain",
      nightSail: "Night Sail",
      deepseekSettings: "DeepSeek settings",
      deepseekKey: "API key",
      saveKey: "Save key",
      clearKey: "Clear key",
      keySaved: "Key saved",
      keyCleared: "Key cleared",
      apiKeyPlaceholder: "sk-…",
      weatherLocating: "Locating",
      weatherUnavailable: "Get weather",
      weatherRetry: "Tap to retry",
      weatherConditions: {
        clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle",
        rain: "Rain", snow: "Snow", thunder: "Thunderstorm", unknown: "Weather"
      },
      mood: "Mood",
      moods: ["Very low", "Low", "Calm", "Good", "Happy"],
      export: "Export a backup",
      import: "Import a backup",
      clear: "Clear all entries",
      confirmClear: "Tap again to clear",
      cleared: "Cleared",
      exported: "Backup exported",
      imported: "Backup imported",
      importFailed: "Could not read that backup",
      language: "Language",
      today: "Today",
      calendar: "Calendar",
      search: "Search",
      compose: "Write",
      nav: "Main navigation",
      previousMonth: "Previous month",
      nextMonth: "Next month",
      close: "Close",
      menuButton: "More options",
    },
  };

  const state = {
    entries: [],
    lang: "zh",
    route: null,
    screen: "home",
    editor: null,
    searchQuery: "",
    sheet: null,
    sheetEl: null,
    formatPopover: null,
    currentKey: "#/",
    scrollMemory: new Map(),
    toastTimer: null,
    weather: { data: null, status: "idle", loading: false, promise: null },
    ai: { pending: new Map(), seq: 0 },
    summary: null,
  };

  const AMBIENT_TRACKS = [
    { id: "morning-light", src: "assets/audio/morning-light.mp3", title: { zh: "晨光", en: "Morning Light" }, art: "morning", local: false, duration: 64 },
    { id: "after-rain", src: "assets/audio/after-rain.mp3", title: { zh: "雨后", en: "After Rain" }, art: "rain", local: false, duration: 64 },
    { id: "night-sail", src: "assets/audio/night-sail.mp3", title: { zh: "夜航", en: "Night Sail" }, art: "night", local: false, duration: 64 },
  ];

  const player = {
    audio: null,
    fileInput: null,
    current: null,
    started: false,
    source: "ambient",
    ambientIndex: 0,
    localTracks: [],
    librarySource: "ambient",
    seeking: false,
  };

  const PHOTO_DB = "idiary.media.v1";
  const PHOTO_STORE = "photos";
  let photoDbPromise = null;
  const photoUrlCache = new Map();
  let photoInput = null;
  let pendingPhotos = [];

  function t() {
    return I18N[state.lang];
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function dateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function timeNow() {
    const d = new Date();
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function parseDateKey(key) {
    if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d, 12, 0, 0);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
    return date;
  }

  function cnDay(n) {
    const chars = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    if (n <= 10) return n === 10 ? "十" : chars[n];
    if (n < 20) return `十${chars[n % 10]}`;
    if (n < 30) return n === 20 ? "二十" : `二十${chars[n % 10]}`;
    return n === 30 ? "三十" : `三十${chars[n % 10]}`;
  }

  function longDate(date) {
    if (state.lang === "zh") return `${t().months[date.getMonth()]}${cnDay(date.getDate())}日`;
    return `${t().months[date.getMonth()]} ${date.getDate()}`;
  }

  function shortDate(date) {
    const withYear = date.getFullYear() !== new Date().getFullYear();
    if (state.lang === "zh") return `${withYear ? `${date.getFullYear()}年` : ""}${t().monthsShort[date.getMonth()]}${date.getDate()}日`;
    return `${t().monthsShort[date.getMonth()]} ${date.getDate()}${withYear ? `, ${date.getFullYear()}` : ""}`;
  }

  function fullDateWithWeekday(date) {
    const sameYear = date.getFullYear() === new Date().getFullYear();
    const label = sameYear
      ? longDate(date)
      : state.lang === "zh"
        ? `${date.getFullYear()}年${longDate(date)}`
        : `${longDate(date)}, ${date.getFullYear()}`;
    return `${label} · ${t().weekdays[date.getDay()]}`;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(value, query) {
    const text = String(value || "");
    if (!query) return escapeHtml(text);
    const re = new RegExp(escapeRegExp(query), "gi");
    let result = "";
    let last = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      result += escapeHtml(text.slice(last, match.index));
      result += `<mark>${escapeHtml(match[0])}</mark>`;
      last = match.index + match[0].length;
      if (match[0].length === 0) break;
    }
    return result + escapeHtml(text.slice(last));
  }

  function splitBody(raw) {
    const body = String(raw || "").replace(/\r\n/g, "\n").trim();
    if (!body) return { title: "", excerpt: "", body: "" };
    const lines = body.split("\n");
    const title = (lines[0] || "").trim();
    const excerpt = lines.slice(1).join("\n").trim();
    return { title: title || body, excerpt, body };
  }

  const RICH_BLOCKED_TAGS = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "SVG", "MATH", "FORM", "INPUT", "TEXTAREA"]);
  const RICH_ALLOWED_TAGS = new Set(["P", "DIV", "BR", "H1", "H2", "H3", "H4", "BLOCKQUOTE", "UL", "OL", "LI", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "SPAN", "FONT"]);
  const RICH_BLOCK_TAGS = new Set(["P", "H1", "H2", "H3", "H4", "BLOCKQUOTE", "UL", "OL", "LI"]);

  function sanitizeRichHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = String(html || "");
    const wrapper = document.createElement("div");

    function cleanChildren(source, target) {
      [...source.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          target.appendChild(document.createTextNode(node.nodeValue));
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const tag = node.tagName;
        if (RICH_BLOCKED_TAGS.has(tag)) return;
        if (!RICH_ALLOWED_TAGS.has(tag)) {
          cleanChildren(node, target);
          return;
        }
        const el = document.createElement(tag === "DIV" ? "p" : tag.toLowerCase());
        const styleText = node.getAttribute("style") || "";
        const face = (node.getAttribute("face") || "").trim().toLowerCase();
        if (face) {
          if (face === "serif" || face === "sans-serif" || face === "monospace") {
            el.style.fontFamily = face;
          }
        }
        if (styleText) {
          const scratch = document.createElement("span");
          scratch.setAttribute("style", styleText);
          const safe = [];
          const families = /^(serif|sans-serif|monospace)$/i;
          const sizes = /^(xx-small|x-small|small|medium|large|x-large|xx-large|\d+(\.\d+)?(px|pt|em|rem|%))$/i;
          const colors = /^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\)|[a-z]+)$/i;
          const weights = /^(normal|bold|[1-9]00)$/i;
          const decorations = /^(none|underline|line-through|underline line-through)$/i;
          if (families.test(scratch.style.fontFamily.trim())) safe.push(`font-family: ${scratch.style.fontFamily.trim()}`);
          if (sizes.test(scratch.style.fontSize.trim())) safe.push(`font-size: ${scratch.style.fontSize.trim()}`);
          if (colors.test(scratch.style.color.trim())) safe.push(`color: ${scratch.style.color.trim()}`);
          if (colors.test(scratch.style.backgroundColor.trim())) safe.push(`background-color: ${scratch.style.backgroundColor.trim()}`);
          if (weights.test(scratch.style.fontWeight.trim())) safe.push(`font-weight: ${scratch.style.fontWeight.trim()}`);
          if (/^(normal|italic)$/i.test(scratch.style.fontStyle.trim())) safe.push(`font-style: ${scratch.style.fontStyle.trim()}`);
          if (decorations.test(scratch.style.textDecoration.trim())) safe.push(`text-decoration: ${scratch.style.textDecoration.trim()}`);
          if (safe.length) el.setAttribute("style", safe.join("; "));
        }
        cleanChildren(node, el);
        target.appendChild(el);
      });
    }

    cleanChildren(template.content, wrapper);

    // Turn stray top-level text/inline content into paragraphs so every entry
    // has a predictable block rhythm in the reader and the exported document.
    const normalized = document.createDocumentFragment();
    let inlineRun = [];
    const flush = () => {
      if (!inlineRun.length) return;
      const p = document.createElement("p");
      inlineRun.forEach((node) => p.appendChild(node));
      normalized.appendChild(p);
      inlineRun = [];
    };
    [...wrapper.childNodes].forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && RICH_BLOCK_TAGS.has(node.tagName)) {
        flush();
        normalized.appendChild(node);
      } else {
        inlineRun.push(node);
      }
    });
    flush();
    wrapper.innerHTML = "";
    wrapper.appendChild(normalized);
    return wrapper.innerHTML;
  }

  function richToPlain(html) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = sanitizeRichHtml(html);
    let out = "";
    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        out += node.nodeValue || "";
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName;
      if (tag === "BR") {
        out += "\n";
        return;
      }
      const isBlock = RICH_BLOCK_TAGS.has(tag);
      if (isBlock && out && !out.endsWith("\n")) out += "\n";
      if (tag === "LI") out += "• ";
      [...node.childNodes].forEach(walk);
      if (isBlock && !out.endsWith("\n")) out += "\n";
    }
    [...wrapper.childNodes].forEach(walk);
    return out
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function plainToHtml(text) {
    const normalized = String(text || "").replace(/\r\n/g, "\n").trim();
    if (!normalized) return "";
    return normalized
      .split(/\n{2,}/)
      .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function normalizeEntry(entry) {
    let html = typeof entry.html === "string" ? sanitizeRichHtml(entry.html) : "";
    let body = typeof entry.body === "string" ? entry.body : "";
    if (html) {
      const derived = richToPlain(html);
      if (derived) body = derived;
    }
    if (!html && body.trim()) html = plainToHtml(body);
    return { ...entry, html, body };
  }

  function sortedEntries(list = state.entries) {
    return [...list].sort((a, b) => {
      const aKey = `${a.date} ${a.time}`;
      const bKey = `${b.date} ${b.time}`;
      return aKey < bKey ? 1 : aKey > bKey ? -1 : 0;
    });
  }

  function groupEntries(list) {
    const map = new Map();
    sortedEntries(list).forEach((entry) => {
      if (!map.has(entry.date)) map.set(entry.date, []);
      map.get(entry.date).push(entry);
    });
    return [...map.entries()].map(([date, entries]) => ({ date, entries }));
  }

  function entryCountByDate() {
    const set = new Set();
    state.entries.forEach((entry) => set.add(entry.date));
    return set;
  }

  function validEntry(entry) {
    return entry && typeof entry.id === "string" && parseDateKey(entry.date) && typeof entry.time === "string" && typeof entry.body === "string";
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(LS_ENTRIES);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter(validEntry).map(normalizeEntry);
      }
    } catch (error) {
      // Fall through to a first-run seed if storage is unavailable.
    }
    const seeded = seedEntries().map(normalizeEntry);
    persistEntries(seeded);
    return seeded;
  }

  function persistEntries(entries = state.entries) {
    try {
      localStorage.setItem(LS_ENTRIES, JSON.stringify(entries));
    } catch (error) {
      // The app still works for this session if storage is full or blocked.
    }
  }

  function seedEntries() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
    const earlier = new Date(now.getTime() - 22 * 60000);
    const time = dateKey(earlier) === dateKey(now) ? `${pad(earlier.getHours())}:${pad(earlier.getMinutes())}` : "08:12";
    const date = dateKey(today);
    return [
      {
        id: "seed-today",
        date,
        time,
        body: "夜里下过一场小雨。\n\n早上出门时，石板路还是湿的，空气里有一股很淡的泥土味。买了一杯热豆浆，慢慢走回家。",
        mood: null,
        weather: null,
        createdAt: `${date}T${time}:00`,
        updatedAt: `${date}T${time}:00`,
      },
    ];
  }

  function uid() {
    return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function saveLanguage(lang) {
    try {
      localStorage.setItem(LS_LANG, lang);
    } catch (error) {
      // Language preference is a convenience; the current session still switches.
    }
  }

  function loadLanguage() {
    try {
      const saved = localStorage.getItem(LS_LANG);
      if (saved === "zh" || saved === "en") return saved;
    } catch (error) {
      // Use Chinese by default when storage is unavailable.
    }
    return "zh";
  }

  function brandIcon() {
    return '<span class="brand-icon" aria-hidden="true">idiary</span>';
  }

  function routeKey() {
    return location.hash || "#/";
  }

  function parseRoute() {
    let raw = location.hash.replace(/^#/, "");
    if (!raw) raw = "/";
    if (!raw.startsWith("/")) raw = `/${raw}`;
    const split = raw.split("?");
    const path = split[0];
    const params = new URLSearchParams(split[1] || "");
    const parts = path.split("/").filter(Boolean);

    if (!parts.length) return { name: "home", date: null, id: null };
    if (parts[0] === "calendar") {
      const requested = params.get("date");
      const parsed = parseDateKey(requested);
      return { name: "calendar", date: parsed ? requested : todayKey(), id: null };
    }
    if (parts[0] === "search") return { name: "search", date: null, id: null };
    if (parts[0] === "summary") {
      const entryParam = params.get("entry");
      return { name: "summary", id: entryParam ? decodeURIComponent(entryParam) : null, date: null };
    }
    if (parts[0] === "entry" && parts[1]) return { name: "entry", id: decodeURIComponent(parts[1]), date: null };
    if (parts[0] === "edit" && parts[1]) return { name: "edit", id: decodeURIComponent(parts[1]), date: null };
    if (parts[0] === "write") {
      const parsed = parseDateKey(parts[1]);
      return { name: "write", date: parsed ? parts[1] : todayKey(), id: null };
    }
    return { name: "home", date: null, id: null };
  }

  function findEntry(id) {
    return state.entries.find((entry) => entry.id === id) || null;
  }

  function navigate(path, { replace = false } = {}) {
    const hash = path.startsWith("#") ? path : `#${path.startsWith("/") ? path : `/${path}`}`;
    if (replace) {
      history.replaceState(null, "", hash);
      renderRoute();
      return;
    }
    if (location.hash === hash) {
      renderRoute({ keepScroll: true });
      return;
    }
    location.hash = hash;
  }

  function goBack(fallback = "/") {
    if (history.length > 1) {
      history.back();
    } else {
      navigate(fallback, { replace: true });
    }
  }

  function startOfWeek(date) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
    const offset = (copy.getDay() + 6) % 7;
    copy.setDate(copy.getDate() - offset);
    return copy;
  }

  function addDays(date, amount) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
    copy.setDate(copy.getDate() + amount);
    return copy;
  }

  function weatherKind(code) {
    const value = Number(code);
    if (value === 0) return "clear";
    if (value === 1 || value === 2) return "partly";
    if (value === 3) return "cloudy";
    if (value === 45 || value === 48) return "fog";
    if (value >= 51 && value <= 57) return "drizzle";
    if ((value >= 61 && value <= 67) || (value >= 80 && value <= 82)) return "rain";
    if ((value >= 71 && value <= 77) || value === 85 || value === 86) return "snow";
    if (value >= 95) return "thunder";
    return "unknown";
  }

  function weatherIcon(kind, size = 17) {
    const map = {
      clear: "sun",
      partly: "partly",
      cloudy: "cloud",
      fog: "fog",
      drizzle: "rain",
      rain: "rain",
      snow: "snow",
      thunder: "storm",
      unknown: "cloud",
    };
    return icon(map[kind] || "cloud", size);
  }

  function weatherText(kind) {
    return t().weatherConditions[kind] || t().weatherConditions.unknown;
  }

  function moodSvg(level, size = 18) {
    const value = Math.max(1, Math.min(5, Number(level) || 3));
    let mouth = '<path d="M9 15.4h6"/>';
    if (value === 1) mouth = '<path d="M8.4 16.2c1-1.7 2.2-2.5 3.6-2.5s2.6.8 3.6 2.5"/>';
    if (value === 2) mouth = '<path d="M8.7 15.7c.9-1.1 1.9-1.6 3.3-1.6s2.4.5 3.3 1.6"/>';
    if (value === 4) mouth = '<path d="M8.6 14.4c.9 1.2 2 1.8 3.4 1.8s2.5-.6 3.4-1.8"/>';
    if (value === 5) mouth = '<path d="M8.5 14.4c.8 1.7 2.1 2.5 3.5 2.5s2.7-.8 3.5-2.5Z" fill="currentColor" stroke="none"/>';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.1"/>${mouth}<circle cx="9.4" cy="9.7" r=".8" fill="currentColor" stroke="none"/><circle cx="14.6" cy="9.7" r=".8" fill="currentColor" stroke="none"/></svg>`;
  }

  function weatherStampMarkup(weather, options = {}) {
    if (!weather) return "";
    const size = options.size || 16;
    return `<span class="weather-inline"><span class="weather-glyph">${weatherIcon(weather.kind, size)}</span><span>${Math.round(weather.temperature)}°</span><span class="weather-cond">${escapeHtml(weatherText(weather.kind))}</span><span class="weather-place">${escapeHtml(weather.location || "")}</span></span>`;
  }

  function moodStampMarkup(mood, size = 15) {
    if (!mood) return "";
    return `<span class="mood-inline" aria-hidden="true">${moodSvg(mood, size)}</span>`;
  }

  function renderHomeWeather() {
    const weather = state.weather.data;
    if (state.weather.loading) {
      return `<span class="weather-line is-muted"><span class="weather-pulse"></span>${t().weatherLocating}</span>`;
    }
    if (weather) {
      return `<button class="weather-line" data-action="refresh-weather" aria-label="${escapeHtml(`${weatherText(weather.kind)} ${Math.round(weather.temperature)}° ${weather.location || ""}`)}">
        ${weatherIcon(weather.kind, 15)}<span>${Math.round(weather.temperature)}°</span><span class="weather-cond">${escapeHtml(weatherText(weather.kind))}</span><span class="weather-place">${escapeHtml(weather.location || "")}</span>
      </button>`;
    }
    if (state.weather.status === "error") {
      return `<button class="weather-line is-muted" data-action="refresh-weather">${icon("pin", 14)}${t().weatherRetry}</button>`;
    }
    return "";
  }

  function readWeatherCache() {
    try {
      const raw = localStorage.getItem(LS_WEATHER);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || typeof data.temperature !== "number" || !data.fetchedAt) return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function saveWeatherCache(data) {
    try {
      localStorage.setItem(LS_WEATHER, JSON.stringify(data));
    } catch (error) {
      // Cached weather is optional.
    }
  }

  function weatherIsFresh(data) {
    return Boolean(data && Date.now() - Number(data.fetchedAt) < WEATHER_TTL);
  }

  function fetchWithTimeout(url, options = {}, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => {
        controller.abort();
        reject(new Error("timeout"));
      }, timeout);
      fetch(url, { ...options, signal: controller.signal })
        .then((response) => {
          window.clearTimeout(timer);
          resolve(response);
        })
        .catch((error) => {
          window.clearTimeout(timer);
          reject(error);
        });
    });
  }

  function getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("unsupported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 10 * 60 * 1000,
      });
    });
  }

  function locationLabel(info, fallback) {
    if (!info) return fallback;
    const city = info.city || info.principalSubdivision || info.countryName || "";
    const locality = info.locality || "";
    const parts = [];
    if (city) parts.push(city);
    if (locality && locality !== city) parts.push(locality);
    return parts.join(" · ") || fallback;
  }

  function ensureEditorWeatherFromState() {
    if (!state.editor) return;
    if (!state.editor.weather && state.weather.data) state.editor.weather = state.weather.data;
    if (state.editor.isNew && state.editor.id && state.weather.data) {
      const entry = findEntry(state.editor.id);
      if (entry && !entry.weather) {
        entry.weather = state.weather.data;
        persistEntries();
      }
    }
  }

  function updateWeatherUI() {
    const homeSlot = document.getElementById("home-weather");
    if (homeSlot) homeSlot.innerHTML = renderHomeWeather();
    ensureEditorWeatherFromState();
    const editorSlot = document.getElementById("editor-weather");
    if (editorSlot && state.editor) {
      editorSlot.innerHTML = state.editor.weather
        ? weatherStampMarkup(state.editor.weather, { size: 14 })
        : state.weather.loading
          ? `<span class="weather-inline is-muted"><span class="weather-pulse"></span>${t().weatherLocating}</span>`
          : `<button class="weather-inline is-muted" data-action="refresh-weather">${icon("pin", 13)}${t().weatherUnavailable}</button>`;
    }
  }

  function fetchWeather(force = false) {
    if (!force && weatherIsFresh(state.weather.data)) {
      state.weather.status = "ready";
      updateWeatherUI();
      return Promise.resolve(state.weather.data);
    }
    if (state.weather.loading) return state.weather.promise;

    state.weather.loading = true;
    state.weather.status = "loading";
    updateWeatherUI();

    state.weather.promise = (async () => {
      try {
        const position = await getPosition();
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,weather_code&timezone=auto`;
        const langCode = state.lang === "zh" ? "zh-Hans" : "en";
        const placeUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&localityLanguage=${langCode}`;

        const weatherResponse = await fetchWithTimeout(weatherUrl, {}, 15000);
        if (!weatherResponse.ok) throw new Error(`weather ${weatherResponse.status}`);
        const weatherJson = await weatherResponse.json();
        const current = weatherJson && weatherJson.current;
        if (!current || typeof current.temperature_2m !== "number") throw new Error("no weather");
        let place = null;
        try {
          const placeResponse = await fetchWithTimeout(placeUrl, {}, 10000);
          if (placeResponse.ok) place = await placeResponse.json();
        } catch (error) {
          place = null;
        }
        const kind = weatherKind(current.weather_code);
        const data = {
          temperature: current.temperature_2m,
          code: current.weather_code,
          kind,
          location: locationLabel(place, `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`),
          lat: Number(lat.toFixed(4)),
          lon: Number(lon.toFixed(4)),
          fetchedAt: Date.now(),
        };
        state.weather.data = data;
        state.weather.status = "ready";
        saveWeatherCache(data);
        return data;
      } catch (error) {
        state.weather.status = "error";
        return null;
      } finally {
        state.weather.loading = false;
        state.weather.promise = null;
        updateWeatherUI();
      }
    })();

    return state.weather.promise;
  }

  function initHomeWeather() {
    const cached = state.weather.data || readWeatherCache();
    if (cached) {
      state.weather.data = cached;
      state.weather.status = "ready";
    }
    updateWeatherUI();
    if (cached && weatherIsFresh(cached)) return;
    if (!state.weather.loading && state.weather.status !== "error") {
      fetchWeather(false);
    }
  }

  function initEditorWeather() {
    if (!state.editor) return;
    const entry = state.editor.id ? findEntry(state.editor.id) : null;
    if (entry && entry.weather) {
      state.editor.weather = entry.weather;
      updateWeatherUI();
      return;
    }
    const cached = state.weather.data || readWeatherCache();
    if (cached) {
      state.weather.data = cached;
      state.editor.weather = cached;
      state.weather.status = "ready";
      updateWeatherUI();
      if (weatherIsFresh(cached)) return;
    }
    updateWeatherUI();
    if (!state.weather.loading && state.weather.status !== "error") {
      fetchWeather(false);
    }
  }

  function moodButtonsMarkup(selected) {
    return [1, 2, 3, 4, 5]
      .map((level) => `<button type="button" class="mood-button ${selected === level ? "is-selected" : ""}" data-action="set-mood" data-mood="${level}" role="radio" aria-checked="${selected === level}" aria-label="${escapeHtml(t().moods[level - 1])}" title="${escapeHtml(t().moods[level - 1])}">${moodSvg(level, 17)}</button>`)
      .join("");
  }

  function screenTopbar({ menu = false, back = false, edit = false, more = false, entryId = "" } = {}) {
    const left = back
      ? `<button class="icon-button" data-action="go-back" aria-label="${t().back}">${icon("back")}</button>`
      : `<div class="brand"><span class="brand-icon" aria-hidden="true">idiary</span><span class="brand-word">idiary</span></div>`;
    const right = [];
    if (edit && entryId) {
      right.push(`<button class="icon-button is-solid" data-action="edit-entry" data-id="${escapeHtml(entryId)}" aria-label="${t().edit}">${icon("compose", 18)}</button>`);
    }
    if (more) {
      right.push(`<button class="icon-button" data-action="reader-more" aria-label="${t().more}">${icon("more")}</button>`);
    }
    if (menu) {
      right.push(`<button class="icon-button" data-action="open-menu" aria-label="${t().menuButton}">${icon("more")}</button>`);
    }
    return `<header class="topbar"><div class="topbar-left">${left}</div>${right.length ? `<div class="reader-actions">${right.join("")}</div>` : ""}</header>`;
  }

  function renderDock(active, composeDate = todayKey()) {
    const item = (name, action, label) => `
      <button class="tab ${active === name ? "is-active" : ""}" data-action="${action}" aria-label="${label}" ${active === name ? 'aria-current="page"' : ""}>
        ${icon(name === "home" ? "home" : name === "calendar" ? "calendar" : name === "summary" ? "sparkle" : "search")}
        <span class="tab-dot"></span>
      </button>`;
    return `
      <nav class="dock" aria-label="${t().nav}">
        <div class="tabbar">
          ${item("home", "go-home", t().today)}
          ${item("calendar", "go-calendar", t().calendar)}
          ${item("summary", "go-summary", t().aiSummary)}
          ${item("search", "go-search", t().search)}
          <button class="compose-button" data-action="compose" data-date="${composeDate}" aria-label="${t().compose}">${icon("compose", 18)}</button>
        </div>
      </nav>`;
  }

  function renderWeekStrip() {
    const today = new Date();
    const start = startOfWeek(today);
    const counts = entryCountByDate();
    const cells = [];
    for (let i = 0; i < 7; i += 1) {
      const date = addDays(start, i);
      const key = dateKey(date);
      const classes = [
        "week-day",
        key === todayKey() ? "is-today" : "",
        counts.has(key) ? "has-entry" : "",
        date.getDay() === 0 || date.getDay() === 6 ? "is-weekend" : "",
      ]
        .filter(Boolean)
        .join(" ");
      cells.push(`
        <button class="${classes}" data-action="open-calendar-day" data-date="${key}" aria-label="${escapeHtml(longDate(date))}">
          <span class="week-label">${t().weekdaysShort[date.getDay()]}</span>
          <span class="week-num">${date.getDate()}</span>
          <span class="week-dot"></span>
        </button>`);
    }
    return `
      <section class="week-block">
        <div class="home-topline">
          <div class="month-row">
            <h1 class="current-month">${t().months[today.getMonth()]}</h1>
            <span class="current-year">${today.getFullYear()}</span>
          </div>
          <div class="home-actions">
            <button class="icon-button home-settings" data-action="open-music" aria-label="${t().music}">${icon("music", 18)}</button>
            <button class="icon-button home-settings" data-action="open-menu" aria-label="${t().menuButton}">${icon("more", 18)}</button>
          </div>
        </div>
        <div class="week-strip">${cells.join("")}</div>
      </section>`;
  }

  function renderEntry(entry) {
    const { title, excerpt } = splitBody(entry.body);
    const date = parseDateKey(entry.date);
    return `
      <button class="entry" data-action="open-entry" data-id="${escapeHtml(entry.id)}" aria-label="${escapeHtml(`${longDate(date)} ${entry.time}`)}">
        <span class="entry-time">${entry.time}</span>
        <span class="entry-title">${escapeHtml(title)}</span>
        ${excerpt ? `<span class="entry-excerpt">${escapeHtml(excerpt)}</span>` : ""}
        ${entry.photos && entry.photos.length ? `<span class="entry-photo photo-slot">
          <img data-photo-id="${entry.photos[0].id}" data-photo-size="thumb" alt="">
          ${entry.photos.length > 1 ? `<span class="entry-photo-count">+${entry.photos.length - 1}</span>` : ""}
        </span>` : ""}
        <span class="entry-open-arrow" aria-hidden="true">↗</span>
      </button>`;
  }

  function renderTimeline(groups) {
    return groups
      .map((group) => {
        const date = parseDateKey(group.date);
        const year = date.getFullYear();
        const monthLabel = year !== new Date().getFullYear() ? `${t().months[date.getMonth()]} ${year}` : t().months[date.getMonth()];
        return `
          <section class="day-group">
            <aside class="date-rail" aria-hidden="true">
              <span class="day-number">${pad(date.getDate())}</span>
              <span class="day-month">${monthLabel}</span>
              <span class="day-week">${t().weekdays[date.getDay()]}${group.date === todayKey() ? '<span class="today-spark"></span>' : ""}</span>
            </aside>
            <div class="day-stream">${group.entries.map(renderEntry).join("")}</div>
          </section>`;
      })
      .join("");
  }

  function renderHome() {
    const groups = groupEntries(state.entries);
    const empty = `
      <div class="empty-home">
        <span class="empty-rule" aria-hidden="true"></span>
        <p class="empty-message">${t().emptyHome}</p>
        <button class="empty-add" data-action="compose" data-date="${todayKey()}" aria-label="${t().compose}">${icon("plus", 19)}</button>
      </div>`;
    return `
      <div class="screen home-screen">
        <div class="home-hero">
          <div class="home-overview">
            ${renderWeekStrip()}
            <div class="home-weather" id="home-weather">${renderHomeWeather()}</div>
          </div>
        </div>
        ${groups.length ? `<main class="timeline">${renderTimeline(groups)}</main>` : empty}
      </div>
      ${renderDock("home")}`;
  }

  function renderMonthGrid(selectedKey) {
    const selected = parseDateKey(selectedKey) || new Date();
    const first = new Date(selected.getFullYear(), selected.getMonth(), 1, 12, 0, 0);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = addDays(first, -mondayOffset);
    const datesWithEntries = entryCountByDate();
    const daysInMonth = new Date(selected.getFullYear(), selected.getMonth() + 1, 0, 12, 0, 0).getDate();
    const rows = Math.max(5, Math.ceil((mondayOffset + daysInMonth) / 7));
    const cells = [];
    for (let i = 0; i < rows * 7; i += 1) {
      const day = addDays(start, i);
      const key = dateKey(day);
      const outside = day.getMonth() !== selected.getMonth();
      const classes = [
        "cal-day",
        outside ? "is-outside" : "",
        key === todayKey() ? "is-today" : "",
        key === selectedKey ? "is-selected" : "",
        datesWithEntries.has(key) ? "has-entry" : "",
      ]
        .filter(Boolean)
        .join(" ");
      cells.push(`
        <button class="${classes}" data-action="select-day" data-date="${key}" aria-label="${escapeHtml(longDate(day))}">
          <span class="cal-num">${day.getDate()}</span>
          <span class="cal-dot"></span>
        </button>`);
    }
    return cells.join("");
  }

  function renderCalendarEntry(entry) {
    const body = splitBody(entry.body);
    return `
      <button class="cal-entry" data-action="open-entry" data-id="${escapeHtml(entry.id)}">
        <span class="cal-entry-time">${entry.time}</span>
        <span class="cal-entry-title">${escapeHtml(body.title)}</span>
        ${body.excerpt ? `<span class="cal-entry-excerpt">${escapeHtml(body.excerpt)}</span>` : ""}
      </button>`;
  }

  function renderCalendar(route) {
    const selected = parseDateKey(route.date) || new Date();
    const selectedKey = dateKey(selected);
    const dayEntries = sortedEntries().filter((entry) => entry.date === selectedKey);
    const weekdayHeads = t().weekHead.map((label) => `<span>${label}</span>`).join("");
    const prev = new Date(selected.getFullYear(), selected.getMonth() - 1, 1, 12, 0, 0);
    const next = new Date(selected.getFullYear(), selected.getMonth() + 1, 1, 12, 0, 0);
    const entriesHtml = dayEntries.length
      ? `<div class="cal-entries">${dayEntries.map(renderCalendarEntry).join("")}</div>`
      : `<div class="cal-empty"><span>${t().emptyDay}</span><span class="cal-empty-line"></span></div>`;
    return `
      <div class="screen calendar-screen">
        <div class="calendar-board">
          <header class="cal-head">
            <div class="cal-heading">
              <h1 class="cal-month">${t().months[selected.getMonth()]}</h1>
              <p class="cal-year">${selected.getFullYear()}</p>
            </div>
            <div class="cal-nav">
              <button class="icon-button" data-action="previous-month" data-date="${dateKey(prev)}" aria-label="${t().previousMonth}">${icon("chevronLeft", 17)}</button>
              <button class="icon-button" data-action="next-month" data-date="${dateKey(next)}" aria-label="${t().nextMonth}">${icon("chevronRight", 17)}</button>
            </div>
          </header>
          <div class="weekday-row" aria-hidden="true">${weekdayHeads}</div>
          <div class="month-grid">${renderMonthGrid(selectedKey)}</div>
        </div>
        <section class="cal-day-section">
          <div class="cal-day-head">
            <div class="cal-day-heading">
              <h2 class="cal-selected-date">${longDate(selected)}</h2>
              <span class="cal-selected-week">${t().weekdays[selected.getDay()]}</span>
            </div>
            <button class="cal-add" data-action="compose" data-date="${selectedKey}" aria-label="${t().compose}">${icon("plus", 18)}</button>
          </div>
          ${entriesHtml}
        </section>
      </div>
      ${renderDock("calendar", selectedKey)}`;
  }

  function renderSearchResults(query) {
    const normalizedQuery = query.trim();
    const entries = sortedEntries().filter((entry) => {
      if (!normalizedQuery) return true;
      return entry.body.toLocaleLowerCase().includes(normalizedQuery.toLocaleLowerCase());
    });
    if (!entries.length) {
      return `
        <div class="search-empty">
          <span class="search-empty-rule" aria-hidden="true"></span>
          <span class="search-empty-text">${t().emptySearch}</span>
        </div>`;
    }
    return entries
      .map((entry) => {
        const date = parseDateKey(entry.date);
        const parts = splitBody(entry.body);
        return `
          <button class="search-item" data-action="open-entry" data-id="${escapeHtml(entry.id)}">
            <span class="search-date"><span>${shortDate(date)}</span><span class="dot"></span><span>${entry.time}</span></span>
            <span class="search-title">${highlight(parts.title, normalizedQuery)}</span>
            ${parts.excerpt ? `<span class="search-excerpt">${highlight(parts.excerpt, normalizedQuery)}</span>` : ""}
          </button>`;
      })
      .join("");
  }

  function renderSearch() {
    const query = state.searchQuery;
    return `
      <div class="screen search-screen">
        <header class="search-head">
          <div class="search-field ${query ? "has-value" : ""}">
            ${icon("search", 21)}
            <input class="search-input" type="search" value="${escapeHtml(query)}" placeholder="${t().searchPlaceholder}" aria-label="${t().searchPlaceholder}" autocomplete="off" autocapitalize="off" spellcheck="false">
            <button class="search-clear" data-action="clear-search" aria-label="${t().close}">${icon("close", 14)}</button>
          </div>
        </header>
        <div class="search-list search-results">${renderSearchResults(query)}</div>
      </div>
      ${renderDock("search")}`;
  }

  function renderReaderBody(entry) {
    const html = entry.html ? sanitizeRichHtml(entry.html) : plainToHtml(entry.body);
    return `<div class="reader-body rich-body">${html}</div>`;
  }

  function renderReader(entry) {
    const date = parseDateKey(entry.date);
    const withYear = date.getFullYear() !== new Date().getFullYear();
    return `
      <div class="screen reader-screen">
        <header class="reader-topbar">
          <button class="icon-button" data-action="go-back" aria-label="${t().back}">${icon("back")}</button>
          <div class="reader-actions">
            <button class="icon-button is-solid" data-action="edit-entry" data-id="${escapeHtml(entry.id)}" aria-label="${t().edit}">${icon("compose", 18)}</button>
            <button class="icon-button" data-action="reader-more" data-id="${escapeHtml(entry.id)}" aria-label="${t().more}">${icon("more")}</button>
          </div>
        </header>
        <article class="reader-content">
          <header class="reader-meta">
            <h1 class="reader-date">${longDate(date)}</h1>
            <p class="reader-sub">${withYear ? `<span>${date.getFullYear()}</span><span class="dot"></span>` : ""}<span>${t().weekdays[date.getDay()]}</span><span class="dot"></span><span>${entry.time}</span></p>
            ${entry.weather || entry.mood ? `<div class="reader-context">${entry.weather ? weatherStampMarkup(entry.weather, { size: 15 }) : ""}${entry.mood ? `<span class="reader-mood">${moodSvg(entry.mood, 17)}<span>${escapeHtml(t().moods[entry.mood - 1] || "")}</span></span>` : ""}</div>` : ""}
          </header>
          ${photoGalleryMarkup(entry)}
          ${renderReaderBody(entry)}
        </article>
      </div>`;
  }

  function editorFontChoices() {
    return [
      { key: "serif", label: t().fontSerif, preview: "Aa" },
      { key: "sans", label: t().fontSans, preview: "Aa" },
      { key: "mono", label: t().fontMono, preview: "Aa" },
    ];
  }

  const EDITOR_SYMBOLS = ["—", "·", "…", "※", "§", "¶", "†", "‡", "“", "”", "‘", "’", "《", "》", "「", "」", "✳", "✦", "❀", "☾", "♡", "✓", "→", "⌘", "◇", "◌", "☰"];

  function renderFormatPopover(kind) {
    if (kind === "font") {
      return `
        <div class="format-popover-inner">
          <div class="font-choice-list">
            ${editorFontChoices()
              .map(
                (choice) => `
                  <button type="button" class="font-choice" data-font-choice="${choice.key}" aria-label="${choice.label}">
                    <span class="font-choice-preview is-${choice.key}">${choice.preview}</span>
                    <span>${choice.label}</span>
                  </button>`
              )
              .join("")}
          </div>
          <button type="button" class="clear-format" data-clear-format>${icon("close", 14)}<span>${t().clearFormat}</span></button>
        </div>`;
    }
    if (kind === "symbols") {
      return `
        <div class="format-popover-inner">
          <div class="symbol-grid">
            ${EDITOR_SYMBOLS.map((symbol) => `<button type="button" class="symbol-button" data-symbol="${escapeHtml(symbol)}" aria-label="${escapeHtml(symbol)}">${escapeHtml(symbol)}</button>`).join("")}
          </div>
        </div>`;
    }
    return "";
  }

  function renderEditor(route) {
    let entry = null;
    if (route.name === "edit") entry = findEntry(route.id);
    if (route.name === "edit" && !entry) return null;
    const key = entry ? entry.date : route.date;
    const date = parseDateKey(key) || new Date();
    const html = entry ? (entry.html || plainToHtml(entry.body)) : "";
    const hasText = Boolean(richToPlain(html).trim());
    const hasPhotos = Boolean(entry && entry.photos && entry.photos.length);
    const initialWeather = entry && entry.weather ? entry.weather : state.weather.data || readWeatherCache();
    if (initialWeather && !state.weather.data) {
      state.weather.data = initialWeather;
      state.weather.status = "ready";
    }
    state.editor = {
      id: entry ? entry.id : null,
      date: dateKey(date),
      isNew: !entry,
      html,
      selection: null,
      mood: entry && entry.mood ? entry.mood : null,
      weather: entry && entry.weather ? entry.weather : initialWeather || null,
      photos: entry && Array.isArray(entry.photos) ? entry.photos.slice() : [],
    };
    state.formatPopover = null;
    return `
      <div class="screen editor-screen">
        <header class="editor-bar">
          <button class="icon-button" data-action="close-editor" aria-label="${t().close}">${icon("close")}</button>
          <div class="editor-date">${escapeHtml(fullDateWithWeekday(date))}</div>
          <button class="icon-button is-solid editor-save ${hasText || hasPhotos ? "" : "is-empty"}" data-action="save-entry" aria-label="${t().save}">${icon("check", 19)}</button>
        </header>
        <div class="editor-context">
          <div class="editor-weather" id="editor-weather">${state.editor.weather ? weatherStampMarkup(state.editor.weather, { size: 14 }) : `<span class="weather-inline is-muted"><span class="weather-pulse"></span>${t().weatherLocating}</span>`}</div>
          <div class="mood-strip" role="radiogroup" aria-label="${t().mood}">${moodButtonsMarkup(state.editor.mood)}</div>
        </div>
        <div class="editor-paper">
          <div class="editor-photos" id="editor-photos"></div>
          <div class="editor-rich-wrap ${hasText ? "has-content" : ""}">
            <div class="editor-rich" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${t().compose}" spellcheck="false">${sanitizeRichHtml(html)}</div>
            <div class="editor-placeholder" aria-hidden="true">${t().editorPlaceholder}</div>
          </div>
        </div>
        <div class="editor-toolbar">
          <div class="formatbar" role="toolbar" aria-label="${t().format}">
            <button type="button" class="format-button format-font" data-format="font" aria-label="${t().font}" aria-haspopup="true" aria-expanded="false">Aa</button>
            <span class="format-sep" aria-hidden="true"></span>
            <button type="button" class="format-button" data-format="bold" aria-label="${t().bold}" aria-pressed="false"><span class="format-bold">B</span></button>
            <button type="button" class="format-button" data-format="italic" aria-label="${t().italic}" aria-pressed="false"><span class="format-italic">I</span></button>
            <button type="button" class="format-button" data-format="underline" aria-label="${t().underline}" aria-pressed="false"><span class="format-underline">U</span></button>
            <button type="button" class="format-button" data-format="strike" aria-label="${t().strike}" aria-pressed="false"><span class="format-strike">S</span></button>
            <button type="button" class="format-button" data-format="heading" aria-label="${t().heading}" aria-pressed="false"><span class="format-heading">H</span></button>
            <button type="button" class="format-button" data-format="quote" aria-label="${t().quote}" aria-pressed="false"><span class="format-quote">“</span></button>
            <button type="button" class="format-button" data-format="list" aria-label="${t().list}" aria-pressed="false">${icon("list", 17)}</button>
            <button type="button" class="format-button format-symbol" data-format="symbols" aria-label="${t().symbols}" aria-haspopup="true" aria-expanded="false">Ω</button>
          </div>
        </div>
        <div class="format-popover" id="format-popover" role="dialog" hidden></div>
      </div>`;
  }

  function renderRoute(options = {}) {
    state.formatPopover = null;
    const route = parseRoute();
    let html = "";
    let screen = route.name;

    if (route.name === "entry") {
      const entry = findEntry(route.id);
      if (!entry) {
        history.replaceState(null, "", "#/");
        return renderRoute(options);
      }
      html = renderReader(entry);
    } else if (route.name === "edit") {
      html = renderEditor(route);
      if (html === null) {
        history.replaceState(null, "", "#/");
        return renderRoute(options);
      }
    } else if (route.name === "write") {
      html = renderEditor(route);
    } else if (route.name === "calendar") {
      html = renderCalendar(route);
    } else if (route.name === "summary") {
      html = renderSummary(route);
    } else if (route.name === "search") {
      html = renderSearch();
    } else {
      screen = "home";
      html = renderHome();
    }

    const targetKey = routeKey();
    const storedScroll = state.scrollMemory.get(targetKey) || 0;
    const keepScroll = options.keepScroll ? window.scrollY : null;
    const topScreen = screen === "entry" || screen === "edit" || screen === "write";
    const targetScroll = keepScroll !== null ? keepScroll : topScreen ? 0 : storedScroll;

    app.innerHTML = html;
    state.route = route;
    state.screen = screen;
    state.currentKey = targetKey;
    document.documentElement.lang = t().htmlLang;

    bindScreen();
    updateMiniPlayer();
    hydratePhotoImages();
    requestAnimationFrame(() => window.scrollTo(0, targetScroll));
  }

  function bindScreen() {
    if (state.screen === "search") {
      bindSearch();
    }
    if (state.screen === "edit" || state.screen === "write") {
      bindEditor();
      initEditorWeather();
    }
    if (state.screen === "home") {
      initHomeWeather();
    }
    if (state.screen === "summary") {
      bindSummary();
    }
  }

  function bindSearch() {
    const input = document.querySelector(".search-input");
    if (!input) return;
    input.addEventListener("input", () => {
      state.searchQuery = input.value;
      const field = document.querySelector(".search-field");
      const list = document.querySelector(".search-results");
      if (field) field.classList.toggle("has-value", Boolean(input.value));
      if (list) list.innerHTML = renderSearchResults(input.value);
    });
    requestAnimationFrame(() => {
      input.focus({ preventScroll: true });
      if (state.searchQuery) {
        const length = input.value.length;
        input.setSelectionRange(length, length);
      }
    });
  }

  function updateEditorPlaceholder(editor) {
    const wrap = editor.closest(".editor-rich-wrap");
    if (!wrap) return;
    const hasContent = Boolean(richToPlain(editor.innerHTML).trim());
    wrap.classList.toggle("has-content", hasContent);
  }

  function syncEditor(editor) {
    if (!state.editor || !editor) return;
    const html = sanitizeRichHtml(editor.innerHTML);
    const body = richToPlain(html);
    const clean = body.trim();
    const hasPhotos = Boolean(state.editor.photos && state.editor.photos.length);
    const now = new Date().toISOString();
    if (!clean && !hasPhotos) {
      if (state.editor.id) {
        state.entries = state.entries.filter((entry) => entry.id !== state.editor.id);
        state.editor.id = null;
        persistEntries();
      }
      state.editor.html = "";
    } else if (!state.editor.id) {
      const entry = ensureEditorEntry();
      if (entry) {
        entry.html = html;
        entry.body = body;
        entry.mood = state.editor.mood || null;
        entry.weather = state.editor.weather || null;
        entry.photos = state.editor.photos || [];
        entry.updatedAt = now;
        state.editor.html = html;
        persistEntries();
      }
    } else {
      const entry = findEntry(state.editor.id);
      if (entry) {
        entry.html = html;
        entry.body = body;
        entry.mood = state.editor.mood || null;
        if (state.editor.isNew && !entry.weather && state.editor.weather) entry.weather = state.editor.weather;
        entry.updatedAt = now;
        state.editor.html = html;
        persistEntries();
      }
    }
    updateEditorSaveState();
  }

  function saveRichSelection() {
    const editor = document.querySelector(".editor-rich");
    if (!editor || !state.editor) return;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return;
    state.editor.selection = range.cloneRange();
  }

  function restoreRichSelection() {
    const editor = document.querySelector(".editor-rich");
    if (!editor) return null;
    editor.focus({ preventScroll: true });
    const selection = window.getSelection();
    if (!selection) return null;
    if (state.editor && state.editor.selection && editor.contains(state.editor.selection.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(state.editor.selection);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return selection;
  }

  function updateRichToolbarState() {
    if (state.screen !== "edit" && state.screen !== "write") return;
    const editor = document.querySelector(".editor-rich");
    if (!editor) return;
    const selection = window.getSelection();
    const inEditor = selection && selection.rangeCount && editor.contains(selection.anchorNode);
    const active = {};
    if (inEditor) {
      ["bold", "italic", "underline", "strikeThrough"].forEach((command) => {
        try {
          active[command] = document.queryCommandState(command);
        } catch (error) {
          active[command] = false;
        }
      });
      try {
        const block = String(document.queryCommandValue("formatBlock") || "").replace(/[<>]/g, "").toLowerCase();
        active.heading = block === "h2" || block === "h3";
        active.quote = block === "blockquote";
        active.list = document.queryCommandState("insertUnorderedList") || document.queryCommandState("insertOrderedList");
      } catch (error) {
        active.heading = false;
        active.quote = false;
        active.list = false;
      }
    }
    document.querySelectorAll(".format-button").forEach((button) => {
      const format = button.dataset.format;
      const command = format === "strike" ? "strikeThrough" : format;
      const isActive = Boolean(active[command]);
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function refreshEditorAfterFormat() {
    const editor = document.querySelector(".editor-rich");
    if (!editor) return;
    syncEditor(editor);
    updateEditorPlaceholder(editor);
    saveRichSelection();
    updateRichToolbarState();
  }

  function applyFormatCommand(format) {
    const editor = document.querySelector(".editor-rich");
    if (!editor) return;
    restoreRichSelection();
    try {
      document.execCommand("styleWithCSS", false, true);
      if (format === "bold") document.execCommand("bold");
      else if (format === "italic") document.execCommand("italic");
      else if (format === "underline") document.execCommand("underline");
      else if (format === "strike") document.execCommand("strikeThrough");
      else if (format === "list") document.execCommand("insertUnorderedList");
      else if (format === "heading" || format === "quote") {
        const current = String(document.queryCommandValue("formatBlock") || "").replace(/[<>]/g, "").toLowerCase();
        const tag = format === "heading" ? "h2" : "blockquote";
        document.execCommand("formatBlock", false, current === tag ? "p" : tag);
      }
    } catch (error) {
      // execCommand is legacy, but it has the broadest mobile support.
    }
    refreshEditorAfterFormat();
    closeFormatPopover();
  }

  function applyEditorFont(font) {
    const editor = document.querySelector(".editor-rich");
    if (!editor) return;
    const family = font === "sans" ? "sans-serif" : font === "mono" ? "monospace" : "serif";
    restoreRichSelection();
    try {
      document.execCommand("styleWithCSS", false, true);
      document.execCommand("fontName", false, family);
    } catch (error) {
      // Keep the editor usable if the browser refuses the command.
    }
    refreshEditorAfterFormat();
    closeFormatPopover();
  }

  function insertEditorSymbol(symbol) {
    restoreRichSelection();
    try {
      document.execCommand("insertText", false, symbol);
    } catch (error) {
      // Ignore unsupported insertText.
    }
    refreshEditorAfterFormat();
    closeFormatPopover();
  }

  function clearEditorFormat() {
    restoreRichSelection();
    try {
      document.execCommand("removeFormat");
      document.execCommand("formatBlock", false, "p");
    } catch (error) {
      // The editor remains usable.
    }
    refreshEditorAfterFormat();
    closeFormatPopover();
  }

  function openFormatPopover(kind) {
    saveRichSelection();
    state.formatPopover = kind;
    const popover = document.getElementById("format-popover");
    if (!popover) return;
    popover.innerHTML = renderFormatPopover(kind);
    popover.hidden = false;
    document.querySelectorAll('[data-format="font"], [data-format="symbols"]').forEach((button) => {
      button.setAttribute("aria-expanded", button.dataset.format === kind ? "true" : "false");
    });
  }

  function closeFormatPopover() {
    state.formatPopover = null;
    const popover = document.getElementById("format-popover");
    if (popover) {
      popover.hidden = true;
      popover.innerHTML = "";
    }
    document.querySelectorAll('[data-format="font"], [data-format="symbols"]').forEach((button) => button.setAttribute("aria-expanded", "false"));
  }

  function bindEditor() {
    const editor = document.querySelector(".editor-rich");
    if (!editor) return;
    renderEditorPhotos();
    updateEditorSaveState();
    updateEditorPlaceholder(editor);
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch (error) {
      // Default browser paragraph behavior is fine.
    }

    editor.addEventListener("input", () => {
      syncEditor(editor);
      updateEditorPlaceholder(editor);
      updateRichToolbarState();
      saveRichSelection();
    });
    editor.addEventListener("paste", (event) => {
      event.preventDefault();
      const text = (event.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    editor.addEventListener("mouseup", saveRichSelection);
    editor.addEventListener("touchend", saveRichSelection);
    editor.addEventListener("keyup", () => {
      updateRichToolbarState();
      saveRichSelection();
    });

    const formatbar = document.querySelector(".formatbar");
    if (formatbar) {
      formatbar.addEventListener("pointerdown", () => saveRichSelection());
      formatbar.addEventListener("click", (event) => {
        const button = event.target.closest(".format-button");
        if (!button) return;
        const format = button.dataset.format;
        if (format === "font" || format === "symbols") {
          if (state.formatPopover === format) closeFormatPopover();
          else openFormatPopover(format);
          return;
        }
        applyFormatCommand(format);
      });
    }

    const popover = document.getElementById("format-popover");
    if (popover) {
      popover.addEventListener("click", (event) => {
        const fontChoice = event.target.closest("[data-font-choice]");
        if (fontChoice) {
          applyEditorFont(fontChoice.dataset.fontChoice);
          return;
        }
        const symbol = event.target.closest("[data-symbol]");
        if (symbol) {
          insertEditorSymbol(symbol.dataset.symbol);
          return;
        }
        if (event.target.closest("[data-clear-format]")) clearEditorFormat();
      });
    }

    requestAnimationFrame(() => {
      if (state.editor && state.editor.isNew) {
        editor.focus({ preventScroll: true });
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        saveRichSelection();
      }
    });
  }

  function setMood(level) {
    if (!state.editor) return;
    const next = state.editor.mood === level ? null : level;
    state.editor.mood = next;
    document.querySelectorAll(".mood-button").forEach((button) => {
      const selected = Number(button.dataset.mood) === next;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", selected ? "true" : "false");
    });
    if (state.editor.id) {
      const entry = findEntry(state.editor.id);
      if (entry) {
        entry.mood = next;
        entry.updatedAt = new Date().toISOString();
        persistEntries();
      }
    }
  }

  function updateSearchResults() {
    const input = document.querySelector(".search-input");
    if (!input) return;
    const list = document.querySelector(".search-results");
    const field = document.querySelector(".search-field");
    if (list) list.innerHTML = renderSearchResults(input.value);
    if (field) field.classList.toggle("has-value", Boolean(input.value));
  }

  function showToast(message) {
    if (!toastHost) return;
    toastHost.innerHTML = "";
    window.clearTimeout(state.toastTimer);
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `${icon("check", 14)}<span></span>`;
    toast.querySelector("span").textContent = message;
    toastHost.appendChild(toast);
    state.toastTimer = window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 320);
    }, 1900);
  }

  function closeSheet() {
    if (state.sheetEl) {
      state.sheetEl.remove();
      state.sheetEl = null;
    }
    state.sheet = null;
    document.body.classList.remove("sheet-open");
  }

  function getApiKey() {
    try {
      return (localStorage.getItem(LS_AI_KEY) || "").trim();
    } catch (error) {
      return "";
    }
  }

  function setApiKey(value) {
    try {
      localStorage.setItem(LS_AI_KEY, String(value || "").trim());
    } catch (error) {
      // The key is optional; a failure only affects AI summaries.
    }
  }

  function clearApiKey() {
    try {
      localStorage.removeItem(LS_AI_KEY);
    } catch (error) {
      // Ignore storage failures.
    }
  }

  function aiScopeEntries(scope, entryId) {
    if (scope === "entry") {
      const entry = findEntry(entryId);
      return entry ? [entry] : [];
    }
    const now = new Date();
    const prefix = scope === "year" ? `${now.getFullYear()}-` : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-`;
    return state.entries.filter((entry) => entry.date.startsWith(prefix)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }

  function aiScopeLabel(scope, entryId) {
    if (scope === "entry") {
      const entry = findEntry(entryId);
      return entry ? longDate(parseDateKey(entry.date)) : "";
    }
    const now = new Date();
    if (scope === "year") return state.lang === "zh" ? `${now.getFullYear()}年` : `${now.getFullYear()}`;
    return state.lang === "zh" ? `${now.getFullYear()}年${now.getMonth() + 1}月` : `${t().months[now.getMonth()]} ${now.getFullYear()}`;
  }

  function entryPromptMeta(entry) {
    const date = parseDateKey(entry.date);
    const bits = [`${bookDateLabel(date)} ${entry.time}`];
    if (entry.weather) {
      bits.push(`${weatherText(entry.weather.kind)} ${Math.round(entry.weather.temperature)}°C ${entry.weather.location || ""}`.trim());
    }
    if (entry.mood) bits.push(`${t().mood}: ${t().moods[entry.mood - 1] || ""}`);
    return bits.join(" · ");
  }

  function buildAiPrompt(scope, entryId) {
    const entries = aiScopeEntries(scope, entryId);
    if (!entries.length) return null;
    const isZh = state.lang === "zh";
    const limits = scope === "entry" ? 260 : scope === "month" ? 420 : 650;
    const system = isZh
      ? `你是一位克制、细腻的中文日记编辑。根据用户提供的日记写一段总结。只输出总结正文：不要标题、不要客套、不要分析过程、不要使用 Markdown。保留具体细节和情绪变化，文字简洁自然。${scope === "entry" ? "单篇总结控制在 120 字以内。" : scope === "month" ? "本月总结控制在 260 字以内。" : "年度总结控制在 450 字以内。"}`
      : `You are a restrained, observant diary editor. Write a summary from the diary entries the user provides. Output only the summary itself: no title, no pleasantries, no analysis, no Markdown. Preserve concrete details and emotional shifts; keep the prose spare and natural. ${scope === "entry" ? "Keep a single-entry summary under 120 words." : scope === "month" ? "Keep the monthly summary under 220 words." : "Keep the yearly summary under 350 words."}`;
    const intro = isZh
      ? scope === "entry" ? "以下是一篇日记。" : scope === "month" ? "以下是本月按时间排列的日记。" : "以下是今年按时间排列的日记。"
      : scope === "entry" ? "Below is a diary entry." : scope === "month" ? "Below are this month's diary entries in chronological order." : "Below are this year's diary entries in chronological order.";
    const parts = [];
    entries.forEach((entry) => {
      const text = String(entry.body || "").trim().slice(0, scope === "year" ? 650 : 900);
      const photoCount = Array.isArray(entry.photos) ? entry.photos.length : 0;
      if (!text && !photoCount) return;
      const photoNote = photoCount ? (isZh ? `\n[照片 ${photoCount} 张]` : `\n[${photoCount} photo${photoCount > 1 ? "s" : ""}]`) : "";
      parts.push(`[${entryPromptMeta(entry)}]\n${text || (isZh ? "（以照片记录）" : "(recorded in photos)")}${photoNote}`);
      entry.__aiPhotoCount = photoCount;
    });
    let content = `${intro}\n\n${parts.join("\n\n---\n\n")}`;
    const maxChars = scope === "year" ? 16000 : 11000;
    if (content.length > maxChars) content = `${content.slice(0, maxChars)}…`;
    return { system, user: content, entries, limits };
  }

  function aiErrorMessage(error) {
    const message = String((error && error.message) || "");
    if (/missing|NO_KEY|缺少/i.test(message)) return t().aiNeedsKey;
    if (/401|auth|invalid.*key|密钥/i.test(message)) return t().aiKeyInvalid;
    if (/network|fetch|timeout|failed to fetch|连接|超时/i.test(message)) return t().aiNetwork;
    return t().aiFailed;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("photo read failed"));
      reader.readAsDataURL(blob);
    });
  }

  async function collectSummaryPhotos(entries, maxPhotos = 8) {
    if (!entries || !entries.length) return [];
    let records;
    try {
      records = await getAllPhotoRecords();
    } catch (error) {
      return [];
    }
    const allowed = new Set();
    entries.forEach((entry) => {
      (entry.photos || []).forEach((photo) => allowed.add(photo.id));
    });
    const byId = new Map(records.filter((record) => allowed.has(record.id)).map((record) => [record.id, record]));
    const ordered = [];
    entries.forEach((entry) => {
      (entry.photos || []).forEach((photo) => {
        const record = byId.get(photo.id);
        if (record && !ordered.includes(record)) ordered.push(record);
      });
    });
    const selected = ordered.slice(0, maxPhotos);
    const urls = await Promise.all(selected.map(async (record) => {
      try {
        return await blobToDataUrl(record.blob);
      } catch (error) {
        return "";
      }
    }));
    return urls.filter(Boolean);
  }

  function askDeepSeek(system, user, images = []) {
    const key = getApiKey();
    if (!key) return Promise.reject(new Error("NO_KEY"));
    const hasImages = Array.isArray(images) && images.length > 0;
    const imageSystem = hasImages
      ? (state.lang === "zh"
        ? `${system}\n附带照片时，请把照片中的场景、物品、氛围和可辨认的文字线索纳入总结；不要逐张描述，也不要猜测看不清的内容。`
        : `${system}\nWhen photos are attached, include the scenes, objects, atmosphere, and legible text clues visible in them in your summary. Do not describe every photo individually or guess at unclear details.`)
      : system;
    const content = hasImages
      ? [
          { type: "text", text: user },
          ...images.map((url) => ({ type: "image_url", image_url: { url, detail: "low" } })),
        ]
      : user;
    const payload = {
      model: hasImages ? "deepseek-flash" : "deepseek-chat",
      messages: [
        { role: "system", content: imageSystem },
        { role: "user", content },
      ],
      temperature: 0.65,
      max_tokens: 900,
      stream: false,
    };
    if (window.IdiaryNative && typeof window.IdiaryNative.deepseekRequest === "function") {
      return new Promise((resolve, reject) => {
        const id = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const timeout = window.setTimeout(() => {
          state.ai.pending.delete(id);
          reject(new Error("timeout"));
        }, 120000);
        state.ai.pending.set(id, { resolve, reject, timeout });
        try {
          window.IdiaryNative.deepseekRequest(key, JSON.stringify(payload), id);
        } catch (error) {
          window.clearTimeout(timeout);
          state.ai.pending.delete(id);
          reject(error);
        }
      });
    }
    return fetchWithTimeout(
      "https://api.deepseek.com/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(payload),
      },
      120000
    ).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data && data.error ? data.error.message : `HTTP ${response.status}`);
      const text = data && data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "";
      if (!text) throw new Error("Empty summary");
      return text;
    });
  }

  function formatAiText(text) {
    const clean = String(text || "").replace(/^#{1,6}\s*/gm, "").replace(/\*\*/g, "").trim();
    if (!clean) return "";
    return clean
      .split(/\n{2,}/)
      .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function renderAiSetupFooter() {
    return `<button class="primary-button" data-action="open-api-key">${t().aiSetKey}</button>`;
  }

  function renderSummaryContent() {
    const summary = state.summary;
    if (!summary) return "";
    if (summary.loading) {
      return `<div class="ai-loading"><span class="ai-pulse"></span><span>${t().aiLoading}</span></div>`;
    }
    if (summary.empty) {
      return `<div class="ai-empty">${t().aiEmpty}</div>`;
    }
    if (summary.error) {
      return `<div class="ai-error">${escapeHtml(summary.error)}</div>`;
    }
    if (!getApiKey()) {
      return `<div class="ai-setup"><span class="ai-setup-mark">${icon("key", 22)}</span><p>${t().aiNeedsKey}</p></div>`;
    }
    if (summary.text) {
      return `<div class="summary-result-card"><div class="ai-result">${formatAiText(summary.text)}</div></div>`;
    }
    return "";
  }

  function renderSummaryActions() {
    const summary = state.summary;
    if (!summary || summary.loading) return "";
    if (summary.empty) {
      return `<button class="secondary-button" data-action="summary-generate">${t().aiRegenerate}</button>`;
    }
    if (summary.error) {
      return `<button class="secondary-button" data-action="summary-generate">${t().aiRetry}</button>`;
    }
    if (!getApiKey()) {
      return `<button class="primary-button" data-action="open-api-key">${t().aiSetKey}</button>`;
    }
    if (summary.text) {
      return `<button class="secondary-button" data-action="summary-generate">${t().aiRegenerate}</button><button class="primary-button" data-action="summary-copy">${t().aiCopy}</button>`;
    }
    return "";
  }

  function updateSummaryView() {
    if (!state.summary || state.screen !== "summary") return;
    const content = document.getElementById("summary-content");
    const actions = document.getElementById("summary-actions");
    const period = document.getElementById("summary-period");
    if (content) content.innerHTML = renderSummaryContent();
    if (actions) actions.innerHTML = renderSummaryActions();
    if (period) period.textContent = aiScopeLabel(state.summary.scope, state.summary.entryId);
    document.querySelectorAll(".ai-tab").forEach((button) => {
      const active = button.dataset.scope === state.summary.scope;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  async function runSummary() {
    if (!state.summary || state.screen !== "summary") return;
    const summary = state.summary;
    if (summary.loading) return;
    const prompt = buildAiPrompt(summary.scope, summary.entryId);
    summary.text = "";
    summary.error = "";
    summary.empty = false;
    if (!prompt) {
      summary.empty = true;
      updateSummaryView();
      return;
    }
    if (!getApiKey()) {
      updateSummaryView();
      return;
    }
    summary.loading = true;
    updateSummaryView();
    const requestSeq = ++state.ai.seq;
    let images = [];
    try {
      images = await collectSummaryPhotos(prompt.entries);
    } catch (error) {
      images = [];
    }
    if (requestSeq !== state.ai.seq || !state.summary || state.screen !== "summary") return;
    askDeepSeek(prompt.system, prompt.user, images)
      .then((text) => {
        if (requestSeq !== state.ai.seq || !state.summary || state.screen !== "summary") return;
        state.summary.loading = false;
        state.summary.text = String(text || "").trim();
        updateSummaryView();
      })
      .catch((error) => {
        if (requestSeq !== state.ai.seq || !state.summary || state.screen !== "summary") return;
        state.summary.loading = false;
        state.summary.error = aiErrorMessage(error);
        updateSummaryView();
      });
  }

  function copySummaryText() {
    if (!state.summary || !state.summary.text) return;
    const done = () => showToast(t().aiCopied);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(state.summary.text).then(done).catch(() => fallbackCopy(state.summary.text, done));
    } else {
      fallbackCopy(state.summary.text, done);
    }
  }

  function renderSummary(route) {
    const entry = route.id ? findEntry(route.id) : null;
    if (route.id && !entry) {
      history.replaceState(null, "", "#/summary");
      return renderSummary({ name: "summary", id: null });
    }
    const entryId = entry ? entry.id : null;
    let summary = state.summary;
    if (!summary || summary.entryId !== entryId) {
      summary = {
        entryId,
        scope: entryId ? "entry" : (summary && !entryId && summary.scope !== "entry" ? summary.scope : "month"),
        loading: false,
        text: "",
        error: "",
        empty: false,
        started: false,
      };
      state.summary = summary;
    }
    if (entryId) summary.scope = "entry";

    const tabs = entry
      ? ""
      : `<div class="ai-tabs" role="group" aria-label="${t().aiTitle}">
          <button type="button" class="ai-tab ${summary.scope === "month" ? "is-active" : ""}" data-action="summary-scope" data-scope="month" aria-pressed="${summary.scope === "month"}">${t().aiMonth}</button>
          <button type="button" class="ai-tab ${summary.scope === "year" ? "is-active" : ""}" data-action="summary-scope" data-scope="year" aria-pressed="${summary.scope === "year"}">${t().aiYear}</button>
        </div>`;

    return `
      <div class="screen summary-screen">
        <header class="summary-head">
          <div class="summary-heading">
            ${entry
              ? `<button class="icon-button" data-action="go-back" aria-label="${t().back}">${icon("back", 18)}</button>`
              : `<span class="summary-mark" aria-hidden="true">${icon("sparkle", 18)}</span>`}
            <h1 class="summary-title">${t().aiTitle}</h1>
          </div>
        </header>
        ${tabs ? `<div class="summary-scope">${tabs}</div>` : ""}
        <main class="summary-panel">
          <p class="summary-period" id="summary-period">${escapeHtml(aiScopeLabel(summary.scope, summary.entryId))}</p>
          <section class="summary-content" id="summary-content">${renderSummaryContent()}</section>
          <div class="summary-actions" id="summary-actions">${renderSummaryActions()}</div>
        </main>
      </div>
      ${renderDock("summary")}`;
  }

  function bindSummary() {
    if (!state.summary) return;
    if (!state.summary.started) {
      state.summary.started = true;
      runSummary();
      return;
    }
    updateSummaryView();
  }

  function trackTitle(track) {
    if (!track) return "";
    if (track.local) return track.title || "";
    return (track.title && (track.title[state.lang] || track.title.zh)) || "";
  }

  function trackKindLabel(track) {
    return track && track.local ? t().localMusic : t().ambientMusic;
  }

  function trackArt(track) {
    return track && track.local ? "local" : (track && track.art) || "morning";
  }

  function formatMusicTime(seconds) {
    const value = Number(seconds);
    if (!Number.isFinite(value) || value < 0) return "0:00";
    const whole = Math.floor(value);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  }

  function musicDuration(track) {
    if (player.audio && player.current && track && player.current.id === track.id && Number.isFinite(player.audio.duration)) {
      return player.audio.duration;
    }
    return track && track.duration ? track.duration : 0;
  }

  function openPhotoDb() {
    if (photoDbPromise) return photoDbPromise;
    photoDbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const request = indexedDB.open(PHOTO_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          const store = db.createObjectStore(PHOTO_STORE, { keyPath: "id" });
          store.createIndex("entryId", "entryId", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IndexedDB failed"));
    });
    return photoDbPromise;
  }

  async function putPhotoRecord(record) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, "readwrite");
      tx.objectStore(PHOTO_STORE).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error("photo write failed"));
    });
  }

  async function getPhotoRecord(id) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(PHOTO_STORE, "readonly").objectStore(PHOTO_STORE).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("photo read failed"));
    });
  }

  async function getAllPhotoRecords() {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(PHOTO_STORE, "readonly").objectStore(PHOTO_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error("photo read failed"));
    });
  }

  async function deletePhotoRecord(id) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, "readwrite");
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("photo delete failed"));
    });
  }

  function photoUrls(record, useThumbnail = false) {
    if (!record) return null;
    const key = `${record.id}:${useThumbnail ? "thumb" : "full"}`;
    if (!photoUrlCache.has(key)) {
      const blob = useThumbnail && record.thumbBlob ? record.thumbBlob : record.blob;
      if (!blob) return null;
      photoUrlCache.set(key, URL.createObjectURL(blob));
    }
    return photoUrlCache.get(key);
  }

  async function hydratePhotoImages(root = document) {
    const images = [...root.querySelectorAll("img[data-photo-id]")];
    if (!images.length) return;
    let records;
    try {
      records = await getAllPhotoRecords();
    } catch (error) {
      return;
    }
    const byId = new Map(records.map((record) => [record.id, record]));
    images.forEach((img) => {
      if (img.dataset.hydrated === "1") return;
      const record = byId.get(img.dataset.photoId);
      if (!record) return;
      const url = photoUrls(record, img.dataset.photoSize === "thumb");
      if (url) {
        img.src = url;
        img.dataset.hydrated = "1";
        img.closest(".photo-slot")?.classList.add("is-loaded");
      }
    });
  }

  async function compressPhoto(file) {
    const bitmap = await createImageBitmap(file);
    const maxSide = 1600;
    const thumbSide = 420;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#faf6ee";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    const thumbScale = Math.min(1, thumbSide / Math.max(width, height));
    const tw = Math.max(1, Math.round(width * thumbScale));
    const th = Math.max(1, Math.round(height * thumbScale));
    const thumb = document.createElement("canvas");
    thumb.width = tw;
    thumb.height = th;
    const tctx = thumb.getContext("2d");
    tctx.fillStyle = "#faf6ee";
    tctx.fillRect(0, 0, tw, th);
    tctx.drawImage(canvas, 0, 0, tw, th);
    const thumbBlob = await new Promise((resolve) => thumb.toBlob(resolve, "image/jpeg", 0.72));
    bitmap.close?.();
    if (!blob) throw new Error("no blob");
    return { blob, thumbBlob, width, height };
  }

  function initPhotoPicker() {
    if (photoInput) return;
    photoInput = document.createElement("input");
    photoInput.type = "file";
    photoInput.accept = "image/*";
    photoInput.multiple = true;
    photoInput.style.display = "none";
    photoInput.addEventListener("change", handlePhotoFiles);
    document.body.appendChild(photoInput);
  }

  async function handlePhotoFiles(event) {
    const files = [...(event.target.files || [])].filter((file) => file.type.startsWith("image/"));
    event.target.value = "";
    if (!files.length || !state.editor) return;
    const editor = document.querySelector(".editor-rich");
    if (editor) syncEditor(editor);
    const entry = ensureEditorEntry();
    if (!entry) return;
    const remaining = Math.max(0, 9 - (entry.photos?.length || 0));
    const selected = files.slice(0, remaining);
    const pending = selected.map((file) => ({ file, url: URL.createObjectURL(file) }));
    pendingPhotos = [...pendingPhotos, ...pending];
    renderEditorPhotos();
    for (const item of pending) {
      const file = item.file;
      try {
        const data = await compressPhoto(file);
        const record = {
          id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          entryId: entry.id,
          blob: data.blob,
          thumbBlob: data.thumbBlob,
          width: data.width,
          height: data.height,
          type: "image/jpeg",
          createdAt: new Date().toISOString(),
        };
        await putPhotoRecord(record);
        entry.photos = [...(entry.photos || []), { id: record.id, width: record.width, height: record.height }];
        state.editor.photos = [...(state.editor.photos || []), { id: record.id, width: record.width, height: record.height }];
      } catch (error) {
        showToast(t().photoError);
      } finally {
        pendingPhotos = pendingPhotos.filter((candidate) => candidate !== item);
        URL.revokeObjectURL(item.url);
        renderEditorPhotos();
      }
    }
    entry.updatedAt = new Date().toISOString();
    persistEntries();
    renderEditorPhotos();
    hydratePhotoImages(document.querySelector("#editor-photos") || document);
    updateEditorSaveState();
  }

  function ensureEditorEntry() {
    if (!state.editor) return null;
    if (state.editor.id) {
      const existing = findEntry(state.editor.id);
      if (existing) return existing;
    }
    const now = new Date().toISOString();
    const entry = {
      id: uid(),
      date: state.editor.date,
      time: timeNow(),
      html: "",
      body: "",
      mood: state.editor.mood || null,
      weather: state.editor.weather || null,
      photos: [],
      createdAt: now,
      updatedAt: now,
    };
    state.entries.push(entry);
    state.editor.id = entry.id;
    persistEntries();
    return entry;
  }

  function updateEditorSaveState() {
    const editor = document.querySelector(".editor-rich");
    const body = editor ? richToPlain(editor.innerHTML).trim() : "";
    const hasPhotos = state.editor && state.editor.photos && state.editor.photos.length > 0;
    const save = document.querySelector('[data-action="save-entry"]');
    if (save) save.classList.toggle("is-empty", !body && !hasPhotos);
  }

  function renderEditorPhotos() {
    const strip = document.getElementById("editor-photos");
    if (!strip || !state.editor) return;
    const photos = state.editor.photos || [];
    strip.innerHTML = `${photos.map((photo) => `<div class="editor-photo photo-slot" data-photo-slot="${photo.id}">
      <img data-photo-id="${photo.id}" data-photo-size="thumb" alt="">
      <button class="photo-remove" data-action="remove-photo" data-id="${photo.id}" aria-label="${t().removePhoto}">${icon("close", 11)}</button>
    </div>`).join("")}
    ${pendingPhotos.map((item) => `<div class="editor-photo is-pending"><img src="${item.url}" alt=""></div>`).join("")}
    <button class="editor-photo-add" data-action="add-photo" aria-label="${t().addPhoto}">${icon("image", 20)}</button>`;
    hydratePhotoImages(strip);
  }

  async function removePhoto(id) {
    if (!state.editor) return;
    const entry = state.editor.id ? findEntry(state.editor.id) : null;
    if (entry) {
      entry.photos = (entry.photos || []).filter((photo) => photo.id !== id);
      entry.updatedAt = new Date().toISOString();
      persistEntries();
    }
    state.editor.photos = (state.editor.photos || []).filter((photo) => photo.id !== id);
    const cachedFull = photoUrlCache.get(`${id}:full`);
    const cachedThumb = photoUrlCache.get(`${id}:thumb`);
    if (cachedFull) URL.revokeObjectURL(cachedFull);
    if (cachedThumb) URL.revokeObjectURL(cachedThumb);
    photoUrlCache.delete(`${id}:full`);
    photoUrlCache.delete(`${id}:thumb`);
    try { await deletePhotoRecord(id); } catch (error) { /* ignore */ }
    renderEditorPhotos();
    updateEditorSaveState();
    if (entry && !entry.body.trim() && !(entry.photos || []).length) {
      state.entries = state.entries.filter((item) => item.id !== entry.id);
      state.editor.id = null;
      state.editor.photos = [];
      persistEntries();
    }
  }

  function photoGalleryMarkup(entry) {
    const photos = entry.photos || [];
    if (!photos.length) return "";
    const count = Math.min(photos.length, 4);
    return `<div class="reader-gallery photo-count-${count}">
      ${photos.map((photo, index) => `<button class="reader-photo photo-slot ${index >= 4 ? "is-hidden" : ""}" data-action="open-photo" data-photo-id="${photo.id}" aria-label="${t().photo}">
        <img data-photo-id="${photo.id}" data-photo-size="full" alt="">
        ${index === 3 && photos.length > 4 ? `<span class="photo-more">+${photos.length - 4}</span>` : ""}
      </button>`).join("")}
    </div>`;
  }

  async function openPhotoViewer(id) {
    try {
      const record = await getPhotoRecord(id);
      const url = photoUrls(record, false);
      if (!url) return;
      const viewer = document.createElement("div");
      viewer.className = "photo-viewer";
      viewer.dataset.action = "close-photo-viewer";
      viewer.innerHTML = `<img src="${url}" alt=""><button class="photo-viewer-close" data-action="close-photo-viewer" aria-label="${t().close}">${icon("close", 18)}</button>`;
      document.body.appendChild(viewer);
    } catch (error) {
      showToast(t().photoError);
    }
  }

  function initMusic() {
    if (player.audio) return;
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = 0.68;
    player.audio = audio;
    player.current = AMBIENT_TRACKS[0];
    audio.addEventListener("play", () => {
      player.started = true;
      updateMusicUI();
    });
    audio.addEventListener("pause", updateMusicUI);
    audio.addEventListener("loadedmetadata", () => {
      if (player.current && Number.isFinite(audio.duration)) player.current.duration = audio.duration;
      updateMusicUI();
      updateMusicProgress();
    });
    audio.addEventListener("timeupdate", updateMusicProgress);
    audio.addEventListener("ended", () => {
      if (player.current && player.current.local) musicNext();
      else updateMusicUI();
    });
    audio.addEventListener("error", () => {
      if (player.current) showToast(t().musicError);
      updateMusicUI();
    });

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "audio/*";
    input.multiple = true;
    input.style.display = "none";
    input.addEventListener("change", handleMusicFiles);
    document.body.appendChild(input);
    player.fileInput = input;

    if (!document.getElementById("mini-player")) {
      const mini = document.createElement("div");
      mini.id = "mini-player";
      mini.className = "mini-player";
      document.body.appendChild(mini);
    }
  }

  function ensureAudioSource() {
    if (!player.audio || !player.current) return;
    if (!player.audio.getAttribute("src")) {
      player.audio.src = player.current.src;
      player.audio.loop = !player.current.local;
      player.audio.load();
    }
  }

  function loadMusicTrack(track, autoplay = true) {
    if (!player.audio || !track) return;
    player.current = track;
    player.started = true;
    player.audio.pause();
    player.audio.src = track.src;
    player.audio.loop = !track.local;
    player.audio.load();
    if (autoplay) {
      player.audio.play().catch(() => showToast(t().musicError));
    }
    updateMusicUI();
    updateMusicProgress();
  }

  function playMusic() {
    if (!player.audio) return;
    if (!player.current) player.current = AMBIENT_TRACKS[0];
    ensureAudioSource();
    player.started = true;
    player.audio.play().catch(() => showToast(t().musicError));
  }

  function pauseMusic() {
    if (player.audio) player.audio.pause();
  }

  function toggleMusic() {
    if (!player.audio) return;
    if (player.audio.paused) playMusic();
    else pauseMusic();
  }

  function musicTrackListForSource() {
    return player.current && player.current.local ? player.localTracks : AMBIENT_TRACKS;
  }

  function musicNext() {
    const list = musicTrackListForSource();
    if (!list.length) return;
    const index = Math.max(0, list.findIndex((track) => track.id === (player.current && player.current.id)));
    loadMusicTrack(list[(index + 1) % list.length], true);
  }

  function musicPrevious() {
    const list = musicTrackListForSource();
    if (!list.length) return;
    const index = Math.max(0, list.findIndex((track) => track.id === (player.current && player.current.id)));
    loadMusicTrack(list[(index - 1 + list.length) % list.length], true);
  }

  function selectMusicTrack(id) {
    const track = [...AMBIENT_TRACKS, ...player.localTracks].find((item) => item.id === id);
    if (track) loadMusicTrack(track, true);
  }

  function setMusicSource(source) {
    player.librarySource = source === "local" ? "local" : "ambient";
    updateMusicUI();
  }

  function handleMusicFiles(event) {
    const files = [...(event.target.files || [])].filter((file) => file.type.startsWith("audio/"));
    event.target.value = "";
    if (!files.length) return;
    const added = files.map((file, index) => ({
      id: `local-${Date.now()}-${index}`,
      title: file.name.replace(/\.[^.]+$/, "") || t().localMusic,
      src: URL.createObjectURL(file),
      local: true,
      duration: 0,
    }));
    player.localTracks = [...player.localTracks, ...added];
    player.librarySource = "local";
    loadMusicTrack(added[0], true);
  }

  function musicProgressValue() {
    const audio = player.audio;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return 0;
    return Math.round((audio.currentTime / audio.duration) * 1000);
  }

  function updateMusicProgress() {
    if (!state.sheet || state.sheet.kind !== "music") return;
    const seek = document.getElementById("music-seek");
    const current = document.getElementById("music-current");
    const duration = document.getElementById("music-duration");
    const audio = player.audio;
    if (seek && !player.seeking) seek.value = String(musicProgressValue());
    if (current) current.textContent = formatMusicTime(audio ? audio.currentTime : 0);
    if (duration) duration.textContent = formatMusicTime(audio && Number.isFinite(audio.duration) ? audio.duration : musicDuration(player.current));
  }

  function renderMusicTrackList() {
    const list = player.librarySource === "local" ? player.localTracks : AMBIENT_TRACKS;
    if (!list.length) {
      return `<div class="music-empty">
        <span>${t().noLocalMusic}</span>
        <button class="secondary-button" data-action="choose-local-music">${t().chooseLocalMusic}</button>
      </div>`;
    }
    const rows = list.map((track, index) => {
      const active = player.current && player.current.id === track.id;
      return `<button class="music-track ${active ? "is-active" : ""}" data-action="select-music-track" data-id="${escapeHtml(track.id)}">
        <span class="music-track-mark">${active && player.audio && !player.audio.paused ? `<span class="music-eq"><i></i><i></i><i></i></span>` : String(index + 1).padStart(2, "0")}</span>
        <span class="music-track-name">${escapeHtml(trackTitle(track))}</span>
        <span class="music-track-time">${track.duration ? formatMusicTime(track.duration) : ""}</span>
      </button>`;
    }).join("");
    return `${rows}${player.librarySource === "local" ? `<button class="music-choose" data-action="choose-local-music">${icon("plus", 15)}<span>${t().chooseLocalMusic}</span></button>` : ""}`;
  }

  function updateMiniPlayer() {
    const host = document.getElementById("mini-player");
    if (!host) return;
    const mainScreen = state.screen === "home" || state.screen === "calendar" || state.screen === "summary" || state.screen === "search";
    const visible = Boolean(player.started && player.current && mainScreen);
    document.body.classList.toggle("has-player", visible);
    if (!visible) {
      host.innerHTML = "";
      return;
    }
    const playing = player.audio && !player.audio.paused;
    host.innerHTML = `<div class="mini-player-inner ${playing ? "is-playing" : ""}">
      <button class="mini-open" data-action="open-music" aria-label="${t().music}">
        <span class="mini-cover is-${trackArt(player.current)}"></span>
        <span class="mini-title">${escapeHtml(trackTitle(player.current))}</span>
        <span class="mini-eq"><i></i><i></i><i></i></span>
      </button>
      <button class="mini-toggle" data-action="toggle-music" aria-label="${playing ? t().pauseMusic : t().playMusic}">${icon(playing ? "pause" : "play", 16)}</button>
    </div>`;
  }

  function updateMusicUI() {
    updateMiniPlayer();
    if (!state.sheet || state.sheet.kind !== "music") return;
    const track = player.current;
    if (!track) return;
    const playing = player.audio && !player.audio.paused;
    const cover = document.getElementById("music-cover");
    if (cover) cover.className = `music-cover is-${trackArt(track)} ${playing ? "is-playing" : ""}`;
    const title = document.getElementById("music-track-title");
    if (title) title.textContent = trackTitle(track);
    const source = document.getElementById("music-track-source");
    if (source) source.textContent = trackKindLabel(track);
    const play = document.getElementById("music-play");
    if (play) {
      play.innerHTML = icon(playing ? "pause" : "play", 22);
      play.setAttribute("aria-label", playing ? t().pauseMusic : t().playMusic);
    }
    const list = document.getElementById("music-list");
    if (list) list.innerHTML = renderMusicTrackList();
    document.querySelectorAll(".music-source-tab").forEach((button) => {
      const active = button.dataset.source === player.librarySource;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    updateMusicProgress();
  }

  function openMusic() {
    openSheet("music");
    ensureAudioSource();
    updateMusicUI();
  }

  function bindMusicSheet() {
    const seek = document.getElementById("music-seek");
    if (!seek) return;
    seek.addEventListener("input", () => {
      player.seeking = true;
      const audio = player.audio;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
      }
    });
    seek.addEventListener("change", () => {
      player.seeking = false;
      updateMusicProgress();
    });
  }

  function sheetContent(kind, data = {}) {
    if (kind === "menu") {
      const zhActive = state.lang === "zh" ? "is-active" : "";
      const enActive = state.lang === "en" ? "is-active" : "";
      return `
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${t().menu}">
          <div class="sheet-grabber" aria-hidden="true"></div>
          <div class="sheet-top">
            <div class="lang-switch" role="group" aria-label="${t().language}">
              <button data-action="set-language" data-lang="zh" class="${zhActive}" aria-pressed="${state.lang === "zh"}">中文</button>
              <button data-action="set-language" data-lang="en" class="${enActive}" aria-pressed="${state.lang === "en"}">EN</button>
            </div>
          </div>
          <div class="sheet-actions">
            <p class="sheet-section">${t().sectionAi}</p>
            <button class="sheet-row" data-action="open-api-key">
              <span class="row-icon">${icon("key", 17)}</span><span>${t().deepseekSettings}</span>
            </button>
            <p class="sheet-section">${t().sectionData}</p>
            <button class="sheet-row" data-action="export-book">
              <span class="row-icon">${icon("book", 17)}</span><span>${t().exportBook}</span>
            </button>
            <button class="sheet-row" data-action="export-data">
              <span class="row-icon">${icon("export", 17)}</span><span>${t().export}</span>
            </button>
            <button class="sheet-row" data-action="import-data">
              <span class="row-icon">${icon("import", 17)}</span><span>${t().import}</span>
            </button>
            <button class="sheet-row is-danger" data-action="clear-all">
              <span class="row-icon">${icon("trash", 17)}</span><span>${t().clear}</span>
            </button>
          </div>
        </div>`;
    }
    if (kind === "reader") {
      const entry = findEntry(data.entryId);
      if (!entry) return "";
      const date = parseDateKey(entry.date);
      return `
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${t().more}">
          <div class="sheet-grabber" aria-hidden="true"></div>
          <p class="sheet-date">${escapeHtml(longDate(date))} · ${entry.time}</p>
          <div class="sheet-actions">
            <button class="sheet-row" data-action="open-ai-entry" data-id="${escapeHtml(entry.id)}">
              <span class="row-icon">${icon("sparkle", 17)}</span><span>${t().aiSummary}</span>
            </button>
            <button class="sheet-row" data-action="export-entry" data-id="${escapeHtml(entry.id)}">
              <span class="row-icon">${icon("book", 17)}</span><span>${t().exportEntry}</span>
            </button>
            <button class="sheet-row" data-action="copy-entry" data-id="${escapeHtml(entry.id)}">
              <span class="row-icon">${icon("copy", 17)}</span><span>${t().copy}</span>
            </button>
            <button class="sheet-row is-danger" data-action="delete-entry" data-id="${escapeHtml(entry.id)}">
              <span class="row-icon">${icon("trash", 17)}</span><span>${t().delete}</span>
            </button>
          </div>
        </div>`;
    }
    if (kind === "api") {
      const key = getApiKey();
      return `
        <div class="sheet api-sheet" role="dialog" aria-modal="true" aria-label="${t().deepseekSettings}">
          <div class="sheet-grabber" aria-hidden="true"></div>
          <header class="ai-head">
            <div class="ai-heading"><span class="ai-mark">${icon("key", 18)}</span><h2 class="ai-title">DeepSeek</h2></div>
            <button class="icon-button is-quiet" data-action="close-sheet" aria-label="${t().close}">${icon("close", 17)}</button>
          </header>
          <div class="api-label-row">
            <label class="api-label" for="deepseek-key">${t().deepseekKey}</label>
            <a class="api-get-key" href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer">${t().getKey}</a>
          </div>
          <input id="deepseek-key" class="api-input" type="password" value="${escapeHtml(key)}" placeholder="${t().apiKeyPlaceholder}" autocomplete="new-password" autocapitalize="off" spellcheck="false">
          <div class="api-actions">
            <button type="button" class="primary-button" data-action="save-api-key">${t().saveKey}</button>
            ${key ? `<button type="button" class="text-button" data-action="clear-api-key">${t().clearKey}</button>` : ""}
          </div>
        </div>`;
    }
    if (kind === "music") {
      const track = player.current || AMBIENT_TRACKS[0];
      const playing = player.audio && !player.audio.paused;
      return `
        <div class="sheet music-sheet" role="dialog" aria-modal="true" aria-label="${t().music}">
          <div class="sheet-grabber" aria-hidden="true"></div>
          <header class="music-head">
            <h2 class="music-heading">${t().music}</h2>
            <button class="icon-button is-quiet" data-action="close-sheet" aria-label="${t().close}">${icon("close", 17)}</button>
          </header>
          <div class="music-stage">
            <div class="music-cover is-${trackArt(track)} ${playing ? "is-playing" : ""}" id="music-cover" aria-hidden="true">
              <span class="music-cover-orb"></span>
              <span class="music-cover-glyph">${icon("music", 19)}</span>
            </div>
            <div class="music-info">
              <h3 class="music-track-title" id="music-track-title">${escapeHtml(trackTitle(track))}</h3>
              <p class="music-track-source" id="music-track-source">${trackKindLabel(track)}</p>
            </div>
          </div>
          <div class="music-progress">
            <input class="music-seek" id="music-seek" type="range" min="0" max="1000" value="${musicProgressValue()}" aria-label="${t().music}">
            <div class="music-times"><span id="music-current">${formatMusicTime(player.audio ? player.audio.currentTime : 0)}</span><span id="music-duration">${formatMusicTime(musicDuration(track))}</span></div>
          </div>
          <div class="music-controls">
            <button class="music-skip" data-action="music-prev" aria-label="${t().previousTrack}">${icon("previous", 20)}</button>
            <button class="music-play" id="music-play" data-action="toggle-music" aria-label="${playing ? t().pauseMusic : t().playMusic}">${icon(playing ? "pause" : "play", 22)}</button>
            <button class="music-skip" data-action="music-next" aria-label="${t().nextTrack}">${icon("next", 20)}</button>
          </div>
          <div class="music-library">
            <div class="music-source-tabs" role="group" aria-label="${t().music}">
              <button type="button" class="music-source-tab ${player.librarySource === "ambient" ? "is-active" : ""}" data-action="music-source" data-source="ambient" aria-pressed="${player.librarySource === "ambient"}">${t().ambientMusic}</button>
              <button type="button" class="music-source-tab ${player.librarySource === "local" ? "is-active" : ""}" data-action="music-source" data-source="local" aria-pressed="${player.librarySource === "local"}">${t().localMusic}</button>
            </div>
            <div class="music-list" id="music-list">${renderMusicTrackList()}</div>
          </div>
        </div>`;
    }
    return "";
  }

  function openSheet(kind, data = {}) {
    closeSheet();
    state.sheet = { kind, ...data };
    const backdrop = document.createElement("div");
    backdrop.className = "sheet-backdrop";
    backdrop.dataset.action = "backdrop";
    backdrop.innerHTML = sheetContent(kind, data);
    document.body.appendChild(backdrop);
    document.body.classList.add("sheet-open");
    state.sheetEl = backdrop;
    if (kind === "api") {
      const input = backdrop.querySelector(".api-input");
      if (input) {
        input.focus({ preventScroll: true });
        input.setSelectionRange(input.value.length, input.value.length);
      }
    } else if (kind === "music") {
      bindMusicSheet();
      updateMusicUI();
    } else {
      const firstButton = backdrop.querySelector(".sheet-row, .lang-switch button");
      if (firstButton) firstButton.focus({ preventScroll: true });
    }
  }

  function refreshSheet() {
    if (!state.sheetEl || !state.sheet) return;
    state.sheetEl.innerHTML = sheetContent(state.sheet.kind, state.sheet);
    const firstButton = state.sheetEl.querySelector(".sheet-row, .lang-switch button");
    if (firstButton) firstButton.focus({ preventScroll: true });
  }

  function xmlEscape(value) {
    return String(value || "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function docxFontSet(family) {
    const value = String(family || "").toLowerCase();
    if (value.includes("monospace")) return { ascii: "Consolas", eastAsia: "等线" };
    if (value.includes("sans-serif") || value.includes("sans")) return { ascii: "Arial", eastAsia: "微软雅黑" };
    return { ascii: "Georgia", eastAsia: "宋体" };
  }

  function collectDocxRuns(node, inherited, runs) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        if (child.nodeValue) runs.push({ ...inherited, text: child.nodeValue });
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const tag = child.tagName;
      if (tag === "BR") {
        runs.push({ ...inherited, br: true });
        return;
      }
      const next = { ...inherited };
      if (tag === "B" || tag === "STRONG") next.bold = true;
      if (tag === "I" || tag === "EM") next.italic = true;
      if (tag === "U") next.underline = true;
      if (tag === "S" || tag === "STRIKE") next.strike = true;
      if (tag === "SPAN" || tag === "FONT") {
        const scratch = document.createElement("span");
        scratch.setAttribute("style", child.getAttribute("style") || "");
        if (scratch.style.fontFamily) next.family = scratch.style.fontFamily;
        if (scratch.style.fontWeight) next.bold = /bold|[6-9]00/.test(scratch.style.fontWeight);
        if (scratch.style.fontStyle === "italic") next.italic = true;
        if (/underline/.test(scratch.style.textDecoration)) next.underline = true;
        if (/line-through/.test(scratch.style.textDecoration)) next.strike = true;
        const face = child.getAttribute("face");
        if (face) next.family = face;
      }
      collectDocxRuns(child, next, runs);
    });
  }

  function docxRunProperties(run, override = {}) {
    const fonts = docxFontSet(run.family);
    const bold = override.bold !== undefined ? override.bold : run.bold;
    const italic = override.italic !== undefined ? override.italic : run.italic;
    const underline = override.underline !== undefined ? override.underline : run.underline;
    const strike = override.strike !== undefined ? override.strike : run.strike;
    const size = override.size || 22;
    const color = override.color || "";
    return `<w:rPr><w:rFonts w:ascii="${fonts.ascii}" w:hAnsi="${fonts.ascii}" w:eastAsia="${fonts.eastAsia}"/>${bold ? "<w:b/>" : ""}${italic ? "<w:i/>" : ""}${underline ? '<w:u w:val="single"/>' : ""}${strike ? "<w:strike/>" : ""}${color ? `<w:color w:val="${color}"/>` : ""}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr>`;
  }

  function docxRunsToXml(runs, override = {}) {
    if (!runs.length) return `<w:r>${docxRunProperties({}, override)}<w:t xml:space="preserve"></w:t></w:r>`;
    return runs
      .map((run) => {
        const rPr = docxRunProperties(run, override);
        if (run.br) return `<w:r>${rPr}<w:br/></w:r>`;
        const chunks = String(run.text).split("\n");
        return chunks
          .map((chunk, index) => `${index ? `<w:r>${rPr}<w:br/></w:r>` : ""}<w:r>${rPr}<w:t xml:space="preserve">${xmlEscape(chunk)}</w:t></w:r>`)
          .join("");
      })
      .join("");
  }

  function docxParagraph(contentXml, options = {}) {
    const parts = [];
    if (options.before || options.after || options.line) {
      parts.push(`<w:spacing w:before="${options.before || 0}" w:after="${options.after || 0}" w:line="${options.line || 360}" w:lineRule="auto"/>`);
    }
    if (options.indent !== undefined) parts.push(`<w:ind w:left="${options.indent}"${options.hanging ? ` w:hanging="${options.hanging}"` : ""}/>`);
    if (options.justify) parts.push('<w:jc w:val="center"/>');
    if (options.borderBottom) parts.push('<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="8" w:color="D9D1C4"/></w:pBdr>');
    if (options.borderLeft) parts.push('<w:pBdr><w:left w:val="single" w:sz="12" w:space="10" w:color="C95046"/></w:pBdr>');
    const pPr = parts.length ? `<w:pPr>${parts.join("")}</w:pPr>` : "";
    return `<w:p>${pPr}${contentXml}</w:p>`;
  }

  function docxBlocksFromHtml(html) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = sanitizeRichHtml(html);
    const output = [];
    [...wrapper.children].forEach((block) => {
      const tag = block.tagName;
      if ((tag === "UL" || tag === "OL")) {
        [...block.querySelectorAll(":scope > li")].forEach((li) => {
          const runs = [{ ...{}, text: "• " }];
          collectDocxRuns(li, {}, runs);
          output.push(docxParagraph(docxRunsToXml(runs), { before: 40, after: 60, line: 340, indent: 360, hanging: 220 }));
        });
        return;
      }
      const runs = [];
      collectDocxRuns(block, {}, runs);
      if (tag === "H2" || tag === "H1") {
        output.push(docxParagraph(docxRunsToXml(runs, { size: 30, bold: true }), { before: 260, after: 120, line: 320 }));
      } else if (tag === "H3" || tag === "H4") {
        output.push(docxParagraph(docxRunsToXml(runs, { size: 25, bold: true }), { before: 220, after: 100, line: 320 }));
      } else if (tag === "BLOCKQUOTE") {
        output.push(docxParagraph(docxRunsToXml(runs, { color: "6F685E" }), { before: 120, after: 140, line: 340, indent: 360, borderLeft: true }));
      } else {
        output.push(docxParagraph(docxRunsToXml(runs), { before: 20, after: 100, line: 360 }));
      }
    });
    return output.join("");
  }

  function bookDateLabel(date) {
    if (state.lang === "zh") return `${date.getFullYear()}年${longDate(date)}`;
    return `${longDate(date)}, ${date.getFullYear()}`;
  }

  function buildDiaryDocument(entries) {
    const ascending = [...entries].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    const first = parseDateKey(ascending[0].date);
    const last = parseDateKey(ascending[ascending.length - 1].date);
    const range = `${shortDate(first)} — ${shortDate(last)}`;
    const title = state.lang === "zh" ? "日记本" : "Diary";
    const coverRuns = `<w:r>${docxRunProperties({}, { size: 72, bold: false })}<w:t xml:space="preserve">idiary</w:t></w:r>`;
    const subtitleRuns = `<w:r>${docxRunProperties({}, { size: 24, color: "6F685E" })}<w:t xml:space="preserve">${xmlEscape(title)}</w:t></w:r>`;
    const rangeRuns = `<w:r>${docxRunProperties({}, { size: 18, color: "9B9285" })}<w:t xml:space="preserve">${xmlEscape(range)}</w:t></w:r>`;
    const blocks = [];
    blocks.push(docxParagraph(coverRuns, { before: 2800, after: 120, line: 240, justify: true }));
    blocks.push(docxParagraph(subtitleRuns, { before: 120, after: 80, line: 260, justify: true }));
    blocks.push(docxParagraph(rangeRuns, { before: 0, after: 0, line: 260, justify: true }));
    blocks.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');

    let lastMonth = "";
    let lastDate = "";
    ascending.forEach((entry) => {
      const date = parseDateKey(entry.date);
      const month = `${date.getFullYear()}-${date.getMonth()}`;
      if (lastMonth && month !== lastMonth) {
        blocks.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      }
      lastMonth = month;
      if (lastDate !== entry.date) {
        const dateRuns = `<w:r>${docxRunProperties({}, { size: 20, bold: true, color: "2A2620" })}<w:t xml:space="preserve">${xmlEscape(bookDateLabel(date))}  ${xmlEscape(t().weekdays[date.getDay()])}</w:t></w:r>`;
        blocks.push(docxParagraph(dateRuns, { before: 280, after: 120, line: 300, borderBottom: true }));
        lastDate = entry.date;
      }
      const timeRuns = `<w:r>${docxRunProperties({}, { size: 16, color: "9B9285" })}<w:t xml:space="preserve">${xmlEscape(entry.time)}</w:t></w:r>`;
      blocks.push(docxParagraph(timeRuns, { before: 60, after: 70, line: 300 }));
      const metaBits = [];
      if (entry.weather) {
        metaBits.push(`${weatherText(entry.weather.kind)} ${Math.round(entry.weather.temperature)}°C ${entry.weather.location || ""}`.trim());
      }
      if (entry.mood) {
        metaBits.push(`${t().mood}: ${t().moods[entry.mood - 1] || ""}`);
      }
      if (metaBits.length) {
        const metaRuns = `<w:r>${docxRunProperties({}, { size: 15, color: "9B9285" })}<w:t xml:space="preserve">${xmlEscape(metaBits.join("  ·  "))}</w:t></w:r>`;
        blocks.push(docxParagraph(metaRuns, { before: 0, after: 90, line: 280 }));
      }
      blocks.push(docxBlocksFromHtml(entry.html || plainToHtml(entry.body)));
      blocks.push(docxParagraph("", { before: 0, after: 120, line: 300 }));
    });

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${blocks.join("\n    ")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j += 1) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function zipStore(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    let offset = 0;
    let centralSize = 0;

    files.forEach(([name, text]) => {
      const nameBytes = encoder.encode(name);
      const data = encoder.encode(text);
      const crc = crc32(data);
      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      localParts.push(local, data);

      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);
      centralParts.push(central);
      centralSize += central.length;
      offset += local.length + data.length;
    });

    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const total = localParts.reduce((sum, part) => sum + part.length, 0) + centralParts.reduce((sum, part) => sum + part.length, 0) + end.length;
    const output = new Uint8Array(total);
    let cursor = 0;
    [...localParts, ...centralParts, end].forEach((part) => {
      output.set(part, cursor);
      cursor += part.length;
    });
    return output;
  }

  function buildDocx(entries) {
    const now = new Date().toISOString();
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;
    const documentRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:eastAsia="宋体"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
    </w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
</w:styles>`;
    const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>idiary</dc:title>
  <dc:creator>idiary</dc:creator>
  <cp:lastModifiedBy>idiary</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;
    const app = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>idiary</Application>
</Properties>`;
    return zipStore([
      ["[Content_Types].xml", contentTypes],
      ["_rels/.rels", rootRels],
      ["docProps/core.xml", core],
      ["docProps/app.xml", app],
      ["word/_rels/document.xml.rels", documentRels],
      ["word/styles.xml", styles],
      ["word/document.xml", buildDiaryDocument(entries)],
    ]);
  }

  function downloadBlob(blob, filename) {
    const native = window.IdiaryNative;
    const nativeMethod = native && typeof native.downloadFile === "function"
      ? "downloadFile"
      : native && typeof native.saveFile === "function"
        ? "saveFile"
        : null;
    if (nativeMethod) {
      blob.arrayBuffer()
        .then((buffer) => {
          const bytes = new Uint8Array(buffer);
          let binary = "";
          const chunk = 0x8000;
          for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
          }
          window.IdiaryNative[nativeMethod](filename, blob.type || "application/octet-stream", btoa(binary));
        })
        .catch(() => showToast(t().saveFailed));
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function exportDiary(entryId = null) {
    const source = entryId ? state.entries.filter((entry) => entry.id === entryId) : state.entries;
    if (!source.length) {
      showToast(t().noExport);
      return;
    }
    const data = buildDocx(source);
    const blob = new Blob([data], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const filename = entryId ? `idiary-entry-${source[0].date}.docx` : `idiary-diary-${todayKey()}.docx`;
    downloadBlob(blob, filename);
    closeSheet();
  }

  function exportData() {
    const payload = {
      app: "idiary",
      version: 1,
      exportedAt: new Date().toISOString(),
      entries: state.entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadBlob(blob, `idiary-${todayKey()}.json`);
    closeSheet();
  }

  function normalizeImported(entry) {
    if (!entry || typeof entry !== "object") return null;
    const body = typeof entry.body === "string" ? entry.body : "";
    const date = parseDateKey(entry.date) ? entry.date : null;
    if (!date || !body.trim()) return null;
    const time = /^\d{2}:\d{2}$/.test(entry.time || "") ? entry.time : "12:00";
    const id = typeof entry.id === "string" && entry.id ? entry.id : uid();
    const html = typeof entry.html === "string" ? sanitizeRichHtml(entry.html) : plainToHtml(body);
    return normalizeEntry({
      id,
      date,
      time,
      html,
      body,
      createdAt: typeof entry.createdAt === "string" ? entry.createdAt : `${date}T${time}:00`,
      updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : new Date().toISOString(),
    });
  }

  function importData() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.style.display = "none";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        input.remove();
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.entries) ? parsed.entries : null;
          if (!list) throw new Error("Invalid backup");
          const valid = list.map(normalizeImported).filter(Boolean);
          const existing = new Set(state.entries.map((entry) => entry.id));
          const additions = valid.filter((entry) => !existing.has(entry.id));
          state.entries = [...state.entries, ...additions];
          persistEntries();
          closeSheet();
          renderRoute({ keepScroll: true });
          showToast(t().imported);
        } catch (error) {
          showToast(t().importFailed);
        }
        input.remove();
      };
      reader.onerror = () => {
        showToast(t().importFailed);
        input.remove();
      };
      reader.readAsText(file, "utf-8");
    });
    document.body.appendChild(input);
    input.click();
  }

  function clearAll() {
    state.entries = [];
    persistEntries();
    closeSheet();
    navigate("/", { replace: true });
    showToast(t().cleared);
  }

  function copyEntryText(id) {
    const entry = findEntry(id);
    if (!entry) return;
    const done = () => {
      closeSheet();
      showToast(t().copied);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(entry.body).then(done).catch(() => fallbackCopy(entry.body, done));
    } else {
      fallbackCopy(entry.body, done);
    }
  }

  function fallbackCopy(text, done) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (error) {
      area.remove();
    }
    area.remove();
  }

  function deleteEntry(id) {
    state.entries = state.entries.filter((entry) => entry.id !== id);
    persistEntries();
    closeSheet();
    navigate("/", { replace: true });
    showToast(t().deleted);
  }

  function confirmAction(button, message) {
    if (button.dataset.confirm === "1") return true;
    button.dataset.confirm = "1";
    button.classList.add("is-confirm");
    const label = button.querySelector("span:last-child");
    if (label) {
      button.dataset.originalLabel = label.textContent;
      label.textContent = message;
    }
    window.setTimeout(() => {
      if (!button.isConnected) return;
      button.dataset.confirm = "";
      button.classList.remove("is-confirm");
      if (label && button.dataset.originalLabel) label.textContent = button.dataset.originalLabel;
    }, 3500);
    return false;
  }

  function handleAction(actionEl, event) {
    const action = actionEl.dataset.action;
    if (!action) return;

    switch (action) {
      case "go-home":
        closeSheet();
        navigate("/");
        break;
      case "go-calendar":
        closeSheet();
        navigate("/calendar");
        break;
      case "go-search":
        closeSheet();
        navigate("/search");
        break;
      case "open-calendar-day":
        navigate(`/calendar?date=${actionEl.dataset.date}`);
        break;
      case "open-entry":
        navigate(`/entry/${encodeURIComponent(actionEl.dataset.id)}`);
        break;
      case "compose":
        navigate(`/write/${actionEl.dataset.date || todayKey()}`);
        break;
      case "go-back":
        goBack();
        break;
      case "edit-entry":
        navigate(`/edit/${encodeURIComponent(actionEl.dataset.id)}`);
        break;
      case "close-editor": {
        const editor = document.querySelector(".editor-rich");
        if (editor) syncEditor(editor);
        closeFormatPopover();
        const id = state.editor && state.editor.id;
        navigate(id ? `/entry/${id}` : "/", { replace: true });
        break;
      }
      case "save-entry": {
        const editor = document.querySelector(".editor-rich");
        if (editor) syncEditor(editor);
        closeFormatPopover();
        const id = state.editor && state.editor.id;
        if (id) {
          navigate(`/entry/${id}`, { replace: true });
        } else {
          navigate("/", { replace: true });
        }
        break;
      }
      case "clear-search":
        state.searchQuery = "";
        updateSearchResults();
        {
          const input = document.querySelector(".search-input");
          if (input) {
            input.value = "";
            input.focus({ preventScroll: true });
          }
        }
        break;
      case "previous-month":
      case "next-month":
        navigate(`/calendar?date=${actionEl.dataset.date}`, { replace: true });
        break;
      case "select-day":
        navigate(`/calendar?date=${actionEl.dataset.date}`, { replace: true });
        break;
      case "refresh-weather":
        fetchWeather(true);
        break;
      case "set-mood":
        setMood(Number(actionEl.dataset.mood));
        break;
      case "go-summary":
        closeSheet();
        navigate("/summary");
        break;
      case "open-music":
        openMusic();
        break;
      case "add-photo":
        if (photoInput) photoInput.click();
        break;
      case "remove-photo":
        removePhoto(actionEl.dataset.id);
        break;
      case "open-photo":
        openPhotoViewer(actionEl.dataset.photoId);
        break;
      case "close-photo-viewer":
        document.querySelector(".photo-viewer")?.remove();
        break;
      case "toggle-music":
        toggleMusic();
        break;
      case "music-next":
        musicNext();
        break;
      case "music-prev":
        musicPrevious();
        break;
      case "music-source":
        setMusicSource(actionEl.dataset.source);
        break;
      case "select-music-track":
        selectMusicTrack(actionEl.dataset.id);
        break;
      case "choose-local-music":
        if (player.fileInput) player.fileInput.click();
        break;
      case "open-ai-entry":
        closeSheet();
        navigate(`/summary?entry=${encodeURIComponent(actionEl.dataset.id)}`);
        break;
      case "open-api-key":
        openSheet("api");
        break;
      case "save-api-key": {
        const input = document.getElementById("deepseek-key");
        const value = input ? input.value.trim() : "";
        if (value) setApiKey(value);
        else clearApiKey();
        closeSheet();
        showToast(value ? t().keySaved : t().keyCleared);
        if (state.screen === "summary" && state.summary) {
          state.summary.started = true;
          state.summary.loading = false;
          state.summary.error = "";
          state.summary.text = "";
          runSummary();
        }
        break;
      }
      case "clear-api-key":
        clearApiKey();
        closeSheet();
        showToast(t().keyCleared);
        if (state.screen === "summary") updateSummaryView();
        break;
      case "summary-scope":
        if (!state.summary || state.screen !== "summary") break;
        state.summary.scope = actionEl.dataset.scope === "year" ? "year" : "month";
        state.summary.entryId = null;
        state.summary.started = true;
        state.summary.text = "";
        state.summary.error = "";
        state.summary.empty = false;
        runSummary();
        break;
      case "summary-generate":
        runSummary();
        break;
      case "summary-copy":
        copySummaryText();
        break;
      case "close-sheet":
        closeSheet();
        break;
      case "open-menu":
        openSheet("menu");
        break;
      case "reader-more":
        openSheet("reader", { entryId: actionEl.dataset.id });
        break;
      case "backdrop":
        if (event.target === actionEl) closeSheet();
        break;
      case "set-language": {
        const lang = actionEl.dataset.lang;
        if (lang !== "zh" && lang !== "en") break;
        if (lang === state.lang) {
          closeSheet();
          break;
        }
        const previousScroll = window.scrollY;
        state.lang = lang;
        state.summary = null;
        saveLanguage(lang);
        closeSheet();
        renderRoute({ keepScroll: true });
        window.scrollTo(0, previousScroll);
        break;
      }
      case "export-book":
        exportDiary();
        break;
      case "export-entry":
        exportDiary(actionEl.dataset.id);
        break;
      case "export-data":
        exportData();
        break;
      case "import-data":
        importData();
        break;
      case "clear-all":
        if (confirmAction(actionEl, t().confirmClear)) clearAll();
        break;
      case "copy-entry":
        copyEntryText(actionEl.dataset.id);
        break;
      case "delete-entry":
        if (confirmAction(actionEl, t().confirmDelete)) deleteEntry(actionEl.dataset.id);
        break;
      default:
        break;
    }
  }

  function onClick(event) {
    if (state.formatPopover && !event.target.closest(".format-popover") && !event.target.closest('[data-format="font"]') && !event.target.closest('[data-format="symbols"]')) {
      closeFormatPopover();
    }
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;
    if (actionEl.dataset.action === "backdrop") {
      if (event.target === actionEl) closeSheet();
      return;
    }
    event.preventDefault();
    handleAction(actionEl, event);
  }

  function onKeyDown(event) {
    if (event.key !== "Escape") return;
    if (document.querySelector(".photo-viewer")) {
      document.querySelector(".photo-viewer").remove();
      return;
    }
    if (state.formatPopover) {
      closeFormatPopover();
      return;
    }
    if (state.sheetEl) closeSheet();
  }

  function onHashChange() {
    if (state.currentKey) {
      state.scrollMemory.set(state.currentKey, window.scrollY);
    }
    closeSheet();
    renderRoute();
  }

  function init() {
    state.lang = loadLanguage();
    state.entries = loadEntries();
    initMusic();
    initPhotoPicker();
    const cachedWeather = readWeatherCache();
    if (cachedWeather) {
      state.weather.data = cachedWeather;
      state.weather.status = "ready";
    }
    document.documentElement.lang = t().htmlLang;

    if (!location.hash) {
      history.replaceState(null, "", "#/");
    }

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("selectionchange", updateRichToolbarState);
    window.addEventListener("hashchange", onHashChange);

    renderRoute();

    window.idiaryDeepSeekResult = function (id, ok, text) {
      const pending = state.ai.pending.get(id);
      if (!pending) return;
      state.ai.pending.delete(id);
      window.clearTimeout(pending.timeout);
      if (ok) pending.resolve(String(text || ""));
      else pending.reject(new Error(String(text || "AI_ERROR")));
    };

    // Hardware back support when running inside the Android shell.
    window.idiaryNativeBack = function () {
      if (state.sheetEl) {
        closeSheet();
        return true;
      }
      if (state.formatPopover) {
        closeFormatPopover();
        return true;
      }
      if (state.screen === "edit" || state.screen === "write") {
        const editor = document.querySelector(".editor-rich");
        if (editor) syncEditor(editor);
        closeFormatPopover();
        if (history.length > 1) history.back();
        else navigate("/", { replace: true });
        return true;
      }
      return false;
    };

    if (!window.IdiaryNative && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  }

  init();
})();
