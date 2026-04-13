const HUGGING_FACE_API_KEY = ''; // Add your free Hugging Face API key here if you want AI text generation.
const HF_MODEL = 'gpt2';

const THEME_OPTIONS = [
  { value: 'confetti', label: 'Confetti Joy', className: 'theme-confetti' },
  { value: 'elegant', label: 'Golden Elegance', className: 'theme-elegant' },
  { value: 'pastel', label: 'Pastel Hearts', className: 'theme-pastel' },
  { value: 'bold', label: 'Party Pop', className: 'theme-bold' },
  { value: 'floral', label: 'Blossom Calm', className: 'theme-floral' },
];

const RANDOM_WISHES = [
  'Happy Birthday, {recipient}! Hope your day is full of bright smiles and unforgettable moments.',
  'Wishing you a beautiful birthday, {recipient}! May today bring you joy, love, and laughter.',
  'Cheers to you, {recipient}! Have a wonderful birthday and a year full of happy surprises.',
  'Happy Birthday to someone very special! Enjoy every moment of your celebration, {recipient}.',
  'Sending warm birthday wishes to {recipient}! May your day be as fantastic as you are.',
  'Happy Birthday, {recipient}! May today and the year ahead feel like a dream come true.',
  'Best wishes for a happy birthday, {recipient}! May your celebration be filled with joy and love.',
  'Happy Birthday, {recipient}! Hope your day sparkles with happiness and sweet memories.',
];

const CARD_TEMPLATES = [
  'Dear {recipient}, your birthday is the perfect time to celebrate the wonderful person you are. Sending you warm wishes and a big smile. Love, {sender}.',
  'Dear {recipient}, may your special day be filled with joy, laughter, and all the good things you deserve. Happy birthday! From {sender}.',
  'Happy Birthday, {recipient}! I hope this year brings you closer to your dreams with every happy step. With love, {sender}.',
  'To {recipient}, celebrating you today and always. Wishing you a day of bright moments and warm memories. From {sender}.',
  'Dear {recipient}, enjoy every sweet moment of your birthday. May the year ahead bring you new adventures and happiness. Love, {sender}.',
];

const EMOJI_OPTIONS = ['🙌', '✌️', '💖', '🥰', '🥳', '🎂', '🎉', '🎊'];

function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function decorateTextWithEmojis(text) {
  const clean = cleanText(text);
  const emojiCount = Math.random() > 0.4 ? 2 : 1;
  const emojis = Array.from({ length: emojiCount }, () => chooseRandom(EMOJI_OPTIONS)).join(' ');
  return `${clean} ${emojis}`;
}

function encodePayload(payload) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function decodePayload(encoded) {
  return JSON.parse(decodeURIComponent(escape(atob(encoded))));
}

function formatExpiry(isoString) {
  return new Date(isoString).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function cleanText(text) {
  return text.replace(/\n+/g, '\n').trim();
}

async function callHuggingFace(prompt) {
  if (!HUGGING_FACE_API_KEY) {
    throw new Error('Missing API key');
  }

  const response = await fetch(`https://api-inference.huggingface.co/models/${HF_MODEL}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 120, temperature: 0.8 } }),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error || 'AI service error');
  }

  if (Array.isArray(data) && data[0]?.generated_text) {
    return data[0].generated_text;
  }

  if (typeof data.generated_text === 'string') {
    return data.generated_text;
  }

  if (typeof data === 'string') {
    return data;
  }

  return JSON.stringify(data);
}

async function generateBirthdayWish(recipient, relationship, themeLabel) {
  const prompt = `Write a warm birthday wish for ${recipient}, who is a ${relationship}, in a ${themeLabel} style. Keep it short, friendly, and cheerful.`;
  try {
    const result = await callHuggingFace(prompt);
    return cleanText(result);
  } catch {
    return chooseRandom(RANDOM_WISHES)
      .replace('{recipient}', recipient)
      .replace('{relationship}', relationship);
  }
}

async function generateCardMessage(sender, recipient, relationship, themeLabel) {
  const prompt = `Write a birthday card message from ${sender} to ${recipient}, who is a ${relationship}. Use a ${themeLabel} tone and keep it creative, warm, and shareable.`;
  try {
    const result = await callHuggingFace(prompt);
    return cleanText(result);
  } catch {
    return chooseRandom(CARD_TEMPLATES)
      .replace('{recipient}', recipient)
      .replace('{sender}', sender || 'your friend');
  }
}

function buildCardPayload({ sender, recipient, relationship, theme, themeLabel, wishText, cardText }) {
  return {
    sender,
    recipient,
    relationship,
    theme,
    themeLabel,
    wishText,
    cardText,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

function makePreviewUrl(payload) {
  const url = new URL('preview.html', window.location.href);
  url.searchParams.set('data', encodePayload(payload));
  return url.href;
}

function updateCardPreview(payload) {
  const card = document.getElementById('cardPreview');
  const recipientEl = document.getElementById('previewRecipient');
  const senderEl = document.getElementById('previewSender');
  const cardMessageEl = document.getElementById('cardMessage');
  const previewWishEl = document.getElementById('previewWish');

  if (!card) {
    return;
  }

  const themeOption = THEME_OPTIONS.find((option) => option.value === payload.theme) || THEME_OPTIONS[0];
  card.className = `birthday-card ${themeOption.className}`;

  recipientEl.textContent = payload.recipient || 'Friend';
  senderEl.textContent = payload.sender ? `From ${payload.sender}` : 'From your friend';
  cardMessageEl.textContent = payload.cardText || 'Your card message will appear here.';
  previewWishEl.textContent = payload.wishText || 'A birthday wish will appear here.';
}

function displayStatus(message, isError = false) {
  const status = document.getElementById('statusMessage');
  if (status) {
    status.textContent = message;
    status.style.color = isError ? '#b02a37' : '#7a7067';
  }
}

function renderShareLink(url) {
  const shareLinkInput = document.getElementById('shareLink');
  if (shareLinkInput) {
    shareLinkInput.value = url;
  }
}

function copyText(text) {
  if (!navigator.clipboard) {
    return Promise.reject(new Error('Clipboard not supported'));
  }
  return navigator.clipboard.writeText(text);
}

function getThemeDetails(value) {
  return THEME_OPTIONS.find((option) => option.value === value) || THEME_OPTIONS[0];
}

function initHomePage() {
  const senderInput = document.getElementById('senderName');
  const recipientInput = document.getElementById('recipientName');
  const relationshipInput = document.getElementById('relationship');
  const themeInput = document.getElementById('theme');
  const randomWishText = document.getElementById('randomWish');
  const regenerateSameButton = document.getElementById('regenerateSameButton');
  const regenerateNewButton = document.getElementById('regenerateNewButton');
  const generateButton = document.getElementById('generateButton');
  const refreshWishButton = document.getElementById('refreshWishButton');
  const copyLinkButton = document.getElementById('copyLinkButton');
  const sharePanel = document.querySelector('.share-panel');
  const previewPanel = document.querySelector('.preview-panel');
  const pageGrid = document.querySelector('.page-grid');

  let currentPayload = null;

  // Hide preview and share sections initially
  if (sharePanel) {
    sharePanel.style.display = 'none';
    sharePanel.classList.add('animated-panel');
  }
  if (previewPanel) {
    previewPanel.style.display = 'none';
    previewPanel.classList.add('animated-panel');
  }
  if (pageGrid) {
    pageGrid.classList.remove('preview-visible');
  }

  function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('show');
    }
  }

  function hideError(elementId) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
      errorEl.classList.remove('show');
    }
  }

  function clearErrors() {
    hideError('senderNameError');
    hideError('recipientNameError');
  }

  function validateInputs() {
    const sender = senderInput.value.trim();
    const recipient = recipientInput.value.trim();
    let isValid = true;

    if (!sender) {
      showError('senderNameError', 'Enter your name!');
      isValid = false;
    } else {
      hideError('senderNameError');
    }

    if (!recipient) {
      showError('recipientNameError', 'Enter recipient name!');
      isValid = false;
    } else {
      hideError('recipientNameError');
    }

    return isValid;
  }

  async function updateRandomWish() {
    const recipient = recipientInput.value.trim() || 'Friend';
    const relationship = relationshipInput.value;
    const themeLabel = getThemeDetails(themeInput.value).label;

    const wish = await generateBirthdayWish(recipient, relationship, themeLabel);
    if (randomWishText) {
      randomWishText.textContent = wish;
    }
    return wish;
  }

  async function buildPreview({ useDifferentTheme = false } = {}) {
    if (!validateInputs()) {
      return;
    }

    const sender = senderInput.value.trim();
    const recipient = recipientInput.value.trim();
    const relationship = relationshipInput.value;
    let themeValue = themeInput.value;

    if (useDifferentTheme) {
      const otherThemes = THEME_OPTIONS.filter((option) => option.value !== themeValue);
      const nextTheme = chooseRandom(otherThemes);
      themeValue = nextTheme.value;
      themeInput.value = themeValue;
    }

    const themeLabel = getThemeDetails(themeValue).label;
    displayStatus('Generating your preview...');

    const [wishTextRaw, cardTextRaw] = await Promise.all([
      generateBirthdayWish(recipient, relationship, themeLabel),
      generateCardMessage(sender, recipient, relationship, themeLabel),
    ]);

    const wishText = decorateTextWithEmojis(wishTextRaw);
    const cardText = decorateTextWithEmojis(cardTextRaw);

    const payload = buildCardPayload({
      sender,
      recipient,
      relationship,
      theme: themeValue,
      themeLabel,
      wishText,
      cardText,
    });

    currentPayload = payload;
    updateCardPreview(payload);
    renderShareLink(makePreviewUrl(payload));

    // Show the preview and share sections with animation
    if (pageGrid) {
      pageGrid.classList.add('preview-visible');
    }

    [previewPanel, sharePanel].forEach((panel) => {
      if (panel) {
        panel.style.display = 'block';
        requestAnimationFrame(() => panel.classList.add('visible'));
      }
    });

    displayStatus('Preview ready. Copy the link to share the card.');
  }

  generateButton?.addEventListener('click', () => buildPreview({ useDifferentTheme: false }));

  refreshWishButton?.addEventListener('click', () => {
    window.location.reload();
  });

  regenerateSameButton?.addEventListener('click', async () => {
    if (!currentPayload) {
      displayStatus('Generate a card first before regenerating.', true);
      return;
    }

    const sender = currentPayload.sender;
    const recipient = currentPayload.recipient;
    const relationship = currentPayload.relationship;
    const themeLabel = currentPayload.themeLabel;

    displayStatus('Regenerating with the same prompt...');

    const [wishTextRaw, cardTextRaw] = await Promise.all([
      generateBirthdayWish(recipient, relationship, themeLabel),
      generateCardMessage(sender, recipient, relationship, themeLabel),
    ]);

    currentPayload = buildCardPayload({
      ...currentPayload,
      wishText: decorateTextWithEmojis(wishTextRaw),
      cardText: decorateTextWithEmojis(cardTextRaw),
    });

    updateCardPreview(currentPayload);
    renderShareLink(makePreviewUrl(currentPayload));
    displayStatus('Generated a new version with the same theme.');
  });

  regenerateNewButton?.addEventListener('click', async () => {
    if (!currentPayload) {
      displayStatus('Generate a card first before regenerating.', true);
      return;
    }

    await buildPreview({ useDifferentTheme: true });
  });

  copyLinkButton?.addEventListener('click', async () => {
    const shareLinkInput = document.getElementById('shareLink');
    if (shareLinkInput && shareLinkInput.value) {
      try {
        await copyText(shareLinkInput.value);
        displayStatus('Link copied to clipboard.');
      } catch (error) {
        displayStatus('Clipboard copy failed. Please copy manually.', true);
      }
    }
  });

  // Clear errors when user starts typing
  senderInput?.addEventListener('input', () => hideError('senderNameError'));
  recipientInput?.addEventListener('input', () => hideError('recipientNameError'));

  // Add enter key navigation
  senderInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      recipientInput?.focus();
    }
  });

  recipientInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      relationshipInput?.focus();
    }
  });

  relationshipInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      themeInput?.focus();
    }
  });

  themeInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      generateButton?.click();
    }
  });

  updateRandomWish();
}

function renderPreviewPage(payload) {
  const previewCard = document.getElementById('previewCard');
  const infoRecipient = document.getElementById('infoRecipient');
  const infoSender = document.getElementById('infoSender');
  const infoRelationship = document.getElementById('infoRelationship');
  const infoTheme = document.getElementById('infoTheme');
  const expiryText = document.getElementById('expiryText');
  const cardMessage = document.getElementById('previewCardMessage');
  const previewWish = document.getElementById('previewWishText');
  const cardHeader = document.getElementById('previewCardHeader');
  const previewSender = document.getElementById('previewCardSender');

  if (!previewCard || !infoRecipient || !cardMessage || !previewWish || !cardHeader || !previewSender) {
    return;
  }

  const themeOption = getThemeDetails(payload.theme);
  previewCard.className = `birthday-card ${themeOption.className}`;
  infoRecipient.textContent = payload.recipient;
  infoSender.textContent = payload.sender || 'Your friend';
  infoRelationship.textContent = payload.relationship;
  infoTheme.textContent = themeOption.label;
  expiryText.textContent = `Expires: ${formatExpiry(payload.expiresAt)}`;
  cardHeader.textContent = `Happy Birthday, ${payload.recipient}!`;
  cardMessage.textContent = payload.cardText;
  previewWish.textContent = payload.wishText;
  previewSender.textContent = payload.sender ? `From ${payload.sender}` : 'From your friend';
}

function showPreviewError(message) {
  const main = document.querySelector('main');
  if (main) {
    main.innerHTML = `<div class="panel"><h2>Preview unavailable</h2><p>${message}</p><a href="index.html">Back to editor</a></div>`;
  }
}

async function initPreviewPage() {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get('data');

  if (!encoded) {
    showPreviewError('No card data was found in this link.');
    return;
  }

  let payload;
  try {
    payload = decodePayload(encoded);
  } catch (error) {
    showPreviewError('The preview data is invalid or corrupted.');
    return;
  }

  if (new Date(payload.expiresAt) < new Date()) {
    showPreviewError('This preview link has expired.');
    return;
  }

  renderPreviewPage(payload);

  const toggleDetailsButton = document.getElementById('toggleDetailsButton');
  const detailsPanel = document.getElementById('detailsPanel');

  let detailsVisible = false;

  function hideDetails() {
    if (detailsVisible) {
      detailsPanel?.classList.remove('details-visible');
      detailsPanel?.classList.add('details-hidden');
      toggleDetailsButton.textContent = 'Show details';
      detailsVisible = false;
    }
  }

  toggleDetailsButton?.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent the document click from firing
    detailsVisible = !detailsVisible;
    if (detailsVisible) {
      detailsPanel?.classList.remove('details-hidden');
      detailsPanel?.classList.add('details-visible');
      toggleDetailsButton.textContent = 'Hide details';
    } else {
      detailsPanel?.classList.remove('details-visible');
      detailsPanel?.classList.add('details-hidden');
      toggleDetailsButton.textContent = 'Show details';
    }
  });

  // Hide details when clicking anywhere on the page
  document.addEventListener('click', hideDetails);
}

function initPage() {
  const pageType = document.body.dataset.page;
  if (pageType === 'preview') {
    initPreviewPage();
  } else {
    initHomePage();
  }
}

initPage();
