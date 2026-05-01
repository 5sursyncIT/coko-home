import { WhatsappButton } from './whatsapp-button';
import { WhatsappIcon } from './icons';

export function FloatingWhatsapp() {
  return (
    <WhatsappButton
      context="floating"
      ariaLabel="Discuter sur WhatsApp"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex h-14 w-14 sm:h-[60px] sm:w-[60px] items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_rgba(37,211,102,0.4)] animate-wa-pulse hover:bg-[#1ebe5d] transition-colors"
    >
      <WhatsappIcon size={28} />
    </WhatsappButton>
  );
}
