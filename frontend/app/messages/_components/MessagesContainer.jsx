"use client"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Paperclip, SendIcon, SmileIcon, Verified, Mic, StopCircle, X } from 'lucide-react'
import React, { useState, useRef, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import ChatMessages from './ChatMessages'
import EmojiPicker from 'emoji-picker-react'
import { sendMessage } from '@/redux/thunk/messageThunk'
import { Ping } from 'ldrs/react'
import 'ldrs/react/Ping.css'
import NotSelectedEmptyChat from './NotSelectedEmptyChat'

const MessagesContainer = ({ selectedUser, setSelectedUser }) => {
  const { onlineUsers } = useSelector((state) => state.socket);
  const { user } = useSelector((state) => state.user);
  const { messages, loading } = useSelector((state) => state.message);

  const [showPicker, setShowPicker] = useState(false);
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [file, setFile] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const dispatch = useDispatch();
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleEmojiClick = (emojiData) => {
    setMessage(prev => prev + emojiData.emoji);
    setShowPicker(false);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ SEND MESSAGE
  async function handleSendMessage() {
    if (!message && !file) return;

    const sendObj = { receiverId: selectedUser?._id, message, file };
    const res = await dispatch(sendMessage(sendObj));

    if (res.type.includes("fulfilled")) {
      setMessage("");
      setFile(null);
      setAudioURL(null);
    }
  }


  async function handleFileSelect(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);

    const sendObj = { receiverId: selectedUser?._id, file: selected };
    await dispatch(sendMessage(sendObj));

    e.target.value = "";
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);


        const audioFile = new File([blob], "voice_message.webm", { type: "audio/webm" });
        setFile(audioFile);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
    }
  };



  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };

  const discardVoice = () => {
    setAudioURL(null);
    setFile(null);
    setIsRecording(false);
    chunksRef.current = [];
  };

  return (
    <div className='relative w-full lg:w-[calc(100% - 400px)] bg-white dark:bg-gray-900 h-[90vh] overflow-y-hidden'>
      {selectedUser === null ? (
        <NotSelectedEmptyChat />
      ) : (
        <>
          {/* Header */}
          <div className="py-3 border-b flex items-center justify-between px-4">
            <div className="flex items-center gap-2 w-full">
              <button
                className="md:hidden mr-2 text-gray-600 dark:text-gray-300"
                onClick={() => setSelectedUser(null)}
              >
                <ArrowLeft size={20} />
              </button>

              <Avatar className="h-10 w-10">
                <AvatarImage src={selectedUser?.avatar?.url} />
                <AvatarFallback>
                  {selectedUser?.fullName.split(" ").map((word) => word[0])}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-1">
                  <h1 className="font-medium text-md dark:text-white">
                    {selectedUser?.fullName}
                  </h1>
                  {selectedUser?.isVerified && (
                    <Verified className="text-blue-500 w-4 h-4" />
                  )}
                </div>
                {onlineUsers.includes(selectedUser?._id) ? (
                  <h4 className="text-sm text-green-700 dark:text-green-400">
                    online
                  </h4>
                ) : (
                  <h4 className="text-sm text-red-700 dark:text-red-400">
                    offline
                  </h4>
                )}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="h-122 my-2 overflow-y-auto">
            {loading ? (
              <div className='flex flex-col items-center justify-center h-full'>
                <Ping size="45" speed="2" color="blue" />
              </div>
            ) : (
              <>
                <ChatMessages messages={messages} user={user} />
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className='absolute bottom-0 left-0 right-0 p-2 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700'>

            {audioURL ? (

              <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 p-2 rounded-xl">
                <audio controls src={audioURL} className="flex-1" />
                <X
                  onClick={discardVoice}
                  className="w-6 h-6 text-red-500 cursor-pointer hover:text-red-700"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full"
                >
                  <SendIcon className="w-5 h-5" />
                </button>
              </div>
            ) : (

              <div className="flex items-center gap-3">
                <Paperclip
                  onClick={() => fileInputRef.current.click()}
                  className="w-6 h-6 text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                />
                <input
                  type="file"
                  accept="image/*,video/*"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <SmileIcon
                  onClick={() => setShowPicker(!showPicker)}
                  className="w-6 h-6 text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                />
                {showPicker && (
                  <div className="absolute bottom-14 z-10 w-full">
                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                  </div>
                )}

                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="px-4 py-5 flex-1 rounded-full bg-gray-100 dark:bg-gray-800"
                  placeholder="Type a message..."
                />

                {!isRecording ? (
                  <Mic
                    onClick={startRecording}
                    className="w-6 h-6 text-red-500 cursor-pointer hover:text-red-700"
                  />
                ) : (
                  <StopCircle
                    onClick={stopRecording}
                    className="w-7 h-7 text-gray-800 dark:text-gray-200 cursor-pointer animate-pulse"
                  />
                )}

                <button disabled={!message && !file} onClick={handleSendMessage}>
                  <SendIcon className="w-6 h-6 text-blue-500 cursor-pointer hover:text-blue-700" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default MessagesContainer
