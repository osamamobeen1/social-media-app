import { MessageCircle } from "lucide-react";
import React, { useEffect, useRef } from "react";

const ChatMessages = ({ messages, user }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="flex flex-col gap-4 h-full p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
      {messages.length > 0 ? (
        messages.map((msg, index) => {
          const isSender = user?._id === msg?.senderId;
          return (
            <div
              key={index}
              className={`flex ${isSender ? "justify-end" : "justify-start"}`}
            >
              <div className="flex flex-col max-w-[75%]">
                {/* Time */}
                <span
                  className={`text-[11px] mb-1 ${
                    isSender
                      ? "text-right text-gray-400"
                      : "text-left text-gray-500"
                  }`}
                >
                  {new Date(msg?.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>

                {/* Bubble */}
                <div
                  className={`rounded-2xl px-4 py-3 shadow-sm transition ${
                    isSender
                      ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white self-end"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 self-start"
                  }`}
                >
                  {msg.type === "text" && (
                    <p className="text-sm leading-relaxed">{msg.message}</p>
                  )}

                  {msg.type === "image" && (
                    <img
                      src={msg.mediaUrl}
                      alt="sent"
                      className="rounded-xl max-h-64 object-cover shadow-md hover:scale-[1.02] transition-transform"
                    />
                  )}

                  {msg.type === "video" && (
                    <video
                      src={msg.mediaUrl}
                      controls
                      className="rounded-xl max-h-64 shadow-md"
                    />
                  )}

                  {msg.type === "audio" && (
                    <audio
                      controls
                      src={msg.mediaUrl}
                      className="w-full mt-1 rounded-lg"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <div className="flex flex-col gap-3 items-center h-full justify-center opacity-70">
          <MessageCircle className="w-20 h-20 text-blue-400 dark:text-blue-600" />
          <p className="text-lg text-center font-medium text-gray-600 dark:text-gray-300">
            No messages yet
          </p>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
