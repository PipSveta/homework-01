const form = document.querySelector("#registration-form");
const message = document.querySelector("#form-message");

function showMessage(text, type) {
  message.textContent = text;
  message.className = `form-message ${type}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = form.elements.name?.value.trim() ?? "";
  const email = (form.elements.email ?? form.querySelector('input[type="email"]'))?.value.trim() ?? "";
  const password = form.elements.password?.value ?? "";

  if (!name || !email || !password) {
    showMessage("Заповніть усі поля.", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showMessage("Введіть коректну електронну пошту.", "error");
    return;
  }

  if (password.length < 8) {
    showMessage("Пароль має містити щонайменше 8 символів.", "error");
    return;
  }

  showMessage(`Вітаємо, ${name}! Реєстрацію завершено.`, "success");
  form.reset();
});