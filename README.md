<h1 align="center">用gpt-6.2 做的，大家有更好的模型试试看有没有效果更好的。</h1>

<p align="center">《清明上河图》· 纯代码动态重绘与 3D 电影短片</p>

## 在线观看

- **[3D 电影版（在线）](https://wbapp-krzntdfgg7yxkx4pihlj5p.apps.workbuddy.host/?sharecode=ZDYCQJ4EH2)** — 打开后点击「开始放映」，五个镜头约 46 秒。
- **[二维动态手卷（在线）](https://wbapp-krzntdfgg7yxkx4pihlj5p.apps.workbuddy.host/%E6%B8%85%E6%98%8E%E4%B8%8A%E6%B2%B3%E5%9B%BE%C2%B7%E5%8A%A8%E6%80%81%E6%89%8B%E5%8D%B7.html?sharecode=ZDYCQJ4EH2)** — 从右向左展卷，可暂停、缩放、跳段。

## 直接打开

- **[汴京入画·3D电影版.html](./汴京入画·3D电影版.html)** — 主推作品。双击即可离线播放，点击「开始放映」观看五镜头虹桥过船，也可自由环绕视角。
- **[清明上河图·动态手卷.html](./清明上河图·动态手卷.html)** — 二维长卷版。从右向左展卷，人物、舟船、摊贩均可动，可暂停、缩放、跳段。

两个 HTML 都已把 CSS、JavaScript 和音频数据内嵌为**单文件**，无需服务器、无需联网、没有图片底图。

## 看点

- 三维版是原生 WebGL 实时绘制：木拱虹桥、漕船、船工、桅杆放倒、河岸建筑、水面与倒影全部由代码生成，没有播放预录视频。
- 5 段连续电影镜头：河面望桥 → 贴水跟拍 → 穿桥过拱 → 桥上市井 → 抽身远眺。
- 声音由 Web Audio 实时合成：细水、鸟鸣、绳索、木响、碗盏，以及市井镜头里零星的中文叫卖；默认音量 50%，可调可静音。
- 二维版按故宫著录的画心比例 **528∶24.8** 展开；人物、建筑与线条为程序化重新构图，并非逐笔摹本。

## 源码

| 文件 | 用途 |
| --- | --- |
| `cinema.html` / `cinema.css` / `cinema-ui.js` | 3D 电影版页面、样式与放映控制 |
| `cinema-world.js` / `cinema-engine.js` | 程序化三维场景网格与 WebGL 渲染 |
| `soundscape.js` / `cinema-calls.js` | 合成声景与内嵌叫卖声轨 |
| `index.html` / `style.css` / `viewer.js` | 二维长卷页面与交互 |
| `composition.js` / `architecture.js` / `figures.js` / `scenery.js` | 长卷的矢量图元与场景组装 |

打开 `cinema.html` 或 `index.html` 需要用本地 HTTP 服务（因为拆分为多个脚本文件）；想直接双击观看请用上面的两个单文件 HTML。

## 说明

画心长宽比依馆藏著录；具体场景、人物位置和每一笔线条均为代码重绘，不是张择端原作的精确数字复制品。
