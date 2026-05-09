// 印章合成工具
function composeSeal(ctx, sealData, x, y, width, height) {
  if (!sealData || !sealData.image) return
  
  // 绘制印章图片
  ctx.drawImage(sealData.image, x, y, width, height)
}

function composeMultipleSeals(ctx, seals, billWidth, billHeight) {
  // 防伪章位置（左上）
  if (seals.fangwei) {
    composeSeal(ctx, seals.fangwei, 50, 50, 80, 80)
  }
  
  // 落地章位置（右下）
  if (seals.luodi) {
    composeSeal(ctx, seals.luodi, billWidth - 130, billHeight - 130, 80, 80)
  }
  
  // 骑缝章位置（中间右侧）
  if (seals.qifeng) {
    composeSeal(ctx, seals.qifeng, billWidth - 90, billHeight / 2 - 40, 80, 80)
  }
  
  // 套字章位置（中上）
  if (seals.taozi) {
    composeSeal(ctx, seals.taozi, billWidth / 2 - 40, 100, 80, 80)
  }
  
  // 押款章位置（中下）
  if (seals.yakuan) {
    composeSeal(ctx, seals.yakuan, billWidth / 2 - 40, billHeight - 150, 80, 80)
  }
}

function createSealImage(text, style = {}) {
  // 生成文字印章的工具函数
  const {
    size = 100,
    color = '#CC0000',
    font = '楷体'
  } = style
  
  return {
    text,
    size,
    color,
    font
  }
}

module.exports = {
  composeSeal,
  composeMultipleSeals,
  createSealImage
}
