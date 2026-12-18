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
          <option value="4:5" selected>4:5 · Portret</option>
          <option value="1:1">1:1 · Kwadrat</option>
          <option value="3:2">3:2 · Poziom</option>
          <option value="16:9">16:9 · Szeroki ekran</option>
          <option value="original">Oryginalne proporcje</option>
        </select>

        <label class="field-label color-label" for="background-color">Kolor tła</label>
        <div class="color-control">
          <input id="background-color" type="color" value="#f2eee8" aria-label="Wybierz kolor tła">
          <span id="color-value">#F2EEE8</span>
          <button id="reset-color" class="text-button" type="button">Przywróć</button>
        </div>

        <div class="padding-control">
          <div class="padding-heading">
            <label class="field-label" for="padding-range">Padding</label>
            <div class="padding-value">
              <input id="padding-number" type="number" min="0" max="40" step="1" value="0" aria-label="Wartość paddingu w procentach">
              <span>%</span>
            </div>
          </div>
          <input id="padding-range" class="padding-range-input" type="range" min="0" max="40" step="1" value="0" aria-label="Ustaw padding od 0 do 40 procent">
          <div class="range-limits"><span>0%</span><span>40%</span></div>
        </div>

        <label class="shadow-toggle" for="shadow-toggle">
          <input id="shadow-toggle" type="checkbox">
          <span class="toggle-track" aria-hidden="true"><span></span></span>
          <span class="toggle-copy"><strong>Drop shadow</strong><small>Dodaj cień pod zdjęciem</small></span>
        </label>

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
          <span id="preview-ratio" class="ratio-badge">4:5</span>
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
const colorInput = document.querySelector<HTMLInputElement>('#background-color')!
const colorValue = document.querySelector<HTMLSpanElement>('#color-value')!
const paddingRange = document.querySelector<HTMLInputElement>('#padding-range')!
const paddingNumber = document.querySelector<HTMLInputElement>('#padding-number')!
const shadowToggle = document.querySelector<HTMLInputElement>('#shadow-toggle')!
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

let currentImage: ImageBitmap | null = null
let currentFile: File | null = null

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

  const scale = Math.min(outputWidth / currentImage.width, outputHeight / currentImage.height)
  const paddingScale = 1 - Number(paddingRange.value) / 100
  const imageWidth = currentImage.width * scale * paddingScale
  const imageHeight = currentImage.height * scale * paddingScale

  canvas.width = outputWidth
  canvas.height = outputHeight
  context.fillStyle = colorInput.value
  context.fillRect(0, 0, outputWidth, outputHeight)
  if (shadowToggle.checked) {
    context.save()
    context.shadowColor = 'rgba(25, 29, 24, 0.32)'
    context.shadowBlur = Math.max(4, Math.round(outputWidth * 0.008))
    context.shadowOffsetX = 0
    context.shadowOffsetY = Math.max(2, Math.round(outputWidth * 0.004))
  }

  context.drawImage(
    currentImage,
    (outputWidth - imageWidth) / 2,
    (outputHeight - imageHeight) / 2,
    imageWidth,
    imageHeight,
  )

  if (shadowToggle.checked) context.restore()

  previewRatio.textContent = selectedRatio === 'original' ? 'Oryginalne' : selectedRatio
  canvas.hidden = false
  emptyState.hidden = true
  downloadButton.disabled = false
  statusMessage.textContent = `${outputWidth} × ${outputHeight} px · gotowe do pobrania`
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
    fileName.textContent = file.name
    fileDimensions.textContent = `${newImage.width} × ${newImage.height} px`
    fileDetails.hidden = false
    drawPreview()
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
  const value = Math.min(40, Math.max(0, Number(paddingNumber.value)))
  paddingRange.value = String(value)
  paddingNumber.value = String(value)
  drawPreview()
})

paddingNumber.addEventListener('change', () => {
  const value = paddingNumber.value === '' ? 0 : Math.min(40, Math.max(0, Number(paddingNumber.value)))
  paddingNumber.value = String(value)
  paddingRange.value = String(value)
  drawPreview()
})

shadowToggle.addEventListener('change', drawPreview)

colorInput.addEventListener('input', () => {
  colorValue.textContent = colorInput.value.toUpperCase()
  drawPreview()
})

document.querySelector<HTMLButtonElement>('#reset-color')!.addEventListener('click', () => {
  colorInput.value = '#f2eee8'
  colorValue.textContent = colorInput.value.toUpperCase()
  drawPreview()
})

document.querySelector<HTMLButtonElement>('#remove-image')!.addEventListener('click', () => {
  currentImage?.close()
  currentImage = null
  currentFile = null
  canvas.hidden = true
  emptyState.hidden = false
  fileDetails.hidden = true
  downloadButton.disabled = true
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
