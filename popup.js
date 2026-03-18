const MEDIA_TYPES = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'],
  video: ['mp4', 'webm', 'ogg', 'mov'],
  audio: ['mp3', 'wav', 'flac', 'aac'],
  pdf: ['pdf']
};

const TYPE_LABELS = {
  image: '图片',
  video: '视频',
  audio: '音频',
  pdf: 'PDF'
};

function normalizeUrl(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^file:\/\/\//i.test(trimmed)) return trimmed;

  if (/^[a-zA-Z]:[\\/]/.test(trimmed) || trimmed.startsWith('/')) {
    return 'file:///' + trimmed.replace(/\\/g, '/').replace(/^\//, '');
  }

  return trimmed;
}

function detectMediaType(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = pathname.split('.').pop().toLowerCase().split('?')[0];
    for (const [type, extensions] of Object.entries(MEDIA_TYPES)) {
      if (extensions.includes(ext)) return type;
    }
  } catch {
    const ext = url.split('.').pop().toLowerCase().split('?')[0].split('#')[0];
    for (const [type, extensions] of Object.entries(MEDIA_TYPES)) {
      if (extensions.includes(ext)) return type;
    }
  }
  return null;
}

const urlInput = document.getElementById('urlInput');
const clearBtn = document.getElementById('clearBtn');
const previewArea = document.getElementById('previewArea');
const statusBar = document.getElementById('statusBar');

function showGlobalStatus(message, type = '') {
  statusBar.textContent = message;
  statusBar.className = 'status-bar' + (type ? ' ' + type : '');
}

function clearAllPreviews() {
  previewArea.querySelectorAll('video').forEach(v => { v.pause(); v.src = ''; });
  previewArea.querySelectorAll('audio').forEach(a => { a.pause(); a.src = ''; });
  previewArea.innerHTML = '';
  statusBar.textContent = '';
  statusBar.className = 'status-bar';
}

function createPreviewCard(url, type) {
  const card = document.createElement('div');
  card.className = 'preview-card';

  // Header: badge + truncated URL
  const header = document.createElement('div');
  header.className = 'preview-card-header';

  const badge = document.createElement('span');
  badge.className = 'preview-card-badge ' + type;
  badge.textContent = TYPE_LABELS[type];

  const urlLabel = document.createElement('span');
  urlLabel.className = 'preview-card-url';
  urlLabel.textContent = url;
  urlLabel.title = url;

  header.appendChild(badge);
  header.appendChild(urlLabel);
  card.appendChild(header);

  // Body: media element
  const body = document.createElement('div');
  body.className = 'preview-card-body';

  // Status for this card
  const cardStatus = document.createElement('div');
  cardStatus.className = 'preview-card-status loading';
  cardStatus.textContent = '加载中...';

  const clearCardStatus = () => {
    cardStatus.textContent = '';
    cardStatus.className = 'preview-card-status';
  };
  const showCardError = () => {
    cardStatus.textContent = '资源加载失败，请检查链接是否可访问';
    cardStatus.className = 'preview-card-status error';
  };

  switch (type) {
    case 'image': {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '图片预览';
      img.crossOrigin = 'anonymous';
      img.onload = clearCardStatus;
      img.onerror = showCardError;
      img.onclick = () => chrome.tabs.create({ url });
      body.appendChild(img);
      break;
    }
    case 'video': {
      const video = document.createElement('video');
      video.src = url;
      video.controls = true;
      video.preload = 'metadata';
      video.onloadedmetadata = clearCardStatus;
      video.onerror = showCardError;
      body.appendChild(video);
      break;
    }
    case 'audio': {
      const audio = document.createElement('audio');
      audio.src = url;
      audio.controls = true;
      audio.preload = 'metadata';
      audio.onloadedmetadata = clearCardStatus;
      audio.onerror = showCardError;
      body.appendChild(audio);
      break;
    }
    case 'pdf': {
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.title = 'PDF预览';
      iframe.onload = clearCardStatus;
      iframe.onerror = showCardError;
      body.appendChild(iframe);
      break;
    }
  }

  card.appendChild(body);
  card.appendChild(cardStatus);
  return card;
}

function handleInput() {
  const raw = urlInput.value;
  if (!raw.trim()) {
    clearAllPreviews();
    return;
  }

  // Split by newlines, filter empty lines
  const lines = raw.split(/\n/).map(l => l.trim()).filter(Boolean);

  if (lines.length === 0) {
    clearAllPreviews();
    return;
  }

  clearAllPreviews();

  let validCount = 0;
  let errorLines = [];

  lines.forEach((line, index) => {
    const url = normalizeUrl(line);
    if (!url) {
      errorLines.push(`第${index + 1}行: 无效链接`);
      return;
    }

    const type = detectMediaType(url);
    if (!type) {
      errorLines.push(`第${index + 1}行: 不支持的格式`);
      return;
    }

    const card = createPreviewCard(url, type);
    previewArea.appendChild(card);
    validCount++;
  });

  if (errorLines.length > 0 && validCount > 0) {
    showGlobalStatus(`${validCount} 个媒体已加载，${errorLines.length} 个链接无法识别`, 'error');
  } else if (errorLines.length > 0 && validCount === 0) {
    showGlobalStatus(errorLines.join('；'), 'error');
  }
}

// Debounce
let debounceTimer = null;
function debouncedInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(handleInput, 500);
}

// Event listeners
urlInput.addEventListener('input', debouncedInput);
urlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    // Shift+Enter for new line, plain Enter triggers preview
    // But in textarea, Enter naturally adds newline, so we don't prevent default
    // Just refresh the preview after a short delay
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(handleInput, 100);
  }
});

clearBtn.addEventListener('click', () => {
  urlInput.value = '';
  clearAllPreviews();
  urlInput.focus();
});
