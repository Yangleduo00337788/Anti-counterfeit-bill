// 票据渲染辅助函数
// 提供简化的渲染接口供页面调用

const BillRenderer = require('./index.js')

/**
 * 渲染票据到Canvas
 * @param {Object} pageContext - 页面上下文(this)
 * @param {String} canvasId - Canvas ID
 * @param {Function} callback - 完成回调
 */
async function renderBillToCanvas(pageContext, canvasId, callback) {
  const ctx = wx.createCanvasContext(canvasId)
  const renderer = new BillRenderer()
  
  // 从页面数据中提取票据数据
  const billData = {
    paperType: pageContext.data.design.paperType,
    borderType: pageContext.data.design.patternType,
    customBorder: pageContext.data.design.customBorder,
    ticketHouse: pageContext.data.ticketHouseName,
    bannerText: pageContext.data.design.bannerText,
    mainText: pageContext.data.design.mainText,
    amount: pageContext.data.design.amount,
    amountDisplay: pageContext.data.design.amountDisplay,
    task: pageContext.data.task,
    seals: pageContext.data.design.seals,
    signature: pageContext.data.design.signature,
    secretMark: pageContext.data.design.secretMark,
    billNumber: pageContext.data.design.billNumber
  }
  
  // 渲染票据
  try {
    await renderer.render(ctx, billData, {
      width: 375,
      height: 600
    })
    
    if (callback) callback()
  } catch (error) {
    console.error('渲染票据失败:', error)
    if (callback) callback(error)
  }
}

/**
 * 渲染高清票据（用于最终导出）
 * @param {Object} pageContext - 页面上下文
 * @param {String} canvasId - Canvas ID
 * @param {Function} callback - 完成回调
 */
async function renderBillToCanvasHD(pageContext, canvasId, callback) {
  const ctx = wx.createCanvasContext(canvasId)
  const renderer = new BillRenderer()
  
  const billData = {
    paperType: pageContext.data.design.paperType,
    borderType: pageContext.data.design.patternType,
    customBorder: pageContext.data.design.customBorder,
    ticketHouse: pageContext.data.ticketHouseName,
    bannerText: pageContext.data.design.bannerText,
    mainText: pageContext.data.design.mainText,
    amount: pageContext.data.design.amount,
    amountDisplay: pageContext.data.design.amountDisplay,
    task: pageContext.data.task,
    seals: pageContext.data.design.seals,
    signature: pageContext.data.design.signature,
    secretMark: pageContext.data.design.secretMark,
    billNumber: pageContext.data.design.billNumber
  }
  
  try {
    await renderer.render(ctx, billData, {
      width: 750,  // 高清尺寸
      height: 1200
    })
    
    if (callback) callback()
  } catch (error) {
    console.error('渲染高清票据失败:', error)
    if (callback) callback(error)
  }
}

module.exports = {
  renderBillToCanvas,
  renderBillToCanvasHD
}
