import { data } from "react-router";

// Unknown URLs: a 404 from a route (rather than no match at all) lets the root
// loader run, so the error page is in the language of the URL.
export function loader() {
  throw data(null, { status: 404 });
}

export default function NotFound() {
  return null;
}
