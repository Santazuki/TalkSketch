import { CommandParser } from './CommandParser';

describe('CommandParser', () => {
  let parser: CommandParser;

  beforeEach(() => {
    parser = new CommandParser();
  });

  describe('extractShape', () => {
    it('应该识别线条关键词', () => {
      expect(parser.extractShape('画一条线')).toBe('line');
      expect(parser.extractShape('画直线')).toBe('line');
      expect(parser.extractShape('画线条')).toBe('line');
    });

    it('应该识别圆形关键词', () => {
      expect(parser.extractShape('画一个圆')).toBe('circle');
      expect(parser.extractShape('画圆形')).toBe('circle');
      expect(parser.extractShape('画圆圈')).toBe('circle');
    });

    it('应该识别矩形关键词', () => {
      expect(parser.extractShape('画方块')).toBe('rectangle');
      expect(parser.extractShape('画矩形')).toBe('rectangle');
      expect(parser.extractShape('画正方形')).toBe('rectangle');
      expect(parser.extractShape('画长方形')).toBe('rectangle');
    });

    it('无匹配时应该返回 null', () => {
      expect(parser.extractShape('没有图形')).toBeNull();
      expect(parser.extractShape('')).toBeNull();
    });
  });

  describe('extractColor', () => {
    it('应该识别红色', () => {
      expect(parser.extractColor('红色')).toEqual({ name: '红色', value: '#FF0000' });
      expect(parser.extractColor('红')).toEqual({ name: '红', value: '#FF0000' });
    });

    it('应该识别蓝色', () => {
      expect(parser.extractColor('蓝色')).toEqual({ name: '蓝色', value: '#0000FF' });
      expect(parser.extractColor('蓝')).toEqual({ name: '蓝', value: '#0000FF' });
    });

    it('应该识别绿色', () => {
      expect(parser.extractColor('绿色')).toEqual({ name: '绿色', value: '#00FF00' });
    });

    it('应该识别黄色', () => {
      expect(parser.extractColor('黄色')).toEqual({ name: '黄色', value: '#FFFF00' });
    });

    it('应该识别黑色', () => {
      expect(parser.extractColor('黑色')).toEqual({ name: '黑色', value: '#000000' });
    });

    it('应该识别白色', () => {
      expect(parser.extractColor('白色')).toEqual({ name: '白色', value: '#FFFFFF' });
    });

    it('无匹配时应该返回 null', () => {
      expect(parser.extractColor('没有颜色')).toBeNull();
      expect(parser.extractColor('')).toBeNull();
    });
  });

  describe('extractSize', () => {
    it('应该识别大尺寸', () => {
      expect(parser.extractSize('画一个大圆')).toBe('large');
      expect(parser.extractSize('画一个大的圆')).toBe('large');
    });

    it('应该识别小尺寸', () => {
      expect(parser.extractSize('画一个小圆')).toBe('small');
      expect(parser.extractSize('画一个小的圆')).toBe('small');
    });

    it('默认应该返回中等尺寸', () => {
      expect(parser.extractSize('画一个圆')).toBe('medium');
      expect(parser.extractSize('')).toBe('medium');
    });
  });

  describe('extractPosition', () => {
    it('应该识别中心位置', () => {
      expect(parser.extractPosition('在中间画圆')).toBe('center');
      expect(parser.extractPosition('在中央画圆')).toBe('center');
      expect(parser.extractPosition('在正中画圆')).toBe('center');
    });

    it('应该识别左边位置', () => {
      expect(parser.extractPosition('在左边画圆')).toBe('left');
      expect(parser.extractPosition('在左侧画圆')).toBe('left');
      expect(parser.extractPosition('在左面画圆')).toBe('left');
    });

    it('应该识别右边位置', () => {
      expect(parser.extractPosition('在右边画圆')).toBe('right');
      expect(parser.extractPosition('在右侧画圆')).toBe('right');
    });

    it('应该识别上面位置', () => {
      expect(parser.extractPosition('在上面画圆')).toBe('top');
      expect(parser.extractPosition('在上边画圆')).toBe('top');
      expect(parser.extractPosition('在顶部画圆')).toBe('top');
    });

    it('应该识别下面位置', () => {
      expect(parser.extractPosition('在下面画圆')).toBe('bottom');
      expect(parser.extractPosition('在下边画圆')).toBe('bottom');
      expect(parser.extractPosition('在底部画圆')).toBe('bottom');
    });

    it('默认应该返回中心位置', () => {
      expect(parser.extractPosition('画圆')).toBe('center');
      expect(parser.extractPosition('')).toBe('center');
    });
  });

  describe('extractAction', () => {
    it('应该识别清空操作', () => {
      expect(parser.extractAction('清空画布')).toBe('clear');
      expect(parser.extractAction('清除')).toBe('clear');
      expect(parser.extractAction('删除全部')).toBe('clear');
    });

    it('应该识别撤销操作', () => {
      expect(parser.extractAction('撤销')).toBe('undo');
      expect(parser.extractAction('后退')).toBe('undo');
      expect(parser.extractAction('退回')).toBe('undo');
    });

    it('无匹配时应该返回 null', () => {
      expect(parser.extractAction('画圆')).toBeNull();
      expect(parser.extractAction('')).toBeNull();
    });
  });

  describe('extractLineWidth', () => {
    it('应该识别粗线', () => {
      expect(parser.extractLineWidth('线条变粗')).toBe('粗');
      expect(parser.extractLineWidth('粗')).toBe('粗');
    });

    it('应该识别细线', () => {
      expect(parser.extractLineWidth('线条变细')).toBe('细');
      expect(parser.extractLineWidth('细')).toBe('细');
    });

    it('默认应该返回中等线宽', () => {
      expect(parser.extractLineWidth('线条')).toBe('中');
      expect(parser.extractLineWidth('')).toBe('中');
    });
  });

  describe('parse', () => {
    it('应该解析清空指令', () => {
      const result = parser.parse('清空画布');
      expect(result).toEqual({ type: 'clear' });
    });

    it('应该解析撤销指令', () => {
      const result = parser.parse('撤销');
      expect(result).toEqual({ type: 'undo' });
    });

    it('应该解析设置颜色指令', () => {
      const result = parser.parse('设置颜色为红色');
      expect(result).toEqual({
        type: 'setColor',
        params: { color: '#FF0000', colorName: '红色' },
      });
    });

    it('应该解析改变颜色指令', () => {
      const result = parser.parse('改成蓝色');
      expect(result).toEqual({
        type: 'setColor',
        params: { color: '#0000FF', colorName: '蓝色' },
      });
    });

    it('应该解析线条变粗指令', () => {
      const result = parser.parse('线条变粗');
      expect(result).toEqual({
        type: 'setLineWidth',
        params: { width: 6, widthName: '粗' },
      });
    });

    it('应该解析线条变细指令', () => {
      const result = parser.parse('线条变细');
      expect(result).toEqual({
        type: 'setLineWidth',
        params: { width: 1, widthName: '细' },
      });
    });

    it('应该解析简单绘制圆形指令', () => {
      const result = parser.parse('画一个圆');
      expect(result).toEqual({
        type: 'drawCircle',
        params: {
          position: 'center',
          size: 'medium',
          color: null,
          colorName: null,
        },
      });
    });

    it('应该解析带颜色的绘制圆形指令', () => {
      const result = parser.parse('画一个红色的圆');
      expect(result).toEqual({
        type: 'drawCircle',
        params: {
          position: 'center',
          size: 'medium',
          color: '#FF0000',
          colorName: '红色',
        },
      });
    });

    it('应该解析带位置的绘制圆形指令', () => {
      const result = parser.parse('在左边画一个圆');
      expect(result).toEqual({
        type: 'drawCircle',
        params: {
          position: 'left',
          size: 'medium',
          color: null,
          colorName: null,
        },
      });
    });

    it('应该解析带尺寸的绘制圆形指令', () => {
      const result = parser.parse('画一个大圆');
      expect(result).toEqual({
        type: 'drawCircle',
        params: {
          position: 'center',
          size: 'large',
          color: null,
          colorName: null,
        },
      });
    });

    it('应该解析复杂组合指令', () => {
      const result = parser.parse('在右边画一个大的红色圆');
      expect(result).toEqual({
        type: 'drawCircle',
        params: {
          position: 'right',
          size: 'large',
          color: '#FF0000',
          colorName: '红色',
        },
      });
    });

    it('应该解析绘制矩形指令', () => {
      const result = parser.parse('画一个方块');
      expect(result).toEqual({
        type: 'drawRectangle',
        params: {
          position: 'center',
          size: 'medium',
          color: null,
          colorName: null,
        },
      });
    });

    it('应该解析绘制线条指令', () => {
      const result = parser.parse('画一条线');
      expect(result).toEqual({
        type: 'drawLine',
        params: {
          position: 'center',
          size: 'medium',
          color: null,
          colorName: null,
        },
      });
    });

    it('空字符串应该返回 null', () => {
      expect(parser.parse('')).toBeNull();
    });

    it('无法识别的指令应该返回 null', () => {
      expect(parser.parse('无效指令')).toBeNull();
      expect(parser.parse('随便说说')).toBeNull();
    });
  });
});
