// 背景渲染模块
// 负责绘制纸张底色、纹理和折痕

class BackgroundRenderer {
  render(ctx, config) {
    const { width, height, paperType } = config
    
    // 1. 绘制纸张底色
    this.renderPaperColor(ctx, width, height, paperType)
    
    // 2. 绘制纸张纹理
    this.renderTexture(ctx, width, height)
    
    // 3. 绘制折痕
    this.renderFolds(ctx, width, height)
  }
  
  renderPaperColor(ctx, width, height, paperType) {
    const paperColors = {
      aged: '#F5E6D3',
      yellow: '#F0E68C',
      white: '#FFFAF0',
      red: '#FFE4E1'
    }
    
    ctx.setFillStyle(paperColors[paperType] || paperColors.aged)
    ctx.fillRect(0, 0, width, height)
  }
  
  renderTexture(ctx, width, height) {
    ctx.setStrokeStyle('rgba(139, 69, 19, 0.02)')
    ctx.setLineWidth(0.5)
    
    // 横向纹理
    for (let i = 0; i < height; i += 4) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(width, i)
      ctx.stroke()
    }
    
    // 竖向纹理
    for (let i = 0; i < width; i += 4) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, height)
      ctx.stroke()
    }
  }
  
  renderFolds(ctx, width, height) {
    ctx.setStrokeStyle('rgba(139, 69, 19, 0.15)')
    ctx.setLineWidth(2)
    
    // 竖向折痕
    ctx.beginPath()
    ctx.moveTo(width / 2, 0)
    ctx.lineTo(width / 2, height)
    ctx.stroke()
    
    // 横向折痕
    ctx.beginPath()
    ctx.moveTo(0, height / 2)
    ctx.lineTo(width, height / 2)
    ctx.stroke()
  }
}

module.exports = BackgroundRenderer
