// Show the form information that arrived in the page address (the form uses the get method)
const submission = document.querySelector("#submission");
const submissionStatus = document.querySelector("#submission-status");
const params = new URLSearchParams(window.location.search);

// The form field names and the page elements that show them
const outputs = {
  first: "#out-first",
  last: "#out-last",
  email: "#out-email",
  phone: "#out-phone",
  organization: "#out-organization"
};

function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-ZA", { dateStyle: "long", timeStyle: "short" }).format(date);
}

if (params.has("first")) {
  Object.entries(outputs).forEach(([name, selector]) => {
    document.querySelector(selector).textContent = params.get(name);
  });
  document.querySelector("#out-timestamp").textContent = formatTimestamp(params.get("timestamp") ?? "");
  submission.hidden = false;
} else {
  submissionStatus.innerHTML = 'No application details were found. Please <a href="join.html">complete the application form</a>.';
}
