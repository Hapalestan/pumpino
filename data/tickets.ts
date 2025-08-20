import type { SupportTicket } from '../types.ts';

export const mockTickets: SupportTicket[] = [
  {
    id: 'TICKET-001',
    userMobile: '09123456789',
    subject: 'سوال در مورد سازگاری مکانیکال سیل',
    status: 'pending_admin',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
      {
        sender: 'user',
        text: 'سلام، آیا مکانیکال سیل مدل 2023374 برای پمپ‌های سری DAB مناسب است؟',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'TICKET-002',
    userMobile: '09123456789',
    subject: 'پیگیری وضعیت سفارش',
    status: 'closed',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
      {
        sender: 'user',
        text: 'سلام، می‌خواستم وضعیت سفارش خودم با شماره ord-1678886400000 رو بدونم.',
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        sender: 'admin',
        text: 'سلام جناب محمدی، سفارش شما ارسال شده و کد رهگیری تیپاکس خدمتتون پیامک شد.',
        timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
      },
       {
        sender: 'user',
        text: 'بله دریافت کردم. خیلی ممنون از پیگیری شما.',
        timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000 + 3600000).toISOString(),
      },
      {
        sender: 'admin',
        text: 'خواهش می‌کنم. تیکت بسته شد. روز خوبی داشته باشید.',
        timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000 + 7200000).toISOString(),
      },
    ],
  },
  {
    id: 'TICKET-003',
    userMobile: '09351112233',
    subject: 'درخواست موجودی برای دیفیوزر',
    status: 'open',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
      {
        sender: 'user',
        text: 'سلام، دیفیوزر پمپ جتی 1 اسب کی موجود میشه؟',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
];
