// 内容区域渲染模块
// 负责绘制主内容区域（业务类型、金额等）

class ContentRenderer {
  render(ctx, config) {
    const { width, height, task, amount, amountDisplay, mainText, secretMark, billNumber } = config
    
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
    const nameY = topY + 45
    const dividerY = nameY + 25
    
    // 业务类型标识
    if (task && task.type) {
      this.drawBusinessType(ctx, centerLeft, centerWidth, dividerY + 20, task.type)
    }
    
    // 主内容区域
    const bodyTop = dividerY + 50
    const bodyHeight = 120
    const bodyLeft = centerLeft + 30
    const bodyWidth = centerWidth - 60
    
    this.drawMainContent(ctx, bodyLeft, bodyTop, bodyWidth, bodyHeight, {
      mainText,
      amount,
      amountDisplay
    })
    
    // 其他信息区
    const infoY = bodyTop + bodyHeight + 15
    this.drawInfoSection(ctx, bodyLeft, bodyWidth, infoY, {
      secretMark,
      billNumber
    })
  }
  
  drawBusinessType(ctx, centerLeft, centerWidth, typeY, type) {
    const typeBoxWidth = 80
    const typeBoxHeight = 24
    const centerX = centerLeft + centerWidth / 2
    
    // 类型框背景
    ctx.setFillStyle('rgba(196, 30, 58, 0.08)')
    ctx.fillRect(
      centerX - typeBoxWidth / 2,
      typeY - typeBoxHeight / 2,
      typeBoxWidth,
      typeBoxHeight
    )
    
    // 类型框边框
    ctx.setStrokeStyle('rgba(196, 30, 58, 0.2)')
    ctx.setLineWidth(1)
    ctx.strokeRect(
      centerX - typeBoxWidth / 2,
      typeY - typeBoxHeight / 2,
      typeBoxWidth,
      typeBoxHeight
    )
    
    // 类型文字
    ctx.setFillStyle('#C41E3A')
    ctx.setFontSize(12)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText(type, centerX, typeY)
  }
  
  drawMainContent(ctx, bodyLeft, bodyTop, bodyWidth, bodyHeight, data) {
    // 主内容框双线边框
    ctx.setStrokeStyle('#8B4513')
    ctx.setLineWidth(2)
    ctx.strokeRect(bodyLeft, bodyTop, bodyWidth, bodyHeight)
    ctx.setLineWidth(0.5)
    ctx.strokeRect(bodyLeft + 2, bodyTop + 2, bodyWidth - 4, bodyHeight - 4)
    
    // 主内容框背景
    ctx.setFillStyle('rgba(255, 248, 220, 0.7)')
    ctx.fillRect(bodyLeft + 3, bodyTop + 3, bodyWidth - 6, bodyHeight - 6)
    
    // 四角装饰
    this.drawCornerDecorations(ctx, bodyLeft, bodyTop, bodyWidth, bodyHeight)
    
    // 顶部小字说明
    ctx.setFillStyle('#8B4513')
    ctx.setFontSize(10)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText(data.mainText || '凭票回付', bodyLeft + bodyWidth / 2, bodyTop + 15)
    
    // "市钱"文字
    ctx.setFillStyle('#C41E3A')
    ctx.setFontSize(16)
    ctx.fillText('市钱', bodyLeft + bodyWidth / 2, bodyTop + 35)
    
    // 金额区域
    const amountY = bodyTop + 60
    
    // "银"字
    ctx.setFillStyle('#8B4513')
    ctx.setFontSize(12)
    ctx.fillText('银', bodyLeft + bodyWidth / 2 - 50, amountY)
    
    // 金额大写
    ctx.setFillStyle('#C41E3A')
    ctx.setFontSize(20)
    ctx.fillText(data.amountDisplay || '壹仟文', bodyLeft + bodyWidth / 2, amountY)
    
    // "两"字
    ctx.setFillStyle('#8B4513')
    ctx.setFontSize(12)
    ctx.fillText('两', bodyLeft + bodyWidth / 2 + 50, amountY)
    
    // 底部说明文字
    ctx.setFillStyle('#6B5540')
    ctx.setFontSize(8)
    ctx.fillText('此票凭印鉴取款', bodyLeft + bodyWidth / 2, bodyTop + 85)
    ctx.fillText('如有涂改作废', bodyLeft + bodyWidth / 2, bodyTop + 98)
  }
  
  drawCornerDecorations(ctx, bodyLeft, bodyTop, bodyWidth, bodyHeight) {
    const boxCornerSize = 7
    ctx.setStrokeStyle('#C41E3A')
    ctx.setLineWidth(1.5)
    
    // 左上
    ctx.beginPath()
    ctx.moveTo(bodyLeft, bodyTop + boxCornerSize)
    ctx.lineTo(bodyLeft, bodyTop)
    ctx.lineTo(bodyLeft + boxCornerSize, bodyTop)
    ctx.stroke()
    
    // 右上
    ctx.beginPath()
    ctx.moveTo(bodyLeft + bodyWidth - boxCornerSize, bodyTop)
    ctx.lineTo(bodyLeft + bodyWidth, bodyTop)
    ctx.lineTo(bodyLeft + bodyWidth, bodyTop + boxCornerSize)
    ctx.stroke()
    
    // 左下
    ctx.beginPath()
    ctx.moveTo(bodyLeft, bodyTop + bodyHeight - boxCornerSize)
    ctx.lineTo(bodyLeft, bodyTop + bodyHeight)
    ctx.lineTo(bodyLeft + boxCornerSize, bodyTop + bodyHeight)
    ctx.stroke()
    
    // 右下
    ctx.beginPath()
    ctx.moveTo(bodyLeft + bodyWidth - boxCornerSize, bodyTop + bodyHeight)
    ctx.lineTo(bodyLeft + bodyWidth, bodyTop + bodyHeight)
    ctx.lineTo(bodyLeft + bodyWidth, bodyTop + bodyHeight - boxCornerSize)
    ctx.stroke()
  }
  
  drawInfoSection(ctx, bodyLeft, bodyWidth, infoY, data) {
    // 暗记
    if (data.secretMark) {
      ctx.setFillStyle('#6B5540')
      ctx.setFontSize(9)
      ctx.setTextAlign('left')
      ctx.setTextBaseline('middle')
      ctx.fillText('暗记: ' + data.secretMark, bodyLeft + 5, infoY)
    }
    
    // 编号
    if (data.billNumber) {
      ctx.setFillStyle('#6B5540')
      ctx.setFontSize(9)
      ctx.setTextAlign('left')
      ctx.setTextBaseline('middle')
      ctx.fillText('编号: ' + data.billNumber, bodyLeft + 5, infoY + 12)
    }
    
    // 防伪说明
    const noticeY = infoY + 28
    const noticeHeight = 20
    
    // 防伪说明背景
    ctx.setFillStyle('rgba(196, 30, 58, 0.1)')
    ctx.fillRect(bodyLeft, noticeY - 8, bodyWidth, noticeHeight)
    
    // 防伪说明边框
    ctx.setStrokeStyle('rgba(196, 30, 58, 0.2)')
    ctx.setLineWidth(0.5)
    ctx.strokeRect(bodyLeft, noticeY - 8, bodyWidth, noticeHeight)
    
    // 防伪说明文字
    ctx.setFillStyle('#8B4513')
    ctx.setFontSize(8)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText('⚠ 谨防假票冒取 验明印鉴方可取款 ⚠', bodyLeft + bodyWidth / 2, noticeY + 2)
  }
}

module.exports = ContentRenderer
