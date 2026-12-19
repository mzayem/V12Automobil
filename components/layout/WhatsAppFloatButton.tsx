import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { CONTACT } from "@/lib/data";

const DEFAULT_MESSAGE =
  "Hello, I am interested in one of your cars. Could you tell me more about it?";

export default function WhatsAppFloatButton() {
  const href = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message us on WhatsApp"
      className="fixed right-6 bottom-6 z-40 flex items-center justify-center gap-2 rounded-full border border-white/15 bg-verde p-4 text-white shadow-[0_-8px_20px_-4px_rgba(0,149,63,0.3)] transition-all duration-300 hover:scale-105 hover:border-white/30 hover:shadow-[0_-10px_30px_-4px_rgba(0,149,63,0.6)] sm:px-5 sm:py-3.5"
    >
      <WhatsAppIcon className="size-6 sm:size-5" />
      <span className="hidden font-bold text-sm uppercase tracking-widest sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
