// Where the member data lives and where the spotlight cards are shown
const membersUrl = "data/members.json";
const spotlightList = document.querySelector("#spotlight-list");
const spotlightStatus = document.querySelector("#spotlight-status");
const spotlightCount = 3;

// Membership levels in the JSON file: 1 = member, 2 = silver, 3 = gold
const membershipNames = {
  2: "Silver Member",
  3: "Gold Member"
};

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.classList.add(className);
  if (text) {
    element.textContent = text;
  }
  return element;
}

// Hidden text that only screen readers announce
function createHiddenText(text) {
  return createElement("span", "visually-hidden", text);
}

// Put the members in a random order (Fisher-Yates shuffle on a copy)
function shuffle(members) {
  const shuffled = [...members];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function displaySpotlights(members) {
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
      createElement("h3", "member-name", member.name),
      createElement("p", "member-category", member.category)
    );

    const badge = createElement("p", "member-badge", membershipNames[member.membership]);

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

    card.append(logo, heading, badge, address, phone, website);
    spotlightList.appendChild(card);
  });
}

// Fetch the members with async/await, keep only Gold and Silver, and pick a few at random
async function getSpotlights() {
  try {
    const response = await fetch(membersUrl);
    if (!response.ok) {
      throw new Error(`The member data could not be loaded (status ${response.status}).`);
    }
    const members = await response.json();
    const goldAndSilver = members.filter(member => member.membership === 2 || member.membership === 3);
    displaySpotlights(shuffle(goldAndSilver).slice(0, spotlightCount));
  } catch {
    spotlightStatus.textContent = "Sorry, the member spotlights could not be loaded right now.";
  }
}

getSpotlights();
