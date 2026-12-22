# Musicca · 音乐地图

二维时间—音高图，和弦以颜色编码，歌词随时间排列。不引入张力评分。

## 千千阕歌 · 首版

![网页绘图代码生成的预览](preview.svg)

深色线是每句按音符顺序分成三个近似等量组后的平均音高（取整）；浅框为音域。颜色为和弦。小节按 4/4 参考，混合和弦均分。不是原唱逐音或秒级转录。歌词为意象摘要，可在本地粘贴完整歌词。

## 使用

- Code → Download ZIP，解压后双击 index.html，无需依赖或后端。
- 切换原创练习可查看逐音图和简易合成试听；默认曲目只支持乐句浏览与本地录音的近似同步。
- 点击图定位；全曲概览、缩放、跳转段落、调整和弦配色。
- 展开歌词与数据编辑，粘贴逐句歌词、编辑或导入 JSON、导出 JSON 和 SVG。
- 导入未压缩 score-partwise MusicXML：第一乐器、第一声部、显式和弦、音符歌词；不展开反复、复杂复调及速度变化。
- 加载本地录音，手动设置 BPM 与起点，不自动扒谱。

可选部署：Settings → Pages → Deploy from a branch → main / (root)。目前未验证 Pages 已启用。

## 数据

所有时间为四分音符拍；音高为 MIDI 整数 0–127。JSON 字段：title, key, bpm, length, precision, source；notes: [{start,duration,pitch,lyric?}]；chords: [{start,duration,name}]；phrases: [{start,duration,section?,text?,low?,high?,contour?}]。

来源：[C 调和弦编配](https://chord4.com/tabs/34697)、[无标准时值的旋律谱](https://pimbapiano.com/sites/default/files/2025-03/a-thousand-songs-priscilla-chan-rv4.pdf)。内置首遍主歌至副歌的汇总，不存原唱录音及完整歌词。

## 验证与后续

运行 node tests/smoke.cjs。8 项核心模拟 DOM 检查已通过；未进行真实浏览器、音频和 MusicXML 导入集成测试。下一阶段：MIDI 导入、精确节拍与歌词同步、图上编辑音符、和弦对比试听。
