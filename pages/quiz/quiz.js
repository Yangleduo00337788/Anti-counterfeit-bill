const app = getApp()

Page({
  data: {
    questions: [],
    currentIndex: 0,
    currentQuestion: null,
    selectedOption: null,
    showAnswer: false,
    isCorrect: false,
    score: 0,
    showComplete: false
  },

  onLoad() {
    console.log('快问快答页面加载')
    this.loadQuestions()
  },

  loadQuestions() {
    // 快问快答题目
    const questions = [
      {
        question: '票号的发源地是？',
        options: ['平遥', '太原', '北京', '上海'],
        answer: 0,
        explanation: '中国第一家票号"日升昌"诞生于平遥，平遥是票号的发源地。'
      },
      {
        question: '中国第一家票号"日升昌"创立于哪一年？',
        options: ['清乾隆年间', '清嘉庆年间', '清道光三年（1823年）', '清光绪年间'],
        answer: 2,
        explanation: '日升昌票号创立于清道光三年（1823年），由东家李大全出资、大掌柜雷履泰在平遥创办。'
      },
      {
        question: '票号的核心防伪印章有几种？',
        options: ['3种', '4种', '5种', '6种'],
        answer: 2,
        explanation: '票号主要使用五种核心防伪印章：抬头章、押数章、落地章、骑缝章、防伪章。'
      },
      {
        question: '晋商票号的主要业务是什么？',
        options: ['粮食贸易', '汇兑业务', '丝绸贸易', '茶叶贸易'],
        answer: 1,
        explanation: '晋商票号的核心业务是汇兑，即异地转账服务。'
      },
      {
        question: '骑缝章的主要作用是？',
        options: ['标明票号身份', '防止金额篡改', '防止换页伪造', '确认兑付资格'],
        answer: 2,
        explanation: '骑缝章加盖在票据骑缝处，防止票据被换页、伪造。'
      }
    ]
    
    this.setData({ 
      questions,
      currentQuestion: questions[0]
    })
  },

  selectOption(e) {
    if (this.data.showAnswer) return
    this.setData({ selectedOption: e.currentTarget.dataset.index })
  },

  submitAnswer() {
    console.log('submitAnswer 被调用, selectedOption:', this.data.selectedOption)
    if (this.data.selectedOption === null) {
      wx.showToast({ title: '请选择答案', icon: 'none' })
      return
    }

    const isCorrect = this.data.selectedOption === this.data.currentQuestion.answer
    console.log('答案是否正确:', isCorrect)
    this.setData({ 
      showAnswer: true,
      isCorrect,
      score: isCorrect ? this.data.score + 1 : this.data.score
    })
    
    // 振动反馈
    wx.vibrateShort()
  },

  nextQuestion() {
    console.log('nextQuestion 被调用, currentIndex:', this.data.currentIndex, 'questions.length:', this.data.questions.length)
    const nextIndex = this.data.currentIndex + 1
    
    if (nextIndex >= this.data.questions.length) {
      console.log('所有题目完成，显示完成弹窗')
      app.globalData.userProgress.quizScore = this.data.score
      app.saveUserProgress()
      
      // 确保弹窗显示
      this.setData({ 
        showComplete: true 
      }, () => {
        console.log('弹窗状态已设置，showComplete:', this.data.showComplete)
      })
      
      // 振动反馈
      wx.vibrateShort()
      return
    }

    console.log('进入下一题:', nextIndex)
    this.setData({
      currentIndex: nextIndex,
      currentQuestion: this.data.questions[nextIndex],
      selectedOption: null,
      showAnswer: false,
      isCorrect: false
    })
  },

  goToTask() {
    console.log('goToTask 被调用')
    
    // 先关闭弹窗
    this.setData({ showComplete: false })
    
    // 延迟300ms后跳转，确保UI更新完成
    setTimeout(() => {
      wx.navigateTo({ 
        url: '/pages/task/task',
        success: () => {
          console.log('跳转成功')
        },
        fail: (err) => {
          console.error('跳转失败:', err)
          wx.showToast({ title: '跳转失败', icon: 'none' })
        }
      })
    }, 300)
  }
})
