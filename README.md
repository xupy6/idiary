<p align="center">
  <img src="docs/icon.png" width="88" height="88" alt="idiary icon">
</p>

<h1 align="center">idiary</h1>

<p align="center">
  一本安静的、本地优先的日记。<br>
  A quiet, local-first diary for Android.
</p>

<p align="center">
  <a href="https://github.com/xupy6/idiary/releases/latest"><img src="https://img.shields.io/badge/Android-10%2B-4F79B3?style=flat-square" alt="Android 10+"></a>
  <img src="https://img.shields.io/badge/version-1.2.3-4F79B3?style=flat-square" alt="Version 1.2.3">
  <img src="https://img.shields.io/badge/stack-Vanilla%20JS-6B7C8F?style=flat-square" alt="Vanilla JS">
  <img src="https://img.shields.io/badge/storage-local--first-6B7C8F?style=flat-square" alt="Local-first">
</p>

<p align="center">
  <img src="docs/preview.jpg" alt="idiary interface preview" width="920">
</p>

## 概览

idiary 是一本为手机设计的私密日记。它把写作、照片、AI 回顾和环境音乐放进一个克制的界面里：奶油纸色底、蓝色渐变液态玻璃、系统默认字体，以及尽量少的装饰。

应用以本地数据为中心。日记和照片保存在设备上，只有天气、地点反查和你主动发起的 AI 总结会访问网络。

## 功能

### 写作

- 富文本编辑：粗体、斜体、下划线、删除线、标题、引用、列表、符号。
- 系统默认字体作为正文默认字体；写作时可切换宋体、等宽字体。
- 自动记录日期、时间、天气和位置，可手动选择心情。
- 单篇日记最多添加 9 张照片，导入时自动压缩。

### 阅读与回顾

- 首页时间流、日历视图和全文搜索。
- 阅读页展示照片墙，点击照片进入全屏查看。
- AI 总结支持单篇、本月、今年三个范围。
- 附带照片时，总结会调用 DeepSeek 视觉模型，把照片中的场景、物品和可辨认文字一并纳入。
- Word 日记本与 JSON 备份导出，走系统浏览器下载。

### 音乐

- 三首原创轻音乐：晨光、雨后、夜航。
- 支持从本机选择音频文件播放。
- 播放状态以玻璃迷你条常驻，点开进入完整播放页。

### 设计与语言

- 中文 / English 双语界面。
- 蓝色渐变液态玻璃组件、磨砂卡片与柔和环境色。
- 自适应 Android 安全区与窄屏布局。

## 下载

从 [Releases](https://github.com/xupy6/idiary/releases/latest) 下载最新 APK。

- 版本：**1.2.3**
- 最低系统：**Android 10（API 29）**
- 安装包由项目自有密钥签名；安装时需允许「安装未知来源应用」。

> 这是 Android App，不是网页套壳的快捷方式。WebView 仅用于承载本地前端，应用通过原生桥接处理下载、定位、文件选择、音频与 DeepSeek 请求。

## 界面

<table align="center">
  <tr>
    <td align="center"><img src="docs/screenshots/home.jpg" width="240" alt="今天"><br><sub>今天 · 照片与时间流</sub></td>
    <td align="center"><img src="docs/screenshots/reader.jpg" width="240" alt="阅读"><br><sub>阅读 · 照片墙</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/music.jpg" width="240" alt="音乐"><br><sub>音乐 · 轻音乐与本地音频</sub></td>
    <td align="center"><img src="docs/screenshots/summary.jpg" width="240" alt="总结"><br><sub>总结 · 本月回顾</sub></td>
  </tr>
</table>

## 技术实现

| 层 | 实现 |
| --- | --- |
| 界面 | Vanilla HTML / CSS / JavaScript，无前端框架 |
| Android 容器 | 原生 WebView 壳，拦截本地资源并提供原生桥接 |
| 日记数据 | `localStorage` |
| 照片 | IndexedDB，原图压缩后以 Blob 存储 |
| 离线 | Service Worker 缓存应用壳与内置音乐 |
| 天气 | [Open-Meteo](https://open-meteo.com/) |
| 地点反查 | [BigDataCloud](https://www.bigdatacloud.com/) |
| AI | [DeepSeek API](https://api-docs.deepseek.com/)，文本用 `deepseek-chat`，含照片时用 `deepseek-flash` |
| 音频 | 程序化生成的 MP3 素材；`<audio>` 播放，本地文件通过 Blob URL |

### 数据处理

- 日记、照片、API Key 均只保存在设备本机。
- API Key 由用户自行填写，仅用于向 DeepSeek 发起请求；不写入日志，不上传到其他服务。
- AI 总结请求会把当前范围内的日记文本，以及最多 8 张压缩后的照片发送给 DeepSeek；不请求总结时不会上传照片。
- 无账号体系、无埋点、无第三方分析 SDK。

## 项目结构

```text
idiary/
├── index.html               # 应用入口
├── styles.css               # 设计系统与全部界面样式
├── app.js                   # 路由、编辑、照片、AI、音乐与导出
├── sw.js                    # 离线缓存
├── manifest.webmanifest     # PWA 元数据
├── assets/
│   └── audio/               # 内置轻音乐
├── icons/                   # PWA / launcher 图像
├── android/
│   ├── AndroidManifest.xml
│   ├── java/com/idiary/app/MainActivity.java
│   └── res/
├── scripts/
│   └── build-apk.sh
└── docs/                    # README 截图
```

## 本地运行

### Web / PWA

```bash
cd idiary
python3 -m http.server 4173 --bind 127.0.0.1
# open http://127.0.0.1:4173
```

文件选择、定位和原生下载桥接只在 Android 壳中可用；纯浏览器模式仍可编辑日记、播放内置音乐和使用本地音频。

### Android APK

需要：

- JDK 17
- Android SDK Build-Tools 29+
- `aapt2`、`javac`、`d8`、`zipalign`、`apksigner`
- 自有签名密钥

```bash
./scripts/build-apk.sh
```

脚本默认读取 `~/.idiary-signing/idiary-release.jks`，请替换为你自己的 keystore / alias / 密码配置，不要提交签名文件。

## 版本

当前版本：**1.2.3**  
完整变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 致谢

- 界面与交互灵感：[UI Moments](https://github.com/guanmo-ai/ui-moments)
- AI 能力：[DeepSeek](https://www.deepseek.com/)
- 天气数据：[Open-Meteo](https://open-meteo.com/)
- 地点数据：[BigDataCloud](https://www.bigdatacloud.com/)
- 内置轻音乐由本项目程序化生成，无第三方音乐版权
- App 图标由项目作者提供

## License

本项目未附带开源许可证。代码与素材版权归 © 2026 xupy6 所有。
