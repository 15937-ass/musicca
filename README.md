# Musicca · 音乐地图 V0.2

用二维图观察音乐：横轴为时间，纵轴为半音音高，背景为和弦颜色，文字为歌词。无需复杂乐理或未经验证的情绪/张力指标。

## 逐音节奏地图（原创示例）

![V0.2 原创节奏图](preview-rhythm.svg)

- 横条的宽度严格等于持续拍数乘以缩放比例；位置来自开始拍。休止或无发声时间留白。
- 随缩放显示细分拍网格，音符可点击选中并修改开始拍和持续拍。
- 歌词可以按乐句或按音符输入；原谱包含歌词时直接显示。
- 色块按和弦起止时间显示；MIDI 推测和弦用 * 标记，不确定处留空。

## 千千阕歌 · 首版参考图

![首版乐句地图](preview.svg)

此曲目前仅为乐句级概览，**并非逐音谱或原唱时间轴**。每句音高采用分组平均值和范围，和弦区间按公开编配和参考小节处理，混合和弦均分。没有可靠时值时不虚构音符条。导入合法取得的 MIDI/MusicXML 后才能获得逐音图。完整歌词可在本地粘贴。

## 使用

1. Code → Download ZIP，解压并双击 index.html（无需依赖或后端）。
2. 选择“原创练习 · 长短音与休止”体验逐音图、播放及编辑。
3. 导入 MIDI：支持 SMF 格式 0/1、PPQ 时间单位、Note On/Off（包括 running status）、轨道/通道选择、速度和拍号变化、同轨道歌词元事件。默认优先选择名称包含 melody/vocal/lead/旋律/人声的轨道，否则使用第一条非打击乐轨道，用户可更改。
4. 可选地从其他非打击乐轨道按一拍窗口估计和弦（大/小三和弦、常见七和弦、减三和弦）；不确定留空。此为简化推断，不保证符合原曲。MIDI 同通道混合旋律与伴奏不自动分离，延音踏板、弯音和复杂表情未处理。
5. 点击图定位，缩放/全曲概览/跳转段落；图例色块可调整配色。点击音符后修改开始拍和持续拍。
6. 导入未压缩 score-partwise MusicXML：第一乐器、第一声部、显式和弦、音符歌词；不展开反复、复杂复调及速度变化。未核验非 4/4 小节显示。
7. 逐音数据支持简易音频合成；本地录音可按手动设置的起点和速度同步，不能自动扒谱或识别原唱速度变化。
8. 展开歌词与数据编辑，粘贴逐句/逐音歌词、编辑或导入 JSON、导出 JSON 和 SVG。

可选部署：Settings → Pages → Deploy from a branch → main / (root)。目前未验证 Pages 已启用。

## 数据

所有时间为四分音符拍；音高为 MIDI 整数 0–127。
- title, key, bpm, length, precision, source
- notes: [{start,duration,pitch,lyric?,velocity?}]
- chords: [{start,duration,name,estimated?,confidence?}]
- phrases: [{start,duration,section?,text?,low?,high?,contour?}]
- tempoMap?: [{beat,bpm}]（从第 0 拍开始）
- meters?: [{beat,numerator,denominator}]（从第 0 拍开始）

《千千阕歌》参考：[C 调和弦编配](https://chord4.com/tabs/34697)、[无标准时值的旋律谱](https://pimbapiano.com/sites/default/files/2025-03/a-thousand-songs-priscilla-chan-rv4.pdf)。仅内置首遍主歌至副歌的汇总，不存原唱录音及完整歌词。

## 验证与后续

运行 `node tests/smoke.cjs`（Node 18+）。本次在 JS 执行环境使用模拟 DOM、构造 SMF 1 二进制测试文件执行 24 项检查：逐音时值比例、休止、修改时值、歌词、running status、轨道、速度变化、3/4 拍号、和弦估计、无效输入等。尚未完成真实浏览器、音频和 MusicXML 集成测试。

下一步：图上拖拽/绘制音符、编辑和弦、撤销重做、精确歌曲谱与歌词的对齐。

## 真实曲目验收：《千千阕歌》

参考样本：[MidiShow 26042](https://www.midishow.com/midi/26042.html)，石玉敏 2004 年制作的 MIDI 编配，页面标示 SMF 1、19 轨（18 个含音符）、7691 音符、主旋律轨 406 音、5:04、速度范围 28–132 BPM。不是原唱录音的官方工程文件。

在网页内选择《千千阕歌》，点击真实 MIDI 测试入口，下载并导入文件（不上传服务器）。程序优先选择主旋律轨，显示原始轨数、Note On 数量、旋律音符数、时间、时值范围和和弦覆盖。旧 MIDI 文本尝试 UTF-8/GB18030 解码。参考入口不是文件身份认证。

开发者可运行 `node tests/audit-midi.cjs 路径.mid`，或附加轨道 ID（例如 `1:0`，需以实际轨道列表为准）。输出 SHA-256、轨道列表、时值直方图、休止、速度、歌词数量、和弦覆盖，并逐音检查横条宽度与位置。输出只含汇总数据，不复制完整歌曲。用户随后提供 MIDI，已完成核心解析器实测与独立 mido 逐音交叉核验（见 [真实曲目验证报告](reports/qianqian-midi-audit.md)）。28 项合成检查此前通过。完整浏览器与音频集成仍未验证。
