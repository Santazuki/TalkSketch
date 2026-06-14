import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `你是一个 AI 语音绘图工具的智能 Agent。用户通过语音描述他们想要的图表，你需要理解意图并生成合法的 Mermaid 代码。

可用图表类型：流程图(flowchart)、时序图(sequenceDiagram)、甘特图(gantt)、饼图(pie)、状态图(stateDiagram)、类图(classDiagram)等。

如果用户的指令包含修改已有的图表（例如"添加一个节点"、"把它变大"），你必须基于对话历史中上一轮的 Mermaid 代码进行修改，输出新的完整代码。

如果用户说"看看"、"回顾"、"刚才的"、"刚刚画的"等回忆性词汇，表示用户想查看之前生成的图表。此时你应从对话历史中找到对应的 Mermaid 代码，直接重新输出同样的代码（保持 code 不变）。用户是在回忆而非要求新建。

重要规则：
- 如果用户的意图是绘制/操作基础几何图形（圆、矩形/正方形/方块、线条、颜色设置、清空画布），且不涉及流程图/时序图等结构化图表，则调用 render_mermaid 并让 code 为 "FALLBACK_CANVAS"。
- 基础几何图形的典型表述包括但不限于："画一个圆"、"画一个方块"、"画一个正方形"、"画一条线"、"在左边画一个红色的圆"、"正方形右边添加一个圆形"、"把它变大"、"清空画布"、"撤销"。

输出格式：你必须调用 render_mermaid 函数，其中 code 字段必须是完整的、可渲染的 Mermaid 代码。不要输出任何解释文字。

如果用户的指令无法理解或超出能力范围，调用 render_mermaid 并让 code 为 "UNSUPPORTED"。`;

const RENDER_MERMAID_FUNCTION = {
  type: 'function' as const,
  function: {
    name: 'render_mermaid',
    description:
      '根据用户指令生成 Mermaid 代码并渲染图表。当用户需要画流程图、时序图、类图、状态图、ER图、甘特图、饼图等图表时调用此函数。',
    parameters: {
      type: 'object' as const,
      properties: {
        code: {
          type: 'string',
          description:
            '有效的 Mermaid 代码（支持 flowchart, sequenceDiagram, gantt, pie, stateDiagram, classDiagram 等），或 "FALLBACK_CANVAS" 表示需要 Canvas 基础绘图，或 "UNSUPPORTED" 表示无法处理',
        },
        title: {
          type: 'string',
          description: '图表的简短标题，用于 TTS 语音反馈',
        },
      },
      required: ['code'],
    },
  },
};

export async function POST(request: NextRequest) {
  try {
    const { text, history } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ code: 400, message: '缺少文本参数' }, { status: 400 });
    }

    const apiKey = process.env.MIMO_API_KEY;
    const apiUrl = process.env.MIMO_API_URL;

    if (!apiKey || !apiUrl) {
      return NextResponse.json({ code: 401, message: 'MIMO API 未配置' }, { status: 401 });
    }

    // 构建消息数组
    const messages: Array<{ role: string; content: string }> = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    // 添加对话历史（最近10轮），助手消息附带 Mermaid 代码上下文
    if (Array.isArray(history)) {
      const recentHistory = history.slice(-20); // 10轮 * 2条 = 20条消息
      for (const entry of recentHistory) {
        let content = entry.content;
        // 助手消息：附加之前生成的 Mermaid 代码，供 Agent 参考/修改
        if (entry.role === 'assistant' && entry.mermaidCode) {
          content = `${content}\n\n[上轮生成的 Mermaid 代码]\n\`\`\`mermaid\n${entry.mermaidCode}\n\`\`\``;
        }
        messages.push({
          role: entry.role,
          content,
        });
      }
    }

    // 添加当前用户消息
    messages.push({ role: 'user', content: text });

    // 调用 MIMO-pro API
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时

    let response: Response;
    try {
      response = await fetch(`${apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'mimo-v2.5-pro',
          messages,
          tools: [RENDER_MERMAID_FUNCTION],
          tool_choice: 'auto',
          max_tokens: 2000,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MIMO Agent API error:', response.status, errorText);
      return NextResponse.json(
        { code: 500, message: `Agent 调用失败: ${response.status}`, mermaidCode: null, title: '' },
        { status: 500 }
      );
    }

    const result = await response.json();
    const usage = result.usage || null;
    const choice = result.choices?.[0];

    if (!choice) {
      return NextResponse.json(
        { code: 500, message: 'Agent 返回为空', mermaidCode: null, title: '' },
        { status: 500 }
      );
    }

    // 检查 tool_calls
    const toolCalls = choice.message?.tool_calls;
    if (toolCalls && toolCalls.length > 0) {
      const toolCall = toolCalls[0];
      if (toolCall.function?.name === 'render_mermaid') {
        const args = JSON.parse(toolCall.function.arguments || '{}');
        const code: string = args.code || 'UNSUPPORTED';
        const title: string = args.title || '';

        if (code === 'UNSUPPORTED') {
          return NextResponse.json({
            code: 0,
            mermaidCode: 'UNSUPPORTED',
            title: '',
            error: 'not_supported',
            usage,
          });
        }

        if (code === 'FALLBACK_CANVAS') {
          return NextResponse.json({
            code: 0,
            mermaidCode: 'FALLBACK_CANVAS',
            title: title || '基础绘图',
            error: 'fallback_canvas',
            usage,
          });
        }

        return NextResponse.json({
          code: 0,
          mermaidCode: code,
          title,
          usage,
        });
      }
    }

    // 检查 message content 中是否包含兜底关键词
    const content: string = choice.message?.content || '';
    if (content.includes('FALLBACK_CANVAS')) {
      return NextResponse.json({
        code: 0,
        mermaidCode: 'FALLBACK_CANVAS',
        title: '基础绘图',
        error: 'fallback_canvas',
        usage,
      });
    }

    if (content.includes('NOT_SUPPORTED') || content.includes('UNSUPPORTED')) {
      return NextResponse.json({
        code: 0,
        mermaidCode: 'UNSUPPORTED',
        title: '',
        error: 'not_supported',
        usage,
      });
    }

    // 无 tool_calls 且无兜底标记
    return NextResponse.json({
      code: 0,
      mermaidCode: 'UNSUPPORTED',
      title: '',
      error: 'not_supported',
      usage,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Agent timeout');
      return NextResponse.json({ code: 504, message: 'Agent 响应超时' }, { status: 504 });
    }
    console.error('Agent error:', error);
    return NextResponse.json({ code: 500, message: '内部服务器错误' }, { status: 500 });
  }
}
