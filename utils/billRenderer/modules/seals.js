// 印章渲染模块
// 负责绘制各种印章

class SealsRenderer {
  render(ctx, config) {
    const { width, height, seals } = config
    
    if (!seals) return
    
    // 计算位置
    const outerPadding = 9
    const cardLeft = outerPadding + 9
    const cardTop = outerPadding + 9
    const cardWidth = width - (outerPadding + 9) * 2
    const cardHeight = height - (outerPadding + 9) * 2
    const sideWidth = 22
    const centerLeft = cardLeft + sideWidth
    const centerWidth = cardWidth - sideWidth * 2
    const sideRight = cardLeft + cardWidth - sideWidth
    
    // 底部印章区
    const sealY = cardTop + cardHeight - 120
    const sealSize = 42
    const sealSpacing = 10
    
    // 收集所有印章
    const sealList = []
    if (seals.taitou) sealList.push({ img: seals.taitou, label: '抬头章', round: false })
    if (seals.yashu) sealList.push({ img: seals.yashu, label: '押数章', round: false })
    if (seals.luodi) sealList.push({ img: seals.luodi, label: '落地章', round: true })
    if (seals.fangwei) sealList.push({ img: seals.fangwei, label: '防伪章', round: false })
    
    // 计算印章起始位置（居中）
    const totalSealsWidth = sealList.length * sealSize + (sealList.length - 1) * sealSpacing
    let sealX = centerLeft + (centerWidth - totalSealsWidth) / 2
    
    // 绘制每个印章
    for (let i = 0; i < sealList.length; i++) {
      const seal = sealList[i]
      
      // 绘制印章
      this.drawSeal(ctx, seal.img, sealX, sealY, sealSize, sealSize, seal.round)
      
      // 绘制印章标签
      ctx.setFillStyle('#8B4513')
      ctx.setFontSize(8)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('top')
      ctx.fillText(seal.label, sealX + sealSize / 2, sealY + sealSize + 5)
      
      sealX += sealSize + sealSpacing
    }
    
    // 骑缝章（右侧）
    if (seals.qifeng) {
      const qifengX = sideRight - 10
      const qifengY = cardTop + cardHeight / 2 - 65
      const qifengWidth = 32
      const qifengHeight = 65
      
      this.drawSeal(ctx, seals.qifeng, qifengX, qifengY, qifengWidth, qifengHeight, false)
    }
  }
  
  drawSeal(ctx, img, x, y, w, h, isRound) {
    if (!img) return
    
    try {
      // 绘制印章底色
      ctx.setFillStyle('rgba(196, 30, 58, 0.1)')
      if (isRound) {
        ctx.beginPath()
        ctx.arc(x + w/2, y + h/2, w/2, 0, 2 * Math.PI)
        ctx.fill()
      } else {
        ctx.fillRect(x, y, w, h)
      }
      
      // 绘制印章图片
      ctx.drawImage(img, x, y, w, h)
      
      // 添加磨损效果
      ctx.setFillStyle('rgba(255, 255, 255, 0.25)')
      for (let i = 0; i < 3; i++) {
        const px = x + Math.random() * w
        const py = y + Math.random() * h
        ctx.beginPath()
        ctx.arc(px, py, Math.random() * 1.2, 0, 2 * Math.PI)
        ctx.fill()
      }
    } catch (error) {
      console.error('绘制印章失败:', error)
    }
  }
}

module.exports = SealsRenderer
