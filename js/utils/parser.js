import { COLORS, SHAPES, ACTIONS, LINE_WIDTHS, POSITIONS, SIZES } from './constants.js';

export class CommandParser {
    // 提取图形类型
    extractShape(text) {
        for (const [shape, keywords] of Object.entries(SHAPES)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return shape;
            }
        }
        return null;
    }

    // 提取颜色
    extractColor(text) {
        for (const [colorName, colorValue] of Object.entries(COLORS)) {
            if (text.includes(colorName)) {
                return { name: colorName, value: colorValue };
            }
        }
        return null;
    }

    // 提取尺寸
    extractSize(text) {
        if (text.includes('大') || text.includes('大的')) return 'large';
        if (text.includes('小') || text.includes('小的')) return 'small';
        return 'medium';
    }

    // 提取位置
    extractPosition(text) {
        for (const [position, keywords] of Object.entries({
            center: ['中间', '中央', '正中'],
            left: ['左边', '左侧', '左面'],
            right: ['右边', '右侧', '右面'],
            top: ['上面', '上边', '顶部'],
            bottom: ['下面', '下边', '底部']
        })) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return position;
            }
        }
        return 'center';
    }

    // 提取动作
    extractAction(text) {
        for (const [action, keywords] of Object.entries(ACTIONS)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return action;
            }
        }
        return null;
    }

    // 提取线宽
    extractLineWidth(text) {
        if (text.includes('粗') || text.includes('变粗')) return '粗';
        if (text.includes('细') || text.includes('变细')) return '细';
        return '中';
    }

    // 解析指令
    parse(text) {
        if (!text) return null;

        // 检查动作指令
        const action = this.extractAction(text);
        if (action) {
            return { type: action };
        }

        // 检查颜色设置
        const color = this.extractColor(text);
        if (color && (text.includes('设置') || text.includes('改成') || text.includes('变成'))) {
            return { type: 'setColor', params: { color: color.value, colorName: color.name } };
        }

        // 检查线宽设置
        if (text.includes('线条') && (text.includes('粗') || text.includes('细'))) {
            const width = this.extractLineWidth(text);
            return { type: 'setLineWidth', params: { width: LINE_WIDTHS[width], widthName: width } };
        }

        // 检查绘图指令
        const shape = this.extractShape(text);
        if (shape) {
            const size = this.extractSize(text);
            const position = this.extractPosition(text);
            const drawColor = this.extractColor(text);

            return {
                type: `draw${shape.charAt(0).toUpperCase() + shape.slice(1)}`,
                params: {
                    position,
                    size,
                    color: drawColor ? drawColor.value : null,
                    colorName: drawColor ? drawColor.name : null
                }
            };
        }

        return null;
    }
}
