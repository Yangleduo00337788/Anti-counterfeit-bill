// 底部信息渲染模块
// 负责绘制签名、左右边栏等

class FooterRenderer {
  render(ctx, config) {
    const { width, height, signature } = config
    
    // 计算位置
    const outerPadding = 9
    const cardLeft = outerPadding + 9
    const cardTop = outerPadding + 9
    const cardWidth = width - (outerPadding + 9) * 2
    const cardHeight = height - (outerPadding + 9) * 2
    const sideWidth = 22
    const sideLeft = cardLeft
    const sideRight = cardLeft + cardWidth - sideWidth
    
    // 绘制左右边栏
    this.drawSideBars(ctx, cardTop, cardHeight, sideLeft, sideRight, sideWidth)
    
    // 绘制外层装饰边框
    this.drawOuterFrame(ctx, width, height, outerPadding)
    
    // 绘制内层票据卡片边框
    this.drawCardFrame(ctx, cardLeft, cardTop, cardWidth, cardHeight)
    
    // 签名
    if (signature) {
      ctx.setFillStyle('#4A3520')
      ctx.setFontSize(10)
      ctx.setTextAlign('right')
      ctx.setTextBaseline('bottom')
      ctx.fillText('经手人: ' + signature, cardLeft + cardWidth - 30, cardTop + cardHeight - 10)
    }
  }
  
  drawSideBars(ctx, cardTop, cardHeight, sideLeft, sideRight, sideWidth) {
    // 左边栏背景
    ctx.setFillStyle('rgba(139, 69, 19, 0.1)')
    ctx.fillRect(sideLeft, cardTop, sideWidth, cardHeight)
    ctx.setStrokeStyle('rgba(74, 53, 32, 0.25)')
    ctx.setLineWidth(1)
    ctx.beginPath()
    ctx.moveTo(sideLeft + sideWidth, cardTop)
    ctx.lineTo(sideLeft + sideWidth, cardTop + cardHeight)
    ctx.stroke()
    
    // 右边栏背景
    ctx.setFillStyle('rgba(139, 69, 19, 0.1)')
    ctx.fillRect(sideRight, cardTop, sideWidth, cardHeight)
    ctx.setStrokeStyle('rgba(74, 53, 32, 0.25)')
    ctx.setLineWidth(1)
    ctx.beginPath()
    ctx.moveTo(sideRight, cardTop)
    ctx.lineTo(sideRight, cardTop + cardHeight)
    ctx.stroke()
    
    // 左边栏文字（竖排）
    ctx.setFillStyle('#4A3520')
    ctx.setFontSize(11)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    const leftText = ['〇', '认', '票', '不', '认', '人', '〇']
    for (let i = 0; i < leftText.length; i++) {
      ctx.fillText(leftText[i], sideLeft + sideWidth / 2, cardTop + 30 + i * 18)
    }
    
    // 右边栏文字（竖排）
    const rightText = ['〇', '回', '付', '铜', '元', '〇']
    for (let i = 0; i < rightText.length; i++) {
      ctx.fillText(rightText[i], sideRight + sideWidth / 2, cardTop + 40 + i * 18)
    }
  }
  
  drawOuterFrame(ctx, width, height, outerPadding) {
    const outerLeft = outerPadding
    const outerTop = outerPadding
    const outerWidth = width - outerPadding * 2
    const outerHeight = height - outerPadding * 2
    
    // 外框主线
    ctx.setStrokeStyle('#6B4423')
    ctx.setLineWidth(2)
    ctx.strokeRect(outerLeft, outerTop, outerWidth, outerHeight)
    
    // 四角装饰
    const cornerSize = 18
    ctx.setStrokeStyle('#6B4423')
    ctx.setLineWidth(1.5)
    
    // 左上角
    ctx.beginPath()
    ctx.moveTo(outerLeft, outerTop + cornerSize)
    ctx.lineTo(outerLeft, outerTop)
    ctx.lineTo(outerLeft + cornerSize, outerTop)
    ctx.stroke()
    
    // 右上角
    ctx.beginPath()
    ctx.moveTo(outerLeft + outerWidth - cornerSize, outerTop)
    ctx.lineTo(outerLeft + outerWidth, outerTop)
    ctx.lineTo(outerLeft + outerWidth, outerTop + cornerSize)
    ctx.stroke()
    
    // 左下角
    ctx.beginPath()
    ctx.moveTo(outerLeft, outerTop + outerHeight - cornerSize)
    ctx.lineTo(outerLeft, outerTop + outerHeight)
    ctx.lineTo(outerLeft + cornerSize, outerTop + outerHeight)
    ctx.stroke()
    
    // 右下角
    ctx.beginPath()
    ctx.moveTo(outerLeft + outerWidth - cornerSize, outerTop + outerHeight)
    ctx.lineTo(outerLeft + outerWidth, outerTop + outerHeight)
    ctx.lineTo(outerLeft + outerWidth, outerTop + outerHeight - cornerSize)
    ctx.stroke()
  }
  
  drawCardFrame(ctx, cardLeft, cardTop, cardWidth, cardHeight) {
    // 内层双线边框
    ctx.setStrokeStyle('#4A3520')
    ctx.setLineWidth(1.5)
    ctx.strokeRect(cardLeft, cardTop, cardWidth, cardHeight)
    ctx.setLineWidth(0.5)
    ctx.strokeRect(cardLeft + 3, cardTop + 3, cardWidth - 6, cardHeight - 6)
    
    // 四角花纹装饰
    ctx.setFillStyle('#D4AF37')
    ctx.setFontSize(16)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText('❀', cardLeft + 6, cardTop + 6)
    ctx.fillText('❀', cardLeft + cardWidth - 6, cardTop + 6)
    ctx.fillText('❀', cardLeft + 6, cardTop + cardHeight - 6)
    ctx.fillText('❀', cardLeft + cardWidth - 6, cardTop + cardHeight - 6)
  }
}

module.exports = FooterRenderer
