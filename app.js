const filterForm = document.querySelector("#filters");
const cards = [...document.querySelectorAll(".group-card")];
const resultCount = document.querySelector("#result-count");
const noResults = document.querySelector("#no-results");
const dialog = document.querySelector("#form-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContext = document.querySelector("#dialog-context");
const joinForm = document.querySelector("#join-form");
const hostForm = document.querySelector("#host-form");
const successMessage = document.querySelector("#form-success");
let previousFocus = null;

function closeCardDetails(exceptCard) {
  for (const card of cards) {
    if (card === exceptCard) continue;
    const button = card.querySelector(".detail-toggle");
    const panel = card.querySelector(".detail-panel");
    button.setAttribute("aria-expanded", "false");
    panel.hidden = true;
  }
}

for (const button of document.querySelectorAll(".detail-toggle")) {
  button.addEventListener("click", () => {
    const card = button.closest(".group-card");
    const panel = card.querySelector(".detail-panel");
    const shouldOpen = button.getAttribute("aria-expanded") !== "true";
    closeCardDetails(card);
    button.setAttribute("aria-expanded", String(shouldOpen));
    panel.hidden = !shouldOpen;
  });
}

function applyFilters() {
  const filters = new FormData(filterForm);
  let visibleCount = 0;

  for (const card of cards) {
    const matches = (filters.get("category") === "all" || card.dataset.category === filters.get("category"))
      && (filters.get("denomination") === "all" || card.dataset.denomination === filters.get("denomination"))
      && (filters.get("mode") === "all" || card.dataset.mode === filters.get("mode"));
    card.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    } else {
      const button = card.querySelector(".detail-toggle");
      button.setAttribute("aria-expanded", "false");
      card.querySelector(".detail-panel").hidden = true;
    }
  }

  resultCount.textContent = `화면 예시 ${visibleCount}개`;
  noResults.hidden = visibleCount > 0;
}

filterForm.addEventListener("change", applyFilters);
applyFilters();

function openRequestForm(type, groupName) {
  previousFocus = document.activeElement;
  const isHostForm = type === "host";
  dialogTitle.textContent = isHostForm ? "모임 소개하기" : "참여 문의하기";
  dialogContext.textContent = isHostForm
    ? "함께 나누는 모임 이야기를 들려주세요."
    : `${groupName || "관심 있는 모임"}에 대해 궁금한 점을 남겨보세요.`;
  joinForm.hidden = isHostForm;
  hostForm.hidden = !isHostForm;
  joinForm.reset();
  hostForm.reset();
  successMessage.hidden = true;
  dialog.querySelector(".privacy-note").hidden = false;
  dialog.showModal();
  dialog.querySelector("input:not([type=hidden])")?.focus();
}

for (const trigger of document.querySelectorAll("[data-open-form]")) {
  trigger.addEventListener("click", () => openRequestForm(trigger.dataset.openForm, trigger.dataset.group));
}

function finishDialog() {
  dialog.close();
}

dialog.querySelector(".dialog-close").addEventListener("click", finishDialog);
dialog.querySelector(".success-close").addEventListener("click", finishDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) finishDialog();
});
dialog.addEventListener("close", () => {
  joinForm.reset();
  hostForm.reset();
  joinForm.hidden = false;
  hostForm.hidden = true;
  successMessage.hidden = true;
  dialog.querySelector(".privacy-note").hidden = false;
  previousFocus?.focus();
});

for (const form of [joinForm, hostForm]) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    form.hidden = true;
    successMessage.hidden = false;
    dialog.querySelector(".privacy-note").hidden = true;
    successMessage.querySelector("button").focus();
  });
}
