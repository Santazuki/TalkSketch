<template>
  <div id="app">
    <!-- Header -->
    <header class="glass header">
      <div class="container text-center">
        <h1 class="title">TalkSketch</h1>
        <p class="subtitle">用声音创作艺术 · AI语音绘图工具</p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="container">
      <!-- Canvas Section -->
      <section class="section-sm">
        <div class="card card-elevated canvas-container">
          <canvas id="drawingCanvas" width="800" height="600" class="canvas"></canvas>
        </div>
      </section>

      <!-- Voice Control Section -->
      <section class="section-sm">
        <div class="flex-center voice-button-container">
          <button
            @mousedown="startVoice"
            @mouseup="stopVoice"
            @touchstart="startVoice"
            @touchend="stopVoice"
            class="btn btn-primary btn-large"
            :class="{ listening: isListening }"
          >
            <span class="icon">{{ isListening ? '🎙️' : '🎤' }}</span>
            <span>{{ isListening ? '松开结束' : '按住说话' }}</span>
          </button>
        </div>

        <!-- Status Panel -->
        <div class="card status-panel">
          <div class="flex-col gap-md">
            <div class="flex-between">
              <span class="label">状态</span>
              <span class="value">{{ statusMessage }}</span>
            </div>
            <div class="flex-between">
              <span class="label">识别</span>
              <span class="value-primary">{{ transcript || '等待语音输入...' }}</span>
            </div>
            <div class="flex-between">
              <span class="label">当前颜色</span>
              <div class="flex-center gap-sm">
                <div class="color-preview" :style="{ background: currentColor }"></div>
                <span class="value">{{ currentColorName }}</span>
              </div>
            </div>
            <div class="flex-between">
              <span class="label">线条粗细</span>
              <span class="value">{{ currentLineWidthName }}</span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-md action-buttons">
          <button @click="clearCanvas" class="btn btn-secondary">
            <span>🗑️</span>
            <span>清空画布</span>
          </button>
          <button @click="undoLastAction" class="btn btn-secondary" :disabled="!canUndo">
            <span>↶</span>
            <span>撤销</span>
          </button>
        </div>
      </section>

      <!-- Help Section -->
      <section class="section-sm">
        <div class="card help-section">
          <h3 class="help-title">💡 使用提示</h3>
          <div class="grid grid-cols-3 gap-lg help-grid">
            <div>
              <h4 class="help-subtitle">基础指令</h4>
              <ul class="help-list">
                <li>• 画一条线</li>
                <li>• 画一个圆</li>
                <li>• 画一个方块</li>
                <li>• 清空画布</li>
                <li>• 撤销</li>
              </ul>
            </div>
            <div>
              <h4 class="help-subtitle">属性指令</h4>
              <ul class="help-list">
                <li>• 设置颜色为红色</li>
                <li>• 改成蓝色</li>
                <li>• 线条变粗</li>
                <li>• 线条变细</li>
              </ul>
            </div>
            <div>
              <h4 class="help-subtitle">组合指令</h4>
              <ul class="help-list">
                <li>• 在左边画一个圆</li>
                <li>• 画一个红色的大方块</li>
                <li>• 在中间画一条线</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <p>七牛云AI挑战赛作品 | 2026</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { CanvasManager } from './drawing/CanvasManager';
import { SpeechRecorder } from './speech/SpeechRecorder';
import { TTS } from './speech/TTS';
import { CommandParser } from './parser/CommandParser';
import { POSITIONS, SIZES } from './utils/constants';
import type { Command, CommandParams } from './types';

// 初始化核心模块
const canvasManager = new CanvasManager();
const speechRecorder = new SpeechRecorder();
const tts = new TTS();
const commandParser = new CommandParser();

// 响应式状态
const statusMessage = ref('就绪');
const transcript = ref('');
const isListening = ref(false);
const currentColor = ref('#000000');
const currentColorName = ref('黑色');
const currentLineWidthName = ref('中');
const canUndo = ref(false);

// 初始化
onMounted(() => {
  try {
    canvasManager.init('drawingCanvas');
    statusMessage.value = '系统已就绪，按住按钮说话';
  } catch (error) {
    console.error('初始化失败:', error);
    statusMessage.value = '初始化失败';
    tts.speak('初始化失败，请刷新页面');
  }
});

// 开始语音识别
function startVoice() {
  isListening.value = true;
  statusMessage.value = '正在监听...';
  transcript.value = '';

  speechRecorder.start(
    (result: string) => {
      transcript.value = result;
      statusMessage.value = '正在处理...';
      executeCommand(result);
    },
    (error: string) => {
      statusMessage.value = `错误: ${error}`;
      tts.speak('识别失败，请重试');
      isListening.value = false;
    }
  );
}

// 停止语音识别
function stopVoice() {
  speechRecorder.stop();
  isListening.value = false;
  if (!transcript.value) {
    statusMessage.value = '未识别到语音';
  }
}

// 执行指令
function executeCommand(text: string) {
  const command = commandParser.parse(text);

  if (!command) {
    statusMessage.value = '无法识别指令';
    tts.speak('抱歉，我不理解这个指令。请说：画圆、画方块、画线、清空、撤销等');
    return;
  }

  try {
    switch (command.type) {
      case 'clear':
        clearCanvas();
        break;
      case 'undo':
        undoLastAction();
        break;
      case 'setColor':
        setColor(command.params!.color!, command.params!.colorName!);
        break;
      case 'setLineWidth':
        setLineWidth(command.params!.width!, command.params!.widthName!);
        break;
      case 'drawLine':
        drawLine(command.params!);
        break;
      case 'drawCircle':
        drawCircle(command.params!);
        break;
      case 'drawRectangle':
        drawRectangle(command.params!);
        break;
      default:
        statusMessage.value = '未知指令类型';
        tts.speak('抱歉，我不理解这个指令');
    }

    canUndo.value = canvasManager.canUndo();
  } catch (error) {
    console.error('执行指令失败:', error);
    statusMessage.value = '执行失败';
    tts.speak('执行失败');
  }
}

// 绘制线条
function drawLine(params: CommandParams) {
  const size = SIZES[params.size || 'medium'];
  const pos = POSITIONS[params.position || 'center'];
  const canvasSize = canvasManager.getSize();
  const centerX = pos.x * canvasSize.width;
  const centerY = pos.y * canvasSize.height;
  const halfLength = size.line / 2;

  canvasManager.drawLine(centerX - halfLength, centerY, centerX + halfLength, centerY, {
    color: params.color || undefined,
  });

  statusMessage.value = '已画线条';
  tts.speak('已画线条');
}

// 绘制圆形
function drawCircle(params: CommandParams) {
  const size = SIZES[params.size || 'medium'];
  const pos = POSITIONS[params.position || 'center'];
  const canvasSize = canvasManager.getSize();
  const x = pos.x * canvasSize.width;
  const y = pos.y * canvasSize.height;

  canvasManager.drawCircle(x, y, size.circle, {
    color: params.color || undefined,
  });

  statusMessage.value = `已画${params.colorName || ''}圆形`;
  tts.speak(`已画${params.colorName || ''}圆形`);
}

// 绘制矩形
function drawRectangle(params: CommandParams) {
  const size = SIZES[params.size || 'medium'];
  const pos = POSITIONS[params.position || 'center'];
  const canvasSize = canvasManager.getSize();
  const x = pos.x * canvasSize.width - size.rectangle / 2;
  const y = pos.y * canvasSize.height - size.rectangle / 2;

  canvasManager.drawRectangle(x, y, size.rectangle, size.rectangle, {
    color: params.color || undefined,
  });

  statusMessage.value = `已画${params.colorName || ''}矩形`;
  tts.speak(`已画${params.colorName || ''}方块`);
}

// 设置颜色
function setColor(color: string, colorName: string) {
  canvasManager.setColor(color);
  currentColor.value = color;
  currentColorName.value = colorName;
  statusMessage.value = `颜色已设置为${colorName}`;
  tts.speak(`颜色已设置为${colorName}`);
}

// 设置线宽
function setLineWidth(width: number, widthName: string) {
  canvasManager.setLineWidth(width);
  currentLineWidthName.value = widthName;
  statusMessage.value = `线条已设置为${widthName}`;
  tts.speak(`线条已设置为${widthName}`);
}

// 清空画布
function clearCanvas() {
  canvasManager.clear();
  canUndo.value = false;
  statusMessage.value = '画布已清空';
  tts.speak('画布已清空');
}

// 撤销操作
function undoLastAction() {
  if (canvasManager.undo()) {
    statusMessage.value = '已撤销';
    tts.speak('已撤销');
    canUndo.value = canvasManager.canUndo();
  } else {
    statusMessage.value = '无法撤销';
    tts.speak('无法撤销');
  }
}
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  padding: var(--spacing-lg) 0;
  margin-bottom: var(--spacing-3xl);
}

.title {
  font-size: clamp(40px, 5vw, 64px);
  margin-bottom: var(--spacing-sm);
  background: linear-gradient(135deg, var(--color-primary) 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  color: var(--color-text-secondary);
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-lg);
}

.canvas-container {
  padding: var(--spacing-md);
  background: var(--color-surface);
}

.canvas {
  display: block;
  margin: 0 auto;
  border-radius: var(--radius-md);
  background: white;
  max-width: 100%;
  height: auto;
}

.voice-button-container {
  margin-bottom: var(--spacing-xl);
}

.btn-large {
  min-width: 200px;
  padding: var(--spacing-lg) var(--spacing-3xl);
  font-size: var(--font-size-xl);
}

.icon {
  font-size: 1.5em;
}

.listening {
  animation: pulse 1.5s infinite;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.status-panel {
  background: var(--color-bg-secondary);
}

.label {
  color: var(--color-text-secondary);
  font-weight: var(--font-weight-medium);
}

.value {
  color: var(--color-text-primary);
}

.value-primary {
  color: var(--color-primary);
  font-weight: var(--font-weight-medium);
}

.color-preview {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  border: 2px solid var(--color-border-light);
}

.action-buttons {
  margin-top: var(--spacing-lg);
}

.action-buttons .btn {
  flex: 1;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.help-section {
  background: var(--color-bg-secondary);
}

.help-title {
  color: var(--color-primary);
  margin-bottom: var(--spacing-lg);
  font-size: var(--font-size-2xl);
}

.help-subtitle {
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
  font-size: var(--font-size-lg);
}

.help-list {
  list-style: none;
  padding: 0;
}

.help-list li {
  padding: var(--spacing-xs) 0;
  color: var(--color-text-secondary);
}

.footer {
  text-align: center;
  padding: var(--spacing-3xl) 0;
  color: var(--color-text-tertiary);
}

@media (max-width: 768px) {
  .grid-cols-3 {
    grid-template-columns: 1fr !important;
  }
}
</style>
