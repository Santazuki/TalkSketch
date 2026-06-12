import { DEFAULT_CONFIG } from '../utils/constants.js';

export function useCanvas() {
    let canvas = null;
    let ctx = null;
    let history = [];
    let currentColor = DEFAULT_CONFIG.color;
    let currentLineWidth = DEFAULT_CONFIG.lineWidth;

    // 初始化Canvas
    function initCanvas(canvasId) {
        canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }
        ctx = canvas.getContext('2d');

        // 保存初始状态
        saveState();

        return { canvas, ctx };
    }

    // 保存状态
    function saveState() {
        if (!ctx) return;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        history.push(imageData);
        if (history.length > 20) history.shift();
    }

    // 绘制线条
    function drawLine(x1, y1, x2, y2, options = {}) {
        if (!ctx) return;

        ctx.beginPath();
        ctx.strokeStyle = options.color || currentColor;
        ctx.lineWidth = options.lineWidth || currentLineWidth;
        ctx.lineCap = 'round';
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        saveState();
    }

    // 绘制圆形
    function drawCircle(x, y, radius, options = {}) {
        if (!ctx) return;

        ctx.beginPath();
        ctx.strokeStyle = options.color || currentColor;
        ctx.lineWidth = options.lineWidth || currentLineWidth;
        ctx.arc(x, y, radius, 0, Math.PI * 2);

        if (options.fill) {
            ctx.fillStyle = options.color || currentColor;
            ctx.fill();
        } else {
            ctx.stroke();
        }

        saveState();
    }

    // 绘制矩形
    function drawRectangle(x, y, width, height, options = {}) {
        if (!ctx) return;

        ctx.strokeStyle = options.color || currentColor;
        ctx.lineWidth = options.lineWidth || currentLineWidth;

        if (options.fill) {
            ctx.fillStyle = options.color || currentColor;
            ctx.fillRect(x, y, width, height);
        } else {
            ctx.strokeRect(x, y, width, height);
        }

        saveState();
    }

    // 清空画布
    function clear() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        history = [];
        saveState();
    }

    // 撤销
    function undo() {
        if (history.length <= 1) return false;

        history.pop(); // 移除当前状态
        const previousState = history[history.length - 1];

        if (previousState) {
            ctx.putImageData(previousState, 0, 0);
            return true;
        }
        return false;
    }

    // 设置颜色
    function setColor(color) {
        currentColor = color;
    }

    // 设置线宽
    function setLineWidth(width) {
        currentLineWidth = width;
    }

    // 检查是否可撤销
    function canUndo() {
        return history.length > 1;
    }

    return {
        initCanvas,
        drawLine,
        drawCircle,
        drawRectangle,
        clear,
        undo,
        setColor,
        setLineWidth,
        canUndo,
        getCurrentColor: () => currentColor,
        getCurrentLineWidth: () => currentLineWidth
    };
}
