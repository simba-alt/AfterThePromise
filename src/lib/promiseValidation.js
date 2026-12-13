export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (err) {
    return false;
  }
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

export function validatePromise(form) {
  const errors = {};

  if (!form.title.trim()) errors.title = "Promise title is required.";
  else if (form.title.trim().length < 4) errors.title = "Use at least 4 characters.";

  if (!form.description.trim()) errors.description = "Description is required.";

  if (!form.organization.trim())
    errors.organization = "Name the person or organization responsible.";

  if (!form.date) errors.date = "Announcement date is required.";
  else if (!isRealDate(form.date)) errors.date = "Enter a valid date.";

  if (form.source && !isHttpUrl(form.source))
    errors.source = "Enter a valid URL starting with http:// or https://.";

  return errors;
}

export function validateEvidence(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = "Evidence title is required.";
  if (!form.url.trim()) errors.url = "Source URL is required.";
  else if (!isHttpUrl(form.url))
    errors.url = "Enter a valid URL starting with http:// or https://.";
  return errors;
}
