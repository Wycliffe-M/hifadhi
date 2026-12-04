// Turn an axios error into a message a farmer can read.
export function errorMessage(err) {
  if (!err.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }
  const message = err.response.data?.message;
  if (Array.isArray(message)) return message.join(". ");
  if (typeof message === "string") return message;
  return "Something went wrong. Please try again.";
}
