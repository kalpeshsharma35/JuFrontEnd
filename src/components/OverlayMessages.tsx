import { motion, AnimatePresence } from "framer-motion";

interface Message {
  sender: string;
  avatar: string;
  text: string;
}

interface OverlayMessagesProps {
  messages: Message[];
}

const OverlayMessages: React.FC<OverlayMessagesProps> = ({ messages }) => {
  return (
    <div className="absolute bottom-32 left-2 w-full max-w-xs space-y-2 z-40">
      <AnimatePresence>
        {messages.slice(-4).map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2"
          >
            <img
              src={msg.avatar}
              className="w-6 h-6 rounded-full border border-white"
            />
            <p className="bg-black/50 text-white text-xs rounded-2xl px-3 py-1">
              <strong className="text-pink-300">{msg.sender}:</strong> {msg.text}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default OverlayMessages;
