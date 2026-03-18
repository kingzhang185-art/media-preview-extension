# Media Preview Extension

一个 Chrome 浏览器扩展，用于快速预览图片、视频、音频和 PDF 链接。支持批量预览，支持本地文件和 HTTP 链接。

## 功能特性

- **图片预览** — 支持 jpg、jpeg、png、gif、webp、svg、bmp、ico，点击可在新标签页打开原图
- **视频播放** — 支持 mp4、webm、ogg、mov，内嵌播放器带完整控件
- **音频播放** — 支持 mp3、wav、ogg、flac、aac，标准音频播放控件
- **PDF 预览** — 内嵌 PDF 阅读器
- **批量预览** — 每行一个链接，同时预览多个媒体文件
- **本地文件** — 支持 `file:///` 协议和直接粘贴本地路径（自动补全协议）
- **自适应窗口** — 弹窗大小根据内容自动调整

## 安装方法

1. 下载或克隆本仓库
   ```bash
   git clone https://github.com/kingzhang185-art/media-preview-extension.git
   ```
2. 打开 Chrome，进入 `chrome://extensions/`
3. 右上角开启 **开发者模式**
4. 点击 **加载已解压的扩展程序**
5. 选择 `media-preview-extension/` 文件夹
6. 工具栏出现插件图标，点击即可使用

## 使用方法

1. 点击浏览器工具栏中的插件图标，打开弹窗
2. 在输入框中粘贴或输入媒体链接（每行一个）
3. 插件自动识别链接类型并展示预览
4. 点击清除按钮（✕）可清空所有内容

### 支持的链接格式

```
# HTTP 链接
https://example.com/photo.jpg
https://example.com/video.mp4

# 本地文件路径（自动补全 file:/// 协议）
/Users/you/Pictures/photo.png
C:\Users\you\Videos\clip.mp4

# file 协议
file:///Users/you/Documents/report.pdf
```

### 预览本地文件

预览本地文件需要额外开启权限：

1. 进入 `chrome://extensions/`
2. 找到 **Media Preview** 扩展，点击 **详情**
3. 开启 **允许访问文件网址**

## 技术栈

- Chrome Manifest V3
- 纯原生 HTML / CSS / JavaScript
- 零依赖，无需构建

## 项目结构

```
media-preview-extension/
├── manifest.json       # 扩展配置
├── popup.html          # 弹窗页面
├── popup.css           # 样式（暗色主题）
├── popup.js            # 核心逻辑
├── icons/              # 扩展图标
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── docs/               # 设计文档
```

## License

MIT
