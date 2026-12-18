# SiteNote

The tile above the kitchen sink has a hairline crack. In my [interactive example](https://loaff123.github.io/sitenote/), you can see the illustration, read the repair note and find the same entry in the printed report. The apartment, client and inspection are fictional.

I built SiteNote to keep the room, the observation and the photo together during a walk-through. It runs in a phone or desktop browser. There’s no account, build step or upload.

[简体中文](#简体中文) · [Example JSON](examples/sample.json)

![SiteNote showing the kitchen checklist, a cracked tile and the inspection progress](examples/preview.png)

## Try one change

1. Open **Kitchen** and mark **Benchtop** as **Issue**. Add a note or a photo.
2. The count goes from 10 to 11 checked, with three issues. Tap the selected status again to return the item to pending. Pass, issue and N/A all count as checked.
3. Choose **Report / PDF**, then print or use your browser’s **Save as PDF** option. The report keeps pending items visible.
4. Choose **Save JSON** to keep an editable copy. Use **Open JSON** to continue later. The page keeps edits in memory, so save before closing it.

For your own inspection, choose **New inspection**. It starts with 16 pending checks across four areas. Edit items from the notes panel, add checks or create an extra area. The diagram is a schematic of the four starter areas. On a phone, swipe through the area list or tap **Next area**.

## Local use and limits

Download the repository and open `index.html` directly for offline use. The language switch covers the interface, starter labels and sample notes. Text you enter stays in its original language.

- Each item holds one JPG, PNG or WebP up to 15 MB. SiteNote makes a JPEG copy with a longest edge of up to 1,200 pixels. Keep the original photos if you need full detail.
- A JSON draft can contain 24 areas, 60 checks per area and 1,200 characters per note, up to 24 MB overall. The app reserves space for notes when attaching photos.
- Drafts and reports include the details and images you entered. Keep those files private. This is a general checklist for recording observations. Use any required official forms separately.

## Generate a report from JSON

I use the same [validation, counting and report code](core.js) in the page and in the command line tool. With Node.js 22, run these commands from the project directory. No packages are needed.

```sh
node --test
node cli.js examples/sample.json inspection.html
node cli.js examples/sample.json inspection-zh.html zh
```

The output is a standalone HTML file you can open and print. The command refuses to overwrite an existing file. To use your own data, replace `examples/sample.json` with the path to a saved draft.

## 简体中文

[在线试用](https://loaff123.github.io/sitenote/)里，厨房水槽上方的瓷砖有一道细裂纹。点右上角的「中文」，就能看到裂纹示意图和更换建议。打开「报告 / PDF」，这条记录和图片会一起出现在厨房一栏。房屋、客户和检查记录都是虚构的，图片是示意图。

我做这个工具，是想让现场检查的人在手机上就能把每个房间的问题、照片和备注记在一起。

1. 在「厨房」把「台面」标为「问题」，已检查数量就从 10 项变成 11 项，问题增至 3 个。再点一次可改回待查。「通过」「问题」「不适用」都计入已检查。
2. 选择「报告 / PDF」，用浏览器打印或另存 PDF。待查项目也会保留。
3. 离开前点「保存 JSON」，下次用「导入 JSON」继续编辑。页面只在内存中保留修改。导出的文件包含照片和现场信息，请妥善保管。
4. 自己使用时，点「新建检查」，从 4 个区域的 16 项待查内容开始。展开备注可编辑项目，也能添加区域。示意图只显示初始的 4 个区域。手机上可横向滑动区域列表。

下载整个项目，直接打开 `index.html` 即可离线使用。每项可附一张不超过 15 MB 的 JPG、PNG 或 WebP 照片，浏览器会在本机压缩为最长边不超过 1,200 像素的 JPEG。需要保留细节时请另存原图。草稿最多 24 MB、24 个区域，每区最多 60 项，每条备注最多 1,200 个字符。若流程另有指定表格，请单独填写。

上面的 Node.js 命令可独立测试和生成中英文 HTML 报告。把示例路径替换为保存的 JSON 路径即可，不需要安装依赖。切换语言不会翻译自己输入的内容。
