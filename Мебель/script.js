const quizData = [
  {
    question: "Какой тип мебели вам нужен?",
    options: ["Кухня", "Шкаф-купе", "Гардеробная", "Комплексный проект"]
  },
  {
    question: "Какой ориентировочный бюджет?",
    options: ["До 150 000 ₽", "150 000-300 000 ₽", "300 000-500 000 ₽", "От 500 000 ₽"]
  },
  {
    question: "Когда хотите начать проект?",
    options: ["Как можно скорее", "В течение месяца", "Через 1-3 месяца", "Пока изучаю варианты"]
  },
  {
    question: "В каком помещении планируется мебель?",
    options: ["Квартира", "Частный дом", "Офис/коммерция", "Другое"]
  }
];

const companyWhatsApp = "79990000000";

const quizState = {
  step: 0,
  answers: {}
};

const quizContainer = document.getElementById("quizContainer");
const quizStatus = document.getElementById("quizStatus");
const progressBar = document.getElementById("quizProgressBar");

function setProgress() {
  const totalSteps = quizData.length + 1;
  const percent = ((quizState.step + 1) / totalSteps) * 100;
  progressBar.style.width = `${percent}%`;
}

function renderQuestion() {
  const current = quizData[quizState.step];
  setProgress();

  quizContainer.innerHTML = `
    <h3>${current.question}</h3>
    <div class="quiz-options">
      ${current.options
        .map(
          (option) => `<button class="quiz-option" type="button" data-answer="${option}">${option}</button>`
        )
        .join("")}
    </div>
  `;

  document.querySelectorAll(".quiz-option").forEach((button) => {
    button.addEventListener("click", () => {
      quizState.answers[`q${quizState.step + 1}`] = button.dataset.answer;
      quizState.step += 1;

      if (quizState.step < quizData.length) {
        renderQuestion();
      } else {
        renderContactForm();
      }
    });
  });
}

function formatLeadForMessage(lead) {
  return [
    "Новая заявка с сайта:",
    `1) Тип мебели: ${lead.q1}`,
    `2) Бюджет: ${lead.q2}`,
    `3) Срок старта: ${lead.q3}`,
    `4) Помещение: ${lead.q4}`,
    `Имя: ${lead.name}`,
    `Контакт: ${lead.phone}`,
    `Комментарий: ${lead.comment || "-"}`
  ].join("\n");
}

function renderContactForm() {
  setProgress();

  quizContainer.innerHTML = `
    <h3>Куда отправить расчет?</h3>
    <form id="leadForm" class="quiz-contact">
      <input class="input" type="text" name="name" placeholder="Ваше имя" required>
      <input class="input" type="tel" name="phone" placeholder="Телефон / WhatsApp / Telegram" required>
      <textarea class="textarea" name="comment" placeholder="Комментарий (необязательно)"></textarea>
      <div class="quiz-inline">
        <button class="btn btn-primary" type="submit">Отправить заявку</button>
        <button class="btn btn-ghost" type="button" id="restartQuiz">Пройти заново</button>
      </div>
    </form>
  `;

  const form = document.getElementById("leadForm");
  const restart = document.getElementById("restartQuiz");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const lead = {
      ...quizState.answers,
      name: formData.get("name"),
      phone: formData.get("phone"),
      comment: formData.get("comment") || ""
    };

    console.log("Новая заявка:", lead);

    const message = encodeURIComponent(formatLeadForMessage(lead));
    const waLink = `https://wa.me/${companyWhatsApp}?text=${message}`;

    quizStatus.textContent = "Спасибо! Заявка готова. Сейчас откроется WhatsApp для отправки.";
    quizStatus.classList.add("success");

    window.open(waLink, "_blank", "noopener,noreferrer");
    form.reset();
  });

  restart.addEventListener("click", resetQuiz);
}

function resetQuiz() {
  quizState.step = 0;
  quizState.answers = {};
  quizStatus.textContent = "";
  quizStatus.classList.remove("success");
  renderQuestion();
}

renderQuestion();
