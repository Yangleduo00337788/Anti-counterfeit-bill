const app = getApp()

Page({
  data: {
    task: null,
    taskTimer: 30, // 游戏化计时器
    taskTemplates: [
      {
        type: '汇兑',
        name: '汇兑业务',
        iconType: 'scroll',
        description: '客商需要将银两从平遥汇至北京分号',
        from: '平遥王氏商行',
        to: '北京同仁堂',
        amount: 500,
        location: '平遥→北京',
        tips: '汇兑票据需注明双方信息、金额及汇路，务必加盖骑缝章防伪',
        difficulty: 2,
        coinReward: 300,
        expReward: 150
      },
      {
        type: '货运单',
        name: '货运业务',
        iconType: 'scroll',
        description: '承运茶叶从福建运至山西',
        from: '福建武夷茶庄',
        to: '太原茶叶行',
        amount: 300,
        location: '福建→太原',
        tips: '货运单需详细记录货物品类、数量、起运地和目的地'
      },
      {
        type: '商业书信',
        name: '商业书信',
        iconType: 'scroll',
        description: '与北京分号往来业务信函',
        to: '北京日升昌分号掌柜',
        location: '北京',
        tips: '商业书信需使用专业术语和行规暗语，体现晋商诚信'
      },
      {
        type: '存款',
        name: '存款业务',
        iconType: 'coin',
        description: '客户在票号存入银两',
        from: '李氏绸缎庄',
        amount: 800,
        location: '日升昌总号',
        tips: '存款凭据需注明存款人、金额、日期，加盖落地章'
      },
      {
        type: '放贷',
        name: '放贷业务',
        iconType: 'coin',
        description: '向商户发放银两贷款',
        to: '张氏粮行',
        amount: 1000,
        location: '平遥',
        tips: '放贷凭据需明确借款金额、期限、利息，加盖押款章'
      },
      {
        type: '取款',
        name: '取款业务',
        iconType: 'coin',
        description: '客户凭票提取银两',
        from: '赵氏布庄',
        amount: 600,
        location: '百川通票号',
        tips: '取款需核对密押、印鉴，确保票据真实有效'
      }
    ]
  },

  onLoad() {
    this.generateTask()
  },

  generateTask() {
    const randomIndex = Math.floor(Math.random() * this.data.taskTemplates.length)
    const task = this.data.taskTemplates[randomIndex]
    
    app.globalData.currentTask = task
    this.setData({ task })
  },

  rerollTask() {
    this.generateTask()
    wx.showToast({ 
      title: '🎲 已生成新任务', 
      icon: 'none',
      duration: 1500
    })
    // 添加振动反馈
    wx.vibrateShort()
  },

  startDesign() {
    if (!this.data.task) {
      wx.showToast({ title: '请先生成任务', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/designer/designer' })
  }
})
