import React, { useState, useEffect } from 'react';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string; // Optional context for backend flexibility
  alt: string;
  size?: AvatarSize;
  className?: string;
  status?: 'online' | 'offline' | 'away' | 'busy';
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  size = 'md',
  className = '',
  status,
}) => {
  // Image error state track karne ke liye
  const [hasError, setHasError] = useState(false);

  // 🔥 FIXED: Jab bhi parent component se 'src' change hoga, error state ko reset karenge
  // Is se blob url se Cloudinary url par shift hote waqt image crash nahi hogi aur live render hogi
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const sizeClasses = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-xl',
  };
  
  const statusColors = {
    online: 'bg-success-500',
    offline: 'bg-gray-400',
    away: 'bg-warning-500',
    busy: 'bg-error-500',
  };
  
  const statusSizes = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3',
    xl: 'h-4 w-4',
  };

  const getInitials = (name: string) => {
    if (!name) return 'UN';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };
  
  const getRandomBgColor = (name: string | undefined) => { 
    const colors = [
      'bg-blue-600', 'bg-purple-600', 'bg-emerald-600', 
      'bg-indigo-600', 'bg-rose-600', 'bg-amber-600'
    ];
    
    if (!name || name.trim() === "") {
      return 'bg-gray-400';
    }

    let sum = 0;
    for (let i = 0; i < name.length; i++) {
      sum += name.charCodeAt(i);
    }
    return colors[sum % colors.length];
  };

  return (
    <div className={`relative inline-block flex-shrink-0 ${className}`}>
      {/* Agar valid src hai aur abhi tak koi error nahi aaya, to image dikhao */}
      {src && src.trim() !== "" && !hasError ? (
        <img
          src={src}
          alt={alt}
          className={`rounded-full object-cover ${sizeClasses[size]}`}
          onError={() => setHasError(true)}
        />
      ) : (
        /* Fallback Initials Div */
        <div 
          className={`rounded-full flex items-center justify-center font-bold text-white tracking-wider uppercase select-none ${sizeClasses[size]} ${getRandomBgColor(alt)}`}
        >
          {getInitials(alt)}
        </div>
      )}
      
      {/* Status Dot */}
      {status && (
        <span 
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white ${statusColors[status]} ${statusSizes[size]}`}
        />
      )}
    </div>
  );
};