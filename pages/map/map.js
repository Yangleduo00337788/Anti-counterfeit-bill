const app = getApp()

Page({
  data: {
    // 游戏化数据
    userName: '新手掌柜',
    level: 1,
    exp: 0,
    coins: 0,
    stars: 0,
    visitedCount: 0,
    totalNodes: 6,  // 更新为6个节点
    showAchievement: false,
    achievement: {},
    guideAnimation: '',
    // 地图节点数据 - 根据街景图片中建筑的实际位置设置
    nodes: [
      { id: 1, name: '日升昌', visited: false,
        description: '中国第一家票号，创立于清道光三年（1823年），由李大全在平遥创办，开创了中国民族银行业的先河。鼎盛时期，日升昌年汇兑白银达数百万两。',
        x: 70, y: 25, width: 180, height: 120 },
      { id: 2, name: '蔚泰厚', visited: false,
        description: '晋商票号中的佼佼者，业务网络遍及全国，以信誉卓著而闻名天下。',
        x: 45, y: 35, width: 180, height: 120 },
      { id: 3, name: '蔚泰厚', visited: false,
        description: '晋商经营的大型钱庄，以汇兑、存放款业务为主，在清代金融史上占有重要地位。',
        x: 15, y: 40, width: 180, height: 120 },
      { id: 4, name: '平遥郡衙', visited: false,
        description: '平遥古城内的著名票号，以严格的管理制度和完善的防伪体系闻名。',
        x: 55, y: 52, width: 180, height: 120 },
      { id: 5, name: '蔚丰厚', visited: false,
        description: '与日升昌齐名的山西票号，以"诚信为本、童叟无欺"著称，业务遍及全国各大商埠。',
        x: 30, y: 60, width: 180, height: 120 },
      { id: 6, name: '钱庄', visited: false,
        description: '钱庄是中国旧时的金融机构，主要经营银钱兑换、存放款等业务，是晋商金融体系的重要组成部分。',
        x: 75, y: 70, width: 180, height: 120 }
    ],
    scale: 1,
    translateX: 0,
    translateY: 0,
    showGuide: true,
    guideText: '掌柜，点击地图上的节点了解晋商历史吧！',
    selectedNode: null,
    touchStartX: 0,
    touchStartY: 0
  },

  onLoad() {
    console.log('=== Map Page Loading ===')
    console.log('Initial nodes:', this.data.nodes)
    
    const visitedNodes = app.globalData.userProgress.visitedNodes
    const visitedCount = visitedNodes.length
    
    console.log('Visited nodes from globalData:', visitedNodes)
    console.log('Visited count:', visitedCount)
    
    // 计算等级和经验
    const level = Math.floor(visitedCount / 3) + 1
    const exp = (visitedCount % 3) * 33
    const coins = visitedCount * 100
    const stars = visitedNodes.length
    
    console.log('Calculated stats:', { level, exp, coins, stars })
    
    const updatedNodes = this.data.nodes.map(node => ({
      ...node,
      visited: visitedNodes.includes(node.id)
    }))
    
    console.log('Updated nodes:', updatedNodes)
    
    this.setData({
      nodes: updatedNodes,
      visitedCount,
      level,
      exp,
      coins,
      stars
    }, () => {
      console.log('=== setData completed ===')
      console.log('Final data:', this.data)
    })
  },

  onNodeTap(e) {
    const id = e.currentTarget.dataset.id
    const node = this.data.nodes.find(n => n.id === id)
    this.setData({ selectedNode: node, showGuide: false })
  },

  closeDetail() {
    this.setData({ selectedNode: null })
  },

  markAsVisited() {
    const node = this.data.selectedNode
    const isNewVisit = !app.globalData.userProgress.visitedNodes.includes(node.id)
    
    if (isNewVisit) {
      app.globalData.userProgress.visitedNodes.push(node.id)
      app.saveUserProgress()
      
      // 游戏化奖励
      const newVisitedCount = this.data.visitedCount + 1
      const newExp = this.data.exp + 33
      const newCoins = this.data.coins + 100
      const newStars = this.data.stars + 1
      
      // 升级检测
      if (newExp >= 100) {
        this.showAchievement({
          iconType: 'star',
          title: '掌柜升级了!',
          desc: `恭喜您升至 Lv.${this.data.level + 1}`
        })
      }
      
      // 完成探索成就
      if (newVisitedCount === this.data.totalNodes) {
        this.showAchievement({
          iconType: 'trophy',
          title: '探索大师',
          desc: '完成所有地图节点探索!'
        })
      }
      
      this.setData({
        visitedCount: newVisitedCount,
        exp: newExp >= 100 ? newExp - 100 : newExp,
        level: newExp >= 100 ? this.data.level + 1 : this.data.level,
        coins: newCoins,
        stars: newStars
      })
      
      // 金币动画
      wx.showToast({ title: '+100金币 +1星', icon: 'none' })
    }
    
    this.setData({
      nodes: this.data.nodes.map(n => 
        n.id === node.id ? {...n, visited: true} : n
      ),
      selectedNode: null
    })
  },
  
  showAchievement(achievement) {
    this.setData({ showAchievement: true, achievement })
    setTimeout(() => {
      this.setData({ showAchievement: false })
    }, 3000)
  },
  
  toggleGuide() {
    this.setData({ guideAnimation: 'shake' })
    setTimeout(() => {
      this.setData({ guideAnimation: '' })
    }, 500)
  },

  onTouchStart(e) {
    if (e.touches.length === 1) {
      this.setData({
        touchStartX: e.touches[0].clientX,
        touchStartY: e.touches[0].clientY
      })
    }
  },

  onTouchMove(e) {
    if (e.touches.length === 1) {
      const deltaX = e.touches[0].clientX - this.data.touchStartX
      const deltaY = e.touches[0].clientY - this.data.touchStartY
      this.setData({
        translateX: this.data.translateX + deltaX,
        translateY: this.data.translateY + deltaY,
        touchStartX: e.touches[0].clientX,
        touchStartY: e.touches[0].clientY
      })
    }
  },

  onTouchEnd() {},

  goToQuiz() {
    if (app.globalData.userProgress.visitedNodes.length === 0) {
      wx.showToast({ title: '请先浏览地图节点', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  }
})
