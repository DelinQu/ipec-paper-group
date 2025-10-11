# IPEC Paper Group - arXiv PDF Fetcher

[![zotero target version](https://img.shields.io/badge/Zotero-7-green?style=flat-square&logo=zotero&logoColor=CC2936)](https://www.zotero.org)
[![Using Zotero Plugin Template](https://img.shields.io/badge/Using-Zotero%20Plugin%20Template-blue?style=flat-square&logo=github)](https://github.com/windingwind/zotero-plugin-template)

A Zotero plugin for automatically fetching PDF files from arXiv.

[English](#english) | [简体中文](#简体中文)

---


https://github.com/user-attachments/assets/3bad72af-e3b6-46d9-9c67-235e7905cb13


## English

### Features

- **One-Click Download**: Right-click on any paper item and select "Fetch PDF from arXiv" to automatically download the PDF.
- **Batch Processing**: Select multiple items and download all PDFs at once.
- **Collection Download**: Right-click on a collection folder to batch download PDFs for all items.
- **Smart Detection**: Automatically extracts arXiv ID from URL, DOI, or Extra fields.
- **Progress Tracking**: Real-time progress window shows download status for each item.
- **Duplicate Prevention**: Skips items that already have PDF attachments.
- **File Validation**: Automatically detects and replaces broken PDF attachments.

### Installation

1. Download the latest `.xpi` file from [Releases](https://github.com/DelinQu/ipec-paper-group/releases)
2. In Zotero, go to `Tools` → `Add-ons`
3. Click the gear icon and select `Install Add-on From File...`
4. Select the downloaded `.xpi` file
5. Restart Zotero

### Usage

#### Single/Multiple Items

1. Right-click on one or more paper items in your library
2. Select `Fetch PDF from arXiv`
3. Wait for the download to complete

#### Collection (Folder)

1. Right-click on a collection in the left sidebar
2. Select `Batch Fetch arXiv PDFs in Folder`
3. Confirm the operation
4. A progress window will show the download status for each item

### Requirements

The plugin looks for arXiv IDs in the following fields:

- **URL field**: `https://arxiv.org/abs/2301.12345` or `https://arxiv.org/pdf/2301.12345.pdf`
- **DOI field**: `arxiv.2301.12345`
- **Extra field**: `arXiv: 2301.12345`

### Development

1. Clone the repository:
   ```bash
   git clone https://github.com/DelinQu/ipec-paper-group.git
   cd ipec-paper-group
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm start
   ```
4. Build for production:
   ```bash
   npm run build
   ```

### License

AGPL-3.0-or-later

---

## 简体中文

### 功能特性

- **一键下载**：右键点击任何论文条目，选择"从 arXiv 下载 PDF"即可自动下载PDF。
- **批量处理**：选择多个条目，一次性下载所有PDF。
- **文件夹下载**：右键点击文件夹，批量下载该文件夹中所有条目的PDF。
- **智能识别**：自动从URL、DOI或Extra字段提取arXiv ID。
- **进度追踪**：实时进度窗口显示每个条目的下载状态。
- **防重复**：自动跳过已有PDF附件的条目。
- **文件验证**：自动检测并替换损坏的PDF附件。

### 安装方法

1. 从 [Releases](https://github.com/DelinQu/ipec-paper-group/releases) 下载最新的 `.xpi` 文件
2. 在 Zotero 中，进入 `工具` → `插件`
3. 点击齿轮图标，选择 `从文件安装插件...`
4. 选择下载的 `.xpi` 文件
5. 重启 Zotero

### 使用方法

#### 单个/多个条目

1. 在文献库中右键点击一个或多个论文条目
2. 选择 `从 arXiv 下载 PDF`
3. 等待下载完成

#### 文件夹（集合）

1. 在左侧边栏右键点击一个文件夹
2. 选择 `批量下载文件夹中的 arXiv PDF`
3. 确认操作
4. 进度窗口将显示每个条目的下载状态

### 要求

插件会在以下字段中查找 arXiv ID：

- **URL 字段**：`https://arxiv.org/abs/2301.12345` 或 `https://arxiv.org/pdf/2301.12345.pdf`
- **DOI 字段**：`arxiv.2301.12345`
- **Extra 字段**：`arXiv: 2301.12345`

### 开发

1. 克隆仓库：
   ```bash
   git clone https://github.com/DelinQu/ipec-paper-group.git
   cd ipec-paper-group
   ```
2. 安装依赖：
   ```bash
   npm install
   ```
3. 启动开发服务器：
   ```bash
   npm start
   ```
4. 构建生产版本：
   ```bash
   npm run build
   ```

### 许可证

AGPL-3.0-or-later

---

## Credits

Built with [Zotero Plugin Template](https://github.com/windingwind/zotero-plugin-template)
