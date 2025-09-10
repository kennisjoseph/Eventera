import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

// Format date for display
export const formatDate = (date) => {
  const eventDate = new Date(date);
  
  if (isToday(eventDate)) {
    return `Today, ${format(eventDate, 'h:mm a')}`;
  } else if (isTomorrow(eventDate)) {
    return `Tomorrow, ${format(eventDate, 'h:mm a')}`;
  } else {
    return format(eventDate, 'MMM d, yyyy h:mm a');
  }
};

// Format date for input fields
export const formatDateForInput = (date) => {
  return format(new Date(date), "yyyy-MM-dd'T'HH:mm");
};

// Get relative time
export const getRelativeTime = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// Check if event is in the past
export const isEventPast = (date) => {
  return isPast(new Date(date));
};

// Get category badge color
export const getCategoryBadgeColor = (category) => {
  const colors = {
    Technology: 'badge-blue',
    Music: 'badge-purple',
    Sports: 'badge-green',
    Art: 'badge-orange',
    Food: 'badge-red',
    Business: 'badge-gray',
    Education: 'badge-blue',
    Health: 'badge-green',
    Travel: 'badge-purple',
    Gaming: 'badge-orange',
  };
  return colors[category] || 'badge-gray';
};

// Format price
export const formatPrice = (price) => {
  if (price === 0 || price === null) {
    return 'Free';
  }
  return `₹${price.toFixed(2)}`;
};

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password strength
export const validatePassword = (password) => {
  const minLength = password.length >= 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  
  return {
    isValid: minLength,
    minLength,
    hasUpperCase,
    hasLowerCase,
    hasNumbers,
    strength: [minLength, hasUpperCase, hasLowerCase, hasNumbers].filter(Boolean).length
  };
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Generate random avatar color
export const getAvatarColor = (name) => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];
  
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

// Get initials from name
export const getInitials = (name) => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};
