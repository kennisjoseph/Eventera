import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { formatDate, getCategoryBadgeColor, formatPrice, truncateText, getAvatarColor, getInitials } from '../utils/helpers';

const EventCard = ({ event, onRsvp, onCancelRsvp, isRsvpLoading }) => {
  const isPast = new Date(event.date) < new Date();
  const isFull = event.maxAttendees && Array.isArray(event.attendees) && event.attendees.length >= event.maxAttendees;
  const canRsvp = !isPast && !isFull && !(Array.isArray(event.attendees) && event.attendees.some(attendee => 
    typeof attendee === 'string' ? attendee === event.currentUserId : attendee?._id === event.currentUserId
  ));
  const isRsvpd = Array.isArray(event.attendees) && event.attendees.some(attendee => 
    typeof attendee === 'string' ? attendee === event.currentUserId : attendee?._id === event.currentUserId
  );

  const handleRsvpClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isRsvpd) {
      onCancelRsvp(event._id);
    } else {
      onRsvp(event._id);
    }
  };

  return (
    <Link to={`/event/${event._id}`} className="event-card group">
      {/* Event Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden">
        {event.image ? (
          <img 
            src={event.image} 
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Calendar className="w-16 h-16 text-white opacity-80" />
          </div>
        )}
        
        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className={`badge ${getCategoryBadgeColor(event.category)}`}>
            {event.category}
          </span>
        </div>

        {/* Price Badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-2 py-1 rounded-full text-sm font-medium">
            {formatPrice(event.price)}
          </span>
        </div>

        {/* Attendees Count */}
        {event.maxAttendees && (
          <div className="absolute bottom-3 right-3">
            <div className="bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-sm flex items-center space-x-1">
              <Users className="w-3 h-3" />
              <span>{event.attendees.length}/{event.maxAttendees}</span>
            </div>
          </div>
        )}
      </div>

      {/* Event Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">
          {event.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
          {truncateText(event.description, 80)}
        </p>

        {/* Event Details */}
        <div className="space-y-2 mb-4">
          {/* Date */}
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{formatDate(event.date)}</span>
          </div>

          {/* Location */}
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{event.location.name}</span>
          </div>
        </div>

        {/* Organizer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${getAvatarColor(event.organizer?.name)}`}>
              {getInitials(event.organizer?.name)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {event.organizer?.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Organizer
              </p>
            </div>
          </div>

          {/* RSVP Button */}
          {event.currentUserId && (
            <button
              onClick={handleRsvpClick}
              disabled={isRsvpLoading || isPast}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                isPast
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : isRsvpd
                  ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800'
                  : isFull
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800'
              }`}
            >
              {isRsvpLoading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : isPast ? (
                'Past Event'
              ) : isFull ? (
                'Full'
              ) : isRsvpd ? (
                'Cancel RSVP'
              ) : (
                'RSVP'
              )}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
