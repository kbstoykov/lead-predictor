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
}

function updateCurrency(currency) {
  campaignParameters.currency = currency;
  document.querySelectorAll(".currency-symbol").forEach((symbol) => {
    symbol.textContent = currencySymbols[currency];
  });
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
});

averageOrderValue.addEventListener("input", (event) => {
  campaignParameters.averageOrderValue = event.target.value === "" ? null : Number(event.target.value);
});

leadResponseRate.addEventListener("input", (event) => {
  campaignParameters.leadResponseRate = Number(event.target.value);
  leadResponseOutput.value = `${event.target.value}%`;
});

prospectResponseRate.addEventListener("input", (event) => {
  campaignParameters.prospectResponseRate = Number(event.target.value);
  prospectResponseOutput.value = `${event.target.value}%`;
});

campaignEnd.min = campaignStart.value;
campaignStart.max = campaignEnd.value;
