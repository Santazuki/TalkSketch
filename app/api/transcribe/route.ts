import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { audio } = await request.json();

    if (!audio || typeof audio !== 'string') {
      return NextResponse.json({ code: 400, message: '缺少音频数据' }, { status: 400 });
    }

    // 检查 body 大小（base64 字符串长度 ≈ 原始大小的 4/3）
    if (audio.length > 7 * 1024 * 1024) {
      return NextResponse.json({ code: 400, message: '音频文件过大（最大5MB）' }, { status: 400 });
    }

    const apiKey = process.env.MIMO_API_KEY;
    const apiUrl = process.env.MIMO_API_URL;

    if (!apiKey || !apiUrl) {
      return NextResponse.json({ code: 401, message: 'MIMO API 未配置' }, { status: 401 });
    }

    // 确保 audio 是完整的 Data URL（防御性处理）
    // 前端可能传入：data:audio/webm;codecs=opus;base64,xxx 或裸 base64 或 data:;base64,xxx
    let cleanDataUrl: string;
    if (audio.startsWith('data:') && audio.includes(';base64,')) {
      // 提取 base64 数据部分，重建干净的 Data URL
      const base64Part = audio.split(';base64,')[1];
      cleanDataUrl = `data:audio/webm;base64,${base64Part}`;
    } else if (audio.startsWith('data:')) {
      // 缺少 ;base64, → 当作完整的 data URL 直接使用
      cleanDataUrl = audio;
    } else {
      // 裸 base64 → 补充前缀
      cleanDataUrl = `data:audio/webm;base64,${audio}`;
    }

    console.log('Sending to MIMO ASR, data URL prefix:', cleanDataUrl.substring(0, 60));

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mimo-v2.5-asr',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: '请识别这段语音内容，只返回识别出的中文文本，不要添加任何其他内容。',
              },
              {
                type: 'input_audio',
                input_audio: {
                  data: cleanDataUrl,
                  format: 'webm',
                },
              },
            ],
          },
        ],
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MIMO ASR API error:', response.status, errorText);
      return NextResponse.json(
        { code: 500, message: `语音识别失败: ${response.status}` },
        { status: 500 }
      );
    }

    const result = await response.json();
    const text = result.choices?.[0]?.message?.content?.trim() || '';

    if (!text) {
      return NextResponse.json({ code: 500, message: '未能识别出文本，请重试' }, { status: 500 });
    }

    return NextResponse.json({
      code: 0,
      message: 'success',
      text,
    });
  } catch (error) {
    console.error('Transcribe error:', error);
    return NextResponse.json({ code: 500, message: '内部服务器错误' }, { status: 500 });
  }
}
