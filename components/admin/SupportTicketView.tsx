import React, { useState, useMemo } from 'react';
import { useSupport } from '../../context/SupportContext.tsx';
import type { SupportTicket, TicketStatus, User } from '../../types.ts';
import TicketConversation from '../TicketConversation.tsx';
import SendIcon from '../icons/SendIcon.tsx';

interface SupportTicketViewProps {
    users: User[];
}

const SupportTicketView: React.FC<SupportTicketViewProps> = ({ users }) => {
  const { getTicketsForAdmin, addReply, updateTicketStatus } = useSupport();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [filter, setFilter] = useState<TicketStatus | 'all'>('all');

  const allTickets = getTicketsForAdmin();

  const filteredTickets = useMemo(() => {
    if (filter === 'all') return allTickets;
    return allTickets.filter(t => t.status === filter);
  }, [allTickets, filter]);

  const handleSelectTicket = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
  };
  
  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    addReply({ ticketId: selectedTicket.id, text: replyText, sender: 'admin' });
    setReplyText('');
    // Refresh selected ticket to show new message and status
    const updatedTicket = getTicketsForAdmin().find(t => t.id === selectedTicket.id);
    if(updatedTicket) setSelectedTicket(updatedTicket);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!selectedTicket) return;
    const newStatus = e.target.value as TicketStatus;
    updateTicketStatus(selectedTicket.id, newStatus);
     const updatedTicket = getTicketsForAdmin().find(t => t.id === selectedTicket.id);
    if(updatedTicket) setSelectedTicket(updatedTicket);
  };

  const getStatusChip = (status: TicketStatus) => {
    switch(status) {
        case 'open': return <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">باز</span>;
        case 'pending_admin': return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">پاسخ ادمین</span>;
        case 'pending_user': return <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">پاسخ کاربر</span>;
        case 'closed': return <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">بسته</span>;
    }
  }

  const getTicketUserName = (mobile: string) => {
      const user = users.find(u => u.mobile === mobile);
      return user?.name || mobile;
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[70vh]">
      {/* Tickets List */}
      <div className="lg:col-span-1 bg-white border rounded-lg flex flex-col">
        <div className="p-3 border-b">
            <h2 className="text-lg font-bold">لیست تیکت‌ها</h2>
            <select value={filter} onChange={e => setFilter(e.target.value as any)} className="w-full mt-2 border-gray-300 rounded-md shadow-sm text-sm">
                <option value="all">همه وضعیت‌ها</option>
                <option value="open">باز</option>
                <option value="pending_admin">در انتظار پاسخ ادمین</option>
                <option value="pending_user">در انتظار پاسخ کاربر</option>
                <option value="closed">بسته شده</option>
            </select>
        </div>
        <div className="overflow-y-auto">
          {filteredTickets.map(ticket => (
            <div
              key={ticket.id}
              onClick={() => handleSelectTicket(ticket)}
              className={`p-3 border-b cursor-pointer ${selectedTicket?.id === ticket.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
            >
              <div className="flex justify-between items-center mb-1">
                <p className="font-semibold text-sm truncate">{ticket.subject}</p>
                {getStatusChip(ticket.status)}
              </div>
              <p className="text-xs text-gray-500">کاربر: {getTicketUserName(ticket.userMobile)} - {new Date(ticket.createdAt).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Ticket Details */}
      <div className="lg:col-span-2 bg-white border rounded-lg flex flex-col">
        {selectedTicket ? (
          <>
            <header className="p-3 border-b space-y-2">
              <h3 className="font-bold text-lg">{selectedTicket.subject}</h3>
              <div className="flex items-center gap-x-4">
                 <p className="text-sm text-gray-600">کاربر: <span className="font-semibold">{getTicketUserName(selectedTicket.userMobile)}</span> ({selectedTicket.userMobile})</p>
                 <div className="flex items-center gap-x-2">
                    <label htmlFor="status-select" className="text-sm font-medium">وضعیت:</label>
                    <select id="status-select" value={selectedTicket.status} onChange={handleStatusChange} className="border-gray-300 rounded-md shadow-sm text-sm p-1">
                        <option value="open">باز</option>
                        <option value="pending_admin">در انتظار پاسخ ادمین</option>
                        <option value="pending_user">در انتظار پاسخ کاربر</option>
                        <option value="closed">بسته شده</option>
                    </select>
                 </div>
              </div>
            </header>
            <div className="flex-grow p-4 overflow-y-auto">
              <TicketConversation messages={selectedTicket.messages} />
            </div>
            <footer className="mt-auto p-3 bg-gray-50 border-t">
                <form onSubmit={handleReplySubmit} className="flex items-center gap-x-2">
                    <input 
                        type="text" 
                        value={replyText} 
                        onChange={e => setReplyText(e.target.value)} 
                        placeholder="پاسخ خود را بنویسید..." 
                        className="flex-grow border-gray-300 rounded-lg shadow-sm"
                        disabled={selectedTicket.status === 'closed'}
                    />
                    <button 
                        type="submit" 
                        className="bg-blue-600 text-white p-2.5 rounded-lg hover:bg-blue-700 flex-shrink-0 disabled:bg-gray-400"
                        disabled={selectedTicket.status === 'closed'}
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </footer>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>برای مشاهده جزئیات، یک تیکت را از لیست انتخاب کنید.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupportTicketView;