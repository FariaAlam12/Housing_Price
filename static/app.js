// Find the page elements we need
const form = document.getElementById("house-form");
const button = document.getElementById("predict-button");
const loadingBox = document.getElementById("loading");
const errorBox = document.getElementById("error");
const resultBox = document.getElementById("result");
const priceText = document.getElementById("price");

// Goes up each time an input changes, so we can spot an answer that is out of date
let formVersion = 0;

function clearOutput() {
  resultBox.hidden = true;
  errorBox.hidden = true;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

// Collect the form values in the format the API expects
function readForm() {
  const values = new FormData(form);
  return {
    area: Number(values.get("area")),
    bedrooms: Number(values.get("bedrooms")),
    bathrooms: Number(values.get("bathrooms")),
    stories: Number(values.get("stories")),
    parking: Number(values.get("parking")),
    airconditioning: values.get("airconditioning"),
    furnishingstatus: values.get("furnishingstatus"),
  };
}

// Turn an error response into a message people can read
async function getErrorMessage(response) {
  if (response.status === 422) {
    // FastAPI lists each problem as { loc: ["body", "area"], msg: "..." }
    const body = await response.json();
    const problems = body.detail.map((item) => `${item.loc.at(-1)}: ${item.msg}`);
    return "Please check your input:\n" + problems.join("\n");
  }
  return `The server had a problem (error ${response.status}). Please try again.`;
}

// An old result no longer matches the form once any input changes
form.addEventListener("input", () => {
  formVersion += 1;
  clearOutput();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  clearOutput();
  loadingBox.hidden = false;
  button.disabled = true;
  const sentVersion = formVersion;

  try {
    // A relative URL works both on your computer and on Render
    const response = await fetch("predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(readForm()),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }
    const data = await response.json();

    // Show the price only if the form has not changed while we waited
    if (sentVersion === formVersion) {
      priceText.textContent = Math.round(data.predicted_price).toLocaleString("en-US");
      resultBox.hidden = false;
    }
  } catch (error) {
    // fetch throws a TypeError when it cannot reach the server
    const message = error instanceof TypeError
      ? "Could not reach the server. Check your connection and try again."
      : error.message;
    if (sentVersion === formVersion) {
      showError(message);
    }
  } finally {
    loadingBox.hidden = true;
    button.disabled = false;
  }
});
