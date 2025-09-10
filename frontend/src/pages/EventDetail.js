import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { eventsAPI } from '../services/api';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Edit, Trash2, User } from 'lucide-react';
import { formatDate, getCategoryBadgeColor, formatPrice, getAvatarColor, getInitials } from '../utils/helpers';
import toast from 'react-hot-toast';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await eventsAPI.getEvent(id);
        const eventData = {
          ...response.data.event,
          currentUserId: user?._id
        };
        setEvent(eventData);
      } catch (error) {
        console.error('Failed to load event:', error);
        toast.error('Event not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id, user?._id, navigate]);

  const handleRsvp = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to RSVP to events');
      return;
    }

    setRsvpLoading(true);
    try {
      await eventsAPI.rsvpEvent(id);
      toast.success('Successfully RSVP\'d to event!');
      
      // Update event data
      setEvent(prev => ({
        ...prev,
        attendees: [...(prev.attendees || []), user._id]
      }));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to RSVP';
      toast.error(message);
    } finally {
      setRsvpLoading(false);
    }
  };

  const handleCancelRsvp = async () => {
    setRsvpLoading(true);
    try {
      await eventsAPI.cancelRsvp(id);
      toast.success('RSVP cancelled successfully!');
      
      // Update event data
      setEvent(prev => ({
        ...prev,
        attendees: (prev.attendees || []).filter(attendeeId => attendeeId !== user._id)
      }));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel RSVP';
      toast.error(message);
    } finally {
      setRsvpLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    setDeleteLoading(true);
    try {
      await eventsAPI.deleteEvent(id);
      toast.success('Event deleted successfully');
      navigate('/my-events');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete event';
      toast.error(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!event || !event.organizer) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Event not found
        </h1>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  const isOrganizer = event?.organizer?._id === user?._id;
  const isRsvpd = Array.isArray(event?.attendees) && event.attendees.some(attendee => 
    typeof attendee === 'string' ? attendee === user?._id : attendee?._id === user?._id
  );
  const isPast = new Date(event?.date) < new Date();
  const isFull = event?.maxAttendees && Array.isArray(event?.attendees) && event.attendees.length >= event.maxAttendees;
  const canRsvp = !isPast && !isFull && !isRsvpd && !isOrganizer;

  return (
    <div className="min-h-screen">
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Event Image */}
            <div className="relative h-64 md:h-80 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl overflow-hidden mb-6">
              {event.image ? (
                <img 
                  src={event.image} 
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Calendar className="w-20 h-20 text-white opacity-80" />
                </div>
              )}
              
              {/* Category Badge */}
              <div className="absolute top-4 left-4">
                <span className={`badge ${getCategoryBadgeColor(event.category)}`}>
                  {event.category}
                </span>
              </div>

              {/* Price Badge */}
              <div className="absolute top-4 right-4">
                <span className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-1 rounded-full font-medium">
                  {formatPrice(event.price)}
                </span>
              </div>
            </div>

            {/* Event Details */}
            <div className="card">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {event.title}
                </h1>
                
                {/* Action Buttons for Organizer */}
                {isOrganizer && (
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/edit-event/${event._id}`}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </Link>
                    <button
                      onClick={handleDelete}
                      disabled={deleteLoading}
                      className="btn-outline text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900 flex items-center space-x-2 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{deleteLoading ? 'Deleting...' : 'Delete'}</span>
                    </button>
                  </div>
                )}
              </div>

              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed mb-6">
                {event.description}
              </p>

              {/* Event Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(event.date)}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {isPast ? 'Past Event' : 'Upcoming Event'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {event.location.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {event.location.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {event.attendees.length} attendees
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {event.maxAttendees ? `${event.maxAttendees} max` : 'No limit'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {event.organizer.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Organizer
                    </p>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {event.tags && event.tags.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* RSVP Section */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Event Details
              </h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Price</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {formatPrice(event.price)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Attendees</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {event.attendees.length}
                    {event.maxAttendees && ` / ${event.maxAttendees}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status</span>
                  <span className={`font-medium ${
                    isPast ? 'text-gray-500' : 
                    isFull ? 'text-red-600 dark:text-red-400' : 
                    'text-green-600 dark:text-green-400'
                  }`}>
                    {isPast ? 'Past Event' : isFull ? 'Full' : 'Available'}
                  </span>
                </div>
              </div>

              {/* RSVP Button */}
              {isAuthenticated && !isOrganizer && (
                <button
                  onClick={isRsvpd ? handleCancelRsvp : handleRsvp}
                  disabled={rsvpLoading || isPast || isFull}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isRsvpd
                      ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {rsvpLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </div>
                  ) : isPast ? (
                    'Past Event'
                  ) : isFull ? (
                    'Event Full'
                  ) : isRsvpd ? (
                    'Cancel RSVP'
                  ) : (
                    'RSVP to Event'
                  )}
                </button>
              )}

              {!isAuthenticated && (
                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Login to RSVP to this event
                  </p>
                  <Link to="/login" className="btn-primary w-full">
                    Login
                  </Link>
                </div>
              )}
            </div>

            {/* Attendees */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Attendees ({Array.isArray(event.attendees) ? event.attendees.length : 0})
              </h3>
              
              {!Array.isArray(event.attendees) || event.attendees.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  No attendees yet
                </p>
              ) : (
                <div className="space-y-3">
                  {event.attendees.slice(0, 10).map((attendee, index) => {
                    // Skip if attendee is undefined or doesn't have required properties
                    if (!attendee || !attendee.name) {
                      return null;
                    }
                    
                    return (
                      <div key={index} className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${getAvatarColor(attendee.name)}`}>
                          {getInitials(attendee.name)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {attendee.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {attendee.email || 'No email'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  
                  {Array.isArray(event.attendees) && event.attendees.length > 10 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      +{event.attendees.length - 10} more attendees
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
