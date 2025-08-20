import React from 'react';
import type { TicketMessage } from '../types.ts';

interface TicketConversationProps {
  messages: TicketMessage[];
}

const TicketConversation: React.FC<TicketConversationProps> = ({ messages }) => {
  return (
    <div className="space-y-4">
      {messages.map((msg, index) => {
        const isUser = msg.sender === 'user';
        return (
          <div key={index} className={`flex items-end gap-x-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`w-full max-w-lg p-3 rounded-lg ${isUser ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
              <p className="text-sm">{msg.text}</p>
              <p className={`text-xs mt-2 ${isUser ? 'text-blue-100' : 'text-gray-500'} text-left`}>
                {new Date(msg.timestamp).toLocaleString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', numberingSystem: 'latn' })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TicketConversation;