const AUTH_STORAGE_KEY = "farsev-user";
const USERS_STORAGE_KEY = "farsev-users";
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
  setupRegisterForm();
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
  const authLink = document.querySelector(".login-link");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const isLoggedIn = sessionStorage.getItem(AUTH_STORAGE_KEY);

  if (authLink && isLoggedIn) {
    authLink.textContent = "Deconnexion";
    authLink.setAttribute("href", LOGIN_PAGE);
    authLink.classList.remove("active");

    authLink.addEventListener("click", (event) => {
      event.preventDefault();
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = LOGIN_PAGE;
    });
  }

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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();
    const feedback = form.querySelector("[data-feedback]");
    const submitButton = form.querySelector('button[type="submit"]');
    const contactEmail = form.dataset.contactEmail || "Faris.guennoun21@gmail.com";

    if (!name || !email || !subject || !message) {
      setFeedback(feedback, "Veuillez remplir tous les champs.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback(feedback, "Veuillez saisir une adresse email valide.", "error");
      return;
    }

    if (form.elements._honey && form.elements._honey.value.trim()) {
      return;
    }

    setFeedback(feedback, "Envoi du message en cours...", "success");
    setButtonLoading(submitButton, true, "Envoi...");

    try {
      const formData = new FormData(form);
      formData.append("_replyto", email);

      const response = await fetch(`https://formsubmit.co/ajax/${contactEmail}`, {
        method: "POST",
        headers: {
          Accept: "application/json"
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("FormSubmit unavailable");
      }

      setFeedback(feedback, "Message envoye avec succes.", "success");
      form.reset();
    } catch (error) {
      setFeedback(feedback, "Le service email est indisponible. Votre application mail va s'ouvrir.", "error");
      openMailClient(contactEmail, name, email, subject, message);
    } finally {
      setButtonLoading(submitButton, false, "Envoyer le message");
    }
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

    const registeredUser = getRegisteredUser(email);
    const isDefaultAdmin = email === validEmail && password === validPassword;
    const isRegisteredUser = registeredUser && registeredUser.password === password;

    if (!isDefaultAdmin && !isRegisteredUser) {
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

function setupRegisterForm() {
  const form = document.querySelector("[data-register-form]");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value.trim();
    const confirmPassword = form.elements.confirmPassword.value.trim();
    const feedback = form.querySelector("[data-feedback]");

    if (!name || !email || !password || !confirmPassword) {
      setFeedback(feedback, "Veuillez remplir tous les champs.", "error");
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

    if (password !== confirmPassword) {
      setFeedback(feedback, "Les mots de passe ne correspondent pas.", "error");
      return;
    }

    if (email === "admin@gmail.com" || getRegisteredUser(email)) {
      setFeedback(feedback, "Un compte existe deja avec cet email.", "error");
      return;
    }

    const users = getRegisteredUsers();
    users.push({ name, email, password });
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    sessionStorage.setItem(AUTH_STORAGE_KEY, email);
    setFeedback(feedback, "Compte cree. Redirection vers l'accueil...", "success");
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

function setButtonLoading(button, isLoading, text) {
  if (!button) {
    return;
  }

  button.disabled = isLoading;
  button.textContent = text;
}

function openMailClient(to, name, email, subject, message) {
  const mailSubject = `Nouveau message FarSev - ${subject}`;
  const mailBody = [
    `Nom: ${name}`,
    `Email: ${email}`,
    `Sujet: ${subject}`,
    "",
    "Message:",
    message
  ].join("\n");

  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function getRegisteredUser(email) {
  return getRegisteredUsers().find((user) => user.email.toLowerCase() === email.toLowerCase());
}
