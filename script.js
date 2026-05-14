const AUTH_STORAGE_KEY = "farsev-user";
const LOGIN_PAGE = "login.html";
const ACCUEIL_PAGE = "accueil.html";
const PROTECTED_PAGES = ["accueil.html", "home.html", "services.html", "about.html", "contact.html"];

document.addEventListener("DOMContentLoaded", () => {
  if (handleAuthGate()) {
    return;
  }

  setupNavigation();
  setupYear();
  setupContactForm();
  setupLoginForm();
  setupAccordion();
  setupRevealAnimations();
});

function handleAuthGate() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const isLoggedIn = sessionStorage.getItem(AUTH_STORAGE_KEY);

  if (currentPage === "index.html") {
    window.location.replace(isLoggedIn ? ACCUEIL_PAGE : LOGIN_PAGE);
    return true;
  }

  if (PROTECTED_PAGES.includes(currentPage) && !isLoggedIn) {
    window.location.replace(LOGIN_PAGE);
    return true;
  }

  return false;
}

function setupNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav-links");
  const links = document.querySelectorAll(".nav-links a");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  links.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage) {
      link.classList.add("active");
    }
  });

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupYear() {
  document.querySelectorAll("[data-year]").forEach((item) => {
    item.textContent = new Date().getFullYear();
  });
}

function setupContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();
    const feedback = form.querySelector("[data-feedback]");

    if (!name || !email || !subject || !message) {
      setFeedback(feedback, "Veuillez remplir tous les champs.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback(feedback, "Veuillez saisir une adresse email valide.", "error");
      return;
    }

    setFeedback(feedback, "Merci. Votre message a bien ete prepare.", "success");
    form.reset();
  });
}

function setupLoginForm() {
  const form = document.querySelector("[data-login-form]");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value.trim();
    const feedback = form.querySelector("[data-feedback]");
    const validEmail = "admin@gmail.com";
    const validPassword = "123456";

    if (!email || !password) {
      setFeedback(feedback, "Email et mot de passe obligatoires.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback(feedback, "Adresse email non valide.", "error");
      return;
    }

    if (password.length < 6) {
      setFeedback(feedback, "Le mot de passe doit contenir au moins 6 caracteres.", "error");
      return;
    }

    if (email !== validEmail || password !== validPassword) {
      setFeedback(feedback, "Email ou mot de passe incorrect.", "error");
      return;
    }

    sessionStorage.setItem(AUTH_STORAGE_KEY, email);
    setFeedback(feedback, "Connexion validee. Redirection vers l'accueil...", "success");
    form.reset();

    window.setTimeout(() => {
      window.location.href = ACCUEIL_PAGE;
    }, 700);
  });
}

function setupAccordion() {
  document.querySelectorAll(".accordion-item").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = button.nextElementSibling;
      const isOpen = button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isOpen));
      button.querySelector("strong").textContent = isOpen ? "+" : "-";

      if (panel) {
        panel.classList.toggle("open", !isOpen);
      }
    });
  });
}

function setupRevealAnimations() {
  const items = document.querySelectorAll("[data-animate]");
  if (!items.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  items.forEach((item) => observer.observe(item));
}

function setFeedback(element, message, type) {
  if (!element) {
    return;
  }

  element.textContent = message;
  element.classList.remove("success", "error");
  element.classList.add(type);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
