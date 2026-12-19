const modeModels = {
  truckload: {
    baseFee: 320,
    ratePerMile: 2.45,
    basis: "one full truckload"
  },
  rail: {
    baseFee: 500,
    ratePerMile: 1.15,
    basis: "one representative rail shipment"
  },
  air: {
    baseFee: 150,
    ratePerMile: 4.25,
    basis: "one representative air shipment"
  },
  ocean: {
    baseFee: 650,
    ratePerMile: 0.85,
    basis: "one container shipment"
  },
  waterway: {
    baseFee: 350,
    ratePerMile: 0.65,
    basis: "one representative barge shipment"
  },
  pipeline: {
    baseFee: 200,
    ratePerMile: 0.45,
    basis: "one representative pipeline consignment"
  },
  intermodal: {
    baseFee: 500,
    ratePerMile: 1.55,
    basis: "one container using multiple modes"
  }
};

const form = document.querySelector("#estimate-form");
const modeSelect = document.querySelector("#estimate-mode");
const distanceInput = document.querySelector("#estimate-distance");
const unitSelect = document.querySelector("#estimate-unit");
const modelAssumption = document.querySelector("#model-assumption");
const estimateValue = document.querySelector("#estimate-value");
const estimateBreakdown = document.querySelector("#estimate-breakdown");

if (
  !(form instanceof HTMLFormElement) ||
  !(modeSelect instanceof HTMLSelectElement) ||
  !(distanceInput instanceof HTMLInputElement) ||
  !(unitSelect instanceof HTMLSelectElement) ||
  !(modelAssumption instanceof HTMLElement) ||
  !(estimateValue instanceof HTMLElement) ||
  !(estimateBreakdown instanceof HTMLElement)
) {
  throw new Error("The cost estimator is missing a required page element.");
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const preciseCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const number = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1
});

function getModeModel() {
  const model = modeModels[modeSelect.value];
  if (!model) {
    throw new Error(`No sample cost model is configured for "${modeSelect.value}".`);
  }
  return model;
}

function updateModelAssumption() {
  const model = getModeModel();
  modelAssumption.textContent =
    `Sample assumption for ${model.basis}: ${currency.format(model.baseFee)} base + ` +
    `${preciseCurrency.format(model.ratePerMile)} per mile.`;
}

function resetEstimate() {
  estimateValue.textContent = "Ready when you are";
  estimateBreakdown.textContent = "Enter a distance and calculate to see an example.";
}

modeSelect.addEventListener("change", () => {
  updateModelAssumption();
  resetEstimate();
});
distanceInput.addEventListener("input", () => {
  distanceInput.setCustomValidity("");
  resetEstimate();
});
unitSelect.addEventListener("change", resetEstimate);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  distanceInput.setCustomValidity("");
  if (!form.reportValidity()) {
    return;
  }

  const distance = distanceInput.valueAsNumber;
  if (!Number.isFinite(distance) || distance <= 0) {
    distanceInput.setCustomValidity("Enter a distance greater than zero.");
    form.reportValidity();
    return;
  }
  distanceInput.setCustomValidity("");

  const model = getModeModel();
  const distanceInMiles = unitSelect.value === "km"
    ? distance / 1.609344
    : distance;
  const estimatedCost = model.baseFee + distanceInMiles * model.ratePerMile;

  estimateValue.textContent = `About ${currency.format(estimatedCost)}`;
  estimateBreakdown.textContent =
    `${currency.format(model.baseFee)} base + ${number.format(distanceInMiles)} mi × ` +
    `${preciseCurrency.format(model.ratePerMile)}/mi` +
    (unitSelect.value === "km" ? ` (from ${number.format(distance)} km entered)` : "");
});

updateModelAssumption();
