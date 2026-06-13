import { NextRequest, NextResponse } from 'next/server';

const dailyCounters = new Map<string, { date: string; count: number }>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, confirmed } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ code: 400, message: '缺少 prompt 参数' }, { status: 400 });
    }

    // 二次确认
    if (confirmed !== true) {
      return NextResponse.json({
        code: 1001,
        message: '请确认生成图片，费用约0.3元',
      });
    }

    // 每日限额检查
    const ip = request.ip || '127.0.0.1';
    const today = new Date().toISOString().split('T')[0];
    const limit = parseInt(process.env.IMAGE_GEN_MAX_DAILY || '5');

    let record = dailyCounters.get(ip);
    if (!record || record.date !== today) {
      record = { date: today, count: 0 };
      dailyCounters.set(ip, record);
    }

    if (record.count >= limit) {
      return NextResponse.json(
        { code: 429, message: `今日生成次数已用完（${limit}张/天）` },
        { status: 429 }
      );
    }

    // 模拟模式
    if (process.env.IMAGE_GEN_MOCK === 'true') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      record.count += 1;
      dailyCounters.set(ip, record);
      return NextResponse.json({
        code: 0,
        message: 'success',
        data: { url: `https://picsum.photos/300/300?random=${Date.now()}` },
        cost: { estimatedPrice: 0.3 },
      });
    }

    // 真实 GPT-image-2 API 调用
    const apiKey = process.env.GPT_IMAGE_API_KEY;
    const apiUrl = process.env.GPT_IMAGE_API_URL;

    if (!apiKey || !apiUrl) {
      return NextResponse.json({ code: 401, message: 'GPT-image-2 API 未配置' }, { status: 401 });
    }

    const response = await fetch(`${apiUrl}/v1/images/generations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-image-2',
        prompt,
        n: 1,
        size: '1024x1024',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('GPT-image-2 API error:', response.status, errorText);
      return NextResponse.json(
        { code: 500, message: `生成失败: ${response.status}` },
        { status: 500 }
      );
    }

    const result = await response.json();
    const imageUrl = result.data?.[0]?.url || '';

    // 更新每日计数
    record.count += 1;
    dailyCounters.set(ip, record);

    return NextResponse.json({
      code: 0,
      message: 'success',
      data: { url: imageUrl },
      cost: { estimatedPrice: 0.3 },
    });
  } catch (error) {
    console.error('Generate image error:', error);
    return NextResponse.json({ code: 500, message: '内部服务器错误' }, { status: 500 });
  }
}
