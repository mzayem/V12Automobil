import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import PageHeading from "@/components/ui/PageHeading";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { CONTACT } from "@/lib/data";

export const metadata = pageMetadata(
  "Contact Us | V12 Automobil",
  "Contact V12 Automobil in Pimlico, London. Find our showroom address, phone number and email to arrange a viewing or discuss a car.",
  "/contact-us",
);

const MAPS_EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(
  CONTACT.address,
)}&output=embed`;

const MAPS_DIRECTIONS_HREF = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  CONTACT.address,
)}`;

const CONTACT_CARDS = [
  {
    icon: Phone,
    label: "Phone",
    value: CONTACT.phone,
    href: `tel:${CONTACT.phone.replace(/[^+\d]/g, "")}`,
  },
  {
    icon: Mail,
    label: "Email",
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
  },
  {
    icon: MapPin,
    label: "Address",
    value: CONTACT.address,
    href: MAPS_DIRECTIONS_HREF,
  },
];

export default function ContactUsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Get In Touch"
        title="Contact Us"
        intro="Speak to our team about buying, selling or financing your next car"
      />

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <StaggerGroup className="grid gap-6 sm:grid-cols-3">
          {CONTACT_CARDS.map(({ icon: Icon, label, value, href }) => (
            <StaggerItem key={label}>
              <Link
                href={href}
                target={label === "Address" ? "_blank" : undefined}
                rel={label === "Address" ? "noopener noreferrer" : undefined}
                className="group flex h-full flex-col items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-8 text-center transition-colors hover:border-rosso/50"
              >
                <span className="flex size-12 items-center justify-center rounded-full border border-rosso/40 text-rosso transition-colors group-hover:bg-rosso group-hover:text-white">
                  <Icon className="size-5" />
                </span>
                <span className="font-display text-sm uppercase tracking-[0.2em] text-muted">
                  {label}
                </span>
                <span className="font-serif text-base text-bianco">
                  {value}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="aspect-video overflow-hidden rounded-lg border border-white/10 sm:aspect-21/9">
          <iframe
            src={MAPS_EMBED_SRC}
            title="V12 Automobil location"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full grayscale-40"
          />
        </div>
      </section>
    </>
  );
}
