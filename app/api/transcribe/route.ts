import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json({ code: 400, message: '缺少音频文件' }, { status: 400 });
    }

    if (audioFile.size > 5 * 1024 * 1024) {
      return NextResponse.json({ code: 400, message: '音频文件过大（最大5MB）' }, { status: 400 });
    }

    // 模拟模式
    if (process.env.MIMO_MOCK === 'true') {
      await new Promise(resolve => setTimeout(resolve, 500));
      return NextResponse.json({
        code: 0,
        message: 'success',
        data: { text: '画一个红色的圆' },
      });
    }

    // 真实 MIMO API 调用
    const apiKey = process.env.MIMO_API_KEY;
    const apiUrl = process.env.MIMO_API_URL;

    if (!apiKey || !apiUrl) {
      return NextResponse.json({ code: 401, message: 'MIMO API 未配置' }, { status: 401 });
    }

    const audioBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString('base64');

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mimo-v2.5',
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
                  data: base64Audio,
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
      console.error('MIMO API error:', response.status, errorText);
      return NextResponse.json(
        { code: 500, message: `识别失败: ${response.status}` },
        { status: 500 }
      );
    }

    const result = await response.json();
    const text = result.choices?.[0]?.message?.content?.trim() || '';

    return NextResponse.json({
      code: 0,
      message: 'success',
      data: { text },
      cost: { estimatedPrice: 0.04 },
    });
  } catch (error) {
    console.error('Transcribe error:', error);
    return NextResponse.json({ code: 500, message: '内部服务器错误' }, { status: 500 });
  }
}
