import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';
import type { User, Order } from '../../types.ts';

// Register Vazirmatn font for Farsi support
Font.register({
  family: 'Vazirmatn',
  src: 'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/misc/Vazirmatn-Regular.ttf',
});

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Vazirmatn',
    direction: 'rtl',
    fontSize: 10,
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#1E40AF',
    paddingBottom: 10,
    marginBottom: 10,
    textAlign: 'right',
  },
  headerText: {
    fontSize: 18,
    color: '#1E40AF',
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 9,
    color: '#555',
    marginBottom: 10,
  },
  userInfo: {
      marginBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: '#EEE',
      paddingBottom: 10,
  },
  userInfoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  userInfoLabel: {
    width: 80,
  },
  table: {
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#FFF',
    minHeight: 25,
    alignItems: 'center'
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 2,
    borderBottomColor: '#DDD',
  },
   tableRowOpening: {
    backgroundColor: '#F9FAFB',
    fontWeight: 'bold',
  },
  tableCol: {
    borderStyle: 'solid',
    borderLeftWidth: 1,
    borderColor: '#EEE',
    padding: 6,
  },
  tableColHeader: {
    padding: 8,
  },
  colDate: { width: '15%' },
  colDesc: { width: '40%' },
  colDebit: { width: '15%', textAlign: 'center' },
  colCredit: { width: '15%', textAlign: 'center' },
  colBalance: { width: '15%', textAlign: 'center' },
  footer: {
      marginTop: 20,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: '#EEE',
      textAlign: 'right',
      flexDirection: 'row',
      justifyContent: 'flex-end',
  },
  finalBalance: {
      backgroundColor: '#EBF5FF',
      padding: 8,
      fontSize: 12,
      color: '#1E40AF',
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 15,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'grey',
  },
});

type StatementItem = {
    date: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    relatedOrder?: Order;
};

interface UserStatementPDFProps {
    user: User;
    periodItems: StatementItem[];
    openingBalance: number;
    dateRange: { start: string, end: string };
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' });
};

const UserStatementPDF: React.FC<UserStatementPDFProps> = ({ user, periodItems, openingBalance, dateRange }) => {
    // PDF expects items to be in chronological order for the table display
    const sortedItems = [...periodItems].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const finalBalance = sortedItems.length > 0 ? sortedItems[sortedItems.length - 1].balance : openingBalance;
    const hasDateFilter = dateRange.start;
    
    return (
        <Document title={`صورتحساب - ${user.name}`}>
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    <Text style={styles.headerText}>صورتحساب مشتری</Text>
                    <Text>فروشگاه پمپینو</Text>
                </View>

                <View style={styles.subHeader}>
                     <Text>تاریخ گزارش: {formatDate(new Date().toISOString())}</Text>
                    {hasDateFilter && (
                         <Text>
                            بازه گزارش: از {formatDate(dateRange.start)}
                            {dateRange.end ? ` تا ${formatDate(dateRange.end)}` : ''}
                         </Text>
                    )}
                </View>

                <View style={styles.userInfo}>
                    <View style={styles.userInfoRow}><Text style={styles.userInfoLabel}>نام مشتری:</Text><Text>{user.name}</Text></View>
                    <View style={styles.userInfoRow}><Text style={styles.userInfoLabel}>شماره موبایل:</Text><Text>{user.mobile}</Text></View>
                </View>

                {/* Table */}
                <View style={styles.table}>
                    {/* Header */}
                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableCol, styles.tableColHeader, styles.colDate]}>تاریخ</Text>
                        <Text style={[styles.tableCol, styles.tableColHeader, styles.colDesc]}>شرح</Text>
                        <Text style={[styles.tableCol, styles.tableColHeader, styles.colDebit]}>بدهکار</Text>
                        <Text style={[styles.tableCol, styles.tableColHeader, styles.colCredit]}>بستانکار</Text>
                        <Text style={[styles.tableCol, styles.tableColHeader, styles.colBalance, { borderLeftWidth: 0 }]}>مانده</Text>
                    </View>
                    {/* Rows */}
                     {hasDateFilter && (
                        <View style={[styles.tableRow, styles.tableRowOpening]}>
                            <Text style={[styles.tableCol, styles.colDate]}>{formatDate(dateRange.start)}</Text>
                            <Text style={[styles.tableCol, styles.colDesc]}>مانده از قبل</Text>
                            <Text style={[styles.tableCol, styles.colDebit]}>-</Text>
                            <Text style={[styles.tableCol, styles.colCredit]}>-</Text>
                            <Text style={[styles.tableCol, styles.colBalance, { borderLeftWidth: 0 }]}>{openingBalance.toLocaleString('fa-IR')}</Text>
                        </View>
                     )}
                    {sortedItems.map((item, index) => (
                        <View key={index} style={styles.tableRow}>
                            <Text style={[styles.tableCol, styles.colDate]}>{formatDate(item.date)}</Text>
                            <Text style={[styles.tableCol, styles.colDesc]}>{item.description}</Text>
                            <Text style={[styles.tableCol, styles.colDebit]}>{item.debit > 0 ? item.debit.toLocaleString('fa-IR') : '-'}</Text>
                            <Text style={[styles.tableCol, styles.colCredit]}>{item.credit > 0 ? item.credit.toLocaleString('fa-IR') : '-'}</Text>
                            <Text style={[styles.tableCol, styles.colBalance, { borderLeftWidth: 0 }]}>{item.balance.toLocaleString('fa-IR')}</Text>
                        </View>
                    ))}
                </View>
                
                <View style={styles.footer}>
                    <Text style={styles.finalBalance}>
                        مانده نهایی: {finalBalance.toLocaleString('fa-IR')} تومان
                         ({finalBalance > 0 ? 'بستانکار' : finalBalance < 0 ? 'بدهکار' : 'تسویه'})
                    </Text>
                </View>

                 <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
                    `${pageNumber} / ${totalPages}`
                )} fixed />
            </Page>
        </Document>
    );
};

export default UserStatementPDF;