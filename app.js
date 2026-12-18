const picker = document.querySelector('#folder')
const tree = document.querySelector('nav')
const summary = document.querySelector('#summary')
const preview = document.querySelector('pre')
const title = document.querySelector('#path')

const ignored = ['node_modules', '__pycache__', 'dist', 'build', 'venv', 'coverage']
const extensions = ['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'h', 'cpp', 'cs',
  'html', 'css', 'sql', 'go', 'rs', 'md', 'rb', 'php', 'vue', 'sh']

let selected

function isSource(path) {
  const parts = path.split('/')
  const name = parts.pop()
  const extension = name.split('.').pop().toLowerCase()
  if (parts.some(part => ignored.includes(part) || part.startsWith('.'))) return false
  return !name.startsWith('.') && name.includes('.') && extensions.includes(extension)
}

async function showFile(file, button) {
  selected?.classList.remove('active')
  selected = button
  button.classList.add('active')
  title.textContent = file.webkitRelativePath
  preview.scrollTop = preview.scrollLeft = 0
  if (file.size > 500000) {
    preview.textContent = 'This file is too large to preview (500 KB limit).'
    return
  }

  preview.textContent = 'Loading…'
  try {
    const code = await file.text()
    // The user might have clicked another file while this one was loading.
    if (selected === button) preview.textContent = code || 'Empty file'
  } catch {
    if (selected === button) preview.textContent = 'Could not read this file. Try opening the folder again.'
  }
}

function loadFolder(files) {
  if (!files.length) return
  selected = null
  tree.replaceChildren()
  title.textContent = 'Source preview'
  preview.textContent = 'Select a file to read its code.'
  const folders = new Map()
  const sources = files.filter(file => isSource(file.webkitRelativePath))
  sources.sort((a, b) => a.webkitRelativePath.localeCompare(b.webkitRelativePath))

  for (const file of sources) {
    const parts = file.webkitRelativePath.split('/')
    const name = parts.pop()
    let parent = tree
    let path = ''
    for (const part of parts) {
      path += '/' + part
      if (!folders.has(path)) {
        const group = document.createElement('details')
        const label = document.createElement('summary')
        label.textContent = part
        group.open = parent === tree
        group.append(label)
        parent.append(group)
        folders.set(path, group)
      }
      parent = folders.get(path)
    }
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => showFile(file, button)
    parent.append(button)
  }
  summary.textContent = sources.length
    ? files[0].webkitRelativePath.split('/')[0] + ' · ' + sources.length + ' source and documentation file(s)'
    : 'No supported files found. Try a folder with Python, JavaScript or Markdown files.'
}

document.querySelector('#open').onclick = () => picker.click()
picker.onchange = () => {
  loadFolder(Array.from(picker.files))
  picker.value = ''
}
