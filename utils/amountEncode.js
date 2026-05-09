// 古代金额安全编码系统
const AMOUNT_CODES = {
  '0': '〇',
  '1': '壹',
  '2': '贰',
  '3': '叁',
  '4': '肆',
  '5': '伍',
  '6': '陆',
  '7': '柒',
  '8': '捌',
  '9': '玖'
}

const UNITS = ['', '拾', '佰', '仟', '万', '拾万', '佰万', '仟万']

// 密码字（防伪标记）
const SECRET_MARKERS = [
  '戥秤平准',
  '童叟无欺',
  '货真价实',
  '诚信为本',
  '信义为先'
]

function encode(amount) {
  if (!amount || amount === 0) return '零两'
  
  const amountStr = amount.toString()
  let result = ''
  let len = amountStr.length
  
  for (let i = 0; i < len; i++) {
    const digit = amountStr[i]
    const code = AMOUNT_CODES[digit]
    const unit = UNITS[len - i - 1]
    
    if (digit === '0') {
      if (i < len - 1 && amountStr[i + 1] !== '0') {
        result += code
      }
    } else {
      result += code + unit
    }
  }
  
  // 添加单位
  result += '两纹银'
  
  // 添加防伪密码标记
  const marker = SECRET_MARKERS[Math.floor(Math.random() * SECRET_MARKERS.length)]
  result += ` （${marker}）`
  
  return result
}

function decode(encodedAmount) {
  // 解码功能（可选实现）
  return 0
}

module.exports = {
  encode,
  decode
}
