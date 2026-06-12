export function useVoice() {
    let recognition = null;
    let synthesis = null;
    const isListening = Vue.ref(false);
    const transcript = Vue.ref('');
    const error = Vue.ref(null);

    // 初始化语音识别
    function initVoice() {
        // 检查浏览器支持
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            error.value = '浏览器不支持语音识别';
            return false;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'zh-CN';

        // 初始化语音合成
        synthesis = window.speechSynthesis;

        return true;
    }

    // 开始监听
    function startListening(onResult) {
        if (!recognition) {
            error.value = '语音识别未初始化';
            return;
        }

        isListening.value = true;
        transcript.value = '';
        error.value = null;

        recognition.onresult = (event) => {
            const result = event.results[0][0].transcript;
            transcript.value = result;
            if (onResult) onResult(result);
        };

        recognition.onerror = (event) => {
            error.value = `识别错误: ${event.error}`;
            isListening.value = false;
        };

        recognition.onend = () => {
            isListening.value = false;
        };

        try {
            recognition.start();
        } catch (e) {
            error.value = '无法启动语音识别';
            isListening.value = false;
        }
    }

    // 停止监听
    function stopListening() {
        if (recognition && isListening.value) {
            recognition.stop();
        }
    }

    // 语音反馈
    function speak(text) {
        if (!synthesis) return;

        // 取消正在进行的语音
        synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN';
        utterance.rate = 1.2; // 稍快的语速
        utterance.pitch = 1.0;

        synthesis.speak(utterance);
    }

    return {
        initVoice,
        startListening,
        stopListening,
        speak,
        isListening,
        transcript,
        error
    };
}
