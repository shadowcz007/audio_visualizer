// 全局变量
var audio, audioContext, audioSrc;
var analyser, analyserBufferLength;
var audioInfo = '等待音频文件...';

var w, h;
var btStart, btLoadAudio, labelLoadAudio, txtStatus;
var canvas, context;
var imageData, data;

var mouseActive = false;
var mouseDown = false;
var mousePos = { x: 0, y: 0 };

var time = 0;
var speed = 0.75;

var frequencyDamp = 25;
var smoothingTimeConstant = 0.65;
var fftSize = 8192;

// 颜色变量
var rgb = {
    r: Math.random() * Math.PI * 2,
    g: Math.random() * Math.PI * 2,
    b: Math.random() * Math.PI * 2
};

var rgb2 = {
    r: Math.random() * Math.PI * 2,
    g: Math.random() * Math.PI * 2,
    b: Math.random() * Math.PI * 2
};

// 三角形相关变量
var triangle = {
    centerX: 0,
    centerY: 0,
    baseRadius: 100,
    vertices: [],
    audioIntensity: 0
};

// 初始化函数
function init() {
    canvas = document.createElement('canvas');
    canvas.addEventListener('mousedown', mouseDownHandler, false);
    canvas.addEventListener('mouseup', mouseUpHandler, false);
    canvas.addEventListener('mousemove', mouseMoveHandler, false);
    canvas.addEventListener('mouseenter', mouseEnterHandler, false);
    canvas.addEventListener('mouseleave', mouseLeaveHandler, false);

    document.body.appendChild(canvas);
    context = canvas.getContext('2d');

    window.addEventListener('resize', onResize, false);
    onResize();

    btStart = document.getElementById('btStartAudioVisualization');
    btStart.addEventListener('mousedown', userStart, false);

    btLoadAudio = document.getElementById('btLoadAudio');
    btLoadAudio.addEventListener('change', loadAudioFileHandler, false);

    labelLoadAudio = document.getElementById('labelLoadAudio');
    labelLoadAudio.style.display = 'none';

    txtStatus = document.getElementById('txtStatus');
    txtStatus.innerHTML = '请点击开始按钮...';

    // 确保在初始化三角形之前已经设置了w和h
    initTriangle();
    render();
    clearImageData();
    render();
    context.putImageData(imageData, 0, 0);
}

// 初始化三角形
function initTriangle() {
    // 确保w和h已经被设置
    if (typeof w === 'undefined' || typeof h === 'undefined') {
        w = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
        h = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
    }
    triangle.centerX = w / 2;
    triangle.centerY = h / 2;
    updateTriangleVertices();
}

// 更新三角形顶点
function updateTriangleVertices() {
    var radius = triangle.baseRadius + triangle.audioIntensity * 50;
    triangle.vertices = [{
            x: triangle.centerX + Math.cos(time) * radius,
            y: triangle.centerY + Math.sin(time) * radius
        },
        {
            x: triangle.centerX + Math.cos(time + Math.PI * 2 / 3) * radius,
            y: triangle.centerY + Math.sin(time + Math.PI * 2 / 3) * radius
        },
        {
            x: triangle.centerX + Math.cos(time + Math.PI * 4 / 3) * radius,
            y: triangle.centerY + Math.sin(time + Math.PI * 4 / 3) * radius
        }
    ];
}

// 用户开始
function userStart() {
    btStart.removeEventListener('mousedown', userStart);
    btStart.addEventListener('mousedown', audioBtHandler, false);
    btStart.innerHTML = '暂停音频';
    btStart.style.display = 'inline-block';

    // 显示上传音频文件按钮
    labelLoadAudio.style.display = 'inline-block';

    txtStatus.innerHTML = '请上传音频文件或等待音频加载...';

    // 开始动画，即使没有音频也能显示三角形
    animate();
}

// 音频设置
function audioSetup(url) {
    if (audio) {
        audio.pause();
    }

    audio = new Audio();
    audio.src = url;
    audio.controls = false;
    audio.loop = true;
    audio.autoplay = true;
    audio.crossOrigin = 'anonymous';
    audio.addEventListener('canplaythrough', audioLoaded, false);

    audioContext = new(window.AudioContext || window.webkitAudioContext)();

    analyser = audioContext.createAnalyser();
    analyser.connect(audioContext.destination);
    analyser.smoothingTimeConstant = smoothingTimeConstant;
    analyser.fftSize = fftSize;
    analyserBufferLength = analyser.frequencyBinCount;

    audioSrc = audioContext.createMediaElementSource(audio);
    audioSrc.connect(analyser);
}

// 音频加载完成
function audioLoaded(e) {
    txtStatus.innerHTML = audioInfo + ' - 音频已加载，点击播放按钮开始播放';
    btStart.style.display = 'inline-block';
    labelLoadAudio.style.display = 'inline-block';

    // 自动开始播放音频
    if (audio) {
        audio.play().catch(function(error) {
            console.log('自动播放失败，需要用户交互:', error);
            txtStatus.innerHTML = audioInfo + ' - 请点击播放按钮开始播放';
        });
    }
}

// 加载音频文件处理
function loadAudioFileHandler(e) {
    loadFile(e);
}

// 加载文件
function loadFile(e) {
    var input = e.target;
    var reader = new FileReader();

    if (input.files && input.files[0]) {
        audioInfo = input.files[0].name;
        txtStatus.innerHTML = '正在加载音频文件: ' + audioInfo;
        audioSetup(URL.createObjectURL(input.files[0]));
    } else {
        txtStatus.innerHTML = '请选择有效的音频文件';
    }
}

// 获取RGB颜色
function getRGBColor(color) {
    var r = Math.sin(color.r += 0.010) * 1 + 1;
    var g = Math.sin(color.g += 0.007) * 1 + 1;
    var b = Math.sin(color.b += 0.013) * 1 + 1;

    return { r: r, g: g, b: b };
}

function getRGBColor2(color) {
    var r = Math.sin(color.r += 0.040) * 1 + 1;
    var g = Math.sin(color.g += 0.028) * 1 + 1;
    var b = Math.sin(color.b += 0.052) * 1 + 1;

    return { r: r, g: g, b: b };
}

// 限制RGB颜色
function limitRGBColor(color, percent = 0.45) {
    if (color.r < percent) color.r = percent;
    if (color.g < percent) color.g = percent;
    if (color.b < percent) color.b = percent;
}

// 清除图像数据
function clearImageData() {
    for (var i = 0, l = data.length; i < l; i += 4) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 255;
    }
}

// 设置像素
function setPixel(x, y, r, g, b, a) {
    var i = (x + y * imageData.width) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
}

// 绘制线条
function drawLine(x1, y1, x2, y2, r, g, b, a) {
    var dx = Math.abs(x2 - x1);
    var dy = Math.abs(y2 - y1);

    var sx = (x1 < x2) ? 1 : -1;
    var sy = (y1 < y2) ? 1 : -1;

    var err = dx - dy;
    var lx = x1;
    var ly = y1;

    while (true) {
        if (lx > 0 && lx < w && ly > 0 && ly < h) {
            setPixel(lx, ly, r, g, b, a);
        }

        if ((lx === x2) && (ly === y2)) break;

        var e2 = 2 * err;

        if (e2 > -dx) {
            err -= dy;
            lx += sx;
        }

        if (e2 < dy) {
            err += dx;
            ly += sy;
        }
    }
}

// 绘制三角形
function drawTriangle() {
    var col = getRGBColor2(rgb);
    var col2 = getRGBColor(rgb2);

    limitRGBColor(col, 0.45);
    limitRGBColor(col2, 0.25);

    var intensity = triangle.audioIntensity;
    // 确保即使没有音频数据时也有基本的颜色强度
    var colorIntensity = Math.max(50, Math.min(255, intensity * 255));

    var r = Math.round(col.r * colorIntensity);
    var g = Math.round(col.g * colorIntensity);
    var b = Math.round(col.b * colorIntensity);

    // 确保颜色值在有效范围内
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    // 绘制三角形的三条边
    for (var i = 0; i < 3; i++) {
        var current = triangle.vertices[i];
        var next = triangle.vertices[(i + 1) % 3];

        drawLine(
            Math.round(current.x), Math.round(current.y),
            Math.round(next.x), Math.round(next.y),
            r, g, b, 255
        );
    }

    // 填充三角形内部
    fillTriangle(r, g, b);
}

// 填充三角形
function fillTriangle(r, g, b) {
    var vertices = triangle.vertices;

    // 简单的三角形填充算法
    var minY = Math.min(vertices[0].y, vertices[1].y, vertices[2].y);
    var maxY = Math.max(vertices[0].y, vertices[1].y, vertices[2].y);

    for (var y = Math.max(0, Math.floor(minY)); y <= Math.min(h - 1, Math.ceil(maxY)); y++) {
        var intersections = [];

        for (var i = 0; i < 3; i++) {
            var current = vertices[i];
            var next = vertices[(i + 1) % 3];

            if ((current.y <= y && next.y > y) || (next.y <= y && current.y > y)) {
                var x = current.x + (next.x - current.x) * (y - current.y) / (next.y - current.y);
                intersections.push(x);
            }
        }

        if (intersections.length >= 2) {
            intersections.sort(function(a, b) { return a - b; });

            for (var x = Math.max(0, Math.floor(intersections[0])); x <= Math.min(w - 1, Math.ceil(intersections[intersections.length - 1])); x++) {
                setPixel(x, y, r, g, b, 100); // 半透明填充
            }
        }
    }
}

// 调整窗口大小
function onResize() {
    w = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
    h = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

    canvas.width = w;
    canvas.height = h;

    context.fillStyle = '#000000';
    context.fillRect(0, 0, w, h);

    imageData = context.getImageData(0, 0, w, h);
    data = imageData.data;

    // 更新三角形中心位置
    triangle.centerX = w / 2;
    triangle.centerY = h / 2;
}

// 音频按钮处理
function audioBtHandler(event) {
    if (audio && audio.paused) {
        audio.play().then(function() {
            btStart.innerHTML = '暂停音频';
            txtStatus.innerHTML = audioInfo + ' - 正在播放';
        }).catch(function(error) {
            console.log('播放失败:', error);
            txtStatus.innerHTML = '播放失败，请重试';
        });
    } else if (audio) {
        audio.pause();
        btStart.innerHTML = '播放音频';
        txtStatus.innerHTML = audioInfo + ' - 已暂停';
    } else {
        // 如果没有音频，显示提示
        txtStatus.innerHTML = '请先上传音频文件';
    }
}

// 鼠标事件处理
function mouseDownHandler(event) {
    mouseDown = true;
}

function mouseUpHandler(event) {
    mouseDown = false;
}

function mouseEnterHandler(event) {
    mouseActive = true;
}

function mouseLeaveHandler(event) {
    mouseActive = false;
    mouseDown = false;
}

function mouseMoveHandler(event) {
    mousePos = getMousePos(canvas, event);
}

function getMousePos(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

// 渲染函数
function render() {
    var frequencySource = null;

    if (analyser) {
        frequencySource = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(frequencySource);

        // 计算音频强度
        var sum = 0;
        for (var i = 0; i < frequencySource.length; i++) {
            sum += frequencySource[i];
        }
        triangle.audioIntensity = sum / frequencySource.length / 255;
    } else {
        // 如果没有音频数据，设置一个默认的强度值
        triangle.audioIntensity = 0.1;
    }

    // 更新三角形顶点
    updateTriangleVertices();

    // 绘制三角形
    drawTriangle();

    // 更新时间
    if (mouseDown) {
        time -= 0.005;
    } else {
        time += 0.005;
    }
}

// 动画循环
function animate() {
    clearImageData();
    render();
    context.putImageData(imageData, 0, 0);
    requestAnimationFrame(animate);
}

// 初始化
window.requestAnimFrame = (function() {
    return window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        function(callback) {
            window.setTimeout(callback, 1000 / 60);
        };
})();

// 启动应用
init();