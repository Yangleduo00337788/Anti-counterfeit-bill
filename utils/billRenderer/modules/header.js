// 顶部区域渲染模块
// 负责绘制顶部圆章和横幅

class HeaderRenderer {
  render(ctx, config) {
    const { width, height, ticketHouse, bannerText } = config
    
    // 计算位置
    const outerPadding = 9
    const cardLeft = outerPadding + 9
    const cardTop = outerPadding + 9
    const cardWidth = width - (outerPadding + 9) * 2
    const sideWidth = 22
    const centerLeft = cardLeft + sideWidth
    const centerWidth = cardWidth - sideWidth * 2
    const centerTop = cardTop + 8
    const topY = centerTop + 8
    
    // 左侧圆章
    const leftChar = ticketHouse && ticketHouse[0] ? ticketHouse[0] : '日'
    this.drawCircleSeal(ctx, centerLeft + 20, topY, 35, leftChar)
    
    // 中间横幅
    this.drawBanner(ctx, centerLeft, centerWidth, topY, bannerText)
    
    // 右侧圆章
    this.drawCircleSeal(ctx, centerLeft + centerWidth - 55, topY, 35, '文')
  }
  
  drawCircleSeal(ctx, x, y, size, char) {
    // 外圈
    ctx.setStrokeStyle('#C41E3A')
    ctx.setLineWidth(2)
    ctx.beginPath()
    ctx.arc(x, y, size / 2, 0, 2 * Math.PI)
    ctx.stroke()
    
    // 中圈
    ctx.setLineWidth(1)
    ctx.beginPath()
    ctx.arc(x, y, size / 2 - 4, 0, 2 * Math.PI)
    ctx.stroke()
    
    // 内圈背景
    ctx.setFillStyle('rgba(196, 30, 58, 0.08)')
    ctx.beginPath()
    ctx.arc(x, y, size / 2 - 6, 0, 2 * Math.PI)
    ctx.fill()
    
    // 文字
    ctx.setFillStyle('#C41E3A')
    ctx.setFontSize(13)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText(char, x, y)
    
    // 纹理效果
    ctx.setFillStyle('rgba(196, 30, 58, 0.15)')
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * (size / 2 - 8)
      const px = x + Math.cos(angle) * radius
      const py = y + Math.sin(angle) * radius
      ctx.beginPath()
      ctx.arc(px, py, 0.5, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
  
  drawBanner(ctx, centerLeft, centerWidth, topY, text) {
    const bannerLeft = centerLeft + 65
    const bannerWidth = centerWidth - 130
    
    // 横幅边框
    ctx.setStrokeStyle('#4A3520')
    ctx.setLineWidth(1.5)
    ctx.strokeRect(bannerLeft, topY - 8, bannerWidth, 24)
    ctx.setLineWidth(0.5)
    ctx.strokeRect(bannerLeft + 2, topY - 6, bannerWidth - 4, 20)
    
    // 横幅四角装饰
    const bannerCorner = 4
    ctx.setStrokeStyle('#8B4513')
    ctx.setLineWidth(1)
    
    ctx.beginPath()
    ctx.moveTo(bannerLeft, topY - 8 + bannerCorner)
    ctx.lineTo(bannerLeft, topY - 8)
    ctx.lineTo(bannerLeft + bannerCorner, topY - 8)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(bannerLeft + bannerWidth - bannerCorner, topY + 16)
    ctx.lineTo(bannerLeft + bannerWidth, topY + 16)
    ctx.lineTo(bannerLeft + bannerWidth, topY + 16 - bannerCorner)
    ctx.stroke()
    
    // 横幅文字
    ctx.setFillStyle('#4A3520')
    ctx.setFontSize(13)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText(text || '汇通天下', bannerLeft + bannerWidth / 2, topY + 4)
  }
}

module.exports = HeaderRenderer
