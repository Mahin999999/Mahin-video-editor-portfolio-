import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/validation';

interface WhatsAppButtonProps {
  whatsappNumber: string;
}

export function WhatsAppButton({ whatsappNumber }: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(
    whatsappNumber,
    'Hello MAHIN! I visited your portfolio and would like to discuss a video editing project.',
  );

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MAHIN on WhatsApp"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="fixed bottom-5 right-5 z-40 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-[#111B21] shadow-xl border border-white/20 flex items-center justify-center hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4FF58]"
    >
      <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
    </motion.a>
  );
}
