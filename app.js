const codeInput = document.querySelector("#codeInput");
const reviewOutput = document.querySelector("#reviewOutput");
const languageSelect = document.querySelector("#language");
const reviewTypeSelect = document.querySelector("#reviewType");
const reviewButton = document.querySelector("#reviewButton");
const sampleButton = document.querySelector("#sampleButton");
const copyButton = document.querySelector("#copyButton");

const sampleCode = `function calculateTotal(items) {
  let total = 0;

  for (let i = 0; i <= items.length; i++) {
    total += items[i].price;
  }

  return total;
}`;

sampleButton.addEventListener("click", function () {
  codeInput.value = sampleCode;
  reviewOutput.textContent = "Sample loaded. Click Review Code.";
});

reviewButton.addEventListener("click", async function () {
  const code = codeInput.value.trim();

  if (code === "") {
    reviewOutput.textContent = "Please paste some code first.";
    return;
  }

  reviewButton.disabled = true;
  reviewButton.textContent = "Reviewing...";
  reviewOutput.textContent = "AI is reviewing your code...";

  try {
    const response = await fetch("/api/review", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        code: code,
        language: languageSelect.value,
        reviewType: reviewTypeSelect.value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    reviewOutput.textContent = data.review;
  } catch (error) {
    reviewOutput.textContent = error.message;
  }

  reviewButton.disabled = false;
  reviewButton.textContent = "Review Code";
});

copyButton.addEventListener("click", async function () {
  await navigator.clipboard.writeText(reviewOutput.textContent);
  copyButton.textContent = "Copied";

  setTimeout(function () {
    copyButton.textContent = "Copy";
  }, 1000);
});

codeInput.value = sampleCode;
