(() => {
  const form = document.querySelector(".contact-form .php-email-form");
  const results = document.querySelector("#form-results");
  const resultsList = results?.querySelector(".form-results-list");
  const submitButton = form?.querySelector('button[type="submit"]');
  const phoneInput = form?.elements.namedItem("phone");

  if (
    !form ||
    !results ||
    !resultsList ||
    !submitButton ||
    !(phoneInput instanceof HTMLInputElement)
  ) {
    return;
  }

  const ratingFields = [
    "rating_service",
    "rating_communication",
    "rating_recommendation"
  ];
  const fieldLabels = {
    name: "Name",
    surname: "Surname",
    email: "Email",
    phone: "Phone",
    address: "Address",
    rating_service: "Service Quality Rating",
    rating_communication: "Clarity of Communication Rating",
    rating_recommendation: "Likelihood to Recommend Rating",
    subject: "Subject",
    message: "Message"
  };
  const touched = new Set();
  let showAllErrors = false;

  const errorElementFor = (key) => {
    const control =
      key.startsWith("rating_")
        ? form.querySelector(`[name="${key}"]`)?.closest("fieldset")
        : form.elements.namedItem(key);
    const container = control?.closest(".col-12, .col-md-6");

    if (!control || !container) {
      return null;
    }

    let error = container.querySelector(".validation-error");
    if (!error) {
      error = document.createElement("small");
      error.className = "validation-error";
      error.id = `error-${key}`;
      error.setAttribute("aria-live", "polite");
      container.append(error);
    }

    control.setAttribute("aria-describedby", error.id);
    return { control, container, error };
  };

  const updateError = (key, message) => {
    const elements = errorElementFor(key);
    if (!elements) {
      return;
    }

    const { control, container, error } = elements;
    const shouldShow = (showAllErrors || touched.has(key)) && Boolean(message);
    error.textContent = shouldShow ? message : "";
    error.hidden = !shouldShow;
    container.classList.toggle("field-invalid", shouldShow);
    control.setAttribute("aria-invalid", String(shouldShow));
  };

  const setPhoneValue = () => {
    const original = phoneInput.value;
    const selection = phoneInput.selectionStart ?? original.length;
    const rawBeforeCaret = original.slice(0, selection);
    let digits = original.replace(/\D/g, "");
    let digitsBeforeCaret = rawBeforeCaret.replace(/\D/g, "").length;

    const hasInternationalPrefix =
      digits.startsWith("370") &&
      (original.trimStart().startsWith("+") || digits.length > 8);

    if (hasInternationalPrefix) {
      digits = digits.slice(3);
      digitsBeforeCaret = Math.max(0, digitsBeforeCaret - 3);
    } else if (digits.startsWith("0")) {
      digits = digits.slice(1);
      digitsBeforeCaret = Math.max(0, digitsBeforeCaret - 1);
    }

    digits = digits.slice(0, 8);
    const formatted = digits
      ? `+370 ${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3)}` : ""}`
      : "";

    phoneInput.value = formatted;
    if (formatted && document.activeElement === phoneInput) {
      const visibleDigits = Math.min(digitsBeforeCaret, digits.length);
      let caret = 5;
      if (visibleDigits > 0) {
        caret += Math.min(visibleDigits, 3);
        if (visibleDigits > 3) {
          caret += 1 + visibleDigits - 3;
        }
      }
      phoneInput.setSelectionRange(caret, caret);
    }
  };

  const validateControl = (key) => {
    const control = form.elements.namedItem(key);
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      return "";
    }

    let message = "";
    const rawValue = control.value;
    const value = rawValue.trim();

    if (key === "name" || key === "surname") {
      if (!value) {
        message = key === "name" ? "Please enter your name." : "Please enter your surname.";
      } else if (!/^\p{L}+$/u.test(rawValue)) {
        message = "Use letters only.";
      }
    } else if (key === "email") {
      if (!value) {
        message = "Please enter your email address.";
      } else if (control.validity.typeMismatch) {
        message = "Enter a valid email address.";
      }
    } else if (key === "phone") {
      if (!value) {
        message = "Please enter your phone number.";
      } else if (!/^\+370 6\d{2} \d{5}$/.test(control.value)) {
        message = "Enter a Lithuanian mobile number in the format +370 6xx xxxxx.";
      }
    } else if (!value) {
      message = key === "address" ? "Please enter your address." : "Please enter a message.";
    }

    control.setCustomValidity(message);
    updateError(key, message);
    return message;
  };

  const validateRating = (key) => {
    const selected = form.querySelector(`input[name="${key}"]:checked`);
    const value = selected ? Number(selected.value) : NaN;
    let message = "";

    if (!selected) {
      message = "Please select a rating from 1 to 10.";
    } else if (!Number.isInteger(value) || value < 1 || value > 10) {
      message = "The rating must be between 1 and 10.";
    }

    const firstOption = form.querySelector(`input[name="${key}"]`);
    firstOption?.setCustomValidity(message);
    updateError(key, message);
    return message;
  };

  const validateForm = () => {
    let hasErrors = false;

    for (const key of ["name", "surname", "email", "phone", "address", "message"]) {
      hasErrors = Boolean(validateControl(key)) || hasErrors;
    }
    for (const key of ratingFields) {
      hasErrors = Boolean(validateRating(key)) || hasErrors;
    }

    submitButton.disabled = hasErrors || !form.checkValidity();
    return !submitButton.disabled;
  };

  const keyForControl = (control) => {
    if (control instanceof HTMLInputElement && control.type === "radio") {
      return control.name;
    }
    return control.name;
  };

  phoneInput.addEventListener("input", () => {
    setPhoneValue();
    touched.add("phone");
    validateForm();
  });

  form.addEventListener("input", (event) => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      return;
    }

    const key = keyForControl(control);
    if (key.startsWith("rating_")) {
      return;
    }

    touched.add(key);
    validateForm();
  });

  form.addEventListener("change", (event) => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement)) {
      return;
    }
    touched.add(keyForControl(control));
    validateForm();
  });

  form.addEventListener("focusout", (event) => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      return;
    }
    touched.add(keyForControl(control));
    validateForm();
  });

  updateError("name", "Please enter your name.");
  updateError("surname", "Please enter your surname.");
  updateError("email", "Please enter your email address.");
  updateError("phone", "Please enter your phone number.");
  updateError("address", "Please enter your address.");
  updateError("message", "Please enter a message.");
  for (const key of ratingFields) {
    updateError(key, "Please select a rating from 1 to 10.");
  }
  validateForm();

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      showAllErrors = true;
      if (!validateForm()) {
        return;
      }

      const formValues = Object.fromEntries(new FormData(form).entries());
      const average = (
        ratingFields.reduce((total, field) => total + Number(formValues[field]), 0) /
        ratingFields.length
      ).toFixed(1);

      console.log("Pateikti formos duomenys:", formValues);

      const averageLine = document.createElement("p");
      averageLine.className = "form-results-average";
      averageLine.textContent = `${formValues.name} ${formValues.surname}: ${average}`;

      const rows = document.createDocumentFragment();
      for (const [field, value] of Object.entries(formValues)) {
        const label = document.createElement("dt");
        label.textContent = fieldLabels[field] ?? field;

        const result = document.createElement("dd");
        result.textContent = String(value);

        rows.append(label, result);
      }

      resultsList.replaceChildren(rows);
      results.querySelector(".form-results-average")?.remove();
      results.querySelector("h4").after(averageLine);
      results.hidden = false;
    },
    { capture: true }
  );

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      touched.clear();
      showAllErrors = false;
      resultsList.replaceChildren();
      results.querySelector(".form-results-average")?.remove();
      results.hidden = true;
      for (const key of [
        "name",
        "surname",
        "email",
        "phone",
        "address",
        "message",
        ...ratingFields
      ]) {
        updateError(key, "");
      }
      validateForm();
    }, 0);
  });
})();
