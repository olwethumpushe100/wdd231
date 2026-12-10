const form = document.querySelector("#request-form");
const status = document.querySelector("#form-status");
const notes = document.querySelector("#notes");
const notesCount = document.querySelector("#notes-count");

const MESSAGES = {
  name: {
    valueMissing: "Please enter your name.",
    tooShort: "Your name needs at least 2 characters."
  },
  email: {
    valueMissing: "Please enter your email address.",
    typeMismatch: "Please enter a valid email address, such as player@example.com."
  },
  genre: {
    valueMissing: "Please choose your favorite genre."
  },
  title: {
    valueMissing: "Please tell us which game you would like reviewed."
  },
  platform: {
    valueMissing: "Please choose the platform you play it on."
  },
  notes: {
    tooLong: "Notes can be up to 500 characters."
  }
};

const FIELD_NAMES = Object.keys(MESSAGES);
const TRIMMED_FIELDS = ["name", "title", "notes"];

function getField(name) {
  return form.querySelector(`[name="${name}"]`);
}

function validateField(name) {
  const field = getField(name);
  const error = form.querySelector(`#${name}-error`);
  const { validity } = field;
  let message = "";

  if (!validity.valid) {
    const reason = Object.keys(MESSAGES[name]).find((key) => validity[key]);
    message = MESSAGES[name][reason] ?? field.validationMessage;
  }

  error.textContent = message;
  if (field.type !== "radio") {
    field.setAttribute("aria-invalid", String(message !== ""));
  }
  return message === "";
}

function updateNotesCount() {
  notesCount.textContent = `${notes.value.length} of 500 characters used`;
}

form.addEventListener("change", (event) => {
  const { name } = event.target;
  if (FIELD_NAMES.includes(name)) {
    if (TRIMMED_FIELDS.includes(name)) {
      event.target.value = event.target.value.trim();
    }
    validateField(name);
  }
});

notes.addEventListener("input", updateNotesCount);

form.addEventListener("submit", (event) => {
  TRIMMED_FIELDS.forEach((name) => {
    const field = getField(name);
    field.value = field.value.trim();
  });

  const invalid = FIELD_NAMES.filter((name) => !validateField(name));

  if (invalid.length > 0) {
    event.preventDefault();
    const noun = invalid.length === 1 ? "field needs" : "fields need";
    status.textContent = `${invalid.length} ${noun} your attention before the request can be sent.`;
    status.hidden = false;
    getField(invalid[0]).focus();
  } else {
    status.hidden = true;
  }
});

updateNotesCount();
