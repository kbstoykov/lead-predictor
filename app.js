const translations = {
  en: {
    language: "Language",
    currency: "Currency",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    averageOrderValue: "Avg. Order Value",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate",
    month: "Month",
    people: "people",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    datesRequired: "Enter campaign start and end dates.",
    datesOrder: "Campaign end must be after campaign start."
  },
  bg: {
    language: "Език",
    currency: "Валута",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общ оборот",
    averageOrderValue: "Средна стойност на поръчка",
    leadResponseRate: "Процент конверсия на Leads",
    prospectResponseRate: "Процент конверсия на Prospects",
    month: "Месец",
    people: "души",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    datesRequired: "Въведете начална и крайна дата на кампанията.",
    datesOrder: "Крайната дата трябва да е след началната."
  }
};

const currencySymbols = {
  USD: "$",
  EUR: "€",
  BGN: "лв."
};

const campaignParameters = {
  language: "en",
  currency: "USD",
  campaignStart: "2026-05-08",
  campaignEnd: "2026-11-04",
  totalRevenue: 10000,
  averageOrderValue: 1000,
  leadResponseRate: 40,
  prospectResponseRate: 20
};

const languageSelect = document.querySelector("#language-select");
const currencySelect = document.querySelector("#currency-select");
const campaignStart = document.querySelector("#campaign-start");
const campaignEnd = document.querySelector("#campaign-end");
const totalRevenue = document.querySelector("#total-revenue");
const averageOrderValue = document.querySelector("#average-order-value");
const leadResponseRate = document.querySelector("#lead-response-rate");
const prospectResponseRate = document.querySelector("#prospect-response-rate");
const leadResponseOutput = document.querySelector("#lead-response-output");
const prospectResponseOutput = document.querySelector("#prospect-response-output");
const prospectsValue = document.querySelector("#prospects-value");
const leadsValue = document.querySelector("#leads-value");
const customersValue = document.querySelector("#customers-value");
const leadRateValue = document.querySelector("#lead-rate-value");
const customerRateValue = document.querySelector("#customer-rate-value");
const calculationMessage = document.querySelector("#calculation-message");
const leadsProgress = document.querySelector(".metric-leads .progress span");
const customersProgress = document.querySelector(".metric-customers .progress span");
const chartRows = document.querySelector("#chart-rows");
const chartXAxis = document.querySelector("#chart-x-axis");

function updateLanguage(language) {
  campaignParameters.language = language;
  document.documentElement.lang = language;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = translations[language][key];
  });

  const flag = document.querySelector(".flag");
  flag.textContent = language === "bg" ? "🇧🇬" : "🇬🇧";
  languageSelect.setAttribute("aria-label", language === "bg" ? "Език" : "Language");
  totalRevenue.setAttribute("aria-label", translations[language].totalRevenue);
  averageOrderValue.setAttribute("aria-label", translations[language].averageOrderValue);
  calculateResults();
}

function updateCurrency(currency) {
  campaignParameters.currency = currency;
  document.querySelectorAll(".currency-symbol").forEach((symbol) => {
    symbol.textContent = currencySymbols[currency];
  });
}

function calculateResults() {
  const revenue = Number(totalRevenue.value);
  const averageOrder = Number(averageOrderValue.value);
  const leadRate = Number(leadResponseRate.value);
  const prospectRate = Number(prospectResponseRate.value);
  let message = "";

  if (!campaignStart.value || !campaignEnd.value) {
    message = translations[campaignParameters.language].datesRequired;
  } else if (campaignEnd.value <= campaignStart.value) {
    message = translations[campaignParameters.language].datesOrder;
  } else if (totalRevenue.value === "" || averageOrderValue.value === "") {
    message = campaignParameters.language === "bg"
      ? "Попълнете оборот и средна стойност на поръчка."
      : "Enter total revenue and average order value.";
  } else if (!Number.isFinite(revenue) || revenue <= 0) {
    message = campaignParameters.language === "bg"
      ? "Общият оборот трябва да бъде по-голям от нула."
      : "Total revenue must be greater than zero.";
  } else if (!Number.isFinite(averageOrder) || averageOrder <= 0) {
    message = campaignParameters.language === "bg"
      ? "Средната стойност на поръчка трябва да бъде по-голяма от нула."
      : "Average order value must be greater than zero.";
  } else if (!Number.isFinite(leadRate) || leadRate <= 0 || leadRate > 100) {
    message = campaignParameters.language === "bg"
      ? "Процентът на Lead Response трябва да е между 1 и 100."
      : "Lead response rate must be between 1 and 100.";
  } else if (!Number.isFinite(prospectRate) || prospectRate <= 0 || prospectRate > 100) {
    message = campaignParameters.language === "bg"
      ? "Процентът на Prospect Response трябва да е между 1 и 100."
      : "Prospect response rate must be between 1 and 100.";
  }

  calculationMessage.textContent = message;

  if (message) {
    prospectsValue.textContent = "–";
    leadsValue.textContent = "–";
    customersValue.textContent = "–";
    leadsProgress.style.width = "0%";
    customersProgress.style.width = "0%";
    renderChart(null);
    return;
  }

  const customers = Math.ceil(revenue / averageOrder);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);

  customersValue.textContent = customers.toLocaleString();
  leadsValue.textContent = leads.toLocaleString();
  prospectsValue.textContent = prospects.toLocaleString();
  leadRateValue.textContent = `${Math.round(leads / prospects * 100)}%`;
  customerRateValue.textContent = `${Math.round(customers / prospects * 100)}%`;
  leadsProgress.style.width = `${leads / prospects * 100}%`;
  customersProgress.style.width = `${customers / prospects * 100}%`;

  renderChart({
    monthCount: getCampaignMonths(campaignStart.value, campaignEnd.value),
    startDate: parseDate(campaignStart.value),
    totals: { prospects, leads, customers }
  });
}

function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function getCampaignMonths(start, end) {
  const days = (parseDate(end) - parseDate(start)) / 86400000;
  return Math.max(1, Math.ceil(days / 30.4375));
}

// Each month shows the cumulative share of the total, rounded to a whole number.
function cumulativeShare(total, monthCount, index) {
  return Math.round(total * (index + 1) / monthCount);
}

function getNiceStep(target) {
  const magnitude = 10 ** Math.floor(Math.log10(target));
  return [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((step) => step >= target);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function renderChart(chart) {
  const t = translations[campaignParameters.language];
  chartRows.replaceChildren();
  chartXAxis.replaceChildren();

  if (!chart) {
    return;
  }

  const { monthCount, startDate, totals } = chart;
  const seriesKeys = ["prospects", "leads", "customers"];
  const monthly = {};
  seriesKeys.forEach((key) => {
    monthly[key] = Array.from({ length: monthCount }, (_, index) => cumulativeShare(totals[key], monthCount, index));
  });

  const maximumValue = totals.prospects;
  const step = getNiceStep(maximumValue / 5);
  const axisMaximum = step * Math.ceil(maximumValue / step);
  const locale = campaignParameters.language === "bg" ? "bg-BG" : "en-US";

  for (let index = 0; index < monthCount; index++) {
    const monthName = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + index, 1))
      .toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
    const row = createElement("div", "chart-row");
    row.tabIndex = 0;
    const track = createElement("div", "row-track");
    const tooltip = createElement("div", "chart-tooltip");
    tooltip.append(
      createElement("strong", "", `${t.month} #${index + 1}`),
      createElement("span", "", monthName)
    );

    seriesKeys.forEach((key) => {
      const value = monthly[key][index];
      track.append(createElement("div", `row-bar bar-${key}`));
      track.lastElementChild.style.width = `${value / axisMaximum * 100}%`;
      tooltip.append(createElement("span", "", `${t[key]}: ${value.toLocaleString()}`));
    });

    track.append(tooltip);
    row.append(createElement("span", "row-label", String(index + 1)), track);
    chartRows.append(row);
  }

  const tickCount = Math.round(axisMaximum / step);
  for (let index = 0; index <= tickCount; index++) {
    const value = index * step;
    const tick = createElement("span", "axis-tick", `${Number(value.toFixed(2)).toLocaleString()} ${t.people}`);
    tick.style.left = `${value / axisMaximum * 100}%`;
    chartXAxis.append(tick);
  }
}

languageSelect.addEventListener("change", (event) => {
  updateLanguage(event.target.value);
});

currencySelect.addEventListener("change", (event) => {
  updateCurrency(event.target.value);
});

campaignStart.addEventListener("change", (event) => {
  campaignParameters.campaignStart = event.target.value;
  campaignEnd.min = event.target.value;
  calculateResults();
});

campaignEnd.addEventListener("change", (event) => {
  campaignParameters.campaignEnd = event.target.value;
  campaignStart.max = event.target.value;
  calculateResults();
});

totalRevenue.addEventListener("input", (event) => {
  campaignParameters.totalRevenue = event.target.value === "" ? null : Number(event.target.value);
  calculateResults();
});

averageOrderValue.addEventListener("input", (event) => {
  campaignParameters.averageOrderValue = event.target.value === "" ? null : Number(event.target.value);
  calculateResults();
});

leadResponseRate.addEventListener("input", (event) => {
  campaignParameters.leadResponseRate = Number(event.target.value);
  leadResponseOutput.value = `${event.target.value}%`;
  calculateResults();
});

prospectResponseRate.addEventListener("input", (event) => {
  campaignParameters.prospectResponseRate = Number(event.target.value);
  prospectResponseOutput.value = `${event.target.value}%`;
  calculateResults();
});

campaignEnd.min = campaignStart.value;
campaignStart.max = campaignEnd.value;
calculateResults();
