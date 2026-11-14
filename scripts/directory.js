// Where the member data lives and where the cards are shown
const membersUrl = "data/members.json";
const membersList = document.querySelector("#members");
const memberCount = document.querySelector("#member-count");
const gridButton = document.querySelector("#grid-button");
const listButton = document.querySelector("#list-button");

// Membership levels in the JSON file: 1 = member, 2 = silver, 3 = gold
const membershipNames = {
  1: "Member",
  2: "Silver Member",
  3: "Gold Member"
};

// Small helper that builds an element with a class and some text
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.classList.add(className);
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

// Hidden text that only screen readers announce
function createHiddenText(text) {
  return createElement("span", "visually-hidden", text);
}

// Build one card for every member in the array
function displayMembers(members) {
  membersList.innerHTML = "";

  members.forEach(member => {
    const card = createElement("li", "member-card");
    card.classList.add(`level-${member.membership}`);

    const logo = document.createElement("img");
    logo.classList.add("member-logo");
    logo.setAttribute("src", `images/${member.image}`);
    logo.setAttribute("alt", `${member.name} logo`);
    logo.setAttribute("width", "96");
    logo.setAttribute("height", "96");
    logo.setAttribute("loading", "lazy");

    const heading = createElement("div", "member-heading");
    heading.append(
      createElement("h2", "member-name", member.name),
      createElement("p", "member-category", member.category)
    );

    const badge = createElement("p", "member-badge", membershipNames[member.membership]);

    const description = createElement("p", "member-description", member.description);

    const address = createElement("p", "member-address");
    address.append(createHiddenText("Address: "), member.address);

    const phone = createElement("p", "member-phone");
    const phoneLink = document.createElement("a");
    phoneLink.setAttribute("href", `tel:${member.phone.replace(/\s/g, "")}`);
    phoneLink.textContent = member.phone;
    phone.append(createHiddenText("Phone: "), phoneLink);

    const website = createElement("p", "member-website");
    const websiteLink = document.createElement("a");
    websiteLink.setAttribute("href", member.website);
    websiteLink.setAttribute("target", "_blank");
    websiteLink.setAttribute("rel", "noopener");
    websiteLink.textContent = member.website.replace(/^https?:\/\//, "");
    website.append(createHiddenText("Website: "), websiteLink, createHiddenText(" (opens in a new tab)"));

    card.append(logo, heading, badge, description, address, phone, website);
    membersList.appendChild(card);
  });

  memberCount.textContent = `Showing ${members.length} members`;
}

// Fetch the member data with async/await, then show it on the page
async function getMembers() {
  try {
    const response = await fetch(membersUrl);
    if (!response.ok) {
      throw new Error(`The member data could not be loaded (status ${response.status}).`);
    }
    const members = await response.json();
    displayMembers(members);
  } catch (error) {
    console.error(error);
    memberCount.textContent = "Sorry, the member directory could not be loaded. Please try again later.";
  }
}

// Switch between the grid of cards and the simple list
function setView(view) {
  const showGrid = view === "grid";
  membersList.classList.toggle("grid", showGrid);
  membersList.classList.toggle("list", !showGrid);
  gridButton.setAttribute("aria-pressed", showGrid);
  listButton.setAttribute("aria-pressed", !showGrid);
}

gridButton.addEventListener("click", () => setView("grid"));
listButton.addEventListener("click", () => setView("list"));

getMembers();
