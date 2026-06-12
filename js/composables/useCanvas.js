// Canvas绘图Composable - 符合Vue3 Composition API规范
import { ref } from 'vue';
import { DEFAULT_CONFIG } from '../utils/constants.js';

export function useCanvas() {
  let canvas = null;
  let ctx = null;
  const history = ref([]);
  const currentColor = ref(DEFAULT_CONFIG.color);
  const currentLineWidth = ref(DEFAULT_CONFIG.lineWidth);

  // 初始化Canvas
  function initCanvas(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) {
      throw new Error(`Canvas element with id '${canvasId}' not found`);
    }
    ctx = canvas.getContext('2d');
    saveState();
    return { canvas, ctx };
  }

  // 保存状态到历史栈
  function saveState() {
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    history.value.push(imageData);
    if (history.value.length > 20) history.value.shift();
  }

  // 绘制线条
  function drawLine(x1, y1, x2, y2, options = {}) {
    if (!ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = options.color || currentColor.value;
    ctx.lineWidth = options.lineWidth || currentLineWidth.value;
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
    ctx.strokeStyle = options.color || currentColor.value;
    ctx.lineWidth = options.lineWidth || currentLineWidth.value;
    ctx.arc(x, y, radius, 0, Math.PI * 2);

    if (options.fill) {
      ctx.fillStyle = options.color || currentColor.value;
      ctx.fill();
    } else {
      ctx.stroke();
    }
    saveState();
  }

  // 绘制矩形
  function drawRectangle(x, y, width, height, options = {}) {
    if (!ctx) return;

    ctx.strokeStyle = options.color || currentColor.value;
    ctx.lineWidth = options.lineWidth || currentLineWidth.value;

    if (options.fill) {
      ctx.fillStyle = options.color || currentColor.value;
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
    history.value = [];
    saveState();
  }

  // 撤销操作
  function undo() {
    if (history.value.length <= 1) return false;

    history.value.pop();
    const previousState = history.value[history.value.length - 1];

    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
      return true;
    }
    return false;
  }

  // 设置颜色
  function setColor(color) {
    currentColor.value = color;
  }

  // 设置线宽
  function setLineWidth(width) {
    currentLineWidth.value = width;
  }

  // 检查是否可撤销
  function canUndo() {
    return history.value.length > 1;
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
    currentColor,
    currentLineWidth,
  };
}
