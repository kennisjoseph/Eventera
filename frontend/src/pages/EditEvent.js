import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { eventsAPI } from '../services/api';
import { Calendar, MapPin, Users, IndianRupee, Tag, Image, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm();

  const categories = [
    'Technology', 'Music', 'Sports', 'Art', 'Food', 
    'Business', 'Education', 'Health', 'Travel', 'Gaming'
  ];

  // Load event data
  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await eventsAPI.getEvent(id);
        const event = response.data.event;
        setEventData(event);
        
        // Set form values
        reset({
          title: event.title,
          description: event.description,
          date: formatDateForInput(event.date),
          category: event.category,
          price: event.price || 0,
          maxAttendees: event.maxAttendees || '',
          locationName: event.location.name,
          locationAddress: event.location.address,
          lat: event.location.coordinates?.lat || '',
          lng: event.location.coordinates?.lng || '',
          image: event.image || ''
        });
        
        // Set tags
        setTags(event.tags || []);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load event:', error);
        toast.error('Failed to load event data');
        navigate('/my-events');
      }
    };

    loadEvent();
  }, [id, navigate, reset]);

  const formatDateForInput = (date) => {
    const eventDate = new Date(date);
    const year = eventDate.getFullYear();
    const month = String(eventDate.getMonth() + 1).padStart(2, '0');
    const day = String(eventDate.getDate()).padStart(2, '0');
    const hours = String(eventDate.getHours()).padStart(2, '0');
    const minutes = String(eventDate.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const eventUpdateData = {
        ...data,
        tags: tags,
        price: parseFloat(data.price) || 0,
        maxAttendees: data.maxAttendees ? parseInt(data.maxAttendees) : null,
        location: {
          name: data.locationName,
          address: data.locationAddress,
          coordinates: {
            lat: data.lat ? parseFloat(data.lat) : null,
            lng: data.lng ? parseFloat(data.lng) : null
          }
        }
      };

      await eventsAPI.updateEvent(id, eventUpdateData);
      toast.success('Event updated successfully!');
      navigate(`/event/${id}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update event';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim()) && tags.length < 5) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Event not found
        </h1>
        <button onClick={() => navigate('/my-events')} className="btn-primary">
          Back to My Events
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 text-white hover:text-gray-200 transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Edit Event
          </h1>
          <p className="text-lg opacity-90">
            Update your event information
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Information */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                Basic Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Event Title */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Event Title *
                  </label>
                  <input
                    {...register('title', {
                      required: 'Event title is required',
                      minLength: { value: 3, message: 'Title must be at least 3 characters' },
                      maxLength: { value: 100, message: 'Title cannot exceed 100 characters' }
                    })}
                    type="text"
                    className={`input-field ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter event title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className={`input-field ${errors.category ? 'border-red-500 focus:ring-red-500' : ''}`}
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price (INR)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <IndianRupee className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      {...register('price', {
                        min: { value: 0, message: 'Price cannot be negative' }
                      })}
                      type="number"
                      step="0.01"
                      min="0"
                      className={`input-field pl-10 ${errors.price ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="0.00"
                    />
                  </div>
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.price.message}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    {...register('description', {
                      required: 'Description is required',
                      minLength: { value: 10, message: 'Description must be at least 10 characters' },
                      maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
                    })}
                    rows={4}
                    className={`input-field ${errors.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Describe your event..."
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.description.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                Date & Time
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Event Date & Time *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      {...register('date', {
                        required: 'Event date is required',
                        validate: value => {
                          const selectedDate = new Date(value);
                          const now = new Date();
                          return selectedDate > now || 'Event date must be in the future';
                        }
                      })}
                      type="datetime-local"
                      className={`input-field pl-10 ${errors.date ? 'border-red-500 focus:ring-red-500' : ''}`}
                    />
                  </div>
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.date.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Max Attendees (optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Users className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      {...register('maxAttendees', {
                        min: { value: 1, message: 'Max attendees must be at least 1' }
                      })}
                      type="number"
                      min="1"
                      className={`input-field pl-10 ${errors.maxAttendees ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="No limit"
                    />
                  </div>
                  {errors.maxAttendees && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.maxAttendees.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                Location
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Venue Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      {...register('locationName', {
                        required: 'Venue name is required'
                      })}
                      type="text"
                      className={`input-field pl-10 ${errors.locationName ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="e.g., Convention Center"
                    />
                  </div>
                  {errors.locationName && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.locationName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Address *
                  </label>
                  <input
                    {...register('locationAddress', {
                      required: 'Address is required'
                    })}
                    type="text"
                    className={`input-field ${errors.locationAddress ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="123 Main St, City, State, ZIP"
                  />
                  {errors.locationAddress && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.locationAddress.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Latitude (optional)
                  </label>
                  <input
                    {...register('lat')}
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="40.7128"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Longitude (optional)
                  </label>
                  <input
                    {...register('lng')}
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="-74.0060"
                  />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                Tags
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Add Tags (max 5)
                </label>
                <div className="flex space-x-2 mb-3">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Tag className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="input-field pl-10"
                      placeholder="Enter a tag"
                      maxLength={20}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addTag}
                    disabled={!tagInput.trim() || tags.length >= 5}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add
                  </button>
                </div>
                
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Image URL */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                Event Image
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL (optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Image className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    {...register('image', {
                      pattern: {
                        value: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
                        message: 'Please enter a valid image URL'
                      }
                    })}
                    type="url"
                    className={`input-field pl-10 ${errors.image ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                {errors.image && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.image.message}
                  </p>
                )}
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Supported formats: JPG, PNG, GIF, WebP
                </p>
                
                {/* Current Image Preview */}
                {eventData.image && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Current Image:
                    </p>
                    <img 
                      src={eventData.image} 
                      alt="Current event" 
                      className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Updating Event...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4" />
                    <span>Update Event</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEvent;
