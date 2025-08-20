import React, { useState } from 'react';
import { useExpenses } from '../../context/ExpensesContext.tsx';
import type { Expense, ExpenseCategory } from '../../types.ts';
import PlusIcon from '../icons/PlusIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';

const categoryNames: Record<ExpenseCategory, string> = {
    salary: 'حقوق کارمندان',
    shipping: 'حمل و نقل',
    utilities: 'آب، برق، گاز، تلفن',
    other: 'سایر هزینه‌ها'
};

const ExpensesView: React.FC = () => {
    const { expenses, addExpense, deleteExpense } = useExpenses();
    
    const initialFormState = {
        date: new Date().toISOString().split('T')[0],
        category: 'other' as ExpenseCategory,
        amount: '',
        description: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(formData.amount);
        if (!formData.date || !formData.category || isNaN(amount) || amount <= 0) {
            alert('لطفاً تمام فیلدها را به درستی وارد کنید.');
            return;
        }
        addExpense({
            date: new Date(formData.date).toISOString(),
            category: formData.category,
            amount: amount,
            description: formData.description
        });
        setFormData(initialFormState);
    };

    const shamsiDate = formData.date ? new Date(formData.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' }) : '';


    return (
        <div className="animate-fade-in space-y-8">
            <div>
                <h2 className="text-xl font-bold mb-4">ثبت هزینه جدید</h2>
                <form onSubmit={handleSubmit} className="p-6 bg-gray-50 border rounded-lg shadow-sm space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                        <div className="lg:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ</label>
                            <div className="flex items-center gap-x-2">
                                <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" required />
                                {formData.date && <span className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-md whitespace-nowrap">{shamsiDate}</span>}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">دسته‌بندی</label>
                            <select name="category" value={formData.category} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" required>
                                {Object.entries(categoryNames).map(([key, value]) => (
                                    <option key={key} value={key}>{value}</option>
                                ))}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ (تومان)</label>
                            <input type="number" name="amount" value={formData.amount} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" required />
                        </div>
                        <div className="md:col-span-2 lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
                            <input type="text" name="description" value={formData.description} onChange={handleChange} className="w-full border-gray-300 rounded-md shadow-sm p-2 bg-white" />
                        </div>
                        <div className="md:col-span-2 lg:col-span-1">
                             <button type="submit" className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700">
                                <PlusIcon className="w-5 h-5 me-2" />
                                ثبت هزینه
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            <div>
                <h2 className="text-xl font-bold mb-4">لیست هزینه‌ها</h2>
                <div className="overflow-x-auto border rounded-lg bg-white">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 font-semibold text-gray-600">تاریخ</th>
                                <th className="p-3 font-semibold text-gray-600">دسته‌بندی</th>
                                <th className="p-3 font-semibold text-gray-600">مبلغ (تومان)</th>
                                <th className="p-3 font-semibold text-gray-600">توضیحات</th>
                                <th className="p-3 font-semibold text-gray-600"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {expenses.length > 0 ? expenses.map(expense => (
                                <tr key={expense.id} className="hover:bg-gray-50">
                                    <td className="p-3">{new Date(expense.date).toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn' })}</td>
                                    <td className="p-3">{categoryNames[expense.category]}</td>
                                    <td className="p-3 font-semibold text-red-600">{expense.amount.toLocaleString('fa-IR')}</td>
                                    <td className="p-3 text-gray-600">{expense.description}</td>
                                    <td className="p-3 text-center">
                                        <button onClick={() => window.confirm('آیا از حذف این هزینه اطمینان دارید؟') && deleteExpense(expense.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="text-center p-6 text-gray-500">
                                        هنوز هیچ هزینه‌ای ثبت نشده است.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ExpensesView;