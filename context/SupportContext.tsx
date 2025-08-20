import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { SupportTicket, TicketMessage, TicketStatus } from '../types.ts';
import { mockTickets } from '../data/tickets.ts';
import { useAuth } from './AuthContext.tsx';
import { useNotification } from './NotificationContext.tsx';
import { useActivity } from './ActivityContext.tsx';

interface SupportContextType {
  tickets: SupportTicket[];
  getTicketsForCurrentUser: () => SupportTicket[];
  getTicketsForAdmin: () => SupportTicket[];
  createTicket: (data: { subject: string; message: string }) => void;
  addReply: (data: { ticketId: string; text: string; sender: 'user' | 'admin' }) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
}

const SupportContext = createContext<SupportContextType | undefined>(undefined);

export const SupportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>(mockTickets);
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const { addActivity } = useActivity();

  const createTicket = useCallback((data: { subject: string; message: string }) => {
    if (!user) {
        addNotification('برای ایجاد تیکت باید وارد شوید.', 'info');
        return;
    }
    const newTicket: SupportTicket = {
        id: `TICKET-${Date.now()}`,
        userMobile: user.mobile,
        subject: data.subject,
        status: 'open',
        createdAt: new Date().toISOString(),
        messages: [
            {
                sender: 'user',
                text: data.message,
                timestamp: new Date().toISOString(),
            }
        ]
    };
    setTickets(prev => [newTicket, ...prev]);
    addNotification('تیکت شما با موفقیت ثبت شد. به زودی پاسخ خواهیم داد.', 'success');
  }, [user, addNotification]);

  const addReply = useCallback((data: { ticketId: string; text: string; sender: 'user' | 'admin' }) => {
    setTickets(prev => prev.map(ticket => {
        if (ticket.id === data.ticketId) {
            const newMessage: TicketMessage = {
                sender: data.sender,
                text: data.text,
                timestamp: new Date().toISOString(),
            };
            
            let newStatus: TicketStatus = ticket.status;
            if (data.sender === 'user') {
                newStatus = 'pending_admin';
            } else if (data.sender === 'admin') {
                newStatus = 'pending_user';
                // Add activity for user if admin replies
                addActivity('ticket_reply', `پشتیبانی به تیکت "${ticket.subject}" پاسخ داد.`);
            }
            
            return {
                ...ticket,
                status: newStatus,
                messages: [...ticket.messages, newMessage]
            };
        }
        return ticket;
    }));
    addNotification('پاسخ شما با موفقیت ثبت شد.', 'success');
  }, [addNotification, addActivity]);

  const updateTicketStatus = useCallback((ticketId: string, status: TicketStatus) => {
    setTickets(prev => prev.map(ticket =>
        ticket.id === ticketId ? { ...ticket, status } : ticket
    ));
    addNotification(`وضعیت تیکت ${ticketId} به‌روزرسانی شد.`, 'success');
  }, [addNotification]);

  const getTicketsForCurrentUser = useCallback(() => {
    if (!user) return [];
    return tickets.filter(t => t.userMobile === user.mobile).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tickets, user]);

  const getTicketsForAdmin = useCallback(() => {
    return [...tickets].sort((a, b) => {
        // Prioritize tickets that need admin attention
        const statusPriority = (status: TicketStatus) => {
            if (status === 'open' || status === 'pending_admin') return 1;
            if (status === 'pending_user') return 2;
            return 3; // closed
        };
        if (statusPriority(a.status) !== statusPriority(b.status)) {
            return statusPriority(a.status) - statusPriority(b.status);
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tickets]);


  const value = useMemo(() => ({
    tickets,
    getTicketsForCurrentUser,
    getTicketsForAdmin,
    createTicket,
    addReply,
    updateTicketStatus,
  }), [tickets, getTicketsForCurrentUser, getTicketsForAdmin, createTicket, addReply, updateTicketStatus]);

  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
};

export const useSupport = (): SupportContextType => {
  const context = useContext(SupportContext);
  if (context === undefined) {
    throw new Error('useSupport must be used within a SupportProvider');
  }
  return context;
};