import { useCanvas } from './composables/useCanvas.js';
import { useVoice } from './composables/useVoice.js';
import { useCommand } from './composables/useCommand.js';
import { POSITIONS, SIZES, COLORS, LINE_WIDTHS } from './utils/constants.js';

const { createApp } = Vue;

createApp({
    setup() {
        // 初始化composables
        const canvasAPI = useCanvas();
        const voiceAPI = useVoice();
        const commandAPI = useCommand();

        // 响应式状态
        const isListening = voiceAPI.isListening;
        const transcript = voiceAPI.transcript;
        const statusMessage = Vue.ref('就绪');
        const currentColor = Vue.ref('#000000');
        const currentColorName = Vue.ref('黑色');
        const currentLineWidth = Vue.ref(3);
        const currentLineWidthName = Vue.ref('中');
        const canUndo = Vue.ref(false);

        // 初始化
        Vue.onMounted(() => {
            try {
                // 初始化Canvas
                canvasAPI.initCanvas('drawingCanvas');
                statusMessage.value = '画布已就绪';

                // 初始化语音识别
                const voiceInited = voiceAPI.initVoice();
                if (voiceInited) {
                    statusMessage.value = '系统已就绪，按住按钮说话';
                } else {
                    statusMessage.value = '浏览器不支持语音识别';
                    voiceAPI.speak('浏览器不支持语音识别，请使用Chrome或Edge浏览器');
                }

                // 检查撤销状态
                canUndo.value = canvasAPI.canUndo();
            } catch (error) {
                console.error('初始化失败:', error);
                statusMessage.value = '初始化失败';
            }
        });

        // 开始语音识别
        function startVoice() {
            statusMessage.value = '正在监听...';
            voiceAPI.startListening((result) => {
                statusMessage.value = '正在处理...';
                executeCommand(result);
            });
        }

        // 停止语音识别
        function stopVoice() {
            voiceAPI.stopListening();
            if (!transcript.value) {
                statusMessage.value = '未识别到语音';
            }
        }

        // 执行指令
        function executeCommand(text) {
            const command = commandAPI.parseCommand(text);

            if (!command) {
                statusMessage.value = '无法识别指令';
                voiceAPI.speak('抱歉，我不理解这个指令');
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
                        setColor(command.params.color, command.params.colorName);
                        break;

                    case 'setLineWidth':
                        setLineWidth(command.params.width, command.params.widthName);
                        break;

                    case 'drawLine':
                        drawLine(command.params);
                        break;

                    case 'drawCircle':
                        drawCircle(command.params);
                        break;

                    case 'drawRectangle':
                        drawRectangle(command.params);
                        break;

                    default:
                        statusMessage.value = '未知指令类型';
                        voiceAPI.speak('抱歉，我不理解这个指令');
                }
            } catch (error) {
                console.error('执行指令失败:', error);
                statusMessage.value = '执行失败';
                voiceAPI.speak('执行失败');
            }

            canUndo.value = canvasAPI.canUndo();
        }

        // 绘制线条
        function drawLine(params) {
            const pos = POSITIONS[params.position];
            const size = SIZES[params.size];
            const x = pos.x * 800;
            const y = pos.y * 600;
            const length = size.line;

            const color = params.color || currentColor.value;

            canvasAPI.drawLine(x - length / 2, y, x + length / 2, y, { color });

            statusMessage.value = '已绘制线条';
            voiceAPI.speak('已绘制线条');
        }

        // 绘制圆形
        function drawCircle(params) {
            const pos = POSITIONS[params.position];
            const size = SIZES[params.size];
            const x = pos.x * 800;
            const y = pos.y * 600;
            const radius = size.circle;

            const color = params.color || currentColor.value;

            canvasAPI.drawCircle(x, y, radius, { color });

            statusMessage.value = `已在${params.position === 'center' ? '中间' : params.position}画了圆形`;
            voiceAPI.speak(`已画圆形`);
        }

        // 绘制矩形
        function drawRectangle(params) {
            const pos = POSITIONS[params.position];
            const size = SIZES[params.size];
            const x = pos.x * 800;
            const y = pos.y * 600;
            const width = size.rectangle;
            const height = size.rectangle;

            const color = params.color || currentColor.value;

            canvasAPI.drawRectangle(x - width / 2, y - height / 2, width, height, { color });

            statusMessage.value = '已绘制矩形';
            voiceAPI.speak('已画方块');
        }

        // 设置颜色
        function setColor(color, colorName) {
            currentColor.value = color;
            currentColorName.value = colorName;
            canvasAPI.setColor(color);

            statusMessage.value = `颜色已设置为${colorName}`;
            voiceAPI.speak(`颜色已改为${colorName}`);
        }

        // 设置线宽
        function setLineWidth(width, widthName) {
            currentLineWidth.value = width;
            currentLineWidthName.value = widthName;
            canvasAPI.setLineWidth(width);

            statusMessage.value = `线条粗细已设置为${widthName}`;
            voiceAPI.speak(`线条已${widthName === '粗' ? '变粗' : '变细'}`);
        }

        // 清空画布
        function clearCanvas() {
            canvasAPI.clear();
            canUndo.value = canvasAPI.canUndo();

            statusMessage.value = '画布已清空';
            voiceAPI.speak('画布已清空');
        }

        // 撤销操作
        function undoLastAction() {
            const success = canvasAPI.undo();
            canUndo.value = canvasAPI.canUndo();

            if (success) {
                statusMessage.value = '已撤销';
                voiceAPI.speak('已撤销');
            } else {
                statusMessage.value = '无法撤销';
                voiceAPI.speak('无法撤销');
            }
        }

        return {
            // 状态
            isListening,
            transcript,
            statusMessage,
            currentColor,
            currentColorName,
            currentLineWidth,
            currentLineWidthName,
            canUndo,

            // 方法
            startVoice,
            stopVoice,
            clearCanvas,
            undoLastAction
        };
    }
}).mount('#app');
