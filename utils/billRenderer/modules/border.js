// 边框渲染模块
// 负责绘制各种边框样式

const { getBorderConfig } = require('../../borderConfig.js')

class BorderRenderer {
  render(ctx, config) {
    const { width, height, borderType, customBorder } = config
    
    // 优先使用自定义边框
    if (customBorder) {
      this.renderCustomBorder(ctx, customBorder, width, height)
      return
    }
    
    // 使用预设边框
    const borderConfig = getBorderConfig(borderType)
    
    if (borderConfig.renderType === 'none') {
      return // 无边框
    }
    
    if (borderConfig.renderType === 'image' && borderConfig.image) {
      // 图片边框（未来实现）
      ctx.drawImage(borderConfig.image, 0, 0, width, height)
    } else if (borderConfig.renderType === 'canvas') {
      // Canvas绘制边框
      this.renderCanvasBorder(ctx, width, height, borderType, borderConfig)
    }
  }
  
  renderCustomBorder(ctx, customBorder, width, height) {
    try {
      ctx.drawImage(customBorder, 0, 0, width, height)
    } catch (error) {
      console.error('绘制自定义边框失败:', error)
    }
  }
  
  renderCanvasBorder(ctx, width, height, type, config) {
    switch (type) {
      case 'juancao':
        this.drawJuancaoBorder(ctx, width, height, config.colors)
        break
      case 'leiwen':
        this.drawLeiwenBorder(ctx, width, height, config.colors)
        break
      case 'simple':
        this.drawSimpleBorder(ctx, width, height, config.colors)
        break
      default:
        this.drawWanziBorder(ctx, width, height, config.colors)
        break
    }
  }
  
  // 万字纹边框 — 传统卍字连续纹样
  drawWanziBorder(ctx, width, height, colors) {
    const borderWidth = 50
    
    // 边框底带
    ctx.setFillStyle(colors.frame)
    ctx.fillRect(0, 0, width, 48)
    ctx.fillRect(0, height - 48, width, 48)
    ctx.fillRect(0, 48, 48, height - 96)
    ctx.fillRect(width - 48, 48, 48, height - 96)
    
    // 多层外框线
    ctx.setStrokeStyle(colors.accent)
    ctx.setLineWidth(2)
    ctx.strokeRect(2, 2, width - 4, height - 4)
    ctx.setStrokeStyle('#F0E2C4')
    ctx.setLineWidth(1)
    ctx.strokeRect(5, 5, width - 10, height - 10)
    ctx.strokeRect(8, 8, width - 16, height - 16)
    
    // 顶部万字纹装饰
    for (let x = 12; x < width - 20; x += 18) {
      this.drawWanziUnit(ctx, x, 14, 14, colors.accent)
    }
    // 底部万字纹
    for (let x = 12; x < width - 20; x += 18) {
      this.drawWanziUnit(ctx, x, height - 30, 14, colors.accent)
    }
    // 左右两侧万字纹
    for (let y = 58; y < height - 68; y += 18) {
      this.drawWanziUnit(ctx, 16, y, 14, colors.accent)
      this.drawWanziUnit(ctx, width - 32, y, 14, colors.accent)
    }
    
    // 四角万字角花
    this.drawWanziCorner(ctx, 8, 8, 32, colors.accent)
    this.drawWanziCorner(ctx, width - 40, 8, 32, colors.accent)
    this.drawWanziCorner(ctx, 8, height - 40, 32, colors.accent)
    this.drawWanziCorner(ctx, width - 40, height - 40, 32, colors.accent)
    
    // 内容区边框
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(2.5)
    ctx.strokeRect(borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2)
    ctx.setStrokeStyle(colors.pattern)
    ctx.setLineWidth(1)
    ctx.strokeRect(borderWidth + 3, borderWidth + 3, width - borderWidth * 2 - 6, height - borderWidth * 2 - 6)
  }
  
  // 绘制单个卍字单元
  drawWanziUnit(ctx, x, y, size, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.2)
    const s = size
    const cx = x + s / 2
    const cy = y + s / 2
    const arm = s * 0.35
    const hook = s * 0.2
    
    // 中心十字
    ctx.beginPath()
    ctx.moveTo(cx - arm, cy)
    ctx.lineTo(cx + arm, cy)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy - arm)
    ctx.lineTo(cx, cy + arm)
    ctx.stroke()
    
    // 四端折钩
    ctx.beginPath()
    ctx.moveTo(cx + arm, cy)
    ctx.lineTo(cx + arm, cy - hook)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - arm, cy)
    ctx.lineTo(cx - arm, cy + hook)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy - arm)
    ctx.lineTo(cx + hook, cy - arm)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cy + arm)
    ctx.lineTo(cx - hook, cy + arm)
    ctx.stroke()
  }
  
  // 万字角花
  drawWanziCorner(ctx, x, y, size, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.5)
    ctx.strokeRect(x, y, size, size)
    ctx.strokeRect(x + 4, y + 4, size - 8, size - 8)
    
    this.drawWanziUnit(ctx, x + size * 0.2, y + size * 0.2, size * 0.6, color)
  }
  
  // 卷草纹边框 — 缠枝花草纹
  drawJuancaoBorder(ctx, width, height, colors) {
    const borderWidth = 50
    
    ctx.setFillStyle(colors.frame)
    ctx.fillRect(0, 0, width, 46)
    ctx.fillRect(0, height - 46, width, 46)
    ctx.fillRect(0, 46, 46, height - 92)
    ctx.fillRect(width - 46, 46, 46, height - 92)
    
    ctx.setStrokeStyle(colors.accent)
    ctx.setLineWidth(2)
    ctx.strokeRect(2, 2, width - 4, height - 4)
    ctx.setStrokeStyle('#D8ECDA')
    ctx.setLineWidth(1)
    ctx.strokeRect(5, 5, width - 10, height - 10)
    
    // 顶部卷草纹
    for (let x = 15; x < width - 30; x += 30) {
      this.drawScrollVine(ctx, x, 23, 12, 1, colors.accent)
    }
    // 底部卷草纹
    for (let x = 15; x < width - 30; x += 30) {
      this.drawScrollVine(ctx, x, height - 23, 12, -1, colors.accent)
    }
    // 左侧卷草纹
    for (let y = 60; y < height - 60; y += 30) {
      this.drawScrollVineVertical(ctx, 23, y, 12, 1, colors.accent)
    }
    // 右侧卷草纹
    for (let y = 60; y < height - 60; y += 30) {
      this.drawScrollVineVertical(ctx, width - 23, y, 12, -1, colors.accent)
    }
    
    // 四角花叶装饰
    this.drawLeafCorner(ctx, 8, 8, 30, colors.accent)
    this.drawLeafCorner(ctx, width - 38, 8, 30, colors.accent)
    this.drawLeafCorner(ctx, 8, height - 38, 30, colors.accent)
    this.drawLeafCorner(ctx, width - 38, height - 38, 30, colors.accent)
    
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(2.5)
    ctx.strokeRect(borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2)
    ctx.setStrokeStyle(colors.pattern)
    ctx.setLineWidth(1)
    ctx.strokeRect(borderWidth + 3, borderWidth + 3, width - borderWidth * 2 - 6, height - borderWidth * 2 - 6)
  }
  
  // 绘制水平卷草S曲线
  drawScrollVine(ctx, x, y, size, dir, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.2)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + size * 0.3, y - dir * size * 0.5, x + size * 0.7, y + dir * size * 0.5, x + size, y)
    ctx.stroke()
    // 叶片
    ctx.beginPath()
    ctx.moveTo(x + size * 0.5, y)
    ctx.bezierCurveTo(x + size * 0.35, y - dir * size * 0.35, x + size * 0.55, y - dir * size * 0.45, x + size * 0.65, y - dir * size * 0.15)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x + size * 0.5, y)
    ctx.bezierCurveTo(x + size * 0.65, y + dir * size * 0.35, x + size * 0.45, y + dir * size * 0.45, x + size * 0.35, y + dir * size * 0.15)
    ctx.stroke()
  }
  
  // 竖向卷草
  drawScrollVineVertical(ctx, x, y, size, dir, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.2)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x - dir * size * 0.5, y + size * 0.3, x + dir * size * 0.5, y + size * 0.7, x, y + size)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y + size * 0.5)
    ctx.bezierCurveTo(x - dir * size * 0.35, y + size * 0.35, x - dir * size * 0.45, y + size * 0.55, x - dir * size * 0.15, y + size * 0.65)
    ctx.stroke()
  }
  
  // 花叶角花
  drawLeafCorner(ctx, x, y, size, color) {
    ctx.setStrokeStyle(color)
    ctx.setFillStyle(color)
    ctx.setLineWidth(1.2)
    const cx = x + size / 2
    const cy = y + size / 2
    // 中心圆
    ctx.beginPath()
    ctx.arc(cx, cy, 3, 0, 2 * Math.PI)
    ctx.fill()
    // 四片叶子
    const leafLen = size * 0.35
    const angles = [0, Math.PI / 2, Math.PI, Math.PI * 1.5]
    angles.forEach(a => {
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.bezierCurveTo(
        cx + Math.cos(a - 0.4) * leafLen, cy + Math.sin(a - 0.4) * leafLen,
        cx + Math.cos(a + 0.4) * leafLen, cy + Math.sin(a + 0.4) * leafLen,
        cx + Math.cos(a) * leafLen * 0.6, cy + Math.sin(a) * leafLen * 0.6
      )
      ctx.stroke()
    })
  }
  
  // 雷纹边框 — 商周青铜器经典方折雷纹
  drawLeiwenBorder(ctx, width, height, colors) {
    const borderWidth = 52
    
    ctx.setFillStyle(colors.frame)
    ctx.fillRect(0, 0, width, 50)
    ctx.fillRect(0, height - 50, width, 50)
    ctx.fillRect(0, 50, 50, height - 100)
    ctx.fillRect(width - 50, 50, 50, height - 100)
    
    ctx.setStrokeStyle(colors.accent)
    ctx.setLineWidth(2.5)
    ctx.strokeRect(2, 2, width - 4, height - 4)
    ctx.setLineWidth(1)
    ctx.strokeRect(6, 6, width - 12, height - 12)
    ctx.setStrokeStyle('#D5C8B0')
    ctx.setLineWidth(0.8)
    ctx.strokeRect(9, 9, width - 18, height - 18)
    
    // 顶部雷纹
    for (let x = 14; x < width - 22; x += 20) {
      this.drawLeiwenUnit(ctx, x, 12, 16, colors.accent)
    }
    // 底部雷纹
    for (let x = 14; x < width - 22; x += 20) {
      this.drawLeiwenUnit(ctx, x, height - 38, 16, colors.accent)
    }
    // 左侧雷纹
    for (let y = 60; y < height - 65; y += 20) {
      this.drawLeiwenUnit(ctx, 14, y, 16, colors.accent)
    }
    // 右侧雷纹
    for (let y = 60; y < height - 65; y += 20) {
      this.drawLeiwenUnit(ctx, width - 36, y, 16, colors.accent)
    }
    
    // 四角方折角花
    this.drawLeiwenCorner(ctx, 8, 8, 34, colors.accent)
    this.drawLeiwenCorner(ctx, width - 42, 8, 34, colors.accent)
    this.drawLeiwenCorner(ctx, 8, height - 42, 34, colors.accent)
    this.drawLeiwenCorner(ctx, width - 42, height - 42, 34, colors.accent)
    
    // 内容区边框
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(2.5)
    ctx.strokeRect(borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2)
    ctx.setStrokeStyle(colors.pattern)
    ctx.setLineWidth(1)
    ctx.strokeRect(borderWidth + 3, borderWidth + 3, width - borderWidth * 2 - 6, height - borderWidth * 2 - 6)
    ctx.setStrokeStyle(colors.accent)
    ctx.setLineWidth(0.5)
    ctx.strokeRect(borderWidth + 6, borderWidth + 6, width - borderWidth * 2 - 12, height - borderWidth * 2 - 12)
  }
  
  // 单个雷纹单元 — 方折回旋
  drawLeiwenUnit(ctx, x, y, size, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.2)
    const s = size
    
    // 外圈方折
    ctx.beginPath()
    ctx.moveTo(x, y + s)
    ctx.lineTo(x, y)
    ctx.lineTo(x + s, y)
    ctx.lineTo(x + s, y + s)
    ctx.lineTo(x + s * 0.25, y + s)
    ctx.stroke()
    // 内圈方折
    ctx.beginPath()
    ctx.moveTo(x + s * 0.25, y + s)
    ctx.lineTo(x + s * 0.25, y + s * 0.3)
    ctx.lineTo(x + s * 0.7, y + s * 0.3)
    ctx.lineTo(x + s * 0.7, y + s * 0.7)
    ctx.lineTo(x + s * 0.45, y + s * 0.7)
    ctx.stroke()
  }
  
  // 雷纹角花
  drawLeiwenCorner(ctx, x, y, size, color) {
    ctx.setStrokeStyle(color)
    ctx.setFillStyle(color)
    ctx.setLineWidth(1.5)
    
    // 外框
    ctx.strokeRect(x, y, size, size)
    ctx.strokeRect(x + 3, y + 3, size - 6, size - 6)
    
    // 内部雷纹
    this.drawLeiwenUnit(ctx, x + size * 0.2, y + size * 0.2, size * 0.6, color)
  }
  
  // 简约边框
  drawSimpleBorder(ctx, width, height, colors) {
    const borderWidth = 18
    
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(2)
    ctx.strokeRect(4, 4, width - 8, height - 8)
    
    ctx.setStrokeStyle(colors.line)
    ctx.setLineWidth(1)
    ctx.strokeRect(8, 8, width - 16, height - 16)
    ctx.strokeRect(11, 11, width - 22, height - 22)
    
    // 四角L形装饰
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(1.5)
    const cs = 18
    
    ctx.beginPath()
    ctx.moveTo(4, 4 + cs)
    ctx.lineTo(4, 4)
    ctx.lineTo(4 + cs, 4)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(width - 4 - cs, 4)
    ctx.lineTo(width - 4, 4)
    ctx.lineTo(width - 4, 4 + cs)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(4, height - 4 - cs)
    ctx.lineTo(4, height - 4)
    ctx.lineTo(4 + cs, height - 4)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(width - 4 - cs, height - 4)
    ctx.lineTo(width - 4, height - 4)
    ctx.lineTo(width - 4, height - 4 - cs)
    ctx.stroke()
    
    ctx.setStrokeStyle(colors.frame)
    ctx.setLineWidth(1.5)
    ctx.strokeRect(borderWidth, borderWidth, width - borderWidth * 2, height - borderWidth * 2)
  }
}

module.exports = BorderRenderer
