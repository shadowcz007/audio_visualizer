# 音频可视化器

一个基于Web的音频可视化器，在屏幕中央显示一个受音频强度影响的三角形。

## 功能特点

- 🎵 **音频分析**: 使用Web Audio API实时分析音频频率
- 🎨 **动态三角形**: 屏幕中央的三角形会根据音频强度改变形状和颜色
- 📁 **文件上传**: 支持上传任意音频文件（MP3、WAV、OGG等）
- 🎮 **交互控制**: 鼠标点击可以改变动画方向
- 🌈 **动态颜色**: 三角形颜色会根据音频强度动态变化

## 使用方法

1. 打开 `index.html` 文件
2. 点击"开始音频可视化"按钮
3. 点击"上传音频文件"选择你的音频文件
4. 三角形会根据音频强度实时变化

## 技术实现

- **HTML5 Canvas**: 用于绘制图形
- **Web Audio API**: 用于音频分析和处理
- **JavaScript**: 核心逻辑和动画
- **CSS3**: 界面样式

## 文件结构

```
audio_visualizer/
├── index.html      # 主页面
├── style.css       # 样式文件
├── script.js       # JavaScript逻辑
└── README.md       # 说明文档
```

## 浏览器兼容性

- Chrome 14+
- Firefox 23+
- Safari 6+
- Edge 12+

## 注意事项

- 需要现代浏览器支持Web Audio API
- 音频文件需要是浏览器支持的格式
- 某些浏览器可能需要用户交互才能播放音频

## 自定义

你可以通过修改 `script.js` 中的以下参数来自定义效果：

- `triangle.baseRadius`: 三角形基础半径
- `frequencyDamp`: 频率阻尼
- `smoothingTimeConstant`: 平滑时间常数
- `fftSize`: FFT大小

享受你的音频可视化体验！🎶 