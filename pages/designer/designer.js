const app = getApp()
const dateEncode = require('../../utils/dateEncode.js')
const amountEncode = require('../../utils/amountEncode.js')
const BillRenderer = require('../../utils/billRenderer/index.js')
const { getTemplate, getRecommendedTemplate } = require('../../utils/billTemplates.js')

const BASE_CANVAS_WIDTH = 375
const BASE_CANVAS_HEIGHT = 600  // 恢复原始高度
const PREVIEW_CANVAS_SCALE = 1
const OUTPUT_CANVAS_SCALE = 3

Page({
  data: {
    currentTab: 0,
    tabs: [
      { id: 0, name: '模板' },
      { id: 1, name: '票样' },
      { id: 2, name: '票面' },
      { id: 3, name: '内容' },
      { id: 4, name: '印章' }
    ],

    // 预览相关
    showPreview: false,
    previewImage: '',
    
    // 滚动相关
    scrolling: false,
    scrollTimer: null,

    // Canvas 尺寸（预览与导出统一）
    previewCanvasWidth: BASE_CANVAS_WIDTH * PREVIEW_CANVAS_SCALE,
    previewCanvasHeight: BASE_CANVAS_HEIGHT * PREVIEW_CANVAS_SCALE,
    previewCanvasCssWidth: BASE_CANVAS_WIDTH,
    previewCanvasCssHeight: BASE_CANVAS_HEIGHT,
    previewCanvasScale: PREVIEW_CANVAS_SCALE,
    outputCanvasWidth: BASE_CANVAS_WIDTH * OUTPUT_CANVAS_SCALE,
    outputCanvasHeight: BASE_CANVAS_HEIGHT * OUTPUT_CANVAS_SCALE,
    outputCanvasScale: OUTPUT_CANVAS_SCALE,
    
    // 显示模板选择器
    showTemplates: false,
    
    // 票据样式选项
    frameOptions: [
      { id: 'classic', name: '经典卷轴' },
      { id: 'wanzi', name: '万字纹框' },
      { id: 'juancao', name: '卷草纹框' },
      { id: 'simple', name: '素雅简约' }
    ],
    
    // 边框纹样
    patternOptions: [
      { id: 'wanzi', name: '万字纹' },
      { id: 'juancao', name: '卷草纹' },
      { id: 'leiwen', name: '雷纹' },
      { id: 'none', name: '素雅边框' }
    ],
    
    // 纸张底纹
    paperOptions: [
      { id: 'aged', name: '古旧宣纸' },
      { id: 'yellow', name: '黄麻纸' },
      { id: 'white', name: '白宣纸' },
      { id: 'red', name: '朱砂纸' }
    ],
    
    ticketHouses: ['日升昌', '百川通', '协同庆', '大德通', '蔚泰厚', '蔚丰厚'],
    ticketHouseName: ['日', '升', '昌'],
    
    // 防伪编码系统
    // 天干地支纪年
    tianGan: ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    diZhi: ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'],
    
    // 月份防伪诗："謹防假票冒取，勿忘細視書章"（12字对应12个月）
    monthSecretCode: ['謹', '防', '假', '票', '冒', '取', '勿', '忘', '細', '視', '書', '章'],
    
    // 日期防伪诗："堪笑世情薄，天道最公平，昧心圖自利，陰謀害他人，善惡終有報，到頭必分明"（30字对应30天）
    daySecretCode: ['堪', '笑', '世', '情', '薄', '天', '道', '最', '公', '平', '昧', '心', '圖', '自', '利', '陰', '謀', '害', '他', '人', '善', '惡', '終', '有', '報', '到', '頭', '必', '分', '明'],
    
    // 金额暗码系统1："趙氏連城壁，由來天下傳"（对应0-9）
    amountCode1: ['趙', '氏', '連', '城', '壁', '由', '來', '天', '下', '傳'],
    
    // 金额暗码系统2："生客多察看，斟酌而後行"（对应0-9）
    amountCode2: ['生', '客', '多', '察', '看', '斟', '酌', '而', '後', '行'],
    
    // 数字单位暗码："萬千百兩"用"國寶流通"代替
    unitCode: {
      '万': '國',
      '千': '寶',
      '百': '流',
      '两': '通'
    },
    
    // 日期选项（用于用户选择）
    yearOptions: [],  // 动态生成天干地支年份
    monthOptions: ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'],
    dayOptions: ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'],
    
    // 当前选择的防伪编码
    selectedYearCode: '',
    selectedMonthCode: '',
    selectedDayCode: '',
    selectedAmountCode: '',
    useAmountCode1: true,  // 默认使用第一套金额暗码
    
    // 印章相关
    currentSealType: 'taitou', // 改为抬头章
    currentSealIndex: 0, // 当前印章索引
    brushSize: 4,
    brushColor: '#C41E3A',
    sealColors: ['#C41E3A', '#8B0000', '#B22222', '#DC143C', '#800000'],
    showPredefined: false,
    
    // 印章类型定义（5种核心防伪印章）
    sealTypes: [
      { 
        id: 'taitou', 
        name: '抬头章', 
        desc: '加盖于票据开头，多为票号名称或标识，用于表明票据出具主体，起标识与初步防伪作用。常见菱形、方形等形制，印文多为票号字号如"日昇昌记"。',
        shape: 'square'
      },
      { 
        id: 'yashu', 
        name: '押数章', 
        desc: '专门盖在票据金额、款项数额等关键数字处，防止数字被篡改。部分会搭配密押制度，印文常为复杂图案或特殊文字，增加伪造难度。',
        shape: 'square'
      },
      { 
        id: 'luodi', 
        name: '落地章', 
        desc: '在票据兑付地（分号）核验无误后加盖，作为款项已核对、准备支付的确认标识，是票据生效的重要凭证。多为分号专属印章，便于责任追溯。',
        shape: 'round'
      },
      { 
        id: 'qifeng', 
        name: '骑缝章', 
        desc: '加盖在票据的骑缝处，若票据一式多联，各联对齐后盖章，使各联印章完整相连，防止票据被换页、伪造，保证票据各联的一致性与完整性。',
        shape: 'round'
      },
      { 
        id: 'fangwei', 
        name: '防伪章', 
        desc: '专门用于防伪的印章，雕刻工艺复杂，如套印、微雕暗记、特殊印泥等。部分印章有细如发丝的锯齿纹或微型暗记文字，需特制工具核验。',
        shape: 'square'
      }
    ],
    
    // DIY边框弹窗
    showDiyModal: false,
    diyBrushSize: 3,
    diyBrushColor: '#8B4513',
    
    // 自定义印章弹窗
    showCustomSealModal: false,
    customSealBrushSize: 4,
    customSealBrushColor: '#C41E3A',
    
    // 印章预设样式
    sealPresets: {
      taitou: [
        { id: 'taitou_1', name: '日升昌记', text: '日升昌记', shape: 'square' },
        { id: 'taitou_2', name: '百川通记', text: '百川通记', shape: 'square' },
        { id: 'taitou_3', name: '协同庆记', text: '协同庆记', shape: 'square' },
        { id: 'taitou_4', name: '大德通记', text: '大德通记', shape: 'square' },
        { id: 'taitou_5', name: '蔚泰厚记', text: '蔚泰厚记', shape: 'square' }
      ],
      yashu: [
        { id: 'yashu_1', name: '押数壹', text: '壹', shape: 'square' },
        { id: 'yashu_2', name: '押数贰', text: '贰', shape: 'square' },
        { id: 'yashu_3', name: '押数叁', text: '叁', shape: 'square' },
        { id: 'yashu_4', name: '押数肆', text: '肆', shape: 'square' },
        { id: 'yashu_5', name: '押数伍', text: '伍', shape: 'square' }
      ],
      luodi: [
        { id: 'luodi_1', name: '落地章', text: '落地', shape: 'round' },
        { id: 'luodi_2', name: '验讫章', text: '验讫', shape: 'round' },
        { id: 'luodi_3', name: '核准章', text: '核准', shape: 'round' },
        { id: 'luodi_4', name: '兑付章', text: '兑付', shape: 'round' },
        { id: 'luodi_5', name: '收讫章', text: '收讫', shape: 'round' }
      ],
      qifeng: [
        { id: 'qifeng_1', name: '骑缝章', text: '骑缝', shape: 'round' },
        { id: 'qifeng_2', name: '连印章', text: '连印', shape: 'round' },
        { id: 'qifeng_3', name: '防伪章', text: '防伪', shape: 'round' },
        { id: 'qifeng_4', name: '联章', text: '联章', shape: 'round' },
        { id: 'qifeng_5', name: '印鉴章', text: '印鉴', shape: 'round' }
      ],
      fangwei: [
        { id: 'fangwei_1', name: '防伪印', text: '防伪', shape: 'square' },
        { id: 'fangwei_2', name: '暗记印', text: '暗记', shape: 'square' },
        { id: 'fangwei_3', name: '密押印', text: '密押', shape: 'square' },
        { id: 'fangwei_4', name: '验证印', text: '验证', shape: 'square' },
        { id: 'fangwei_5', name: '真品印', text: '真品', shape: 'square' }
      ]
    },
    
    currentSealPresets: [],
    selectedPresetSeal: '',
    
    // 任务数据
    task: {},
    
    // 设计数据
    design: {
      frameType: 'classic',
      patternType: 'wanzi',
      paperType: 'aged',
      ticketHouseIndex: 0,
      bannerText: '汇通天下',
      mainText: '凭票回付',
      billType: '汇兑',
      ticketType: '汇票',
      billSize: 'standard',
      billStyle: 'classic',
      eraIndex: 0,
      agingLevel: 5,
      colorScheme: 'classic',
      receiver: '',
      payer: '',
      amount: 500,
      amountDisplay: '',
      date: '',
      dateDisplay: '',
      remark: '',
      yearIndex: 5,
      monthIndex: 0,
      dayIndex: 0,
      secretMark: '',
      signature: '',
      billNumber: '',
      seals: {
        taitou: null,
        yashu: null,
        luodi: null,
        qifeng: null,
        fangwei: null
      }
    },
    
    // 年代选项
    eraNames: ['清代', '民国', '近代'],
    eraYears: ['1644-1912', '1912-1949', '1949-1990'],
    
    // 绘制状态
    isDrawing: false,
    lastX: 0,
    lastY: 0
  },

  observers: {
    // 移除自动预览渲染，改为手动预览
  },

  onLoad() {
    this.syncCanvasMetrics(false)
    this.generateYearOptions()
    this.initializeDesign()
    
    // 初始化印章预设
    const defaultPresets = this.data.sealPresets[this.data.currentSealType] || []
    this.setData({
      currentSealPresets: defaultPresets
    })
  },
  
  onReady() {
    // init canvas after layout
    this.initDiyBorderCanvas()
    this.syncCanvasMetrics(true)
  },

  getCanvasMetrics() {
    if (this.canvasMetrics) {
      return this.canvasMetrics
    }
    const previewScale = PREVIEW_CANVAS_SCALE
    const outputScale = OUTPUT_CANVAS_SCALE
    return {
      previewScale,
      outputScale,
      previewWidth: Math.round(BASE_CANVAS_WIDTH * previewScale),
      previewHeight: Math.round(BASE_CANVAS_HEIGHT * previewScale),
      outputWidth: Math.round(BASE_CANVAS_WIDTH * outputScale),
      outputHeight: Math.round(BASE_CANVAS_HEIGHT * outputScale)
    }
  },

  syncCanvasMetrics(forceMeasure = false) {
    const fallbackMetrics = {
      previewScale: 1,  // 固定为1，不使用scale
      outputScale: OUTPUT_CANVAS_SCALE,
      previewWidth: BASE_CANVAS_WIDTH,  // 直接使用基础尺寸
      previewHeight: BASE_CANVAS_HEIGHT,
      previewCssWidth: BASE_CANVAS_WIDTH,
      previewCssHeight: BASE_CANVAS_HEIGHT,
      outputWidth: Math.round(BASE_CANVAS_WIDTH * OUTPUT_CANVAS_SCALE),
      outputHeight: Math.round(BASE_CANVAS_HEIGHT * OUTPUT_CANVAS_SCALE)
    }

    const applyMetrics = (metrics) => {
      this.canvasMetrics = metrics
      this.setData({
        previewCanvasScale: metrics.previewScale,
        outputCanvasScale: metrics.outputScale,
        previewCanvasWidth: metrics.previewWidth,
        previewCanvasHeight: metrics.previewHeight,
        previewCanvasCssWidth: metrics.previewCssWidth || metrics.previewWidth,
        previewCanvasCssHeight: metrics.previewCssHeight || metrics.previewHeight,
        outputCanvasWidth: metrics.outputWidth,
        outputCanvasHeight: metrics.outputHeight
      }, () => {
        // 移除自动预览渲染
      })
    }

    // 始终使用fallbackMetrics，不进行动态测量
    applyMetrics(fallbackMetrics)
  },

  // 移除自动预览渲染相关方法，改为手动预览

  getRenderSeed(width, height, design, task) {
    const seedPayload = {
      w: width,
      h: height,
      design,
      codes: {
        year: this.data.selectedYearCode,
        month: this.data.selectedMonthCode,
        day: this.data.selectedDayCode,
        amount: this.data.selectedAmountCode
      },
      task: {
        type: task && task.type ? task.type : '',
        name: task && task.name ? task.name : '',
        id: task && (task.id || task.taskId) ? (task.id || task.taskId) : ''
      }
    }
    return this.hashString(JSON.stringify(seedPayload))
  },

  hashString(str) {
    let hash = 5381
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) + str.charCodeAt(i)
      hash = hash & 0xffffffff
    }
    return Math.abs(hash)
  },
  
  // 生成天干地支年份选项（从1900年开始，生成60年）
  generateYearOptions() {
    const startYear = 1900  // 庚子年
    const yearOptions = []
    
    for (let i = 0; i < 60; i++) {
      const tianGanIndex = (i + 6) % 10  // 1900年是庚（索引6）
      const diZhiIndex = i % 12  // 1900年是子（索引0）
      const year = startYear + i
      const ganZhi = this.data.tianGan[tianGanIndex] + this.data.diZhi[diZhiIndex]
      yearOptions.push({
        year: year,
        ganZhi: ganZhi,
        display: `${ganZhi}年 (${year})`
      })
    }
    
    this.setData({ yearOptions })
  },
  
  // 阻止触摸移动事件（防止绘制时页面滚动）
  preventTouchMove(e) {
    // 阻止默认的滚动行为
    return false
  },

  initializeDesign() {
    const task = app.globalData.currentTask || {}
    const amount = task.amount || 500
    const amountDisplay = this.convertToChineseAmount(amount)
    
    // 根据业务类型设置不同的票据模板
    const templateConfig = this.getTemplateByTaskType(task.type)
    
    // 默认选择第10个年份（1910年左右）
    const defaultYearIndex = 10
    const defaultMonthIndex = 0
    const defaultDayIndex = 0
    
    this.setData({
      task,
      'design.amount': amount,
      'design.amountDisplay': amountDisplay,
      'design.yearIndex': defaultYearIndex,
      'design.monthIndex': defaultMonthIndex,
      'design.dayIndex': defaultDayIndex,
      'design.bannerText': templateConfig.bannerText,
      'design.mainText': templateConfig.mainText,
      'design.paperType': templateConfig.paperType,
      'design.patternType': templateConfig.patternType,
      ticketHouseName: this.data.ticketHouses[0].split('')
    })
    
    // 生成防伪编码
    this.updateSecretCodes()
    
    console.log('设计器初始化完成:', this.data.design)
    console.log('防伪编码:', {
      year: this.data.selectedYearCode,
      month: this.data.selectedMonthCode,
      day: this.data.selectedDayCode,
      amount: this.data.selectedAmountCode
    })
  },
  
  // 根据业务类型获取票据模板配置
  getTemplateByTaskType(type) {
    const templates = {
      '汇兑': {
        bannerText: '汇通天下',
        paperType: 'aged',
        patternType: 'wanzi',
        mainText: '凭票回付'
      },
      '货运单': {
        bannerText: '货通四海',
        paperType: 'yellow',
        patternType: 'juancao',
        mainText: '货物凭单'
      },
      '商业书信': {
        bannerText: '信义为本',
        paperType: 'white',
        patternType: 'none',
        mainText: '商业往来'
      },
      '存款': {
        bannerText: '诚信经商',
        paperType: 'aged',
        patternType: 'wanzi',
        mainText: '存款凭证'
      },
      '放贷': {
        bannerText: '信义为本',
        paperType: 'red',
        patternType: 'leiwen',
        mainText: '借款凭据'
      },
      '取款': {
        bannerText: '汇通天下',
        paperType: 'white',
        patternType: 'wanzi',
        mainText: '取款凭证'
      }
    }
    
    return templates[type] || templates['汇兑']
  },
  
  // ========== 防伪编码生成方法 ==========
  
  // 生成年份防伪编码
  generateYearCode(yearIndex) {
    if (yearIndex >= 0 && yearIndex < this.data.yearOptions.length) {
      const yearOption = this.data.yearOptions[yearIndex]
      return yearOption.ganZhi
    }
    return ''
  },
  
  // 生成月份防伪编码
  generateMonthCode(monthIndex) {
    if (monthIndex >= 0 && monthIndex < 12) {
      return this.data.monthSecretCode[monthIndex]
    }
    return ''
  },
  
  // 生成日期防伪编码
  generateDayCode(dayIndex) {
    if (dayIndex >= 0 && dayIndex < 30) {
      return this.data.daySecretCode[dayIndex]
    }
    return ''
  },
  
  // 生成金额防伪编码
  generateAmountCode(amount) {
    const codeSet = this.data.useAmountCode1 ? this.data.amountCode1 : this.data.amountCode2
    const amountStr = amount.toString()
    let code = ''
    
    for (let i = 0; i < amountStr.length; i++) {
      const digit = parseInt(amountStr[i])
      code += codeSet[digit]
    }
    
    // 添加单位编码
    if (amount >= 10000) {
      code += this.data.unitCode['万']
    } else if (amount >= 1000) {
      code += this.data.unitCode['千']
    } else if (amount >= 100) {
      code += this.data.unitCode['百']
    }
    code += this.data.unitCode['两']
    
    return code
  },
  
  // 更新所有防伪编码
  updateSecretCodes() {
    const yearCode = this.generateYearCode(this.data.design.yearIndex)
    const monthCode = this.generateMonthCode(this.data.design.monthIndex)
    const dayCode = this.generateDayCode(this.data.design.dayIndex)
    const amountCode = this.generateAmountCode(this.data.design.amount)
    
    this.setData({
      selectedYearCode: yearCode,
      selectedMonthCode: monthCode,
      selectedDayCode: dayCode,
      selectedAmountCode: amountCode
    })
  },
  
  // 金额转大写
  convertToChineseAmount(num) {
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
    const units = ['', '拾', '佰', '仟', '万']
    const str = num.toString()
    let result = ''
    
    for (let i = 0; i < str.length; i++) {
      const digit = parseInt(str[i])
      const unit = units[str.length - 1 - i]
      if (digit !== 0) {
        result += digits[digit] + unit
      } else if (result && !result.endsWith('零')) {
        result += '零'
      }
    }
    
    return result.replace(/零+$/, '') + '两纹银'
  },

  switchTab(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ currentTab: id })
  },
  
  // ========== 模板相关方法 ==========
  
  // 显示模板选择器
  showTemplateSelector() {
    this.setData({ showTemplates: true })
  },
  
  // 关闭模板选择器
  closeTemplateSelector() {
    this.setData({ showTemplates: false })
  },
  
  // 应用模板
  applyTemplate(e) {
    const templateId = e.currentTarget.dataset.id
    const template = getTemplate(templateId)
    
    if (!template) {
      wx.showToast({ title: '模板不存在', icon: 'none' })
      return
    }
    
    // 应用模板配置
    this.setData({
      'design.paperType': template.config.paperType,
      'design.patternType': template.config.borderType,
      'design.bannerText': template.config.bannerText,
      'design.mainText': template.config.mainText,
      showTemplates: false
    })
    
    wx.showToast({
      title: `已应用${template.name}`,
      icon: 'success',
      duration: 1500
    })
    
    console.log('应用模板:', template.name, template.config)
  },

  selectFrame(e) {
    this.setData({ 'design.frameType': e.currentTarget.dataset.id })
  },

  selectPattern(e) {
    const id = e.currentTarget.dataset.id
    console.log('选择边框纹样:', id)
    this.setData({ 'design.patternType': id })
  },
  
  // 打开DIY边框弹窗
  openDiyBorderModal() {
    this.setData({ 
      showDiyModal: true,
      'design.patternType': 'diy'
    })
    setTimeout(() => this.initDiyBorderCanvas(), 100)
  },
  
  closeDiyModal() {
    this.setData({ showDiyModal: false })
  },

  // ========== 自定义印章弹窗 ==========
  openCustomSealModal() {
    this.setData({ showCustomSealModal: true })
    setTimeout(() => this.initCustomSealCanvas(), 100)
  },
  
  closeCustomSealModal() {
    this.setData({ showCustomSealModal: false })
  },
  
  initCustomSealCanvas() {
    this.customSealCtx = wx.createCanvasContext('customSealCanvas', this)
    
    // 画布尺寸 400rpx = 200px
    const canvasSize = 200
    
    // 清空画布并设置白色背景
    this.customSealCtx.clearRect(0, 0, canvasSize, canvasSize)
    this.customSealCtx.setFillStyle('#FFF')
    this.customSealCtx.fillRect(0, 0, canvasSize, canvasSize)
    
    // 绘制印章形状提示
    const currentSeal = this.data.sealTypes[this.data.currentSealIndex]
    const isSquare = currentSeal && currentSeal.shape === 'square'
    
    this.customSealCtx.setStrokeStyle('rgba(196, 30, 58, 0.2)')
    this.customSealCtx.setLineWidth(2)
    this.customSealCtx.setLineDash([5, 5])
    
    if (isSquare) {
      // 方形印章边框
      this.customSealCtx.strokeRect(30, 30, canvasSize - 60, canvasSize - 60)
    } else {
      // 圆形印章边框
      this.customSealCtx.beginPath()
      this.customSealCtx.arc(canvasSize / 2, canvasSize / 2, canvasSize / 2 - 30, 0, 2 * Math.PI)
      this.customSealCtx.stroke()
    }
    
    this.customSealCtx.setLineDash([])
    this.customSealCtx.draw()
  },
  
  onCustomSealTouchStart(e) {
    const touches = e.touches || e.changedTouches
    if (!touches || touches.length === 0) return
    
    const touch = touches[0]
    const x = touch.x
    const y = touch.y
    
    if (!this.customSealCtx) {
      this.customSealCtx = wx.createCanvasContext('customSealCanvas', this)
    }
    
    this.setData({
      isCustomSealDrawing: true,
      customSealLastX: x,
      customSealLastY: y
    })
    
    const brushSize = this.data.customSealBrushSize || 4
    const brushColor = this.data.customSealBrushColor || '#C41E3A'
    
    this.customSealCtx.beginPath()
    this.customSealCtx.arc(x, y, brushSize / 2, 0, 2 * Math.PI)
    this.customSealCtx.setFillStyle(brushColor)
    this.customSealCtx.fill()
    this.customSealCtx.draw(true)
  },
  
  onCustomSealTouchMove(e) {
    if (!this.data.isCustomSealDrawing) return
    
    const touches = e.touches || e.changedTouches
    if (!touches || touches.length === 0) return
    
    const touch = touches[0]
    const x = touch.x
    const y = touch.y
    const { customSealLastX, customSealLastY } = this.data
    const brushSize = this.data.customSealBrushSize || 4
    const brushColor = this.data.customSealBrushColor || '#C41E3A'
    
    if (this.customSealCtx) {
      this.customSealCtx.beginPath()
      this.customSealCtx.setStrokeStyle(brushColor)
      this.customSealCtx.setLineWidth(brushSize)
      this.customSealCtx.setLineCap('round')
      this.customSealCtx.setLineJoin('round')
      this.customSealCtx.moveTo(customSealLastX, customSealLastY)
      this.customSealCtx.lineTo(x, y)
      this.customSealCtx.stroke()
      this.customSealCtx.draw(true)
    }
    
    this.setData({
      customSealLastX: x,
      customSealLastY: y
    })
  },
  
  onCustomSealTouchEnd(e) {
    this.setData({ isCustomSealDrawing: false })
  },
  
  clearCustomSealCanvas() {
    this.initCustomSealCanvas()
  },
  
  onCustomSealBrushSizeChange(e) {
    this.setData({ customSealBrushSize: parseInt(e.detail.value) })
  },
  
  selectCustomSealColor(e) {
    const color = e.currentTarget.dataset.color
    this.setData({ customSealBrushColor: color })
  },
  
  saveCustomSealCanvas() {
    const currentType = this.data.currentSealType
    const currentSeal = this.data.sealTypes[this.data.currentSealIndex]
    
    // 提示用户输入印章文字
    wx.showModal({
      title: '自定义印章',
      content: '请输入印章文字（1-4个字）',
      editable: true,
      placeholderText: '如：晋商',
      success: (res) => {
        if (res.confirm && res.content) {
          const sealText = res.content.trim()
          if (sealText.length === 0 || sealText.length > 4) {
            wx.showToast({
              title: '请输入1-4个字',
              icon: 'none'
            })
            return
          }
          
          // 保存画布为图片
          wx.canvasToTempFilePath({
            canvasId: 'customSealCanvas',
            success: (imgRes) => {
              // 保存印章对象
              this.setData({
                [`design.seals.${currentType}`]: {
                  path: imgRes.tempFilePath,
                  text: sealText,
                  shape: currentSeal.shape || 'round'
                },
                showCustomSealModal: false
              })
              wx.showToast({
                title: '印章已保存',
                icon: 'success',
                duration: 1500
              })
            },
            fail: (error) => {
              console.error('保存印章失败:', error)
              wx.showToast({
                title: '保存失败',
                icon: 'none'
              })
            }
          }, this)
        }
      }
    })
  },

  selectPaper(e) {
    const id = e.currentTarget.dataset.id
    console.log('选择纸张:', id)
    this.setData({ 'design.paperType': id })
  },
  
  // ========== DIY边框绘制弹窗 ==========
  initDiyBorderCanvas() {
    this.diyBorderCtx = wx.createCanvasContext('diyBorderCanvas')
    
    // 获取系统信息来计算画布尺寸
    const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const screenWidth = systemInfo.windowWidth
    const canvasWidth = screenWidth - 40  // 减去padding
    const canvasHeight = canvasWidth * 1.33  // 保持4:3比例
    
    // 使用半透明背景，让用户看到画布范围
    this.diyBorderCtx.setFillStyle('rgba(253, 245, 230, 0.3)')
    this.diyBorderCtx.fillRect(0, 0, canvasWidth, canvasHeight)
    
    // 绘制内容区域提示（中间不可绘制区域）- 使用百分比
    const marginX = canvasWidth * 0.1
    const marginY = canvasHeight * 0.075
    this.diyBorderCtx.setStrokeStyle('rgba(139, 69, 19, 0.3)')
    this.diyBorderCtx.setLineDash([5, 5])
    this.diyBorderCtx.strokeRect(marginX, marginY, canvasWidth - marginX * 2, canvasHeight - marginY * 2)
    this.diyBorderCtx.setLineDash([])
    this.diyBorderCtx.draw()
    
    // 保存画布尺寸供触摸事件使用
    this.diyCanvasWidth = canvasWidth
    this.diyCanvasHeight = canvasHeight
    
    // 初始化绘制状态
    this.diyDrawing = false
    this.diyLastX = 0
    this.diyLastY = 0
  },
  
  onDiyBorderTouchStart(e) {
    const touches = e.touches || e.changedTouches
    if (!touches || touches.length === 0) return
    
    const touch = touches[0]
    const x = touch.x
    const y = touch.y
    
    console.log('DIY边框触摸开始:', x, y)
    
    // 检查是否在禁止绘制区域（中间内容区）
    if (this.isInForbiddenArea(x, y)) {
      wx.showToast({ title: '请在边框区域绘制', icon: 'none', duration: 1000 })
      this.diyDrawing = false
      return
    }
    
    this.diyLastX = x
    this.diyLastY = y
    this.diyDrawing = true
    
    // 绘制起始点
    if (this.diyBorderCtx) {
      this.diyBorderCtx.beginPath()
      this.diyBorderCtx.arc(x, y, this.data.diyBrushSize / 2, 0, 2 * Math.PI)
      this.diyBorderCtx.setFillStyle(this.data.diyBrushColor)
      this.diyBorderCtx.fill()
      this.diyBorderCtx.draw(true)
    }
  },
  
  onDiyBorderTouchMove(e) {
    if (!this.diyDrawing || !this.diyBorderCtx) return
    
    const touches = e.touches || e.changedTouches
    if (!touches || touches.length === 0) return
    
    const touch = touches[0]
    const x = touch.x
    const y = touch.y
    
    // 检查当前点是否在禁止区域
    if (this.isInForbiddenArea(x, y)) {
      // 停止绘制，不再继续
      this.diyDrawing = false
      return
    }
    
    // 检查从上一个点到当前点的线段是否会穿过禁区
    if (this.lineIntersectsForbiddenArea(this.diyLastX, this.diyLastY, x, y)) {
      // 线段会穿过禁区，停止绘制
      this.diyDrawing = false
      return
    }
    
    this.diyBorderCtx.beginPath()
    this.diyBorderCtx.setStrokeStyle(this.data.diyBrushColor)
    this.diyBorderCtx.setLineWidth(this.data.diyBrushSize)
    this.diyBorderCtx.setLineCap('round')
    this.diyBorderCtx.setLineJoin('round')
    this.diyBorderCtx.moveTo(this.diyLastX, this.diyLastY)
    this.diyBorderCtx.lineTo(x, y)
    this.diyBorderCtx.stroke()
    this.diyBorderCtx.draw(true)
    
    this.diyLastX = x
    this.diyLastY = y
  },
  
  onDiyBorderTouchEnd(e) {
    console.log('DIY边框触摸结束')
    this.diyDrawing = false
  },
  
  // 检查是否在禁止绘制区域（中间内容区）
  isInForbiddenArea(x, y) {
    const width = this.diyCanvasWidth || 300
    const height = this.diyCanvasHeight || 400
    const marginX = width * 0.1
    const marginY = height * 0.075
    // 如果在中间矩形区域内，则禁止绘制
    return x > marginX && x < (width - marginX) && y > marginY && y < (height - marginY)
  },
  
  // 检查线段是否穿过禁止区域
  lineIntersectsForbiddenArea(x1, y1, x2, y2) {
    const width = this.diyCanvasWidth || 300
    const height = this.diyCanvasHeight || 400
    const marginX = width * 0.1
    const marginY = height * 0.075
    
    // 禁区边界
    const left = marginX
    const right = width - marginX
    const top = marginY
    const bottom = height - marginY
    
    // 简单检测：如果线段两端点中有任何一个在禁区内，或者线段穿过禁区
    // 这里使用快速判断：线段的任何中间点是否在禁区内
    const steps = 10
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const x = x1 + (x2 - x1) * t
      const y = y1 + (y2 - y1) * t
      if (x > left && x < right && y > top && y < bottom) {
        return true
      }
    }
    return false
  },
  
  onDiyBrushSizeChange(e) {
    this.setData({ diyBrushSize: e.detail.value })
  },
  
  selectDiyColor(e) {
    this.setData({ diyBrushColor: e.currentTarget.dataset.color })
  },
  
  clearDiyBorder() {
    this.initDiyBorderCanvas()
  },
  
  saveDiyBorder() {
    wx.canvasToTempFilePath({
      canvasId: 'diyBorderCanvas',
      success: (res) => {
        this.setData({ 
          'design.customBorder': res.tempFilePath,
          showDiyModal: false
        })
        wx.showToast({ title: '边框已保存', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '保存失败', icon: 'none' })
      }
    })
  },

  selectTicketHouse(e) {
    const index = e.currentTarget.dataset.index
    const name = this.data.ticketHouses[index]
    this.setData({ 
      'design.ticketHouseIndex': index,
      ticketHouseName: name.split('')
    })
  },

  // 调整旧化程度
  onAgingChange(e) {
    const level = parseInt(e.detail.value)
    this.setData({ 'design.agingLevel': level })
  },

  onSecretMarkInput(e) {
    this.setData({ 'design.secretMark': e.detail.value })
  },

  onSignatureInput(e) {
    this.setData({ 'design.signature': e.detail.value })
  },

  onBillNumberInput(e) {
    this.setData({ 'design.billNumber': e.detail.value })
  },

  // 新增输入处理方法
  onBillTypeInput(e) {
    this.setData({ 'design.billType': e.detail.value })
  },

  onReceiverInput(e) {
    this.setData({ 'design.receiver': e.detail.value })
  },

  onPayerInput(e) {
    this.setData({ 'design.payer': e.detail.value })
  },

  onAmountInput(e) {
    const amount = parseInt(e.detail.value) || 0
    if (amount < 0) return
    if (amount > 100000) return
    const amountDisplay = this.convertToChineseAmount(amount)
    this.setData({
      'design.amount': amount,
      'design.amountDisplay': amountDisplay
    })
    this.updateSecretCodes()
  },

  onDateChange(e) {
    const date = e.detail.value
    const dateObj = new Date(date)
    const year = dateObj.getFullYear()
    const month = dateObj.getMonth() + 1
    const day = dateObj.getDate()
    
    const dateDisplay = `${year}年${month}月${day}日`
    
    this.setData({
      'design.date': date,
      'design.dateDisplay': dateDisplay
    })
    this.updateSecretCodes()
  },

  onRemarkInput(e) {
    this.setData({ 'design.remark': e.detail.value })
  },

  // 金额调整
  changeAmount(e) {
    const delta = parseInt(e.currentTarget.dataset.delta)
    let amount = (this.data.design.amount || 500) + delta
    if (amount < 100) amount = 100
    if (amount > 10000) amount = 10000
    const amountDisplay = this.convertToChineseAmount(amount)
    this.setData({
      'design.amount': amount,
      'design.amountDisplay': amountDisplay
    })
    // 更新金额防伪编码
    this.updateSecretCodes()
    console.log('金额调整:', amount, amountDisplay, '防伪码:', this.data.selectedAmountCode)
  },

  // 日期选择
  onYearChange(e) {
    const idx = parseInt(e.detail.value)
    this.setData({ 'design.yearIndex': idx })
    // 更新年份防伪编码
    this.updateSecretCodes()
    console.log('年份选择:', idx, this.data.yearOptions[idx], '防伪码:', this.data.selectedYearCode)
  },

  onMonthChange(e) {
    const idx = parseInt(e.detail.value)
    this.setData({ 'design.monthIndex': idx })
    // 更新月份防伪编码
    this.updateSecretCodes()
    console.log('月份选择:', idx, this.data.monthOptions[idx], '防伪码:', this.data.selectedMonthCode)
  },

  onDayChange(e) {
    const idx = parseInt(e.detail.value)
    this.setData({ 'design.dayIndex': idx })
    // 更新日期防伪编码
    this.updateSecretCodes()
    console.log('日期选择:', idx, this.data.dayOptions[idx], '防伪码:', this.data.selectedDayCode)
  },
  
  // 切换金额暗码系统
  toggleAmountCodeSystem() {
    this.setData({ useAmountCode1: !this.data.useAmountCode1 })
    this.updateSecretCodes()
    const systemName = this.data.useAmountCode1 ? '趙氏連城壁' : '生客多察看'
    wx.showToast({ title: `已切换至${systemName}`, icon: 'none', duration: 1500 })
  },

  // 横幅选择
  selectBanner(e) {
    const text = e.currentTarget.dataset.text
    console.log('选择横幅:', text)
    this.setData({ 'design.bannerText': text })
  },

  // ========== 印章绘制功能 ==========
  switchSealType(e) {
    const type = e.currentTarget.dataset.type
    const index = this.data.sealTypes.findIndex(s => s.id === type)
    const presets = this.data.sealPresets[type] || []
    
    this.setData({ 
      currentSealType: type,
      currentSealIndex: index >= 0 ? index : 0,
      currentSealPresets: presets,
      selectedPresetSeal: '' // 重置选中状态
    })
  },

  // 选择预设印章
  selectPresetSeal(e) {
    const sealId = e.currentTarget.dataset.id
    const currentType = this.data.currentSealType
    const presets = this.data.sealPresets[currentType] || []
    const selectedSeal = presets.find(seal => seal.id === sealId)
    
    if (!selectedSeal) return
    
    // 设置选中状态
    this.setData({
      selectedPresetSeal: sealId
    })
    
    // 生成预设印章图片
    this.generatePresetSeal(selectedSeal, currentType)
  },

  // 生成预设印章图片
  generatePresetSeal(sealData, sealType) {
    const ctx = wx.createCanvasContext('sealDrawCanvas', this)
    const size = 240
    const centerX = size / 2
    const centerY = size / 2
    
    // 清除画布
    ctx.clearRect(0, 0, size, size)
    ctx.setFillStyle('#FFF')
    ctx.fillRect(0, 0, size, size)
    
    // 绘制印章背景
    ctx.setFillStyle('#C41E3A')
    if (sealData.shape === 'round') {
      // 圆形印章
      ctx.beginPath()
      ctx.arc(centerX, centerY, 80, 0, 2 * Math.PI)
      ctx.fill()
      
      // 内圈
      ctx.setStrokeStyle('#8B0000')
      ctx.setLineWidth(4)
      ctx.beginPath()
      ctx.arc(centerX, centerY, 70, 0, 2 * Math.PI)
      ctx.stroke()
    } else {
      // 方形印章
      ctx.fillRect(centerX - 80, centerY - 80, 160, 160)
      
      // 边框
      ctx.setStrokeStyle('#8B0000')
      ctx.setLineWidth(4)
      ctx.strokeRect(centerX - 75, centerY - 75, 150, 150)
    }
    
    // 绘制文字
    ctx.setFillStyle('#FFF')
    ctx.setFontSize(sealData.text.length > 2 ? 24 : 32)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    
    if (sealData.text.length <= 2) {
      // 短文字居中显示
      ctx.fillText(sealData.text, centerX, centerY)
    } else {
      // 长文字竖向排列
      const chars = sealData.text.split('')
      const startY = centerY - (chars.length - 1) * 15
      chars.forEach((char, index) => {
        ctx.fillText(char, centerX, startY + index * 30)
      })
    }
    
    ctx.draw(false, () => {
      // 保存生成的印章，同时保存印章文字和形状信息
      wx.canvasToTempFilePath({
        canvasId: 'sealDrawCanvas',
        success: (res) => {
          this.setData({
            [`design.seals.${sealType}`]: {
              path: res.tempFilePath,
              text: sealData.text,
              shape: sealData.shape
            }
          })
          wx.showToast({
            title: '印章已选择',
            icon: 'success',
            duration: 1500
          })
        },
        fail: (error) => {
          console.error('生成预设印章失败:', error)
          wx.showToast({
            title: '印章生成失败',
            icon: 'none'
          })
        }
      }, this)
    })
  },

  // 清除印章画布
  usePredefinedSeal() {
    this.setData({ showPredefined: !this.data.showPredefined })
  },

  selectPredefinedSeal(e) {
      const id = e.currentTarget.dataset.id
      const seal = this.data.predefinedSeals.find(s => s.id === id)
      console.log('选择预设印章:', id, seal)

      if (!seal) return

      // 如果选择的是"自定义印"，打开自定义印章弹窗
      if (id === 'custom') {
        this.openCustomSealModal()
        this.setData({ showPredefined: false })
        return
      }

      // 其他预设印章的处理保持不变
      this.setData({ showPredefined: false })
    }
,

  confirmSeal() {
    const type = this.data.currentSealType
    
    wx.canvasToTempFilePath({
      canvasId: 'sealDrawCanvas',
      success: (res) => {
        this.setData({
          [`design.seals.${type}`]: res.tempFilePath
        })
        
        wx.showToast({ 
          title: '印章已保存', 
          icon: 'success' 
        })
      },
      fail: () => {
        wx.showToast({ 
          title: '保存失败', 
          icon: 'none' 
        })
      }
    })
  },

  previewBill() {
    console.log('=== Preview Bill Started ===')
    wx.showLoading({ title: '生成预览中...', mask: true })
    
    // 检查必要的数据
    if (!this.data.outputCanvasWidth || !this.data.outputCanvasHeight) {
      wx.hideLoading()
      wx.showToast({ title: '画布尺寸未初始化', icon: 'none' })
      return
    }
    
    console.log('Canvas dimensions:', {
      width: this.data.outputCanvasWidth,
      height: this.data.outputCanvasHeight,
      scale: this.data.outputCanvasScale
    })
    
    // 使用输出画布生成高清预览图
    this.renderBillToCanvas(() => {
      console.log('Bill rendered, starting image export...')
      
      wx.canvasToTempFilePath({
        x: 0,
        y: 0,
        width: this.data.outputCanvasWidth,
        height: this.data.outputCanvasHeight,
        destWidth: this.data.outputCanvasWidth,
        destHeight: this.data.outputCanvasHeight,
        canvasId: 'billOutputCanvas',
        fileType: 'png',
        quality: 1,
        success: (res) => {
          wx.hideLoading()
          console.log('Preview image generated successfully:', res.tempFilePath)
          
          // 在当前页面显示预览图片
          this.setData({
            showPreview: true,
            previewImage: res.tempFilePath
          })
        },
        fail: (error) => {
          wx.hideLoading()
          console.error('Preview generation failed:', error)
          wx.showToast({ 
            title: '预览生成失败: ' + (error.errMsg || '未知错误'), 
            icon: 'none',
            duration: 3000
          })
        }
      }, this)
    }, {
      canvasId: 'billOutputCanvas',
      width: this.data.outputCanvasWidth,
      height: this.data.outputCanvasHeight,
      scale: this.data.outputCanvasScale
    })
  },

  // 关闭预览
  closePreview() {
    this.setData({
      showPreview: false,
      previewImage: ''
    })
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 阻止点击预览模态框时关闭
  },

  // 保存预览图片到相册
  savePreviewToPhone() {
    wx.saveImageToPhotosAlbum({
      filePath: this.data.previewImage,
      success: () => {
        wx.showToast({ title: '保存成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '保存失败，请授权相册权限', icon: 'none' })
      }
    })
  },

  // 滚动事件处理
  onScroll(e) {
    // 显示滚动状态，隐藏按钮
    this.setData({ scrolling: true })
    
    // 清除之前的定时器
    if (this.data.scrollTimer) {
      clearTimeout(this.data.scrollTimer)
    }
    
    // 设置新的定时器，500ms后显示按钮
    const timer = setTimeout(() => {
      this.setData({ scrolling: false })
    }, 500)
    
    this.setData({ scrollTimer: timer })
  },

  // 滚动结束
  onScrollEnd() {
    // 立即显示按钮
    if (this.data.scrollTimer) {
      clearTimeout(this.data.scrollTimer)
    }
    this.setData({ 
      scrolling: false,
      scrollTimer: null
    })
  },

  generateBill() {
    const { design } = this.data
    
    if (!design.signature) {
      wx.showToast({ title: '请填写签名', icon: 'none' })
      return
    }
    
    if (!design.seals.main) {
      wx.showModal({
        title: '提示',
        content: '您还未绘制票号印章，是否继续？',
        success: (res) => {
          if (res.confirm) {
            this.doGenerateBill()
          }
        }
      })
      return
    }
    
    this.doGenerateBill()
  },

  doGenerateBill() {
    console.log('Start generating bill..')
    wx.showLoading({ title: 'Generating bill..', mask: true })
    wx.vibrateShort()

    const metrics = this.getCanvasMetrics()
    const outputScale = metrics.outputScale
    const outputWidth = metrics.outputWidth
    const outputHeight = metrics.outputHeight
    const doRender = () => {
      this.renderBillToCanvas(() => {
        console.log('Canvas render complete, exporting image..')
        wx.canvasToTempFilePath({
          x: 0,
          y: 0,
          width: outputWidth,
          height: outputHeight,
          destWidth: outputWidth,
          destHeight: outputHeight,
          canvasId: 'billOutputCanvas',
          fileType: 'png',
          quality: 1,
          success: (res) => {
            console.log('Image exported:', res.tempFilePath)
            const billImage = res.tempFilePath

            if (!app.globalData.userProgress.completedTasks) {
              app.globalData.userProgress.completedTasks = []
            }

            app.globalData.userProgress.completedTasks.push({
              task: this.data.task,
              design: this.data.design,
              image: billImage,
              timestamp: Date.now()
            })
            app.saveUserProgress()

            wx.hideLoading()
            wx.showToast({
              title: '票据生成成功！',
              icon: 'success',
              duration: 1500
            })

            setTimeout(() => {
              console.log('Navigate to success page with image:', billImage)
              // 跳转到预览页面，但标记为成功状态
              wx.redirectTo({
                url: `/pages/preview/preview?image=${encodeURIComponent(billImage)}&success=true`,
                success: () => {
                  console.log('Successfully navigated to success page')
                },
                fail: (error) => {
                  console.error('Failed to navigate to success page:', error)
                  // 如果跳转失败，显示成功提示并返回
                  wx.showModal({
                    title: '票据生成成功！',
                    content: '您的票据已保存',
                    showCancel: false,
                    confirmText: '确定',
                    success: () => {
                      wx.navigateBack({ delta: 1 })
                    }
                  })
                }
              })
            }, 1500)
          },
          fail: (err) => {
            console.error('Image export failed:', err)
            wx.hideLoading()
            wx.showToast({ title: 'Generate failed: ' + (err.errMsg || 'Unknown error'), icon: 'none', duration: 3000 })
          }
        })
      }, {
        canvasId: 'billOutputCanvas',
        width: BASE_CANVAS_WIDTH,
        height: BASE_CANVAS_HEIGHT,
        scale: outputScale,
        actualWidth: outputWidth,
        actualHeight: outputHeight
      })
    }

    if (
      this.data.outputCanvasWidth !== outputWidth ||
      this.data.outputCanvasHeight !== outputHeight ||
      this.data.outputCanvasScale !== outputScale
    ) {
      this.setData({
        outputCanvasWidth: outputWidth,
        outputCanvasHeight: outputHeight,
        outputCanvasScale: outputScale
      }, doRender)
    } else {
      doRender()
    }
  },

  renderBillToCanvas(callback, options = {}) {
      const canvasId = options.canvasId || 'billOutputCanvas'
      
      // 调试信息
      console.log('=== renderBillToCanvas Debug ===')
      console.log('canvasId:', canvasId)
      console.log('options:', options)
      
      const ctx = wx.createCanvasContext(canvasId)
      
      // 检查Canvas上下文
      console.log('Canvas context created:', !!ctx)
      
      if (ctx && typeof ctx.resetTransform === 'function') {
        ctx.resetTransform()
        console.log('resetTransform called')
      } else if (ctx && typeof ctx.setTransform === 'function') {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        console.log('setTransform called')
      } else {
        console.log('No transform reset available')
      }
      
      const { design } = this.data
      const task = this.data.task || {}
      const houseName = this.data.ticketHouseName || ['日', '升', '昌']

      // 获取scale参数，默认为1（预览）或3（导出）
      const scale = options.scale || 1
      let width = BASE_CANVAS_WIDTH
      let height = BASE_CANVAS_HEIGHT
      
      console.log('scale:', scale)
      console.log('width:', width)
      console.log('height:', height)
      console.log('BASE_CANVAS_WIDTH:', BASE_CANVAS_WIDTH)
      console.log('BASE_CANVAS_HEIGHT:', BASE_CANVAS_HEIGHT)
      console.log('Will apply ctx.scale?', scale > 1)
      
      const borderPalette = this.getBanknotePalette(design.patternType)
      const renderSeed = this.getRenderSeed(width, height, design, task)
      const originalRandom = Math.random
      Math.random = this.createSeededRandom(renderSeed)

      // 只对导出Canvas使用scale（scale > 1时）
      if (scale > 1) {
        ctx.scale(scale, scale)
      }

      // ========== 1. 绘制纸张底色 ==========
      const paperColors = {
        aged: '#F5E6D3',
        yellow: '#F0E68C',
        white: '#FFFAF0',
        red: '#FFE4E1'
      }
      ctx.setFillStyle(paperColors[design.paperType || 'aged'])
      ctx.fillRect(0, 0, width, height)

      // 留出安全边距，避免边缘元素被裁切导致视觉偏移
      const safeInsetX = 0
      const safeInsetY = 0
      const biasX = 0
      const biasY = 0
      if (safeInsetX > 0 || safeInsetY > 0 || biasX !== 0 || biasY !== 0) {
        ctx.translate(safeInsetX + biasX, safeInsetY + biasY)
        width -= safeInsetX * 2
        height -= safeInsetY * 2
      }

      // 整体缩小一点，留出更均匀的留白
      const contentScale = 1
      if (contentScale !== 1) {
        const centerX = width / 2
        const centerY = height / 2
        ctx.translate(centerX, centerY)
        ctx.scale(contentScale, contentScale)
        ctx.translate(-centerX, -centerY)
      }

      // ========== 2. 绘制纸张纹理效果 ==========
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

      // ========== 3. 绘制纸张折痕 ==========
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

      // ========== 3.5 水印与纸张旧化 ==========
      this.drawWatermark(ctx, width, height, houseName, borderPalette)
      this.drawEdgeWear(ctx, width, height, borderPalette)

      // ========== 4. 绘制票据安全边框（票据风格） ==========
      if (design.patternType === 'diy' && design.customBorder) {
        // DIY自定义边框
        ctx.drawImage(design.customBorder, 0, 0, width, height)
      } else {
        // 票据风格安全边框（细线+角花+防伪线）
        this.drawBanknoteBorder(ctx, width, height, borderPalette, design.patternType)
      }

      // ========== 5. 绘制内层票据卡片 ==========
      const borderInset = 30
      const cardLeft = borderInset
      const cardTop = borderInset
      const cardWidth = width - borderInset * 2
      const cardHeight = height - borderInset * 2

      // 内层双线边框（更轻薄，避免相框感）
      ctx.setStrokeStyle(borderPalette.main)
      ctx.setLineWidth(1.2)
      ctx.beginPath()
      this.drawRoundedRect(ctx, cardLeft, cardTop, cardWidth, cardHeight, 12)
      ctx.stroke()
      ctx.setStrokeStyle(borderPalette.accent)
      ctx.setLineWidth(0.6)
      ctx.beginPath()
      this.drawRoundedRect(ctx, cardLeft + 2, cardTop + 2, cardWidth - 4, cardHeight - 4, 10)
      ctx.stroke()

      // ========== 7. 绘制左右边栏 ==========
      const sideWidth = 20
      const sideInset = 6
      const sideLeft = cardLeft + sideInset
      const sideRight = cardLeft + cardWidth - sideWidth - sideInset
      const sideTop = cardTop + sideInset
      const sideHeight = cardHeight - sideInset * 2

      // 左边栏背景
      ctx.setFillStyle(borderPalette.soft)
      ctx.fillRect(sideLeft, sideTop, sideWidth, sideHeight)
      ctx.setStrokeStyle('rgba(0, 0, 0, 0.15)')
      ctx.setLineWidth(1)
      ctx.beginPath()
      ctx.moveTo(sideLeft + sideWidth, sideTop)
      ctx.lineTo(sideLeft + sideWidth, sideTop + sideHeight)
      ctx.stroke()

      // 右边栏背景
      ctx.setFillStyle(borderPalette.soft)
      ctx.fillRect(sideRight, sideTop, sideWidth, sideHeight)
      ctx.setStrokeStyle('rgba(0, 0, 0, 0.15)')
      ctx.setLineWidth(1)
      ctx.beginPath()
      ctx.moveTo(sideRight, sideTop)
      ctx.lineTo(sideRight, sideTop + sideHeight)
      ctx.stroke()

      // 左边栏文字（竖排）
      ctx.setFillStyle('#4A3520')
      ctx.setFontSize(11)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('middle')
      const leftText = ['〇', '认', '票', '不', '认', '人', '〇']
      const leftSpacing = 18
      const leftStartY = sideTop + sideHeight / 2 - (leftText.length - 1) * leftSpacing / 2
      for (let i = 0; i < leftText.length; i++) {
        ctx.fillText(leftText[i], sideLeft + sideWidth / 2, leftStartY + i * leftSpacing)
      }

      // 右边栏文字（竖排）
      const rightText = ['〇', '回', '付', '铜', '元', '〇']
      const rightSpacing = 18
      const rightStartY = sideTop + sideHeight / 2 - (rightText.length - 1) * rightSpacing / 2
      for (let i = 0; i < rightText.length; i++) {
        ctx.fillText(rightText[i], sideRight + sideWidth / 2, rightStartY + i * rightSpacing)
      }

      // ========== 8. 中间内容区域 ==========
      const centerLeft = sideLeft + sideWidth
      const centerWidth = sideRight - centerLeft
      const centerTop = cardTop + 12

      // ========== 8.1 顶部圆章和横幅 ==========
      const topY = centerTop + 12
      const topSealSize = 30
      const topSealRadius = topSealSize / 2
      const sealPadding = 8
      const leftSealX = centerLeft + topSealRadius + sealPadding
      const rightSealX = centerLeft + centerWidth - topSealRadius - sealPadding

      // 左侧圆章
      this.drawCircleSeal(ctx, leftSealX, topY, topSealSize, houseName[0] || '日')

      // 中间横幅
      const bannerGap = 8
      const bannerLeft = leftSealX + topSealRadius + bannerGap
      const bannerRight = rightSealX - topSealRadius - bannerGap
      const bannerWidth = bannerRight - bannerLeft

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
      // 左上
      ctx.beginPath()
      ctx.moveTo(bannerLeft, topY - 8 + bannerCorner)
      ctx.lineTo(bannerLeft, topY - 8)
      ctx.lineTo(bannerLeft + bannerCorner, topY - 8)
      ctx.stroke()
      // 右下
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
      ctx.fillText(design.bannerText || '汇通天下', bannerLeft + bannerWidth / 2, topY + 4)

      // 右侧圆章
      this.drawCircleSeal(ctx, rightSealX, topY, topSealSize, '文')

      // ========== 8.2 票号名称（横排大字） ==========
      const nameY = topY + 45
      ctx.setFillStyle('#2A1A10')
      ctx.setFontSize(34)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('middle')

      // 绘制三个字，增加字间距
      const charSpacing = 40
      ctx.fillText(houseName[2] || '昌', centerLeft + centerWidth / 2 - charSpacing, nameY)
      ctx.fillText(houseName[1] || '升', centerLeft + centerWidth / 2, nameY)
      ctx.fillText(houseName[0] || '日', centerLeft + centerWidth / 2 + charSpacing, nameY)

      // ========== 8.3 装饰分隔线 ==========
      const dividerY = nameY + 25
      ctx.setStrokeStyle('rgba(139, 69, 19, 0.4)')
      ctx.setLineWidth(1)

      // 左侧线
      ctx.beginPath()
      ctx.moveTo(centerLeft + 20, dividerY)
      ctx.lineTo(centerLeft + centerWidth / 2 - 30, dividerY)
      ctx.stroke()

      // 右侧线
      ctx.beginPath()
      ctx.moveTo(centerLeft + centerWidth / 2 + 30, dividerY)
      ctx.lineTo(centerLeft + centerWidth - 20, dividerY)
      ctx.stroke()

      // 中间装饰符号
      ctx.setFillStyle('#8B4513')
      ctx.setFontSize(12)
      ctx.fillText('◈', centerLeft + centerWidth / 2, dividerY)

      // ========== 8.4 业务类型标识 ==========
      if (task.type) {
        const typeY = dividerY + 20
        const typeBoxWidth = 80
        const typeBoxHeight = 24

        // 类型框背景
        ctx.setFillStyle('rgba(196, 30, 58, 0.08)')
        ctx.fillRect(
          centerLeft + centerWidth / 2 - typeBoxWidth / 2,
          typeY - typeBoxHeight / 2,
          typeBoxWidth,
          typeBoxHeight
        )

        // 类型框边框
        ctx.setStrokeStyle('rgba(196, 30, 58, 0.2)')
        ctx.setLineWidth(1)
        ctx.strokeRect(
          centerLeft + centerWidth / 2 - typeBoxWidth / 2,
          typeY - typeBoxHeight / 2,
          typeBoxWidth,
          typeBoxHeight
        )

        // 类型文字
        ctx.setFillStyle('#C41E3A')
        ctx.setFontSize(12)
        ctx.setTextAlign('center')
        ctx.setTextBaseline('middle')
        ctx.fillText(task.type, centerLeft + centerWidth / 2, typeY)
      }

      // 票号编号带
      if (design.billNumber) {
        const serialX = cardLeft + cardWidth - 130
        const serialY = cardTop + 24
        this.drawSerialBand(ctx, serialX, serialY, design.billNumber, borderPalette)
      }

      // ========== 8.5 中间主内容区域 ==========
      const bodyTop = dividerY + 50
      const bodyHeight = 120
      const bodyLeft = centerLeft + 30
      const bodyWidth = centerWidth - 60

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

      // 顶部小字说明
      ctx.setFillStyle('#8B4513')
      ctx.setFontSize(10)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('middle')
      ctx.fillText(design.mainText || '凭票回付', bodyLeft + bodyWidth / 2, bodyTop + 15)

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
      ctx.fillText(design.amountDisplay || '壹仟文', bodyLeft + bodyWidth / 2, amountY)

      // "两"字
      ctx.setFillStyle('#8B4513')
      ctx.setFontSize(12)
      ctx.fillText('两', bodyLeft + bodyWidth / 2 + 50, amountY)

      // 底部说明文字
      ctx.setFillStyle('#6B5540')
      ctx.setFontSize(8)
      
      // 如果有用户备注，显示用户备注，否则显示默认文字
      if (design.remark && design.remark.trim()) {
        // 用户备注可能较长，需要换行处理
        const remarkLines = this.wrapText(ctx, design.remark, bodyWidth - 20, 8)
        let remarkY = bodyTop + 85
        remarkLines.forEach((line, index) => {
          ctx.fillText(line, bodyLeft + bodyWidth / 2, remarkY + index * 12)
        })
      } else {
        // 默认说明文字
        ctx.fillText('此票凭印鉴取款', bodyLeft + bodyWidth / 2, bodyTop + 85)
        ctx.fillText('如有涂改作废', bodyLeft + bodyWidth / 2, bodyTop + 98)
      }

      // ========== 8.6 其他信息区 ==========
      const infoY = bodyTop + bodyHeight + 15
      
      // 日期显示
      const dateY = infoY
      if (this.data.yearOptions && this.data.yearOptions[design.yearIndex]) {
        const yearOption = this.data.yearOptions[design.yearIndex]
        const monthText = this.data.monthOptions[design.monthIndex] || ''
        const dayText = this.data.dayOptions[design.dayIndex] || ''
        const dateText = `${yearOption.ganZhi}年 ${monthText} ${dayText}`
        
        ctx.setFillStyle('#6B5540')
        ctx.setFontSize(11)
        ctx.setTextAlign('left')
        ctx.setTextBaseline('middle')
        ctx.fillText('日期: ' + dateText, bodyLeft + 5, dateY)
      }

      // 暗记
      if (design.secretMark) {
        ctx.setFillStyle('#6B5540')
        ctx.setFontSize(11)
        ctx.setTextAlign('left')
        ctx.setTextBaseline('middle')
        ctx.fillText('暗记: ' + design.secretMark, bodyLeft + 5, dateY + 12)
      }

      // 编号
      if (design.billNumber) {
        ctx.setFillStyle('#6B5540')
        ctx.setFontSize(11)
        ctx.setTextAlign('left')
        ctx.setTextBaseline('middle')
        ctx.fillText('编号: ' + design.billNumber, bodyLeft + 5, dateY + 24)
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
      ctx.setFontSize(9)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('middle')
      ctx.fillText('⚠ 谨防假票冒取 验明印鉴方可取款 ⚠', bodyLeft + bodyWidth / 2, noticeY + 2)

      // 手写暗记（倾斜书写）

      // ========== 9. 底部印章区 ==========
      const sealY = noticeY + 20  // 在防伪说明下方
      const sealSize = 45
      const sealSpacing = 12

      // 收集所有印章
      const seals = []
      if (design.seals.taitou) {
        const sealData = typeof design.seals.taitou === 'object' ? design.seals.taitou : { path: design.seals.taitou, text: '抬头', shape: 'square' }
        seals.push({ ...sealData, label: '抬头章', round: sealData.shape === 'round', width: 45, height: 45 })
      }
      if (design.seals.yashu) {
        const sealData = typeof design.seals.yashu === 'object' ? design.seals.yashu : { path: design.seals.yashu, text: '押数', shape: 'square' }
        seals.push({ ...sealData, label: '押数章', round: sealData.shape === 'round', width: 45, height: 45 })
      }
      if (design.seals.luodi) {
        const sealData = typeof design.seals.luodi === 'object' ? design.seals.luodi : { path: design.seals.luodi, text: '落地', shape: 'round' }
        seals.push({ ...sealData, label: '落地章', round: true, width: 45, height: 45 })
      }
      if (design.seals.fangwei) {
        const sealData = typeof design.seals.fangwei === 'object' ? design.seals.fangwei : { path: design.seals.fangwei, text: '防伪', shape: 'square' }
        seals.push({ ...sealData, label: '防伪章', round: sealData.shape === 'round', width: 45, height: 45 })
      }

      // 计算印章起始位置（居中）
      const totalSealsWidth = seals.length * sealSize + (seals.length - 1) * sealSpacing
      let sealX = centerLeft + (centerWidth - totalSealsWidth) / 2

      // 绘制每个印章
      for (let i = 0; i < seals.length; i++) {
        const seal = seals[i]

        // 绘制印章
        this.drawSealOnCanvas(ctx, seal, sealX, sealY, seal.width, seal.height, seal.round)

        // 绘制印章标签
        ctx.setFillStyle('#8B4513')
        ctx.setFontSize(9)
        ctx.setTextAlign('center')
        ctx.setTextBaseline('top')
        ctx.fillText(seal.label, sealX + seal.width / 2, sealY + seal.height + 5)

        sealX += sealSize + sealSpacing
      }

      // ========== 10. 骑缝章（右侧） ==========
      if (design.seals.qifeng) {
        const qifengX = sideRight - 10
        const qifengY = cardTop + cardHeight / 2 - 65
        const qifengWidth = 32
        const qifengHeight = 65

        const sealData = typeof design.seals.qifeng === 'object' ? design.seals.qifeng : { path: design.seals.qifeng, text: '骑缝', shape: 'round' }
        // 绘制骑缝章
        this.drawSealOnCanvas(ctx, sealData, qifengX, qifengY, qifengWidth, qifengHeight, false)
      }

      // ========== 11. 签名 ==========
      if (design.signature) {
        ctx.setFillStyle('#4A3520')
        ctx.setFontSize(11)
        ctx.setTextAlign('right')
        ctx.setTextBaseline('bottom')
        ctx.fillText('经手人: ' + design.signature, cardLeft + cardWidth - 30, cardTop + cardHeight - 10)
      }

      // ========== 13. 完成绘制 ==========
      Math.random = originalRandom
      ctx.draw(false, callback)
  },
  
  // 辅助函数：绘制圆形印章
  drawCircleSeal(ctx, x, y, size, char) {
    const outerLineWidth = Math.max(2.5, size * 0.08)  // 增加外圈线宽
    const innerLineWidth = Math.max(1.5, size * 0.05)  // 增加内圈线宽
    const fontSize = Math.max(14, Math.round(size * 0.45))  // 增大字体
    
    // 绘制印章底色（更明显的红色背景）
    ctx.setFillStyle('rgba(196, 30, 58, 0.15)')
    ctx.beginPath()
    ctx.arc(x, y, size / 2, 0, 2 * Math.PI)
    ctx.fill()

    // 外圈（加粗加深）
    ctx.setStrokeStyle('#B22222')  // 更深的红色
    ctx.setLineWidth(outerLineWidth)
    ctx.beginPath()
    ctx.arc(x, y, size / 2 - 1, 0, 2 * Math.PI)
    ctx.stroke()
    
    // 中圈（更明显）
    ctx.setStrokeStyle('#C41E3A')
    ctx.setLineWidth(innerLineWidth)
    ctx.beginPath()
    ctx.arc(x, y, size / 2 - 5, 0, 2 * Math.PI)
    ctx.stroke()
    
    // 内圈（最内层）
    ctx.setStrokeStyle('#DC143C')
    ctx.setLineWidth(0.8)
    ctx.beginPath()
    ctx.arc(x, y, size / 2 - 8, 0, 2 * Math.PI)
    ctx.stroke()
    
    // 文字（加粗加深）
    ctx.setFillStyle('#8B0000')  // 深红色文字
    ctx.setFontSize(fontSize)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.font = `bold ${fontSize}px sans-serif`  // 加粗字体
    ctx.fillText(char, x, y)
    
    // 添加文字阴影效果
    ctx.setFillStyle('rgba(0, 0, 0, 0.3)')
    ctx.fillText(char, x + 0.5, y + 0.5)
    
    // 重新绘制文字（叠加效果）
    ctx.setFillStyle('#8B0000')
    ctx.fillText(char, x, y)
    
    // 添加古代印章的斑驳效果
    ctx.setFillStyle('rgba(139, 0, 0, 0.4)')
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * (size / 2 - 10)
      const px = x + Math.cos(angle) * radius
      const py = y + Math.sin(angle) * radius
      ctx.beginPath()
      ctx.arc(px, py, Math.random() * 1 + 0.5, 0, 2 * Math.PI)
      ctx.fill()
    }
  },
  
  // 辅助方法：文字换行
  wrapText(ctx, text, maxWidth, fontSize) {
    if (!text) return []
    
    ctx.setFontSize(fontSize)
    const chars = text.split('')
    const lines = []
    let currentLine = ''
    
    for (let i = 0; i < chars.length; i++) {
      const testLine = currentLine + chars[i]
      const metrics = ctx.measureText ? ctx.measureText(testLine) : { width: testLine.length * fontSize }
      const testWidth = metrics.width || testLine.length * fontSize
      
      if (testWidth > maxWidth && currentLine.length > 0) {
        lines.push(currentLine)
        currentLine = chars[i]
      } else {
        currentLine = testLine
      }
    }
    
    if (currentLine) {
      lines.push(currentLine)
    }
    
    return lines
  },
  
  // 辅助方法：在Canvas上绘制印章
  drawSealOnCanvas(ctx, seal, x, y, w, h) {
      if (!seal) return

      // 兼容旧格式（字符串路径）和新格式（对象）
      let sealText = '印'
      let isRound = true

      if (typeof seal === 'string') {
        // 旧格式：从路径中提取
        if (seal.includes('taitou')) {
          sealText = '抬头'
        } else if (seal.includes('yashu')) {
          sealText = '押数'
        } else if (seal.includes('luodi')) {
          sealText = '落地'
        } else if (seal.includes('qifeng')) {
          sealText = '骑缝'
        } else if (seal.includes('fangwei')) {
          sealText = '防伪'
        }
        isRound = !seal.includes('square')
      } else {
        // 新格式：直接使用对象属性
        sealText = seal.text || '印'
        isRound = seal.shape === 'round'
      }

      // 绘制印章底色和边框
      ctx.save()
      ctx.setFillStyle('#C41E3A')

      if (isRound) {
        // 圆形印章
        ctx.beginPath()
        ctx.arc(x + w/2, y + h/2, w/2, 0, 2 * Math.PI)
        ctx.fill()

        // 外圈
        ctx.setStrokeStyle('#8B0000')
        ctx.setLineWidth(3)
        ctx.beginPath()
        ctx.arc(x + w/2, y + h/2, w/2 - 2, 0, 2 * Math.PI)
        ctx.stroke()

        // 内圈
        ctx.setLineWidth(2)
        ctx.beginPath()
        ctx.arc(x + w/2, y + h/2, w/2 - 6, 0, 2 * Math.PI)
        ctx.stroke()
      } else {
        // 方形印章
        ctx.fillRect(x, y, w, h)

        // 外框
        ctx.setStrokeStyle('#8B0000')
        ctx.setLineWidth(3)
        ctx.strokeRect(x + 2, y + 2, w - 4, h - 4)

        // 内框
        ctx.setLineWidth(1.5)
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 12)
      }

      // 绘制印章文字
      ctx.setFillStyle('#FFF')
      ctx.setFontSize(isRound ? 16 : 18)
      ctx.setTextAlign('center')
      ctx.setTextBaseline('middle')

      if (sealText.length === 2) {
        // 两个字竖排
        ctx.fillText(sealText[0], x + w/2, y + h/2 - 8)
        ctx.fillText(sealText[1], x + w/2, y + h/2 + 8)
      } else if (sealText.length === 3) {
        // 三个字竖排
        ctx.fillText(sealText[0], x + w/2, y + h/2 - 12)
        ctx.fillText(sealText[1], x + w/2, y + h/2)
        ctx.fillText(sealText[2], x + w/2, y + h/2 + 12)
      } else if (sealText.length === 4) {
        // 四个字两列
        ctx.fillText(sealText[0], x + w/2 - 10, y + h/2 - 8)
        ctx.fillText(sealText[1], x + w/2 - 10, y + h/2 + 8)
        ctx.fillText(sealText[2], x + w/2 + 10, y + h/2 - 8)
        ctx.fillText(sealText[3], x + w/2 + 10, y + h/2 + 8)
      } else {
        // 单字或其他情况居中
        ctx.fillText(sealText, x + w/2, y + h/2)
      }

      // 添加古代印章的磨损效果
      ctx.setFillStyle('rgba(255, 255, 255, 0.4)')
      for (let i = 0; i < 8; i++) {
        const px = x + Math.random() * w
        const py = y + Math.random() * h
        ctx.beginPath()
        ctx.arc(px, py, Math.random() * 2 + 0.5, 0, 2 * Math.PI)
        ctx.fill()
      }

      // 添加暗色斑点
      ctx.setFillStyle('rgba(0, 0, 0, 0.2)')
      for (let i = 0; i < 5; i++) {
        const px = x + Math.random() * w
        const py = y + Math.random() * h
        ctx.beginPath()
        ctx.arc(px, py, Math.random() * 1.5 + 0.3, 0, 2 * Math.PI)
        ctx.fill()
      }

      ctx.restore()
    }
,

  // 获取票据风格边框配色
  getBanknotePalette(patternType) {
    const palettes = {
      wanzi: {
        main: '#6B1C23',
        accent: '#C9A84C',
        line: '#8C6A3A',
        soft: 'rgba(107, 28, 35, 0.08)',
        micro: 'rgba(107, 28, 35, 0.55)',
        wave: 'rgba(201, 168, 76, 0.35)'
      },
      juancao: {
        main: '#2D5F3A',
        accent: '#A6C28F',
        line: '#6B8A6E',
        soft: 'rgba(45, 95, 58, 0.08)',
        micro: 'rgba(45, 95, 58, 0.55)',
        wave: 'rgba(166, 194, 143, 0.35)'
      },
      leiwen: {
        main: '#3B3024',
        accent: '#A8834F',
        line: '#7A5A36',
        soft: 'rgba(59, 48, 36, 0.08)',
        micro: 'rgba(59, 48, 36, 0.55)',
        wave: 'rgba(168, 131, 79, 0.35)'
      },
      simple: {
        main: '#5A4A3A',
        accent: '#B89B64',
        line: '#8A735A',
        soft: 'rgba(90, 74, 58, 0.08)',
        micro: 'rgba(90, 74, 58, 0.45)',
        wave: 'rgba(184, 155, 100, 0.25)'
      },
      none: {
        main: '#5A4A3A',
        accent: '#B89B64',
        line: '#8A735A',
        soft: 'rgba(90, 74, 58, 0.08)',
        micro: 'rgba(90, 74, 58, 0.45)',
        wave: 'rgba(184, 155, 100, 0.25)'
      }
    }
    return palettes[patternType] || palettes.wanzi
  },

  // 票据风格安全边框（多重细线 + 角花 + 防伪线）
  drawBanknoteBorder(ctx, width, height, palette, patternType) {
    const outer = 4
    const mid = 12
    const inner = 18
    const inner2 = 22
    const radiusOuter = 16
    const radiusMid = 14
    const radiusInner = 12
    const radiusInner2 = 10
    const rand = this.createSeededRandom(width * 1000 + height * 13 + (patternType ? patternType.length * 7 : 0))

    this.drawRoughRoundedRect(ctx, outer, outer, width - outer * 2, height - outer * 2, radiusOuter, palette.main, 2.2, rand)
    this.drawRoughRoundedRect(ctx, mid, mid, width - mid * 2, height - mid * 2, radiusMid, palette.accent, 1.2, rand)

    ctx.setStrokeStyle(palette.line)
    ctx.setLineWidth(0.7)
    if (ctx.setLineDash) ctx.setLineDash([3, 3])
    ctx.beginPath()
    this.drawRoundedRect(ctx, inner, inner, width - inner * 2, height - inner * 2, radiusInner)
    ctx.stroke()
    if (ctx.setLineDash) ctx.setLineDash([])

    ctx.setStrokeStyle('rgba(0, 0, 0, 0.16)')
    ctx.setLineWidth(0.5)
    ctx.beginPath()
    this.drawRoundedRect(ctx, inner2, inner2, width - inner2 * 2, height - inner2 * 2, radiusInner2)
    ctx.stroke()

    // 纹样带（不同风格）
    const bandInset = inner + 5
    if (patternType === 'wanzi') {
      this.drawWanziBand(ctx, bandInset, width, height, palette.main)
    } else if (patternType === 'leiwen') {
      this.drawLeiwenBand(ctx, bandInset, width, height, palette.line)
    } else if (patternType === 'juancao') {
      this.drawJuancaoBand(ctx, bandInset, width, height, palette.line, palette.accent)
    } else {
      this.drawWanziBand(ctx, bandInset, width, height, palette.line)
    }

    // 防伪微缩文字
    const microText = '晋商票号·防伪'
    const microPadding = inner + 5
    const microWidth = width - microPadding * 2
    this.drawMicrotextLine(ctx, microPadding, microPadding - 1, microWidth, microText, 6, palette.micro, 'top')
    this.drawMicrotextLine(ctx, microPadding, height - microPadding + 1, microWidth, microText, 6, palette.micro, 'bottom')

    // 侧边微缩文字（竖排）
    const verticalHeight = height - microPadding * 2
    this.drawMicrotextVertical(ctx, microPadding - 2, height - microPadding, verticalHeight, microText, 6, palette.micro)
    this.drawMicrotextVertical(ctx, width - microPadding + 2, height - microPadding, verticalHeight, microText, 6, palette.micro)

    // 防伪波纹线
    const waveTop = inner + 11
    const waveBottom = height - inner - 11
    this.drawGuillocheLine(ctx, inner + 6, width - inner - 6, waveTop, 2, 26, palette.wave, 0.8)
    this.drawGuillocheLine(ctx, inner + 6, width - inner - 6, waveBottom, 2, 26, palette.wave, 0.8)

    // 连珠纹（点状边）
    this.drawBeadBorder(ctx, inner2 + 4, width, height, 7, 1.2, palette.accent)

    // 底部波浪纹
    this.drawScallopLine(ctx, inner + 6, width - inner - 6, height - inner - 6, 3.5, 12, palette.wave)

    const rosetteOffset = 24
    const rosetteSize = 10
    this.drawRosette(ctx, rosetteOffset, rosetteOffset, rosetteSize, palette.main, palette.accent)
    this.drawRosette(ctx, width - rosetteOffset, rosetteOffset, rosetteSize, palette.main, palette.accent)
    this.drawRosette(ctx, rosetteOffset, height - rosetteOffset, rosetteSize, palette.main, palette.accent)
    this.drawRosette(ctx, width - rosetteOffset, height - rosetteOffset, rosetteSize, palette.main, palette.accent)

    // 角花小牌
    const cartoucheSize = 14
    this.drawCornerCartouche(ctx, outer + 10, outer + 10, cartoucheSize, palette)
    this.drawCornerCartouche(ctx, width - outer - 10 - cartoucheSize, outer + 10, cartoucheSize, palette)
    this.drawCornerCartouche(ctx, outer + 10, height - outer - 10 - cartoucheSize, cartoucheSize, palette)
    this.drawCornerCartouche(ctx, width - outer - 10 - cartoucheSize, height - outer - 10 - cartoucheSize, cartoucheSize, palette)

    // 中点小印
    const stampSize = 16
    this.drawMidStamp(ctx, width / 2 - stampSize / 2, inner2 - 10, stampSize, '票', palette)
    this.drawMidStamp(ctx, width / 2 - stampSize / 2, height - inner2 - 6, stampSize, '号', palette)
    this.drawMidStamp(ctx, inner2 - 10, height / 2 - stampSize / 2, stampSize, '晋', palette, true)
    this.drawMidStamp(ctx, width - inner2 - 6, height / 2 - stampSize / 2, stampSize, '商', palette, true)

    // 内侧压纹格
    this.drawInnerLattice(ctx, inner2 + 6, inner2 + 6, width - (inner2 + 6) * 2, height - (inner2 + 6) * 2, palette)

    // 细密花链
    this.drawRosetteChain(ctx, inner2 + 14, inner2 + 4, width - inner2 - 14, inner2 + 4, 22, 3, palette)
    this.drawRosetteChain(ctx, inner2 + 14, height - inner2 - 4, width - inner2 - 14, height - inner2 - 4, 22, 3, palette)
    this.drawRosetteChain(ctx, inner2 + 4, inner2 + 14, inner2 + 4, height - inner2 - 14, 22, 3, palette)
    this.drawRosetteChain(ctx, width - inner2 - 4, inner2 + 14, width - inner2 - 4, height - inner2 - 14, 22, 3, palette)
  },

  // 角花/防伪小花纹
  drawRosette(ctx, x, y, r, strokeColor, fillColor) {
    ctx.save()
    ctx.setStrokeStyle(strokeColor)
    ctx.setLineWidth(1)
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, r - 3, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.setGlobalAlpha(0.12)
    ctx.setFillStyle(fillColor || '#C9A84C')
    ctx.beginPath()
    ctx.arc(x, y, r - 5, 0, 2 * Math.PI)
    ctx.fill()
    ctx.setGlobalAlpha(1)
    ctx.setStrokeStyle(fillColor)
    ctx.setLineWidth(0.8)
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i
      const x1 = x + Math.cos(angle) * (r - 1)
      const y1 = y + Math.sin(angle) * (r - 1)
      const x2 = x + Math.cos(angle) * (r + 2)
      const y2 = y + Math.sin(angle) * (r + 2)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.restore()
  },

  drawBeadBorder(ctx, inset, width, height, spacing, radius, color) {
    const offset = 18
    ctx.save()
    ctx.setFillStyle(color || 'rgba(0,0,0,0.4)')
    this.drawBeadLine(ctx, inset + offset, inset, width - inset - offset, inset, spacing, radius)
    this.drawBeadLine(ctx, inset + offset, height - inset, width - inset - offset, height - inset, spacing, radius)
    this.drawBeadLine(ctx, inset, inset + offset, inset, height - inset - offset, spacing, radius)
    this.drawBeadLine(ctx, width - inset, inset + offset, width - inset, height - inset - offset, spacing, radius)
    ctx.restore()
  },

  drawBeadLine(ctx, x1, y1, x2, y2, spacing, radius) {
    if (y1 === y2) {
      for (let x = x1; x <= x2; x += spacing) {
        ctx.beginPath()
        ctx.arc(x, y1, radius, 0, 2 * Math.PI)
        ctx.fill()
      }
      return
    }
    if (x1 === x2) {
      for (let y = y1; y <= y2; y += spacing) {
        ctx.beginPath()
        ctx.arc(x1, y, radius, 0, 2 * Math.PI)
        ctx.fill()
      }
    }
  },

  drawWanziBand(ctx, inset, width, height, color) {
    const step = 14
    ctx.save()
    ctx.setFillStyle(color || '#6B1C23')
    ctx.setFontSize(9)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    const topY = inset
    const bottomY = height - inset
    for (let x = inset + 6; x < width - inset - 6; x += step) {
      ctx.fillText('卍', x, topY)
      ctx.fillText('卍', x, bottomY)
    }
    for (let y = inset + 6; y < height - inset - 6; y += step) {
      ctx.save()
      ctx.translate(inset, y)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText('卍', 0, 0)
      ctx.restore()

      ctx.save()
      ctx.translate(width - inset, y)
      ctx.rotate(Math.PI / 2)
      ctx.fillText('卍', 0, 0)
      ctx.restore()
    }
    ctx.restore()
  },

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
  },

  // 竖向卷草
  drawScrollVineVertical(ctx, x, y, size, dir, color) {
    ctx.setStrokeStyle(color)
    ctx.setLineWidth(1.2)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x - dir * size * 0.5, y + size * 0.3, x + dir * size * 0.5, y + size * 0.7, x, y + size)
    ctx.stroke()
    // 叶片
    ctx.beginPath()
    ctx.moveTo(x, y + size * 0.5)
    ctx.bezierCurveTo(x - dir * size * 0.35, y + size * 0.35, x - dir * size * 0.45, y + size * 0.55, x - dir * size * 0.15, y + size * 0.65)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y + size * 0.5)
    ctx.bezierCurveTo(x + dir * size * 0.35, y + size * 0.65, x + dir * size * 0.45, y + size * 0.45, x + dir * size * 0.15, y + size * 0.35)
    ctx.stroke()
  },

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
  },

  drawLeiwenBand(ctx, inset, width, height, color) {
    const size = 8
    const step = 12
    ctx.save()
    ctx.setStrokeStyle(color || '#7A5A36')
    ctx.setLineWidth(1.2)
    
    // 使用雷纹单元绘制边框装饰
    for (let x = inset + 4; x < width - inset - 4; x += step) {
      // 顶部雷纹
      this.drawLeiwenUnit(ctx, x - size / 2, inset - size / 2, size, color)
      
      // 底部雷纹
      this.drawLeiwenUnit(ctx, x - size / 2, height - inset - size / 2, size, color)
    }
    
    for (let y = inset + 4; y < height - inset - 4; y += step) {
      // 左侧雷纹
      this.drawLeiwenUnit(ctx, inset - size / 2, y - size / 2, size, color)
      
      // 右侧雷纹
      this.drawLeiwenUnit(ctx, width - inset - size / 2, y - size / 2, size, color)
    }
    
    ctx.restore()
  },

  drawJuancaoBand(ctx, inset, width, height, strokeColor, accentColor) {
    const step = 30
    const size = 12
    ctx.save()
    ctx.setStrokeStyle(strokeColor || '#6B8A6E')
    ctx.setLineWidth(0.9)
    
    // 使用卷草纹装饰边框
    // 顶部卷草纹
    for (let x = inset + 6; x < width - inset - 6; x += step) {
      this.drawScrollVine(ctx, x, inset, size, 1, accentColor || strokeColor)
    }
    
    // 底部卷草纹
    for (let x = inset + 6; x < width - inset - 6; x += step) {
      this.drawScrollVine(ctx, x, height - inset, size, -1, accentColor || strokeColor)
    }
    
    // 左侧卷草纹
    for (let y = inset + 6; y < height - inset - 6; y += step) {
      this.drawScrollVineVertical(ctx, inset, y, size, 1, accentColor || strokeColor)
    }
    
    // 右侧卷草纹
    for (let y = inset + 6; y < height - inset - 6; y += step) {
      this.drawScrollVineVertical(ctx, width - inset, y, size, -1, accentColor || strokeColor)
    }
    
    ctx.restore()
  },

  drawScallopLine(ctx, xStart, xEnd, y, radius, spacing, color) {
    ctx.save()
    ctx.setStrokeStyle(color || 'rgba(0,0,0,0.2)')
    ctx.setLineWidth(0.6)
    for (let x = xStart; x < xEnd; x += spacing) {
      ctx.beginPath()
      ctx.arc(x + spacing / 2, y, radius, Math.PI, 0)
      ctx.stroke()
    }
    ctx.restore()
  },

  drawCornerCartouche(ctx, x, y, size, palette) {
    ctx.save()
    ctx.setStrokeStyle(palette.accent || '#C9A84C')
    ctx.setLineWidth(1)
    this.drawRoundedRect(ctx, x, y, size, size, 2)
    ctx.stroke()
    ctx.setStrokeStyle(palette.main || '#6B1C23')
    ctx.setLineWidth(0.6)
    this.drawRoundedRect(ctx, x + 2, y + 2, size - 4, size - 4, 1.5)
    ctx.stroke()
    ctx.setFillStyle('rgba(255, 255, 255, 0.4)')
    ctx.fillRect(x + 3, y + 3, size - 6, size - 6)
    ctx.setFillStyle(palette.main || '#6B1C23')
    ctx.setFontSize(8)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText('卍', x + size / 2, y + size / 2)
    ctx.restore()
  },

  drawMidStamp(ctx, x, y, size, char, palette, vertical = false) {
    ctx.save()
    ctx.setStrokeStyle(palette.main || '#6B1C23')
    ctx.setLineWidth(1)
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.setStrokeStyle(palette.accent || '#C9A84C')
    ctx.setLineWidth(0.6)
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size / 2 - 2, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.setFillStyle('rgba(255, 255, 255, 0.6)')
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size / 2 - 3, 0, 2 * Math.PI)
    ctx.fill()
    ctx.setFillStyle(palette.main || '#6B1C23')
    ctx.setFontSize(9)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    if (vertical) {
      ctx.save()
      ctx.translate(x + size / 2, y + size / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText(char, 0, 0)
      ctx.restore()
    } else {
      ctx.fillText(char, x + size / 2, y + size / 2)
    }
    ctx.restore()
  },

  drawInnerLattice(ctx, x, y, w, h, palette) {
    ctx.save()
    const band = 22
    const step = 10
    ctx.setStrokeStyle('rgba(0, 0, 0, 0.06)')
    ctx.setLineWidth(0.4)
    // 顶部带
    for (let i = 0; i <= w; i += step) {
      ctx.beginPath()
      ctx.moveTo(x + i, y)
      ctx.lineTo(x + i, y + band)
      ctx.stroke()
    }
    // 底部带
    for (let i = 0; i <= w; i += step) {
      ctx.beginPath()
      ctx.moveTo(x + i, y + h - band)
      ctx.lineTo(x + i, y + h)
      ctx.stroke()
    }
    // 左侧带
    for (let i = 0; i <= h; i += step) {
      ctx.beginPath()
      ctx.moveTo(x, y + i)
      ctx.lineTo(x + band, y + i)
      ctx.stroke()
    }
    // 右侧带
    for (let i = 0; i <= h; i += step) {
      ctx.beginPath()
      ctx.moveTo(x + w - band, y + i)
      ctx.lineTo(x + w, y + i)
      ctx.stroke()
    }
    ctx.setStrokeStyle(palette.line || 'rgba(0,0,0,0.15)')
    ctx.setLineWidth(0.8)
    ctx.strokeRect(x, y, w, h)
    ctx.restore()
  },

  drawRosetteChain(ctx, x1, y1, x2, y2, step, size, palette) {
    if (y1 === y2) {
      for (let x = x1; x <= x2; x += step) {
        this.drawMiniRosette(ctx, x, y1, size, palette)
      }
      return
    }
    if (x1 === x2) {
      for (let y = y1; y <= y2; y += step) {
        this.drawMiniRosette(ctx, x1, y, size, palette)
      }
    }
  },

  drawMiniRosette(ctx, x, y, r, palette) {
    ctx.save()
    ctx.setStrokeStyle(palette.accent || '#C9A84C')
    ctx.setLineWidth(0.6)
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.setStrokeStyle(palette.main || '#6B1C23')
    ctx.setLineWidth(0.5)
    ctx.beginPath()
    ctx.arc(x, y, r - 1.5, 0, 2 * Math.PI)
    ctx.stroke()
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i
      const x1 = x + Math.cos(angle) * (r - 0.5)
      const y1 = y + Math.sin(angle) * (r - 0.5)
      const x2 = x + Math.cos(angle) * (r + 1.5)
      const y2 = y + Math.sin(angle) * (r + 1.5)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.restore()
  },

  createSeededRandom(seed) {
    let value = seed % 233280
    return () => {
      value = (value * 9301 + 49297) % 233280
      return value / 233280
    }
  },

  drawRoughRect(ctx, x, y, w, h, color, lineWidth, rand) {
    const jitter = 1.2
    for (let i = 0; i < dotCount; i++) {
      const ox = (rand() - 0.5) * jitter
      const oy = (rand() - 0.5) * jitter
      ctx.setStrokeStyle(color)
      ctx.setLineWidth(lineWidth)
      ctx.beginPath()
      ctx.moveTo(x + ox, y + oy)
      ctx.lineTo(x + w + ox, y + oy)
      ctx.lineTo(x + w + ox, y + h + oy)
      ctx.lineTo(x + ox, y + h + oy)
      ctx.closePath()
      ctx.stroke()
    }

    // 压凹阴影感
    ctx.save()
    ctx.setStrokeStyle('rgba(0, 0, 0, 0.18)')
    ctx.setLineWidth(lineWidth * 0.6)
    ctx.beginPath()
    ctx.moveTo(x + 1, y + 1)
    ctx.lineTo(x + w - 1, y + 1)
    ctx.stroke()
    ctx.setStrokeStyle('rgba(255, 255, 255, 0.25)')
    ctx.beginPath()
    ctx.moveTo(x + 1, y + h - 1)
    ctx.lineTo(x + w - 1, y + h - 1)
    ctx.stroke()
    ctx.restore()
  },

  drawRoughRoundedRect(ctx, x, y, w, h, r, color, lineWidth, rand) {
    const jitter = 1.1
    for (let i = 0; i < 3; i++) {
      const ox = (rand() - 0.5) * jitter
      const oy = (rand() - 0.5) * jitter
      ctx.setStrokeStyle(color)
      ctx.setLineWidth(lineWidth)
      ctx.beginPath()
      this.drawRoundedRect(ctx, x + ox, y + oy, w, h, r)
      ctx.stroke()
    }
    ctx.save()
    ctx.setStrokeStyle('rgba(0, 0, 0, 0.18)')
    ctx.setLineWidth(lineWidth * 0.6)
    ctx.beginPath()
    ctx.moveTo(x + r + 1, y + 1)
    ctx.lineTo(x + w - r - 1, y + 1)
    ctx.stroke()
    ctx.setStrokeStyle('rgba(255, 255, 255, 0.25)')
    ctx.beginPath()
    ctx.moveTo(x + r + 1, y + h - 1)
    ctx.lineTo(x + w - r - 1, y + h - 1)
    ctx.stroke()
    ctx.restore()
  },

  // 纸张水印（票号+副标题）
  drawWatermark(ctx, width, height, houseName, palette) {
    const nameText = (houseName && houseName.join('')) || '晋商票号'
    ctx.save()
    ctx.translate(width / 2, height / 2 + 20)
    ctx.rotate(-Math.PI / 12)
    ctx.setGlobalAlpha(0.035)
    ctx.setFillStyle(palette.main || '#6B1C23')
    ctx.setFontSize(90)
    ctx.setTextAlign('center')
    ctx.setTextBaseline('middle')
    ctx.fillText(nameText, 0, 0)
    ctx.setGlobalAlpha(0.025)
    ctx.setFontSize(24)
    ctx.fillText('晋商票号', 0, 70)
    ctx.restore()
  },

  // 纸张旧化与边缘磨损
  drawEdgeWear(ctx, width, height, palette) {
    ctx.save()
    ctx.setGlobalAlpha(0.2)
    ctx.setFillStyle(palette.line || 'rgba(139, 69, 19, 0.2)')
    for (let i = 0; i < 70; i++) {
      const r = Math.random() * 4 + 1.5
      const edge = Math.floor(Math.random() * 4)
      let x = 0
      let y = 0
      if (edge === 0) { // top
        x = Math.random() * width
        y = Math.random() * 8
      } else if (edge === 1) { // bottom
        x = Math.random() * width
        y = height - Math.random() * 8
      } else if (edge === 2) { // left
        x = Math.random() * 8
        y = Math.random() * height
      } else { // right
        x = width - Math.random() * 8
        y = Math.random() * height
      }
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 2 * Math.PI)
      ctx.fill()
    }

    // 纸张褪色块与污渍（靠近边缘，避免干扰文字）
    ctx.setGlobalAlpha(0.1)
    ctx.setFillStyle('rgba(90, 60, 40, 0.8)')
    for (let i = 0; i < 10; i++) {
      const w = 40 + Math.random() * 60
      const h = 30 + Math.random() * 45
      const pos = this.randomEdgePosition(width, height, w, h, 60)
      const x = pos.x
      const y = pos.y
      this.drawSmudge(ctx, x, y, w, h)
    }

    // 边缘轻微缺口
    ctx.setGlobalAlpha(0.24)
    ctx.setStrokeStyle('rgba(90, 60, 40, 0.6)')
    ctx.setLineWidth(1.4)
    for (let i = 0; i < 14; i++) {
      const edge = Math.floor(Math.random() * 4)
      if (edge === 0) {
        const x = 30 + Math.random() * (width - 60)
        this.drawTornEdge(ctx, x, 2, 16, 10, true)
      } else if (edge === 1) {
        const x = 30 + Math.random() * (width - 60)
        this.drawTornEdge(ctx, x, height - 2, 16, 10, true)
      } else if (edge === 2) {
        const y = 30 + Math.random() * (height - 60)
        this.drawTornEdge(ctx, 2, y, 10, 16, false)
      } else {
        const y = 30 + Math.random() * (height - 60)
        this.drawTornEdge(ctx, width - 2, y, 10, 16, false)
      }
    }

    // 霉斑（靠近边缘）
    ctx.setGlobalAlpha(0.08)
    ctx.setFillStyle('rgba(70, 90, 60, 0.9)')
    for (let i = 0; i < 6; i++) {
      const r = 18 + Math.random() * 26
      const pos = this.randomEdgePosition(width, height, r * 2, r * 2, 70)
      const x = pos.x + r
      const y = pos.y + r
      this.drawMoldSpot(ctx, x, y, r)
    }

    ctx.restore()
  },

  randomEdgePosition(width, height, w, h, band) {
    const edge = Math.floor(Math.random() * 4)
    if (edge === 0) {
      return { x: Math.random() * (width - w), y: Math.random() * band }
    }
    if (edge === 1) {
      return { x: Math.random() * (width - w), y: height - band - h + Math.random() * band }
    }
    if (edge === 2) {
      return { x: Math.random() * band, y: Math.random() * (height - h) }
    }
    return { x: width - band - w + Math.random() * band, y: Math.random() * (height - h) }
  },

  drawSmudge(ctx, x, y, w, h) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + w * 0.2, y - h * 0.2, x + w * 0.8, y + h * 0.1, x + w, y + h * 0.3)
    ctx.bezierCurveTo(x + w * 1.05, y + h * 0.7, x + w * 0.6, y + h * 1.1, x + w * 0.2, y + h)
    ctx.bezierCurveTo(x - w * 0.1, y + h * 0.9, x - w * 0.1, y + h * 0.2, x, y)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  },

  drawMoldSpot(ctx, x, y, r) {
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12
      const rr = r * (0.6 + Math.random() * 0.6)
      const px = x + Math.cos(angle) * rr
      const py = y + Math.sin(angle) * rr
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  },
  drawTornEdge(ctx, x, y, w, h, horizontal) {
    ctx.save()
    ctx.beginPath()
    if (horizontal) {
      ctx.moveTo(x, y)
      ctx.lineTo(x + w * 0.3, y - h * 0.4)
      ctx.lineTo(x + w * 0.6, y + h * 0.3)
      ctx.lineTo(x + w, y)
    } else {
      ctx.moveTo(x, y)
      ctx.lineTo(x - w * 0.4, y + h * 0.3)
      ctx.lineTo(x + w * 0.3, y + h * 0.6)
      ctx.lineTo(x, y + h)
    }
    ctx.stroke()
    ctx.restore()
  },
  // 票号编号带
  drawSerialBand(ctx, x, y, text, palette) {
    const w = 118
    const h = 18
    ctx.save()
    ctx.setFillStyle('rgba(255, 255, 255, 0.6)')
    ctx.fillRect(x, y, w, h)
    ctx.setStrokeStyle(palette.main || '#6B1C23')
    ctx.setLineWidth(1)
    ctx.strokeRect(x, y, w, h)
    ctx.setStrokeStyle(palette.accent || '#C9A84C')
    ctx.setLineWidth(0.5)
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4)
    ctx.setFillStyle(palette.main || '#6B1C23')
    ctx.setFontSize(9)
    ctx.setTextAlign('left')
    ctx.setTextBaseline('middle')
    ctx.fillText('票号', x + 6, y + h / 2)
    ctx.setTextAlign('center')
    ctx.setFontSize(10)
    ctx.fillText(text, x + w * 0.68, y + h / 2)
    ctx.restore()
  },

  // 手写暗记
  drawHandwriteMark(ctx, x, y, text, palette) {
    const label = `暗记:${text}`
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.05)
    ctx.setFillStyle(palette.main || '#6B1C23')
    ctx.setFontSize(10)
    ctx.setTextAlign('left')
    ctx.setTextBaseline('middle')
    ctx.fillText(label, 0, 0)
    let stampX = 56
    try {
      const metrics = ctx.measureText(label)
      stampX = metrics.width + 6
    } catch (e) {}
    ctx.setStrokeStyle('rgba(196, 30, 58, 0.7)')
    ctx.setLineWidth(1)
    ctx.strokeRect(stampX, -8, 14, 14)
    ctx.setFillStyle('rgba(196, 30, 58, 0.9)')
    ctx.setFontSize(9)
    ctx.setTextAlign('center')
    ctx.fillText('印', stampX + 7, -1)
    ctx.restore()
  },

  drawMicrotextLine(ctx, x, y, width, text, size, color, baseline = 'top') {
    ctx.save()
    ctx.setFillStyle(color || 'rgba(0, 0, 0, 0.4)')
    ctx.setFontSize(size)
    ctx.setTextAlign('left')
    ctx.setTextBaseline(baseline)
    const repeatCount = Math.ceil(width / (size * (text.length + 1) * 0.6)) + 2
    let content = ''
    for (let i = 0; i < repeatCount; i++) {
      content += text + ' '
    }
    ctx.fillText(content, x, y)
    ctx.restore()
  },

  drawMicrotextVertical(ctx, x, y, height, text, size, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-Math.PI / 2)
    this.drawMicrotextLine(ctx, 0, 0, height, text, size, color, 'top')
    ctx.restore()
  },

  drawGuillocheLine(ctx, xStart, xEnd, y, amplitude, wavelength, color, lineWidth) {
    ctx.save()
    ctx.setStrokeStyle(color || 'rgba(0, 0, 0, 0.2)')
    ctx.setLineWidth(lineWidth || 0.6)
    ctx.beginPath()
    for (let x = xStart; x <= xEnd; x += 2) {
      const theta = ((x - xStart) / wavelength) * Math.PI * 2
      const yy = y + Math.sin(theta) * amplitude
      if (x === xStart) {
        ctx.moveTo(x, yy)
      } else {
        ctx.lineTo(x, yy)
      }
    }
    ctx.stroke()
    ctx.restore()
  },


  // ========== 辅助绘制函数：圆角矩形 ==========
  
  drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.arc(x + w - r, y + r, r, 1.5 * Math.PI, 2 * Math.PI)
    ctx.lineTo(x + w, y + h - r)
    ctx.arc(x + w - r, y + h - r, r, 0, 0.5 * Math.PI)
    ctx.lineTo(x + r, y + h)
    ctx.arc(x + r, y + h - r, r, 0.5 * Math.PI, Math.PI)
    ctx.lineTo(x, y + r)
    ctx.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI)
    ctx.closePath()
  }
})
