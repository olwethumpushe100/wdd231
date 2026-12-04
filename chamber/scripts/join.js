// Record the moment the form was loaded; it is sent with the form in the hidden field
const timestampField = document.querySelector("#timestamp");
timestampField.value = new Date().toISOString();

// Membership benefit modals: each card link opens the dialog it points to
const modalLinks = document.querySelectorAll("[data-modal]");
const dialogs = document.querySelectorAll(".membership-modal");

modalLinks.forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    document.querySelector(`#${link.dataset.modal}`).showModal();
  });
});

dialogs.forEach(dialog => {
  // Close with the button
  dialog.querySelector(".modal-close").addEventListener("click", () => dialog.close());

  // Close when the dark area outside the dialog is clicked
  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});
