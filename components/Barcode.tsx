import React from 'react';

const Barcode: React.FC<{ code: string }> = ({ code }) => {
  // A simple hashing function to generate different bar widths
  const getBarWidth = (char: string) => {
    const charCode = char.charCodeAt(0);
    return (charCode % 3) + 1; // Returns 1, 2, or 3
  };

  return (
    <div className="flex items-end h-8" aria-label={`Barcode for ${code}`}>
      {code.split('').map((char, index) => (
        <div
          key={`${char}-${index}`}
          className="bg-black"
          style={{ 
            width: `${getBarWidth(char)}px`, 
            height: `${20 + (index % 3) * 4}px`, // Varying height
            marginRight: '1px' 
          }}
        ></div>
      ))}
    </div>
  );
};

export default Barcode;
