import exifr from 'exifr'
import './style.css'
import './app.css'

type AspectRatio = 'original' | '1:1' | '4:5' | '3:2' | '16:9'

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#" aria-label="Photo Padding — strona główna">
      <span class="brand-mark" aria-hidden="true">P</span>
      <span>photo<span class="brand-light">padding</span></span>
    </a>
    <span class="privacy-note"><span class="privacy-dot"></span> Zdjęcia nie opuszczają Twojego urządzenia</span>
  </header>

  <main class="workspace">
    <section class="intro">
      <p class="eyebrow">PROSTE NARZĘDZIE DO ZDJĘĆ</p>
      <h1>Dodaj zdjęciu trochę przestrzeni.</h1>
      <p class="intro-copy">Dopasuj zdjęcie do wybranych proporcji, nie przycinając go. Wolne miejsce wypełnimy kolorem.</p>
    </section>

    <div class="editor">
      <aside class="settings panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">USTAWIENIA</p>
            <h2>Twoje płótno</h2>
          </div>
          <span class="step-number">01</span>
        </div>

        <label class="field-label" for="ratio-select">Proporcje obrazu</label>
        <select id="ratio-select" class="control">
          <option value="4:5">4:5 · Portret</option>
          <option value="1:1">1:1 · Kwadrat</option>
          <option value="3:2">3:2 · Poziom</option>
          <option value="16:9">16:9 · Szeroki ekran</option>
          <option value="original" selected>Oryginalne proporcje</option>
        </select>

        <p class="field-label color-label">Kolor tła</p>
        <div class="color-picker">
          <div class="color-current">
            <span id="color-swatch" class="color-swatch" aria-hidden="true"></span>
            <span id="color-value">#F2EEE8</span>
          </div>
          <div class="color-presets" role="group" aria-label="Gotowe kolory tła">
            <button class="color-preset" type="button" data-color="#F2EEE8" style="--swatch-color: #F2EEE8" aria-label="Jasny beż" aria-pressed="true" title="Jasny beż"></button>
            <button class="color-preset" type="button" data-color="#FFFFFF" style="--swatch-color: #FFFFFF" aria-label="Biały" title="Biały"></button>
            <button class="color-preset" type="button" data-color="#E6E1D8" style="--swatch-color: #E6E1D8" aria-label="Piaskowy" title="Piaskowy"></button>
            <button class="color-preset" type="button" data-color="#D8E2D8" style="--swatch-color: #D8E2D8" aria-label="Szałwiowy" title="Szałwiowy"></button>
            <button class="color-preset" type="button" data-color="#C9D6E5" style="--swatch-color: #C9D6E5" aria-label="Jasny błękit" title="Jasny błękit"></button>
            <button class="color-preset" type="button" data-color="#EBD3C5" style="--swatch-color: #EBD3C5" aria-label="Brzoskwiniowy" title="Brzoskwiniowy"></button>
            <button class="color-preset" type="button" data-color="#2B2B2B" style="--swatch-color: #2B2B2B" aria-label="Ciemny grafit" title="Ciemny grafit"></button>
            <button class="color-preset" type="button" data-color="#000000" style="--swatch-color: #000000" aria-label="Czarny" title="Czarny"></button>
          </div>
          <div class="custom-color-row">
            <label for="color-hex">Własny kolor HEX</label>
            <input id="color-hex" type="text" value="#F2EEE8" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Wpisz kolor w formacie HEX">
          </div>
          <button id="reset-color" class="text-button" type="button">Przywróć domyślny kolor</button>
        </div>

        <div class="padding-control">
          <div class="padding-heading">
            <label class="field-label" for="padding-range">Padding</label>
            <div class="padding-value">
              <input id="padding-number" type="number" min="0" max="0" step="1" value="0" disabled aria-label="Wartość paddingu w pikselach">
              <span>px</span>
            </div>
          </div>
          <input id="padding-range" class="padding-range-input" type="range" min="0" max="0" step="1" value="0" disabled aria-label="Ustaw padding w pikselach">
          <div class="range-limits"><span>0 px</span><span id="padding-max">0 px</span></div>
        </div>

        <label class="shadow-toggle" for="shadow-toggle">
          <input id="shadow-toggle" type="checkbox">
          <span class="toggle-track" aria-hidden="true"><span></span></span>
          <span class="toggle-copy"><strong>Drop shadow</strong><small>Dodaj cień pod zdjęciem</small></span>
        </label>
        <div id="shadow-options" class="shadow-options" hidden>
          <label class="shadow-setting" for="shadow-blur">
            <span>Rozmycie <output id="shadow-blur-value">1.5%</output></span>
            <input id="shadow-blur" type="range" min="0" max="10" step="0.5" value="1.5">
          </label>
          <label class="shadow-setting" for="shadow-opacity">
            <span>Przezroczystość <output id="shadow-opacity-value">30%</output></span>
            <input id="shadow-opacity" type="range" min="0" max="100" step="1" value="30">
          </label>
          <label class="shadow-setting" for="shadow-offset">
            <span>Przesunięcie <output id="shadow-offset-value">2%</output></span>
            <input id="shadow-offset" type="range" min="0" max="10" step="0.5" value="2">
          </label>
          <p class="shadow-hint">Rozmycie i przesunięcie względem krótszego boku zdjęcia.</p>
        </div>

        <label class="shadow-toggle metadata-toggle" for="metadata-toggle">
          <input id="metadata-toggle" type="checkbox" checked>
          <span class="toggle-track" aria-hidden="true"><span></span></span>
          <span class="toggle-copy"><strong>Podpis z danych EXIF</strong><small>Subtelnie przy dolnej krawędzi zdjęcia</small></span>
        </label>
        <div id="metadata-options" class="metadata-options">
          <p class="metadata-hint">Wybierz informacje do umieszczenia na zdjęciu:</p>
          <label><input type="checkbox" data-exif-field="camera" checked> Aparat</label>
          <label><input type="checkbox" data-exif-field="lens" checked> Obiektyw</label>
          <label><input type="checkbox" data-exif-field="settings" checked> Ustawienia</label>
          <label><input type="checkbox" data-exif-field="date" checked> Data</label>
          <fieldset class="metadata-color-options">
            <legend>Kolor tekstu</legend>
            <div class="metadata-color-choices">
              <label><input type="radio" name="metadata-text-color" value="light" checked> Jasny</label>
              <label><input type="radio" name="metadata-text-color" value="dark"> Ciemny</label>
            </div>
          </fieldset>
          <label><input id="metadata-text-shadow" type="checkbox"> Cień pod tekstem</label>
          <label class="shadow-setting" for="metadata-text-opacity">
            <span>Przezroczystość tekstu <output id="metadata-text-opacity-value">100%</output></span>
            <input id="metadata-text-opacity" type="range" min="0" max="100" step="1" value="100">
          </label>
          <p id="metadata-status" class="metadata-status">Podpis pojawi się, jeśli zdjęcie zawiera dane EXIF.</p>
        </div>

        <div class="divider"></div>
        <div class="file-details" id="file-details" hidden>
          <span class="file-icon" aria-hidden="true">IMG</span>
          <div class="file-copy">
            <strong id="file-name">Zdjęcie</strong>
            <span id="file-dimensions">—</span>
          </div>
          <button id="remove-image" class="icon-button" type="button" aria-label="Usuń zdjęcie">×</button>
        </div>

        <label class="upload-button" for="file-input">
          <span aria-hidden="true">＋</span> Wybierz zdjęcie
        </label>
        <input id="file-input" class="visually-hidden" type="file" accept="image/*">
        <p class="file-hint">JPG, PNG, WebP lub inny format obsługiwany przez przeglądarkę</p>

        <button id="download-button" class="download-button" type="button" disabled>
          Pobierz obraz <span aria-hidden="true">↓</span>
        </button>
        <p class="export-hint">Wynik zostanie zapisany jako PNG.</p>
      </aside>

      <section class="preview-panel panel" aria-label="Podgląd zdjęcia">
        <div class="preview-heading">
          <div>
            <p class="eyebrow">PODGLĄD</p>
            <h2>Efekt końcowy</h2>
          </div>
          <span id="preview-ratio" class="ratio-badge">Oryginalne</span>
        </div>
        <div id="drop-zone" class="drop-zone" tabindex="0" role="button" aria-label="Wybierz zdjęcie lub przeciągnij je tutaj">
          <div id="empty-state" class="empty-state">
            <div class="upload-art" aria-hidden="true"><span></span><span></span><span></span></div>
            <h3>Twoje zdjęcie pojawi się tutaj</h3>
            <p>Przeciągnij plik w to miejsce<br>lub wybierz go z urządzenia.</p>
            <span class="drop-cta">Wybierz zdjęcie</span>
          </div>
          <canvas id="preview-canvas" aria-label="Podgląd obrazu z dodanym tłem" hidden></canvas>
        </div>
        <p id="status-message" class="status-message" aria-live="polite">Wybierz zdjęcie, aby rozpocząć.</p>
      </section>
    </div>
    <footer class="page-footer">Prywatnie i lokalnie — przetwarzanie odbywa się w Twojej przeglądarce.</footer>
  </main>
`

const fileInput = document.querySelector<HTMLInputElement>('#file-input')!
const ratioSelect = document.querySelector<HTMLSelectElement>('#ratio-select')!
const colorValue = document.querySelector<HTMLSpanElement>('#color-value')!
const colorSwatch = document.querySelector<HTMLSpanElement>('#color-swatch')!
const colorHexInput = document.querySelector<HTMLInputElement>('#color-hex')!
const paddingRange = document.querySelector<HTMLInputElement>('#padding-range')!
const paddingNumber = document.querySelector<HTMLInputElement>('#padding-number')!
const paddingMaxLabel = document.querySelector<HTMLSpanElement>('#padding-max')!
const shadowToggle = document.querySelector<HTMLInputElement>('#shadow-toggle')!
const shadowOptions = document.querySelector<HTMLDivElement>('#shadow-options')!
const shadowBlur = document.querySelector<HTMLInputElement>('#shadow-blur')!
const shadowOpacity = document.querySelector<HTMLInputElement>('#shadow-opacity')!
const shadowOffset = document.querySelector<HTMLInputElement>('#shadow-offset')!
const shadowBlurValue = document.querySelector<HTMLOutputElement>('#shadow-blur-value')!
const shadowOpacityValue = document.querySelector<HTMLOutputElement>('#shadow-opacity-value')!
const shadowOffsetValue = document.querySelector<HTMLOutputElement>('#shadow-offset-value')!
const metadataToggle = document.querySelector<HTMLInputElement>('#metadata-toggle')!
const metadataTextShadow = document.querySelector<HTMLInputElement>('#metadata-text-shadow')!
const metadataTextOpacity = document.querySelector<HTMLInputElement>('#metadata-text-opacity')!
const metadataTextOpacityValue = document.querySelector<HTMLOutputElement>('#metadata-text-opacity-value')!
const metadataOptions = document.querySelector<HTMLDivElement>('#metadata-options')!
const metadataStatus = document.querySelector<HTMLParagraphElement>('#metadata-status')!
const canvas = document.querySelector<HTMLCanvasElement>('#preview-canvas')!
const context = canvas.getContext('2d')!
const dropZone = document.querySelector<HTMLDivElement>('#drop-zone')!
const emptyState = document.querySelector<HTMLDivElement>('#empty-state')!
const downloadButton = document.querySelector<HTMLButtonElement>('#download-button')!
const statusMessage = document.querySelector<HTMLParagraphElement>('#status-message')!
const previewRatio = document.querySelector<HTMLSpanElement>('#preview-ratio')!
const fileDetails = document.querySelector<HTMLDivElement>('#file-details')!
const fileName = document.querySelector<HTMLElement>('#file-name')!
const fileDimensions = document.querySelector<HTMLElement>('#file-dimensions')!

type PhotoMetadata = {
  camera?: string
  lens?: string
  settings?: string
  date?: string
}

let currentImage: ImageBitmap | null = null
let currentFile: File | null = null
let currentMetadata: PhotoMetadata = {}
let backgroundColor = '#F2EEE8'

function normalizeHexColor(value: string, allowShort = true): string | null {
  const hex = value.trim().replace(/^#/, '')
  if (allowShort && /^[0-9a-f]{3}$/i.test(hex)) {
    return `#${hex.split('').map((character) => character + character).join('').toUpperCase()}`
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) return `#${hex.toUpperCase()}`
  return null
}

function setBackgroundColor(value: string): void {
  backgroundColor = value
  colorHexInput.value = value
  colorValue.textContent = value
  colorSwatch.style.backgroundColor = value

  document.querySelectorAll<HTMLButtonElement>('.color-preset').forEach((button) => {
    const isSelected = button.dataset.color === value
    button.classList.toggle('is-selected', isSelected)
    button.setAttribute('aria-pressed', String(isSelected))
  })

  drawPreview()
}

function getMetadataLine(): string {
  const selectedFields = new Set(
    Array.from(document.querySelectorAll<HTMLInputElement>('[data-exif-field]:checked'))
      .map((input) => input.dataset.exifField),
  )
  return [
    selectedFields.has('camera') ? currentMetadata.camera : undefined,
    selectedFields.has('lens') ? currentMetadata.lens : undefined,
    selectedFields.has('settings') ? currentMetadata.settings : undefined,
    selectedFields.has('date') ? currentMetadata.date : undefined,
  ].filter(Boolean).join('  ·  ')
}

function drawMetadataOverlay(outputWidth: number, outputHeight: number, line: string, withShadow: boolean): void {
  const shortSide = Math.min(outputWidth, outputHeight)
  const textSize = Math.max(12, Math.round(shortSide * 0.018))
  const availableWidth = outputWidth * 0.89

  context.save()
  context.textAlign = 'center'
  const textColor = document.querySelector<HTMLInputElement>('input[name="metadata-text-color"]:checked')?.value
  const isLightText = textColor !== 'dark'
  context.textBaseline = 'bottom'
  context.fillStyle = isLightText ? '#FFFFFF' : '#252922'
  context.globalAlpha = Number(metadataTextOpacity.value) / 100
  context.shadowColor = withShadow ? 'rgba(0, 0, 0, 0.55)' : 'transparent'
  context.shadowBlur = withShadow ? shortSide * 0.008 : 0
  context.shadowOffsetY = withShadow ? shortSide * 0.002 : 0
  context.font = `500 ${textSize}px "DM Sans", sans-serif`
  let visibleLine = line
  while (visibleLine.length > 1 && context.measureText(visibleLine).width > availableWidth) {
    visibleLine = `${visibleLine.slice(0, -2)}…`
  }
  const baseline = outputHeight - Math.max(4, shortSide * 0.01)
  context.fillText(visibleLine, outputWidth / 2, baseline)
  context.restore()
}

function drawPreview(): void {
  if (!currentImage) return

  const selectedRatio = ratioSelect.value as AspectRatio
  let outputWidth: number
  let outputHeight: number

  if (selectedRatio === 'original') {
    outputWidth = currentImage.width
    outputHeight = currentImage.height
  } else {
    const [unitWidth, unitHeight] = selectedRatio.split(':').map(Number)
    const units = Math.ceil(Math.max(currentImage.width / unitWidth, currentImage.height / unitHeight))
    outputWidth = units * unitWidth
    outputHeight = units * unitHeight
  }

  const metadataLine = metadataToggle.checked ? getMetadataLine() : ''
  const fitScale = Math.min(outputWidth / currentImage.width, outputHeight / currentImage.height)
  const fitWidth = currentImage.width * fitScale
  const fitHeight = currentImage.height * fitScale
  const maxPadding = Math.max(0, Math.floor((Math.min(fitWidth, fitHeight) - 1) / 2))
  paddingRange.max = String(maxPadding)
  paddingNumber.max = String(maxPadding)
  paddingMaxLabel.textContent = `${maxPadding} px`
  paddingRange.disabled = maxPadding === 0
  paddingNumber.disabled = maxPadding === 0

  const padding = Math.min(Number(paddingRange.value), maxPadding)
  paddingRange.value = String(padding)
  paddingNumber.value = String(padding)
  const scale = Math.min(
    (outputWidth - padding * 2) / currentImage.width,
    (outputHeight - padding * 2) / currentImage.height,
  )
  const imageWidth = currentImage.width * scale
  const imageHeight = currentImage.height * scale

  canvas.width = outputWidth
  canvas.height = outputHeight
  context.fillStyle = backgroundColor
  context.fillRect(0, 0, outputWidth, outputHeight)
  if (shadowToggle.checked) {
    context.save()
    const shadowReference = Math.min(imageWidth, imageHeight)
    context.shadowColor = `rgba(25, 29, 24, ${Number(shadowOpacity.value) / 100})`
    context.shadowBlur = shadowReference * Number(shadowBlur.value) / 100
    context.shadowOffsetX = 0
    context.shadowOffsetY = shadowReference * Number(shadowOffset.value) / 100
  }

  context.drawImage(
    currentImage,
    (outputWidth - imageWidth) / 2,
    (outputHeight - imageHeight) / 2,
    imageWidth,
    imageHeight,
  )

  if (shadowToggle.checked) context.restore()
  if (metadataLine) drawMetadataOverlay(outputWidth, outputHeight, metadataLine, metadataTextShadow.checked)

  previewRatio.textContent = selectedRatio === 'original' ? 'Oryginalne' : selectedRatio
  canvas.hidden = false
  emptyState.hidden = true
  downloadButton.disabled = false
  statusMessage.textContent = `${outputWidth} × ${outputHeight} px · gotowe do pobrania${metadataToggle.checked && !metadataLine ? ' · brak danych do podpisu' : ''}`
}

async function loadImage(file: File): Promise<void> {
  if (!file.type.startsWith('image/')) {
    statusMessage.textContent = 'Wybierz plik obrazu, np. JPG, PNG lub WebP.'
    return
  }

  try {
    const newImage = await createImageBitmap(file)
    currentImage?.close()
    currentImage = newImage
    currentFile = file
    currentMetadata = {}
    fileName.textContent = file.name
    fileDimensions.textContent = `${newImage.width} × ${newImage.height} px`
    fileDetails.hidden = false
    drawPreview()

    try {
      const exif = await exifr.parse(file, {
        pick: ['Make', 'Model', 'LensModel', 'Lens', 'FNumber', 'ExposureTime', 'ISO', 'DateTimeOriginal', 'CreateDate'],
      })
      if (currentFile !== file) return
      const camera = [exif?.Make, exif?.Model].filter(Boolean).map(String)
      if (camera.length === 2 && camera[1].toLowerCase().startsWith(camera[0].toLowerCase())) camera.shift()
      const settings: string[] = []
      if (Number.isFinite(exif?.FNumber)) settings.push(`f/${Number(exif.FNumber).toFixed(1).replace(/\.0$/, '')}`)
      if (Number.isFinite(exif?.ExposureTime)) {
        const exposure = Number(exif.ExposureTime)
        settings.push(exposure >= 1 ? `${exposure}s` : `1/${Math.round(1 / exposure)}s`)
      }
      if (Number.isFinite(exif?.ISO)) settings.push(`ISO ${exif.ISO}`)
      const dateValue = exif?.DateTimeOriginal ?? exif?.CreateDate
      let date: string | undefined
      if (dateValue instanceof Date) {
        const parts = new Intl.DateTimeFormat('en-US', {
          year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC',
        }).formatToParts(dateValue)
        const dateParts = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
        date = `${dateParts.year}-${dateParts.month}-${dateParts.day}`
      } else if (typeof dateValue === 'string') {
        const match = dateValue.match(/^(\d{4})[:/-](\d{2})[:/-](\d{2})/)
        date = match ? `${match[1]}-${match[2]}-${match[3]}` : undefined
      }
      currentMetadata = {
        camera: camera.join(' '),
        lens: exif?.LensModel ?? exif?.Lens,
        settings: settings.join(', '),
        date,
      }
      Object.keys(currentMetadata).forEach((key) => {
        if (!currentMetadata[key as keyof PhotoMetadata]) delete currentMetadata[key as keyof PhotoMetadata]
      })
      metadataStatus.textContent = Object.keys(currentMetadata).length
        ? 'Dane odczytano z pliku. Podpis zostanie umieszczony przy dolnej krawędzi zdjęcia.'
        : 'W tym pliku nie znaleziono danych EXIF. Zdjęcie pozostanie bez podpisu.'
      drawPreview()
    } catch {
      if (currentFile === file) {
        currentMetadata = {}
        metadataStatus.textContent = 'Nie udało się odczytać danych EXIF. Zdjęcie pozostanie bez podpisu.'
        drawPreview()
      }
    }
  } catch {
    statusMessage.textContent = 'Nie udało się otworzyć tego obrazu. Spróbuj innego pliku.'
  }
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0]
  if (file) void loadImage(file)
})

ratioSelect.addEventListener('change', drawPreview)

paddingRange.addEventListener('input', () => {
  paddingNumber.value = paddingRange.value
  drawPreview()
})

paddingNumber.addEventListener('input', () => {
  if (paddingNumber.value === '') return
  const value = Math.min(Number(paddingRange.max), Math.max(0, Number(paddingNumber.value)))
  paddingRange.value = String(value)
  paddingNumber.value = String(value)
  drawPreview()
})

paddingNumber.addEventListener('change', () => {
  const value = paddingNumber.value === '' ? 0 : Math.min(Number(paddingRange.max), Math.max(0, Number(paddingNumber.value)))
  paddingNumber.value = String(value)
  paddingRange.value = String(value)
  drawPreview()
})

shadowToggle.addEventListener('change', () => {
  shadowOptions.hidden = !shadowToggle.checked
  drawPreview()
})

metadataToggle.addEventListener('change', () => {
  metadataOptions.hidden = !metadataToggle.checked
  drawPreview()
})

metadataTextShadow.addEventListener('change', drawPreview)

metadataTextOpacity.addEventListener('input', () => {
  metadataTextOpacityValue.value = `${metadataTextOpacity.value}%`
  drawPreview()
})

document.querySelectorAll<HTMLInputElement>('[data-exif-field], input[name="metadata-text-color"]').forEach((input) => {
  input.addEventListener('change', drawPreview)
})

shadowBlur.addEventListener('input', () => {
  shadowBlurValue.value = `${shadowBlur.value}%`
  drawPreview()
})

shadowOpacity.addEventListener('input', () => {
  shadowOpacityValue.value = `${shadowOpacity.value}%`
  drawPreview()
})

shadowOffset.addEventListener('input', () => {
  shadowOffsetValue.value = `${shadowOffset.value}%`
  drawPreview()
})

document.querySelectorAll<HTMLButtonElement>('.color-preset').forEach((button) => {
  button.addEventListener('click', () => {
    const color = button.dataset.color
    if (color) setBackgroundColor(color)
  })
})

colorHexInput.addEventListener('input', () => {
  const color = normalizeHexColor(colorHexInput.value, false)
  if (color) setBackgroundColor(color)
})

colorHexInput.addEventListener('change', () => {
  const color = normalizeHexColor(colorHexInput.value)
  setBackgroundColor(color ?? backgroundColor)
})

document.querySelector<HTMLButtonElement>('#reset-color')!.addEventListener('click', () => {
  setBackgroundColor('#F2EEE8')
})

document.querySelector<HTMLButtonElement>('#remove-image')!.addEventListener('click', () => {
  currentImage?.close()
  currentImage = null
  currentFile = null
  currentMetadata = {}
  metadataStatus.textContent = 'Podpis pojawi się, jeśli zdjęcie zawiera dane EXIF.'
  canvas.hidden = true
  emptyState.hidden = false
  fileDetails.hidden = true
  downloadButton.disabled = true
  paddingRange.max = '0'
  paddingRange.value = '0'
  paddingNumber.max = '0'
  paddingNumber.value = '0'
  paddingRange.disabled = true
  paddingNumber.disabled = true
  paddingMaxLabel.textContent = '0 px'
  fileInput.value = ''
  previewRatio.textContent = ratioSelect.value === 'original' ? 'Oryginalne' : ratioSelect.value
  statusMessage.textContent = 'Wybierz zdjęcie, aby rozpocząć.'
})

dropZone.addEventListener('click', (event) => {
  if (event.target === dropZone || event.target === emptyState || (event.target as HTMLElement).closest('.empty-state')) {
    fileInput.click()
  }
})

dropZone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    fileInput.click()
  }
})

dropZone.addEventListener('dragover', (event) => {
  event.preventDefault()
  dropZone.classList.add('is-dragging')
})

dropZone.addEventListener('dragleave', (event) => {
  if (!dropZone.contains(event.relatedTarget as Node | null)) {
    dropZone.classList.remove('is-dragging')
  }
})

dropZone.addEventListener('drop', (event) => {
  event.preventDefault()
  dropZone.classList.remove('is-dragging')
  const file = event.dataTransfer?.files[0]
  if (file) void loadImage(file)
})

downloadButton.addEventListener('click', () => {
  if (!currentImage || !currentFile) return

  canvas.toBlob((blob) => {
    if (!blob) {
      statusMessage.textContent = 'Nie udało się utworzyć pliku. Spróbuj ponownie.'
      return
    }

    const link = document.createElement('a')
    const objectUrl = URL.createObjectURL(blob)
    const baseName = currentFile!.name.replace(/\.[^.]+$/, '') || 'zdjecie'
    link.href = objectUrl
    link.download = `${baseName}-padding.png`
    link.click()
    URL.revokeObjectURL(objectUrl)
  }, 'image/png')
})