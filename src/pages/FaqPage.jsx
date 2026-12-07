import { useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { hotelOf } from "../seo.js";
import Faq from "../components/Faq.jsx";

export default function FaqPage() {
  const { pathname } = useLocation();
  const config = useConfig();
  const h = hotelOf(config);
  useSeo(pathname, { config });
  return (
    <div className="section">
      <h1 className="page-title">Frequently asked questions</h1>
      <p className="muted">Quick answers about booking, payment and cancellation at {h.name}.</p>
      <Faq />
    </div>
  );
}
