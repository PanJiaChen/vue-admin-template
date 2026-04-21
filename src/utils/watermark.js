let watermarkDOM = null
let observer = null
let isObserving = false

const watermarkId = 'global-watermark'
const watermarkClass = 'global-watermark-class'

function createWatermark({ text, width = 300, height = 200, angle = -30, fontSize = 16, color = 'rgba(0, 0, 0, 0.15)' }) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = width
  canvas.height = height
  ctx.rotate((angle * Math.PI) / 180)
  ctx.font = `${fontSize}px Arial`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, width / 2, height / 2)
  return canvas.toDataURL()
}

function createWatermarkDOM(watermarkUrl, zIndex = 9999) {
  const div = document.createElement('div')
  div.id = watermarkId
  div.className = watermarkClass
  div.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: ${zIndex};
    background-image: url(${watermarkUrl});
    background-repeat: repeat;
  `
  return div
}

function observeWatermark() {
  if (observer) {
    observer.disconnect()
  }

  observer = new MutationObserver((mutations) => {
    let shouldRecreate = false

    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const node of mutation.removedNodes) {
          if (node.id === watermarkId || (node.classList && node.classList.contains(watermarkClass))) {
            shouldRecreate = true
            break
          }
        }
        if (shouldRecreate) break
      }

      if (mutation.type === 'attributes') {
        const target = mutation.target
        if (target.id === watermarkId || (target.classList && target.classList.contains(watermarkClass))) {
          if (mutation.attributeName === 'style' || mutation.attributeName === 'class' || mutation.attributeName === 'id') {
            shouldRecreate = true
            break
          }
        }
      }
    }

    if (shouldRecreate && isObserving) {
      recreateWatermark()
    }
  })

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class', 'id']
  })
}

function recreateWatermark() {
  if (!watermarkDOM || !isObserving) return

  const currentText = watermarkDOM.dataset.text || ''
  const currentWidth = parseInt(watermarkDOM.dataset.width) || 300
  const currentHeight = parseInt(watermarkDOM.dataset.height) || 200
  const currentAngle = parseInt(watermarkDOM.dataset.angle) || -30
  const currentFontSize = parseInt(watermarkDOM.dataset.fontSize) || 16
  const currentColor = watermarkDOM.dataset.color || 'rgba(0, 0, 0, 0.15)'
  const currentZIndex = parseInt(watermarkDOM.dataset.zIndex) || 9999

  const oldWatermark = document.getElementById(watermarkId)
  if (oldWatermark) {
    oldWatermark.remove()
  }

  const watermarkUrl = createWatermark({
    text: currentText,
    width: currentWidth,
    height: currentHeight,
    angle: currentAngle,
    fontSize: currentFontSize,
    color: currentColor
  })

  watermarkDOM = createWatermarkDOM(watermarkUrl, currentZIndex)
  watermarkDOM.dataset.text = currentText
  watermarkDOM.dataset.width = currentWidth
  watermarkDOM.dataset.height = currentHeight
  watermarkDOM.dataset.angle = currentAngle
  watermarkDOM.dataset.fontSize = currentFontSize
  watermarkDOM.dataset.color = currentColor
  watermarkDOM.dataset.zIndex = currentZIndex

  document.body.appendChild(watermarkDOM)
}

export function setWatermark(options = {}) {
  const {
    text = '',
    width = 300,
    height = 200,
    angle = -30,
    fontSize = 16,
    color = 'rgba(0, 0, 0, 0.15)',
    zIndex = 9999
  } = options

  if (!text) {
    removeWatermark()
    return
  }

  const oldWatermark = document.getElementById(watermarkId)
  if (oldWatermark) {
    if (oldWatermark.dataset.text === text) {
      return
    }
    oldWatermark.remove()
  }

  const watermarkUrl = createWatermark({ text, width, height, angle, fontSize, color })
  watermarkDOM = createWatermarkDOM(watermarkUrl, zIndex)

  watermarkDOM.dataset.text = text
  watermarkDOM.dataset.width = width
  watermarkDOM.dataset.height = height
  watermarkDOM.dataset.angle = angle
  watermarkDOM.dataset.fontSize = fontSize
  watermarkDOM.dataset.color = color
  watermarkDOM.dataset.zIndex = zIndex

  document.body.appendChild(watermarkDOM)

  if (!isObserving) {
    isObserving = true
    observeWatermark()
  }
}

export function removeWatermark() {
  isObserving = false

  if (observer) {
    observer.disconnect()
    observer = null
  }

  const watermark = document.getElementById(watermarkId)
  if (watermark) {
    watermark.remove()
  }

  watermarkDOM = null
}

export function updateWatermark(options = {}) {
  setWatermark(options)
}
