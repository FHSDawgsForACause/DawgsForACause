const SITE_LINKS = {
  "Amazon Wishlist": "https://www.amazon.com/registries/gl/guest-view/20TO8FJZ4CXRJ?ref_=cm_sw_r_apin_ggr-subnav-share_BSNMHMF8GECD8YWK8VQV&language=en-US",
  "Norton's Website": "https://nortonchildrens.com/foundation/ways-to-help/donate-an-item-2/wish-list/",
  "Donate": "https://nortonchildrens.com/donate/"
};

// Example: https://formspree.io/f/your-form-id
const FORM_ENDPOINT = "YOUR_FORM_ENDPOINT";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 4200);
}

document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
  const label = link.dataset.placeholderLink;
  const realUrl = SITE_LINKS[label];

  if (realUrl) {
    link.href = realUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(`${label} is ready—add the real URL near the top of script.js.`);
    });
  }
});

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const childSelect = document.querySelector("[data-child-select]");
const selectedBanner = document.querySelector("[data-selected-banner]");
const selectedName = document.querySelector("[data-selected-name]");
const clearSelection = document.querySelector("[data-clear-selection]");
const childCards = document.querySelectorAll(".child-card");

function updateChildSelection(profileName = "") {
  if (childSelect) childSelect.value = profileName;
  if (selectedBanner && selectedName) {
    selectedName.textContent = profileName;
    selectedBanner.hidden = !profileName;
  }
  childCards.forEach((card) => card.classList.toggle("selected", card.dataset.child === profileName));
}

document.querySelectorAll(".select-child").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".child-card");
    if (!card) return;
    updateChildSelection(card.dataset.child);
    document.querySelector("#sponsor-form")?.scrollIntoView({ behavior: "smooth" });
  });
});

childSelect?.addEventListener("change", () => updateChildSelection(childSelect.value));
clearSelection?.addEventListener("click", () => updateChildSelection());

const contactForm = document.querySelector("#contact-form");
const formError = document.querySelector("[data-form-error]");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (formError) formError.textContent = "";

  const invalidField = contactForm.querySelector(":invalid");
  contactForm.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));

  if (invalidField) {
    invalidField.setAttribute("aria-invalid", "true");
    invalidField.focus();
    if (formError) formError.textContent = "Please complete all required fields with valid information.";
    return;
  }

  if (FORM_ENDPOINT === "YOUR_FORM_ENDPOINT") {
    showToast("The form design is working. Add your secure form endpoint in script.js to receive submissions.");
    if (formError) formError.textContent = "This preview is not connected to a receiving email yet.";
    return;
  }

  const submitButton = contactForm.querySelector("button[type='submit']");
  const originalLabel = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("Submission failed");
    contactForm.reset();
    updateChildSelection();
    showToast("Thank you! Your sponsorship inquiry was sent.");
  } catch (error) {
    if (formError) formError.textContent = "We could not send your inquiry. Please try again shortly.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalLabel;
  }
});
