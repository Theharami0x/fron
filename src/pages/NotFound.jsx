import { Link, useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";

export default function NotFound() {
  const { pathname } = useLocation();
  useSeo(pathname, { config: useConfig() });
  return (
    <section className="hero">
      <h1>Page not found</h1>
      <p><Link to="/">Go back home</Link></p>
    </section>
  );
}
