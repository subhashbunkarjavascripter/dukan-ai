import { useState } from "react";

const AIChat = () => {
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([]);

  const sendMessage = async () => {
    if (!msg) return;

    const reply = await window.api.askAI(msg);

    setChat([...chat, { user: msg, bot: reply }]);
    setMsg("");
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200">
  <div className="flex items-center gap-3 mb-6 border-b pb-4">
    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl">🤖</div>
    <h2 className="text-xl font-bold text-gray-800">Hyntex AI Assistant</h2>
  </div>

  <div className="space-y-4 mb-6 h-80 overflow-y-auto pr-2 scrollbar-thin">
    {chat.length === 0 && <p className="text-center text-gray-400 mt-20">Puchiye apne business ke baare mein...</p>}
    {chat.map((c, i) => (
      <div key={i} className="flex flex-col gap-2">
        <div className="self-end bg-blue-600 text-white p-3 rounded-lg rounded-tr-none max-w-[85%] shadow-sm text-sm">
          {c.user}
        </div>
        <div className="self-start bg-gray-100 text-gray-800 p-3 rounded-lg rounded-tl-none max-w-[85%] shadow-sm text-sm border border-gray-200">
          {c.bot}
        </div>
      </div>
    ))}
  </div>

  <div className="flex gap-2">
    <input
      className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
      value={msg}
      onChange={(e) => setMsg(e.target.value)}
      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
      placeholder="Aaj ki sales kya hai?"
    />
    <button 
      onClick={sendMessage}
      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium transition-colors shadow-md"
    >
      Pucho
    </button>
  </div>
</div>
  );
};

export default AIChat;
