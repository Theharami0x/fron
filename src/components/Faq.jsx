import { useConfig } from "../hooks/useData.js";
import { hotelOf } from "../seo.js";
import { getFaqs } from "../content/faq.js";
import Icon from "./Icon.jsx";

export default function Faq() {
  const config = useConfig();
  const faqs = getFaqs(hotelOf(config), config);
  return (
    <div className="faq">
      {faqs.map((f) => (
        <details key={f.q}>
          <summary>{f.q}<Icon name="chevron" size={18} /></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
