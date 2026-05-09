App({
  globalData: {
    userProgress: {
      visitedNodes: [],
      quizScore: 0,
      completedTasks: [],
      collections: [],
      encyclopediaCompleted: false
    },
    currentTask: null
  },
  
  onLaunch() {
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)
    this.loadUserProgress()
  },
  
  loadUserProgress() {
    const progress = wx.getStorageSync('userProgress')
    if (progress) this.globalData.userProgress = progress
  },
  
  saveUserProgress() {
    wx.setStorageSync('userProgress', this.globalData.userProgress)
  }
})
