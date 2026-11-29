(() => {
  const form = document.querySelector(".contact-form .php-email-form");
  const results = document.querySelector("#form-results");
  const resultsList = results?.querySelector(".form-results-list");
  const submitButton = form?.querySelector('button[type="submit"]');

  if (!form || !results || !resultsList || !submitButton) {
    return;
  }

  const updateSubmitState = () => {
    submitButton.disabled = !form.checkValidity();
  };

  form.addEventListener("input", updateSubmitState);
  form.addEventListener("change", updateSubmitState);
  updateSubmitState();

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

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const formValues = Object.fromEntries(new FormData(form).entries());
      const ratingFields = [
        "rating_service",
        "rating_communication",
        "rating_recommendation"
      ];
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
})();