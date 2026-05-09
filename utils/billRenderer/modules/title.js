// 标题渲染模块
// 负责绘制票号名称和装饰分隔线

class TitleRenderer {
  render(ctx, config) {
    const { width, ticketHouse } = config
    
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
    
    // 票号名称位置
    const nameY = topY + 45
    
    // 绘制票号名称
    this.drawTicketHouseName(ctx, centerLeft, centerWidth, nameY, ticketHouse)
    
    // 绘制装饰分隔线
    const dividerY = nameY + 25
    this.drawDivider(ctx, centerLeft, centerWidth, dividerY)
  }
  
  drawTicketHouseName(ctx, centerLeft, centerWidth, nameY, houseName) {
    const name = houseName || ['日', '升', '昌']
    
    ctx.setFillStyle('#2A1A10')
    ctx.setFontSize(34)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    
    // 绘制三个字，增加字间距
    const charSpacing = 40
    const centerX = centerLeft + centerWidth / 2
    
    ctx.fillText(name[2] || '昌', centerX - charSpacing, nameY)
    ctx.fillText(name[1] || '升', centerX, nameY)
    ctx.fillText(name[0] || '日', centerX + charSpacing, nameY)
  }
  
  drawDivider(ctx, centerLeft, centerWidth, dividerY) {
    ctx.setStrokeStyle('rgba(139, 69, 19, 0.4)')
    ctx.setLineWidth(1)
    
    const centerX = centerLeft + centerWidth / 2
    
    // 左侧线
    ctx.beginPath()
    ctx.moveTo(centerLeft + 20, dividerY)
    ctx.lineTo(centerX - 30, dividerY)
    ctx.stroke()
    
    // 右侧线
    ctx.beginPath()
    ctx.moveTo(centerX + 30, dividerY)
    ctx.lineTo(centerLeft + centerWidth - 20, dividerY)
    ctx.stroke()
    
    // 中间装饰符号
    ctx.setFillStyle('#8B4513')
    ctx.setFontSize(12)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText('◈', centerX, dividerY)
  }
}

module.exports = TitleRenderer
