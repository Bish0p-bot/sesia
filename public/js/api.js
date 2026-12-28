// Общие функции для обеих страниц

// Запрос к серверу. При ошибке выбрасывает Error с текстом от сервера
async function api(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.error ?? 'Ошибка сервера');
    error.status = response.status;
    throw error;
  }
  return data;
}

// Показывает текст ошибки, а при пустом тексте скрывает элемент
function showError(element, text) {
  element.textContent = text;
  element.hidden = !text;
}
