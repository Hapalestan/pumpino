import React from 'react';
import type { IconName } from '../types.ts';

import SupportIcon from './icons/SupportIcon.tsx';
import GuaranteeIcon from './icons/GuaranteeIcon.tsx';
import ShippingIcon from './icons/ShippingIcon.tsx';
import ShieldCheckIcon from './icons/ShieldCheckIcon.tsx';
import QualityIcon from './icons/QualityIcon.tsx';
import WrenchIcon from './icons/WrenchIcon.tsx';
import SealIcon from './icons/SealIcon.tsx';
import ElectricIcon from './icons/ElectricIcon.tsx';
import AccessoryIcon from './icons/AccessoryIcon.tsx';

interface IconMapperProps {
  iconName: IconName;
  className?: string;
}

const iconMap: Record<IconName, React.FC<{ className?: string }>> = {
  SupportIcon,
  GuaranteeIcon,
  ShippingIcon,
  ShieldCheckIcon,
  QualityIcon,
  WrenchIcon,
  SealIcon,
  ElectricIcon,
  AccessoryIcon,
};

const IconMapper: React.FC<IconMapperProps> = ({ iconName, className }) => {
  const IconComponent = iconMap[iconName];

  if (!IconComponent) {
    // Return a default icon or null if the name is not found
    return null;
  }

  return <IconComponent className={className} />;
};

export default IconMapper;
