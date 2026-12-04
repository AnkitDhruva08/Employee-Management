// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect, useRef } from "react";
import { Hash, MessageSquare, Search, Send } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { EmptyState } from "@/shared/components/ui";

// --- Utility: Dummy Data Generation ---
const generateDummyData = () => {
  const users = [
    {
      id: "bhavesh",
      name: "Bhavesh Akhade",
      avatar: "https://placehold.co/40x40/6366F1/FFFFFF?text=BA",
      status: "Available",
    },
    {
      id: "nikhil",
      name: "Nikhil Soni",
      avatar: "https://placehold.co/40x40/EF4444/FFFFFF?text=NS",
      status: "Available",
    },
    {
      id: "ayushb",
      name: "Ayush Bhavesh",
      avatar: "https://placehold.co/40x40/3B82F6/FFFFFF?text=AB",
      status: "Busy",
    },
    {
      id: "ayushm",
      name: "Ayush Michael",
      avatar: "https://placehold.co/40x40/10B981/FFFFFF?text=AM",
      status: "Away",
    },
    {
      id: "prateek",
      name: "Prateek Audichya",
      avatar: "https://placehold.co/40x40/F59E0B/FFFFFF?text=PA",
      status: "Available",
    },
    {
      id: "ankit",
      name: "Ankit Mishra (You)",
      avatar: "https://placehold.co/40x40/8B5CF6/FFFFFF?text=AM",
      status: "Online",
    }, // This is "You"
    {
      id: "anuj",
      name: "Anuj Srivastava",
      avatar: "https://placehold.co/40x40/EC4899/FFFFFF?text=AS",
      status: "Busy",
    },
    {
      id: "aroshf",
      name: "Arosh Flowid",
      avatar: "https://placehold.co/40x40/06B6D4/FFFFFF?text=AF",
      status: "Away",
    },
    {
      id: "aroshg",
      name: "Arosh Grovs",
      avatar: "https://placehold.co/40x40/6B7280/FFFFFF?text=AG",
      status: "Offline",
    },
    {
      id: "anurag",
      name: "Anurag Srivastava",
      avatar: "https://placehold.co/40x40/EAB308/FFFFFF?text=AS",
      status: "Available",
    },
  ];

  const currentUser = users.find((u) => u.id === "ankit"); // Define 'You'

  const generateMessages = (sender, receiver, count, isGroup = false) => {
    const msgs: any[] = [];
    const baseTime = new Date();
    for (let i = 0; i < count; i++) {
      baseTime.setMinutes(baseTime.getMinutes() - (count - i) * 2); // Simulate time difference
      const timestamp = baseTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = baseTime.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      let text = "";
      let msgSenderId = i % 2 === 0 ? sender.id : receiver.id;
      let msgSender = i % 2 === 0 ? sender.name : receiver.name;

      if (isGroup && i % 3 === 0) {
        msgSenderId = users[Math.floor(Math.random() * users.length)].id;
        msgSender = users.find((u) => u.id === msgSenderId).name;
      }

      switch (i % 10) {
        case 0:
          text = "Hey, how are you doing today?";
          break;
        case 1:
          text = "I'm good, thanks! Just working on the new feature.";
          break;
        case 2:
          text =
            "That sounds interesting. Any updates on the project timeline?";
          break;
        case 3:
          text =
            "Yes, the revised timeline is attached. We need to review it by end of day.";
          break;
        case 4:
          text = "Got it. I'll take a look. Let me know if you need any help.";
          break;
        case 5:
          text =
            "Thanks! I appreciate that. Also, the client meeting is scheduled for tomorrow.";
          break;
        case 6:
          text =
            "Okay, I've marked it in my calendar. Do we need to prepare anything specific?";
          break;
        case 7:
          text =
            "Just a brief presentation on the progress. I'll share the slides soon.";
          break;
        case 8:
          text = "Sounds good. Looking forward to it.";
          break;
        case 9:
          text = "Great. Talk to you later!";
          break;
        default:
          text = "Hello.";
      }

      msgs.push({
        id: `msg-${Date.now()}-${i}`,
        senderId: msgSenderId,
        senderName: msgSender,
        text: text,
        timestamp: timestamp,
        date: date,
      });
    }
    return msgs;
  };

  const chats = [
    {
      id: "chat_bhavesh",
      type: "private",
      name: "Bhavesh Akhade",
      participants: [currentUser, users.find((u) => u.id === "bhavesh")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "bhavesh"),
        10
      ),
      isFavorite: true,
    },
    {
      id: "chat_nikhil",
      type: "private",
      name: "Nikhil Soni",
      participants: [currentUser, users.find((u) => u.id === "nikhil")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "nikhil"),
        8
      ),
      isFavorite: true,
    },
    {
      id: "chat_ayushb",
      type: "private",
      name: "Ayush Bhavesh, Nikhil, +2",
      participants: [currentUser, users.find((u) => u.id === "ayushb")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "ayushb"),
        7
      ),
      isFavorite: true,
    },
    {
      id: "chat_ayushm",
      type: "private",
      name: "Ayush Michael",
      participants: [currentUser, users.find((u) => u.id === "ayushm")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "ayushm"),
        12
      ),
      isFavorite: false,
    },
    {
      id: "chat_prateek",
      type: "private",
      name: "Prateek Audichya",
      participants: [currentUser, users.find((u) => u.id === "prateek")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "prateek"),
        5
      ),
      isFavorite: false,
    },
    {
      id: "chat_anuj",
      type: "private",
      name: "Anuj Srivastava",
      participants: [currentUser, users.find((u) => u.id === "anuj")],
      history: generateMessages(
        currentUser,
        users.find((u) => u.id === "anuj"),
        9
      ),
      isFavorite: false,
    },
    {
      id: "channel_atlantick_solutions",
      type: "channel",
      name: "Atlantick Solutions",
      participants: [currentUser, ...users],
      history: generateMessages(currentUser, users[0], 20, true),
      isFavorite: false,
    },
    {
      id: "channel_general",
      type: "channel",
      name: "General",
      participants: [currentUser, ...users],
      history: generateMessages(currentUser, users[1], 15, true),
      isFavorite: false,
    },
  ];

  // Set lastMessage and lastReadMessageId for each chat
  chats.forEach((chat) => {
    if (chat.history.length > 0) {
      chat.lastMessage = chat.history[chat.history.length - 1];
      chat.lastReadMessageId = chat.history[chat.history.length - 4]?.id; // Simulate a few unread messages
    }
  });

  return { chats, users, currentUser };
};

// --- App Component ---
const Messaging = () => {
  const [data, setData] = useState({ chats: [], users: [], currentUser: null });
  const [selectedChat, setSelectedChat] = useState<any>(null);

  useEffect(() => {
    const dummyData = generateDummyData();
    setData(dummyData);
    if (dummyData.chats.length > 0) {
      setSelectedChat(dummyData.chats[0]);
    }
  }, []);

  const getUserById = (id) => {
    return data.users.find((u) => u.id === id);
  };

  const addMessageToChat = (chatId, message) => {
    setData((prevData) => {
      const updatedChats = prevData.chats.map((chat) => {
        if (chat.id === chatId) {
          const newHistory = [...chat.history, message];
          return {
            ...chat,
            history: newHistory,
            lastMessage: message,
            // Optionally clear lastReadMessageId on new message from current user
            lastReadMessageId:
              message.senderId === prevData.currentUser.id
                ? message.id
                : chat.lastReadMessageId,
          };
        }
        return chat;
      });
      return { ...prevData, chats: updatedChats };
    });
    // Ensure selected chat state also updates for immediate UI refresh
    if (selectedChat && selectedChat.id === chatId) {
      setSelectedChat((prevChat) => ({
        ...prevChat,
        history: [...prevChat.history, message],
        lastMessage: message,
      }));
    }
  };

  return (
    <AppShell title="Messages" contentClassName="p-4 md:p-6">
      <div className="h-[calc(100vh-8.5rem)] min-h-[480px]">
        {data.currentUser && (
          <ChatSection
            chats={data.chats}
            selectedChat={selectedChat}
            setSelectedChat={setSelectedChat}
            getUserById={getUserById}
            currentUser={data.currentUser}
            addMessageToChat={addMessageToChat}
          />
        )}
      </div>
    </AppShell>
  );
};

// --- Chat Section Component (Combines ChatList and ChatWindow) ---
const ChatSection = ({
  chats,
  selectedChat,
  setSelectedChat,
  getUserById,
  currentUser,
  addMessageToChat,
}: any) => {
  const [query, setQuery] = useState("");
  const matches = (chat) => chat.name.toLowerCase().includes(query.trim().toLowerCase());
  const favoriteChats = chats.filter((chat) => chat.isFavorite && matches(chat));
  const otherChats = chats.filter(
    (chat) => !chat.isFavorite && chat.type === "private" && matches(chat)
  );
  const channels = chats.filter((chat) => chat.type === "channel" && matches(chat));

  const renderGroup = (label, list) =>
    list.length > 0 && (
      <div className="mb-4">
        <h3 className="eyebrow mb-2 px-2 !text-ink-400">{label}</h3>
        {list.map((chat) => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            isSelected={selectedChat?.id === chat.id}
            onClick={() => setSelectedChat(chat)}
            currentUser={currentUser}
          />
        ))}
      </div>
    );

  return (
    <div className="flex h-full w-full gap-4">
      {/* Chat List Panel */}
      <aside className="card hidden w-80 shrink-0 flex-col md:flex">
        <div className="border-b border-ink-100 p-4">
          <h2 className="card-title mb-3">Chats</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="Search chats"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="form-input pl-9"
            />
          </div>
        </div>
        <div className="scrollbar-custom flex-1 overflow-y-auto p-3">
          {renderGroup("Favorites", favoriteChats)}
          {renderGroup("Direct messages", otherChats)}
          {renderGroup("Channels", channels)}
          {favoriteChats.length + otherChats.length + channels.length === 0 && (
            <p className="px-2 py-8 text-center text-sm text-ink-400">No chats found</p>
          )}
        </div>
      </aside>

      {/* Chat Window */}
      <section className="card flex min-w-0 flex-1 flex-col overflow-hidden">
        {selectedChat ? (
          <ChatWindow
            chat={selectedChat}
            getUserById={getUserById}
            currentUser={currentUser}
            addMessageToChat={addMessageToChat}
          />
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="Select a chat"
            description="Pick a conversation from the list to start messaging."
            className="h-full"
          />
        )}
      </section>
    </div>
  );
};

const statusDot = (status) =>
  status === "Available" || status === "Online"
    ? "bg-emerald-500"
    : status === "Busy"
    ? "bg-red-500"
    : status === "Away"
    ? "bg-amber-500"
    : "bg-ink-300";

// --- Chat List Item Component ---
const ChatListItem = ({ chat, isSelected, onClick, currentUser }: any) => {
  const otherParticipant =
    chat.type === "private"
      ? chat.participants.find((p) => p.id !== currentUser.id)
      : null;
  const unreadCount = chat.lastReadMessageId
    ? chat.history.findIndex((msg) => msg.id === chat.lastReadMessageId) <
      chat.history.length - 1
      ? chat.history.length -
        1 -
        chat.history.findIndex((msg) => msg.id === chat.lastReadMessageId)
      : 0
    : chat.history.length > 0
    ? 1
    : 0; // Simple unread logic

  return (
    <button
      className={`relative mb-1 flex w-full items-center rounded-xl p-2.5 text-left transition-colors ${
        isSelected ? "bg-brand-50 ring-1 ring-inset ring-brand-100" : "hover:bg-ink-50"
      }`}
      onClick={onClick}
    >
      <div className="relative mr-3 shrink-0">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
            otherParticipant ? "bg-brand-gradient text-white" : "bg-ink-100 text-ink-600"
          }`}
        >
          {chat.type === "channel" ? <Hash className="h-4 w-4" /> : chat.name.substring(0, 2).toUpperCase()}
        </span>
        {otherParticipant && (
          <span
            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${statusDot(otherParticipant.status)}`}
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className={`truncate text-sm ${unreadCount > 0 ? "font-bold" : "font-semibold"} text-ink-900`}>{chat.name}</div>
        <div className={`truncate text-xs ${unreadCount > 0 ? "font-semibold text-ink-700" : "text-ink-500"}`}>
          {chat.lastMessage ? chat.lastMessage.text : "No messages yet"}
        </div>
      </div>
      <div className="ml-2 flex flex-col items-end text-[11px] text-ink-400">
        {chat.lastMessage ? chat.lastMessage.timestamp : ""}
        {unreadCount > 0 && (
          <span className="mt-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </div>
    </button>
  );
};

// --- Chat Window Component ---
const ChatWindow = ({ chat, getUserById, currentUser, addMessageToChat }: any) => {
  const messagesEndRef = useRef<any>(null);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.history]); // Scroll when history changes

  const handleSendMessage = () => {
    if (newMessage.trim() === "") return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: newMessage,
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    addMessageToChat(chat.id, newMsg);
    setNewMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  let lastDate = null;
  const otherStatus = chat.type === "private" ? chat.participants.find((p) => p.id !== currentUser.id)?.status : null;

  return (
    <div className="flex h-full flex-col">
      {/* Chat Header */}
      <div className="card-header">
        <div className="min-w-0">
          <h3 className="card-title truncate">{chat.name}</h3>
          {chat.type === "private" ? (
            <p className="flex items-center gap-1.5 text-xs text-ink-500">
              <span className={`h-2 w-2 rounded-full ${statusDot(otherStatus)}`} />
              {otherStatus}
            </p>
          ) : (
            <p className="text-xs text-ink-500">{chat.participants.length} members</p>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="scrollbar-custom flex-1 space-y-3 overflow-y-auto bg-ink-50/60 p-5">
        {chat.history.map((message) => {
          const sender = getUserById(message.senderId);
          const isCurrentUser = message.senderId === currentUser.id;

          const showDateSeparator = message.date !== lastDate;
          if (showDateSeparator) lastDate = message.date;

          const isLastRead = chat.lastReadMessageId === message.id;

          return (
            <React.Fragment key={message.id}>
              {showDateSeparator && (
                <div className="my-3 flex justify-center">
                  <span className="badge-slate">{message.date}</span>
                </div>
              )}
              <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                {!isCurrentUser && sender && (
                  <span className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-200 text-[11px] font-bold text-ink-700">
                    {sender.name.substring(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="flex max-w-xs flex-col md:max-w-md">
                  {!isCurrentUser && (
                    <div className="mb-0.5 text-xs font-semibold text-ink-500">{sender?.name}</div>
                  )}
                  <div
                    className={`break-words rounded-2xl px-3.5 py-2 text-sm ${
                      isCurrentUser
                        ? "rounded-br-md bg-brand-600 text-white"
                        : "rounded-bl-md bg-ink-100 text-ink-800"
                    }`}
                  >
                    <p>{message.text}</p>
                    <span
                      className={`mt-1 block text-right text-[10px] ${
                        isCurrentUser ? "text-brand-100" : "text-ink-400"
                      }`}
                    >
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              </div>
              {isLastRead && (
                <div className="my-2 flex items-center">
                  <hr className="flex-grow border-t border-aqua-300" />
                  <span className="px-3 text-xs font-semibold text-aqua-600">Last read</span>
                  <hr className="flex-grow border-t border-aqua-300" />
                </div>
              )}
            </React.Fragment>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="flex items-end gap-3 border-t border-ink-100 bg-white p-4">
        <textarea
          className="form-input flex-1 resize-none overflow-hidden"
          rows="1"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            e.target.style.height = "auto"; // Reset height
            e.target.style.height = e.target.scrollHeight + "px"; // Set to scroll height
          }}
          onKeyPress={handleKeyPress}
          style={{ maxHeight: "100px" }} // Limit textarea height
        ></textarea>
        <button
          className="btn-primary"
          onClick={handleSendMessage}
          disabled={newMessage.trim() === ""}
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </div>
    </div>
  );
};

export default Messaging;
