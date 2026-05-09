// 票据渲染器主入口
// 模块化的票据渲染系统

const BackgroundRenderer = require('./modules/background.js')
const BorderRenderer = require('./modules/border.js')
const HeaderRenderer = require('./modules/header.js')
const TitleRenderer = require('./modules/title.js')
const ContentRenderer = require('./modules/content.js')
const SealsRenderer = require('./modules/seals.js')
const FooterRenderer = require('./modules/footer.js')

class BillRenderer {
  constructor() {
    this.modules = {
      background: new BackgroundRenderer(),
      border: new BorderRenderer(),
      header: new HeaderRenderer(),
      title: new TitleRenderer(),
      content: new ContentRenderer(),
      seals: new SealsRenderer(),
      footer: new FooterRenderer()
    }
  }
  
  /**
   * 渲染完整票据
   * @param {CanvasContext} ctx - Canvas上下文
   * @param {Object} billData - 票据数据
   * @param {Object} options - 渲染选项
   * @returns {Promise}
   */
  async render(ctx, billData, options = {}) {
    const config = {
      width: options.width || 375,
      height: options.height || 600,
      ...billData
    }
    
    // 按顺序渲染各个模块
    const renderOrder = [
      'background',
      'border',
      'header',
      'title',
      'content',
      'seals',
      'footer'
    ]
    
    for (const moduleName of renderOrder) {
      const module = this.modules[moduleName]
      if (module && typeof module.render === 'function') {
        try {
          await module.render(ctx, config)
        } catch (error) {
          console.error(`渲染模块 ${moduleName} 失败:`, error)
        }
      }
    }
    
    return new Promise((resolve) => {
      ctx.draw(false, resolve)
    })
  }
  
  /**
   * 渲染单个模块（用于预览）
   * @param {String} moduleName - 模块名称
   * @param {CanvasContext} ctx - Canvas上下文
   * @param {Object} config - 配置
   */
  async renderModule(moduleName, ctx, config) {
    const module = this.modules[moduleName]
    if (module && typeof module.render === 'function') {
      await module.render(ctx, config)
      return new Promise((resolve) => {
        ctx.draw(true, resolve)
      })
    }
  }
}

module.exports = BillRenderer
