import { WhatsappIcon } from "@/app/components/social-icons";
import { CLINIC_PHONE_TEL } from "@/app/lib/site-config";

// Floating WhatsApp button for the landing pages. Below lg it sits above the
// sticky Call / Book bar.
export function WhatsappButton({ id, service }: { id: string; service: string }) {
  const text = encodeURIComponent(`Hi, I want to book a ${service} consultation`);

  return (
    <a
      id={id}
      href={`https://wa.me/${CLINIC_PHONE_TEL.replace("+", "")}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-[0_8px_24px_rgba(11,52,70,0.25)] transition-colors hover:bg-[#178A45] active:scale-[0.97] lg:bottom-6 lg:right-6"
    >
      <WhatsappIcon className="h-7 w-7" />
    </a>
  );
}
