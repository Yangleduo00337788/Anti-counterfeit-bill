// 天干地支日期编码
const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊']

// 密码句（示例）
const SECRET_WORDS = [
  '道可道非常道',
  '天地玄黄宇宙洪荒',
  '春眠不觉晓处处闻啼鸟',
  '清明时节雨纷纷',
  '独在异乡为异客'
]

function encode(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()
  
  // 年份用天干地支表示
  const ganIndex = (year - 4) % 10
  const zhiIndex = (year - 4) % 12
  const yearStr = TIAN_GAN[ganIndex] + DI_ZHI[zhiIndex]
  
  // 月份
  const monthStr = MONTHS[month]
  
  // 日期
  const dayStr = convertToChinese(day)
  
  // 随机密码句
  const secretWord = SECRET_WORDS[Math.floor(Math.random() * SECRET_WORDS.length)]
  
  return `${yearStr}年${monthStr}月${dayStr}日 暗记：${secretWord}`
}

function convertToChinese(num) {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const tens = ['', '十', '二十', '三十']
  
  if (num < 10) return digits[num]
  if (num === 10) return '十'
  if (num < 20) return '十' + digits[num % 10]
  
  const ten = Math.floor(num / 10)
  const one = num % 10
  return tens[ten] + (one > 0 ? digits[one] : '')
}

module.exports = {
  encode
}
