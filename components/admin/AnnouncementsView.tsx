import React, { useState } from 'react';
import PlusIcon from '../icons/PlusIcon.tsx';
import TrashIcon from '../icons/TrashIcon.tsx';

interface AnnouncementsViewProps {
  currentAnnouncements: string[];
  currentSpeed: number;
  onSave: (data: { announcements: string[]; speed: number }) => void;
}

const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({ currentAnnouncements, currentSpeed, onSave }) => {
  const [announcements, setAnnouncements] = useState([...currentAnnouncements]);
  const [speed, setSpeed] = useState(currentSpeed);

  const handleTextChange = (index: number, value: string) => {
    const newAnnouncements = [...announcements];
    newAnnouncements[index] = value;
    setAnnouncements(newAnnouncements);
  };

  const handleAdd = () => {
    setAnnouncements([...announcements, '']);
  };

  const handleRemove = (index: number) => {
    setAnnouncements(announcements.filter((_, i) => i !== index));
  };

  const handleSaveClick = () => {
    // Filter out empty announcements before saving
    onSave({ announcements: announcements.filter(a => a.trim() !== ''), speed });
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4">مدیریت اطلاعیه‌های نوار بالا</h2>

      <div className="bg-white p-6 rounded-lg shadow-md border space-y-6">
        {/* Speed Control */}
        <div>
          <label htmlFor="speed-input" className="block text-sm font-medium text-gray-700 mb-1">
            سرعت حرکت نوار (بر حسب ثانیه)
          </label>
          <input
            id="speed-input"
            type="number"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full max-w-xs p-2 border border-gray-300 rounded-md shadow-sm bg-white text-black"
            min="5"
          />
          <p className="text-xs text-gray-500 mt-1">عدد کمتر به معنی سرعت بیشتر است. مقدار پیشنهادی بین ۲۰ تا ۶۰ است.</p>
        </div>

        {/* Announcements List */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">متن اطلاعیه‌ها</label>
          {announcements.map((text, index) => (
            <div key={index} className="flex items-center gap-x-2">
              <input
                type="text"
                value={text}
                onChange={(e) => handleTextChange(index, e.target.value)}
                className="flex-grow p-2 border border-gray-300 rounded-md shadow-sm bg-white text-black"
                placeholder={`اطلاعیه شماره ${index + 1}`}
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="p-2 text-red-500 hover:bg-red-100 rounded-full"
                aria-label="حذف اطلاعیه"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-x-2 text-sm font-medium text-blue-600 hover:text-blue-800 mt-2"
          >
            <PlusIcon className="w-4 h-4" />
            افزودن اطلاعیه جدید
          </button>
        </div>

        {/* Save Button */}
        <div className="border-t pt-4">
          <button
            onClick={handleSaveClick}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ذخیره تغییرات
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementsView;
