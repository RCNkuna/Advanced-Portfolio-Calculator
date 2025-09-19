// DOM Elements
const input = document.getElementById("input");
const buttons = document.querySelectorAll(".btn");
const equals = document.getElementById("equals");
const clear = document.getElementById("clear");
const del = document.getElementById("delete");
const historyList = document.getElementById("history-list");
const themeToggle = document.getElementById("theme-toggle");
const modeBtns = document.querySelectorAll(".mode-btn");

const unitSection = document.querySelector(".unit-converter");
const currencySection = document.querySelector(".currency-converter");
const graphSection = document.querySelector(".graphing");
const calculatorButtons = document.getElementById("calculator-buttons");

// History
let history = [];

// =====================
// Calculator Logic
// =====================

// Add button click
buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    const value = btn.textContent;
    if (!btn.classList.contains("equals") && !btn.classList.contains("clear") && !btn.classList.contains("delete")) {
      input.value += value;
    }
  });
});

// Equals click with advanced step-by-step
equals.addEventListener("click", () => {
  const expression = input.value;

  try {
    const steps = generateStepsAdvanced(expression);
    const finalResult = steps[steps.length - 1]; // last step = final result

    // Add all steps to history
    addToHistory(expression + " = " + finalResult, steps);

    input.value = finalResult;
  } catch (err) {
    console.error(err);
    input.value = "Error";
  }
});

// Clear / Delete
clear.addEventListener("click", () => input.value = "");
del.addEventListener("click", () => input.value = input.value.slice(0, -1));

// =====================
// Step-by-Step Calculator
// =====================

function generateStepsAdvanced(expr) {
  let stepList = [];

  // Recursive function to handle parentheses
  function evaluate(expression) {
    expression = expression.replace(/\s+/g, ""); // remove spaces

    // Handle parentheses first
    const parenPattern = /\(([^()]+)\)/;
    while (parenPattern.test(expression)) {
      expression = expression.replace(parenPattern, (_, subExpr) => {
        const subResult = evaluate(subExpr);
        stepList.push(`(${subExpr}) = ${subResult}`);
        return subResult;
      });
    }

    // Multiplication / Division
    const mdPattern = /(-?\d+\.?\d*)([*/])(-?\d+\.?\d*)/;
    while (mdPattern.test(expression)) {
      expression = expression.replace(mdPattern, (_, num1, op, num2) => {
        const n1 = parseFloat(num1);
        const n2 = parseFloat(num2);
        const result = op === "*" ? n1 * n2 : n1 / n2;
        stepList.push(`${num1} ${op} ${num2} = ${result}`);
        return result;
      });
    }

    // Addition / Subtraction
    const asPattern = /(-?\d+\.?\d*)([+-])(-?\d+\.?\d*)/;
    while (asPattern.test(expression)) {
      expression = expression.replace(asPattern, (_, num1, op, num2) => {
        const n1 = parseFloat(num1);
        const n2 = parseFloat(num2);
        const result = op === "+" ? n1 + n2 : n1 - n2;
        stepList.push(`${num1} ${op} ${num2} = ${result}`);
        return result;
      });
    }

    return parseFloat(expression);
  }

  const finalValue = evaluate(expr);
  return [...stepList, finalValue];
}

// Render history
function addToHistory(entry, steps=null) {
  history.push({ entry, step: steps });
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  history.slice(-10).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item.entry;

    if (item.step && item.step.length > 0) {
      const ul = document.createElement("ul");
      item.step.forEach(s => {
        const stepLi = document.createElement("li");
        stepLi.textContent = s;
        stepLi.style.fontSize = "0.9rem";
        stepLi.style.color = "gray";
        ul.appendChild(stepLi);
      });
      li.appendChild(ul);
    }

    historyList.appendChild(li);
  });
}

// =====================
// Dark/Light Mode
// =====================
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// =====================
// Mode Switching
// =====================
modeBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.mode;
    calculatorButtons.classList.add("hidden");
    unitSection.classList.add("hidden");
    currencySection.classList.add("hidden");
    graphSection.classList.add("hidden");

    if (mode === "calc") calculatorButtons.classList.remove("hidden");
    else if (mode === "unit") unitSection.classList.remove("hidden");
    else if (mode === "currency") currencySection.classList.remove("hidden");
    else if (mode === "graph") graphSection.classList.remove("hidden");
  });
});

// =====================
// Unit Converter
// =====================
const unitInput = document.getElementById("unit-input");
const unitFrom = document.getElementById("unit-from");
const unitTo = document.getElementById("unit-to");
const unitBtn = document.getElementById("unit-convert-btn");
const unitResult = document.getElementById("unit-result");

unitBtn.addEventListener("click", () => {
  const val = parseFloat(unitInput.value);
  let result = val;

  if(unitFrom.value === "cm" && unitTo.value === "m") result = val / 100;
  else if(unitFrom.value === "m" && unitTo.value === "cm") result = val * 100;
  else if(unitFrom.value === "kg" && unitTo.value === "lbs") result = val * 2.20462;
  else if(unitFrom.value === "lbs" && unitTo.value === "kg") result = val / 2.20462;

  unitResult.textContent = `${val} ${unitFrom.value} = ${result.toFixed(2)} ${unitTo.value}`;
});

// =====================
// Currency Converter
// =====================
const currencyInput = document.getElementById("currency-input");
const currencyFrom = document.getElementById("currency-from");
const currencyTo = document.getElementById("currency-to");
const currencyBtn = document.getElementById("currency-convert-btn");
const currencyResult = document.getElementById("currency-result");

// Mocked exchange rates
const rates = { USD: 1, ZAR: 18, EUR: 0.92 };

currencyBtn.addEventListener("click", () => {
  const amount = parseFloat(currencyInput.value);
  const from = currencyFrom.value;
  const to = currencyTo.value;

  const converted = amount / rates[from] * rates[to];
  currencyResult.textContent = `${amount} ${from} = ${converted.toFixed(2)} ${to}`;
});

// =====================
// Graphing Mode
// =====================
const graphInput = document.getElementById("graph-input");
const graphBtn = document.getElementById("graph-btn");
const ctx = document.getElementById("graph-canvas").getContext("2d");
let chart;

graphBtn.addEventListener("click", () => {
  const expr = graphInput.value.replace("y=","").trim();

  const xValues = [];
  const yValues = [];

  for(let x=-10; x<=10; x+=0.5){
    xValues.push(x);
    try {
      const y = eval(expr.replaceAll("x", x));
      yValues.push(y);
    } catch {
      yValues.push(null);
    }
  }

  if(chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: xValues,
      datasets: [{
        label: `y = ${expr}`,
        data: yValues,
        borderColor: 'red',
        fill: false,
        tension: 0.1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      },
      scales: {
        x: {
          grid: {
            drawTicks: true,
            drawOnChartArea: true,
            color: (context) => context.tick.value === 0 ? 'black' : '#ccc', // vertical axis
            lineWidth: (context) => context.tick.value === 0 ? 2 : 1
          },
          title: {
            display: true,
            text: 'X-axis'
          },
        },
        y: {
          grid: {
            drawTicks: true,
            drawOnChartArea: true,
            color: (context) => context.tick.value === 0 ? 'black' : '#ccc', // horizontal axis
            lineWidth: (context) => context.tick.value === 0 ? 2 : 1
          },
          title: {
            display: true,
            text: 'Y-axis'
          }
        }
      }
    }
  });
});