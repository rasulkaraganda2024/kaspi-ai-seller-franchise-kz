// Конфигурация сайта франшизы — контакты и ссылки настраиваются здесь без правки HTML
const SITE_CONFIG = {
  brandName: "Kaspi AI Seller",
  whatsappPhone: "77010271177",
  whatsappDisplay: "+7 701 027 11 77",
  telegramHandle: "",
  partnerNotebookUrl: "https://notebooklm.google.com/notebook/5a5f25f4-1bf7-40b7-9b54-2a758a55e7d9",
  arpuKzt: 45400,
  setupFeeKzt: 43000,
  taxSnrRate: 0.03,
  partnerOverheadKzt: 50000,
  acquiringRate: 0.0095,
};

const PACKAGES = {
  pilot: {
    label: "Пилот (0 ₸ вход · 25% MRR)",
    formValue: "Пилот (0 ₸ вход · 25% MRR)",
    mrrPerStore: SITE_CONFIG.arpuKzt * 0.25,
    payback: "1 мес.",
    exclusivity: "Общие продажи без эксклюзива",
  },
  partner: {
    label: "Партнёр (250 000 ₸ депозит · 35% MRR)",
    formValue: "Партнёр (250 000 ₸ депозит · 35% MRR)",
    mrrPerStore: SITE_CONFIG.arpuKzt * 0.35,
    payback: "3 мес.",
    exclusivity: "Условный эксклюзив: 10+ магаз. за 90 дн.",
  },
  region: {
    label: "Регион-Про (1 000 000 ₸ · 40% MRR)",
    formValue: "Регион-Про (1 000 000 ₸ · 40% MRR)",
    mrrPerStore: SITE_CONFIG.arpuKzt * 0.40,
    payback: "6 мес.",
    exclusivity: "Приоритет на город с 1-го дня (8+ удержание)",
  },
  whitelabel: {
    label: "White-Label Реселлер (оптовые слоты)",
    formValue: "White-Label Реселлер (оптовые слоты)",
    mrrPerStore: SITE_CONFIG.arpuKzt - 24400 - SITE_CONFIG.arpuKzt * SITE_CONFIG.acquiringRate,
    payback: "С 1-й продажи",
    exclusivity: "Продажа под собственным брендом",
  },
};

let currentPkgKey = "partner";

const fmtKzt = (val) => `${Math.round(val).toLocaleString("ru-RU")} ₸`;

function recalc() {
  const stores = Number(document.getElementById("storesSlider").value);
  const newStores = Number(document.getElementById("newStoresSlider").value);
  const pkg = PACKAGES[currentPkgKey];

  document.getElementById("storesReadout").textContent = stores;
  document.getElementById("newStoresReadout").textContent = newStores;

  const passiveNet = Math.round(
    stores * pkg.mrrPerStore * (1 - SITE_CONFIG.taxSnrRate) - SITE_CONFIG.partnerOverheadKzt
  );
  const setupNet = Math.round(
    newStores * SITE_CONFIG.setupFeeKzt * (1 - SITE_CONFIG.taxSnrRate)
  );
  const totalNet = passiveNet + setupNet;

  const passiveEl = document.getElementById("resPassiveNet");
  passiveEl.textContent = fmtKzt(passiveNet);
  passiveEl.style.color = passiveNet >= 0 ? "var(--emerald)" : "#f87171";

  document.getElementById("resSetupNet").textContent = fmtKzt(setupNet);
  document.getElementById("resSetupNote").textContent = `${newStores} запусков × 43 000 ₸ (после 3% налога)`;
  document.getElementById("resTotalNet").textContent = fmtKzt(totalNet);
  document.getElementById("resYearNote").textContent = `Темп за 12 мес: ~${fmtKzt(totalNet * 12)}`;
  document.getElementById("resPayback").textContent = pkg.payback;
  document.getElementById("resExclusivityNote").textContent = pkg.exclusivity;
  document.getElementById("calcSelectedLabel").textContent = pkg.label;

  const fPkg = document.getElementById("fPackage");
  if (fPkg) fPkg.value = pkg.formValue;
}

document.addEventListener("DOMContentLoaded", () => {
  // NotebookLM partner link from config
  const nbLink = document.getElementById("partnerNotebookLink");
  if (nbLink && SITE_CONFIG.partnerNotebookUrl) {
    nbLink.href = SITE_CONFIG.partnerNotebookUrl;
  }

  // Mobile nav toggle
  const burgerBtn = document.getElementById("burgerBtn");
  const navLinks = document.getElementById("navLinks");
  if (burgerBtn && navLinks) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Calculator pills & sliders
  document.querySelectorAll("#calcPkgPills .pkg-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#calcPkgPills .pkg-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPkgKey = btn.dataset.pkg;
      recalc();
    });
  });

  document.getElementById("storesSlider").addEventListener("input", recalc);
  document.getElementById("newStoresSlider").addEventListener("input", recalc);

  // Package card CTA buttons -> sync calculator & scroll to form
  document.querySelectorAll(".select-pkg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.pkg;
      if (PACKAGES[key]) {
        currentPkgKey = key;
        document.querySelectorAll("#calcPkgPills .pkg-pill").forEach((p) => {
          p.classList.toggle("active", p.dataset.pkg === key);
        });
        recalc();
      }
      const applySec = document.getElementById("apply");
      if (applySec) applySec.scrollIntoView({ behavior: "smooth" });
    });
  });

  // FAQ accordion
  document.querySelectorAll(".faq-item .faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  // Application form handler
  const form = document.getElementById("applyForm");
  const formStatus = document.getElementById("formStatus");
  const statusPreview = document.getElementById("statusPreview");
  const copyBtn = document.getElementById("copyAppBtn");
  const waLink = document.getElementById("waDispatchLink");
  const tgLink = document.getElementById("tgDispatchLink");

  let lastMessageText = "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("fName").value.trim();
    const city = document.getElementById("fCity").value.trim();
    const profile = document.getElementById("fProfile").value;
    const pkg = document.getElementById("fPackage").value;
    const contact = document.getElementById("fContact").value.trim();

    lastMessageText = [
      `Заявка на партнёрство ${SITE_CONFIG.brandName}`,
      `Имя: ${name}`,
      `Город: ${city}`,
      `Профиль: ${profile}`,
      `Пакет: ${pkg}`,
      `Контакт: ${contact}`,
    ].join("\n");

    statusPreview.textContent = lastMessageText;
    formStatus.hidden = false;

    const encoded = encodeURIComponent(lastMessageText);
    if (SITE_CONFIG.whatsappPhone) {
      waLink.href = `https://wa.me/${SITE_CONFIG.whatsappPhone}?text=${encoded}`;
      waLink.hidden = false;
    } else {
      waLink.hidden = true;
    }
    if (SITE_CONFIG.telegramHandle) {
      tgLink.href = `https://t.me/${SITE_CONFIG.telegramHandle}?text=${encoded}`;
      tgLink.hidden = false;
    } else {
      tgLink.hidden = true;
    }
  });

  copyBtn.addEventListener("click", async () => {
    if (!lastMessageText) return;
    try {
      await navigator.clipboard.writeText(lastMessageText);
      copyBtn.textContent = "Скопировано ✓";
      setTimeout(() => {
        copyBtn.textContent = "Скопировать текст заявки";
      }, 2200);
    } catch {
      copyBtn.textContent = "Выделите текст выше";
    }
  });

  recalc();
});
