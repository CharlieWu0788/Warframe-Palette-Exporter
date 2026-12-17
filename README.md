# Warframe Palette Exporter

[中文说明](#中文说明) · [Download ZIP / 下载压缩包](https://github.com/CharlieWu0788/Warframe-Palette-Exporter/archive/refs/heads/main.zip) · [Single HTML file / 单文件](./Warframe-Palette-Exporter.html)

Share your Warframe color palette collection without sharing your inventory. Open one HTML file offline, choose your own AlecaFrame snapshot, then copy the names or save a UTF-8 text file. The interface supports English and Simplified Chinese.

## Quick start

1. Download and extract the ZIP. Open **Warframe-Palette-Exporter.html** in a current Edge or Chrome browser. No installation or server is needed.
2. Click **Choose inventory file**. On Windows, paste the path below into the file name box and press Enter. You can also drop the file onto the import area.
3. Click **Copy names** or **Save TXT**. The preview shows a 5 × 18 grid. Select any swatch for its position and RGB hex code.

```text
%LOCALAPPDATA%\AlecaFrame\lastData.dat
```

### Example output

```text
鲜艳经典 / Classic Saturated
烟灰 / Smoke
Tenno II
```

### What gets shared

Only names selected from the bundled catalog enter the clipboard or the exported list. The original file may contain account and inventory details. **Keep it private**, including when reporting issues. The HTML runs locally without a network connection, web storage, game memory access, sign-in, or edits to game files. Clear resets the results in the page. It leaves your clipboard and downloaded files alone.

### When a palette is missing

- Run AlecaFrame alongside Warframe and [refresh the inventory](https://docs.alecaframe.com/get-started/connecting) by visiting a relay or clan dojo and returning to the Orbiter. Choose the file again.
- The reader supports a direct inventory object, an `InventoryJson` envelope and plain inventory JSON. The AlecaFrame Stats export only contains statistics and trades. Future changes to the unofficial cache format may break imports.
- The list reflects recognized entries in the snapshot. The always-available HUD Accessibility preview is separate. A partially unlocked Classic column is not added automatically. Operator skin tones are excluded. Unknown palette IDs are counted and skipped. Standard swatches may differ from the Legacy setting or in-game lighting.
- If clipboard access is blocked, press **Ctrl+C** after the text is selected. For a bug report, include just the tool version, browser and visible error message. Never attach your snapshot.

## 中文说明

从自己的 AlecaFrame 库存快照中提取调色板名称。复制或保存出的清单只含色板名，可以直接发给配色搭档。

1. 下载并解压上方的 ZIP，双击 **Warframe-Palette-Exporter.html**，使用新版 Edge 或 Chrome 打开。也可以在 GitHub 的单文件页面点击 **Download raw file** 下载 HTML。
2. 按 **Win+R**，输入 `%LOCALAPPDATA%\AlecaFrame` 并回车。把文件夹中的 **lastData.dat** 拖到工具的文件选择区。
3. 点击 **复制色板名** 或 **保存 TXT**。预览区可以切换色板，点击格子查看坐标与十六进制色值。从左到右为 A 至 E 列，从上到下为第 1 至 18 行。

**请把原始库存留在本机。** 工具离线运行，不上传或持久化库存，不访问游戏进程，也不改写游戏文件。「清空」仅重置当前页面，不会清除剪贴板或已保存的文件。

如有缺漏，请同时运行 AlecaFrame 和游戏，前往中继站或氏族道场后返回飞船，等同步结束再重新选择文件。Stats 中导出的统计及交易记录无法用于此工具。缓存格式可能随版本变化，结果以实际读取到的已知编号为准。HUD 专用的「无障碍」单独预览，经典色板的免费列不自动算作整张已解锁色板。暂不识别的色板只显示遗漏数量。色板使用标准色值，旧版调色板设置和场景光照可能影响实际观感。

## Development and data

The HTML contains the source, catalog and styles. There is no build step. With Node.js 20 or newer, run `node --test` in the project folder. Tests use synthetic inventory snapshots and a minimal DOM double. They require no player data.

- Catalog and translations from [WFCD/warframe-items](https://github.com/WFCD/warframe-items) using [Skins.json](https://github.com/WFCD/warframe-items/blob/master/data/json/Skins.json) and [zh.json](https://github.com/WFCD/warframe-items/blob/master/data/json/i18n/zh.json). The data license notice is included in the HTML.
- Cache format references include [browse.wf](https://github.com/calamity-inc/browse.wf/blob/senpai/inventory.php) and [WFHelper](https://github.com/WFHelper/WFHelper). [Warframe Tools](https://github.com/Kaiserouo/Warframe-Tools) documents inventory fields.
- This is an unofficial community utility. It is independent of Digital Extremes, Overwolf and AlecaFrame.
