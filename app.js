const translations = {
  en: {
    language: "Language",
    currency: "Currency",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    averageOrderValue: "Avg. Order Value",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate"
  },
  bg: {
    language: "Език",
    currency: "Валута",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общ оборот",
    averageOrderValue: "Средна стойност на поръчка",
    leadResponseRate: "Процент конверсия на Leads",
    prospectResponseRate: "Процент конверсия на Prospects"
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
  campaignEnd: "2026-06-04",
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

  if (totalRevenue.value === "" || averageOrderValue.value === "") {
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
    return;
  }

  const customers = Math.ceil(revenue / averageOrder);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);

  customersValue.textContent = customers.toLocaleString();
  leadsValue.textContent = leads.toLocaleString();
  prospectsValue.textContent = prospects.toLocaleString();
  leadRateValue.textContent = `${leadRate}%`;
  customerRateValue.textContent = `${Math.round(customers / prospects * 100)}%`;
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
});

campaignEnd.addEventListener("change", (event) => {
  campaignParameters.campaignEnd = event.target.value;
  campaignStart.max = event.target.value;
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
