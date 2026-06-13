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

    const MIMO_MOCK = process.env.MIMO_MOCK === 'true';

    if (MIMO_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return NextResponse.json({
        code: 0,
        message: 'success',
        data: { text: '画一个红色的圆' },
      });
    }

    return NextResponse.json({ code: 401, message: 'MIMO API 未配置' }, { status: 401 });
  } catch (error) {
    console.error('Transcribe error:', error);
    return NextResponse.json({ code: 500, message: '内部服务器错误' }, { status: 500 });
  }
}
