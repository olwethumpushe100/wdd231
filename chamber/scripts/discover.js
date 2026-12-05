import { places } from "../data/discover.mjs";

const grid = document.querySelector("#discover-grid");
const visitMessage = document.querySelector("#visit-message");
const dialog = document.querySelector("#place-dialog");
const msPerDay = 24 * 60 * 60 * 1000;

// Last visit message, using the date stored in localStorage
function showVisitMessage() {
  const now = Date.now();
  let lastVisit = null;

  try {
    lastVisit = Number(localStorage.getItem("lastVisit")) || null;
    localStorage.setItem("lastVisit", String(now));
  } catch {
    // Storage can be blocked (for example in private browsing), so treat it as a first visit
  }

  if (!lastVisit) {
    visitMessage.textContent = "Welcome! Let us know if you have any questions.";
    return;
  }

  const days = Math.floor((now - lastVisit) / msPerDay);
  if (days < 1) {
    visitMessage.textContent = "Back so soon! Awesome!";
  } else {
    visitMessage.textContent = `You last visited ${days} ${days === 1 ? "day" : "days"} ago.`;
  }
}

// Show the longer description of a place in the dialog
function openDialog(place) {
  document.querySelector("#place-dialog-title").textContent = place.name;
  document.querySelector("#place-dialog-address").textContent = place.address;
  document.querySelector("#place-dialog-more").textContent = place.more;
  dialog.showModal();
}

function displayPlaces(items) {
  items.forEach((place, index) => {
    const card = document.createElement("article");
    card.classList.add("panel", "discover-card");

    const title = document.createElement("h2");
    title.textContent = place.name;

    const figure = document.createElement("figure");
    const photo = document.createElement("img");
    photo.setAttribute("src", `images/${place.image}`);
    photo.setAttribute("srcset", `images/${place.image} 1x, images/${place.image.replace(".webp", "-2x.webp")} 2x`);
    photo.setAttribute("alt", place.alt);
    photo.setAttribute("width", "300");
    photo.setAttribute("height", "200");
    // The first photo is at the top of the page, so only the others are deferred
    if (index > 0) {
      photo.setAttribute("loading", "lazy");
    }
    figure.appendChild(photo);

    const address = document.createElement("address");
    address.textContent = place.address;

    const description = document.createElement("p");
    description.textContent = place.description;

    const button = document.createElement("button");
    button.setAttribute("type", "button");
    button.classList.add("cta-button");
    button.textContent = "Learn more";
    button.append(Object.assign(document.createElement("span"), {
      className: "visually-hidden",
      textContent: ` about ${place.name}`
    }));
    button.addEventListener("click", () => openDialog(place));

    card.append(title, figure, address, description, button);
    grid.appendChild(card);
  });
}

dialog.querySelector(".modal-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) {
    dialog.close();
  }
});

showVisitMessage();
displayPlaces(places);
