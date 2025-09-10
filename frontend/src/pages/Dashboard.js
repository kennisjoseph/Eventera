import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import EventCard from '../components/EventCard';
import { Calendar, Users, TrendingUp, Clock, MapPin, Star } from 'lucide-react';
import { formatDate, getRelativeTime } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [dashboardResponse, recommendationsResponse, statsResponse] = await Promise.all([
          usersAPI.getDashboard(),
          usersAPI.getRecommendations(),
          usersAPI.getStats()
        ]);

        setDashboardData(dashboardResponse.data);
        setRecommendations(recommendationsResponse.data.recommendations.map(event => ({
          ...event,
          currentUserId: user._id
        })));
        setStats(statsResponse.data.stats);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user._id]);

  const handleRsvp = async (eventId) => {
    setRsvpLoading(eventId);
    try {
      const { eventsAPI } = await import('../services/api');
      await eventsAPI.rsvpEvent(eventId);
      toast.success('Successfully RSVP\'d to event!');
      
      // Update recommendations
      setRecommendations(prev => prev.map(event => 
        event._id === eventId 
          ? { ...event, attendees: [...event.attendees, user._id] }
          : event
      ));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to RSVP';
      toast.error(message);
    } finally {
      setRsvpLoading(null);
    }
  };

  const handleCancelRsvp = async (eventId) => {
    setRsvpLoading(eventId);
    try {
      const { eventsAPI } = await import('../services/api');
      await eventsAPI.cancelRsvp(eventId);
      toast.success('RSVP cancelled successfully!');
      
      // Update recommendations
      setRecommendations(prev => prev.map(event => 
        event._id === eventId 
          ? { ...event, attendees: event.attendees.filter(id => id !== user._id) }
          : event
      ));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel RSVP';
      toast.error(message);
    } finally {
      setRsvpLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-lg opacity-90">
            Here's what's happening with your events
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Events Created</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.totalEventsCreated}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total RSVPs</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.totalRSVPs}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Upcoming</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.upcomingRSVPs}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Interests</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {stats.interests}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upcoming Events */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Your Upcoming Events
              </h2>
              <Link
                to="/"
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
              >
                Browse all events
              </Link>
            </div>

            {dashboardData?.upcomingEvents?.length === 0 ? (
              <div className="card text-center py-12">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No upcoming events
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  You haven't RSVP'd to any upcoming events yet.
                </p>
                <Link to="/" className="btn-primary">
                  Discover Events
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {dashboardData?.upcomingEvents?.map(event => (
                  <div key={event._id} className="card hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <Link
                              to={`/event/${event._id}`}
                              className="text-lg font-semibold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400"
                            >
                              {event.title}
                            </Link>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {event.description}
                            </p>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-4 h-4" />
                                <span>{formatDate(event.date)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-4 h-4" />
                                <span>{event.location.name}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`badge ${getCategoryBadgeColor(event.category)}`}>
                              {event.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Recommended for You
              </h2>
              <Star className="w-5 h-5 text-yellow-500" />
            </div>

            {recommendations.length === 0 ? (
              <div className="card text-center py-8">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No recommendations
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Add interests to your profile to get personalized recommendations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recommendations.slice(0, 3).map(event => (
                  <div key={event._id} className="card">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/event/${event._id}`}
                          className="font-medium text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 text-sm"
                        >
                          {event.title}
                        </Link>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {getRelativeTime(event.date)}
                        </p>
                        <div className="mt-2">
                          <span className={`badge ${getCategoryBadgeColor(event.category)} text-xs`}>
                            {event.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                <Link
                  to="/"
                  className="block w-full text-center py-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  View all recommendations
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function (should be imported from utils)
const getCategoryBadgeColor = (category) => {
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

export default Dashboard;
