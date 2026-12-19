export const QUALITY = {
  goodWidth: 1280,
  goodHeight: 720,
  minWidth: 640,
  minHeight: 480,
  maxBytes: 5 * 1024 * 1024
}

export function assessImageQuality(image) {
  if (!image) return null
  const { width, height, size } = image

  if (width >= QUALITY.goodWidth && height >= QUALITY.goodHeight && size < QUALITY.maxBytes) {
    return { label: 'Good', tone: 'good', note: 'Resolution and file size meet the preferred capture profile.' }
  }

  if (width >= QUALITY.minWidth && height >= QUALITY.minHeight) {
    return { label: 'Acceptable', tone: 'warn', note: 'Usable capture. Consider a higher resolution for fine detail.' }
  }

  return { label: 'Poor', tone: 'bad', note: 'Retake with better lighting or a higher resolution camera.' }
}
