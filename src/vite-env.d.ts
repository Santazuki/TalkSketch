declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

// Web Speech API types
interface Window {
  SpeechRecognition: typeof SpeechRecognition;
  webkitSpeechRecognition: typeof SpeechRecognition;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognition;
}

declare const SpeechRecognition: SpeechRecognitionConstructor;
declare const webkitSpeechRecognition: SpeechRecognitionConstructor;
