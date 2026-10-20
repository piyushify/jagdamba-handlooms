import Link from "next/link";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { policies, site, waLink } from "@/lib/data";

export default function Footer() {
  const row = "flex items-start gap-3 text-muted";
  return (
    <footer id="contact" className="mt-10 scroll-mt-20 border-t border-line bg-soft">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4">
        <div>
          <p className="text-xl">{site.name}</p>
          <p className="mt-2 text-muted">Handloom shawls, lungis and more, from Shillong.</p>
          <a href={waLink("Hello, I’d like to know about your handlooms.")} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4">
            <FaWhatsapp size={18} /> Chat with us
          </a>
        </div>
        <div className="space-y-3">
          <p className={row}><FiMapPin className="mt-1 shrink-0" />{site.address}</p>
          <p className={row}><FiClock className="mt-1 shrink-0" />{site.hours}</p>
        </div>
        <div className="space-y-3">
          <p className={row}><FiPhone className="mt-1 shrink-0" /><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></p>
          <p className={row}><FiMail className="mt-1 shrink-0" /><a href={`mailto:${site.email}`}>{site.email}</a></p>
        </div>
        <ul className="space-y-2 text-muted">
          <li><Link href="/track" className="hover:text-ink">Track your order</Link></li>
          {Object.entries(policies).map(([k, p]) => <li key={k}><Link href={`/policies/${k}`} className="hover:text-ink">{p.title}</Link></li>)}
        </ul>
      </div>
      <p className="border-t border-line py-5 text-center text-sm text-muted">© {new Date().getFullYear()} {site.name}. ॥ Jai Mata Di ॥</p>
    </footer>
  );
}
