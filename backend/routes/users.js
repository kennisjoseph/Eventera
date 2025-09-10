const express = require('express');
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/dashboard
// @desc    Get user's dashboard data (RSVP'd events)
// @access  Private
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'rsvpEvents',
        populate: {
          path: 'organizer',
          select: 'name email avatar'
        }
      });

    // Separate upcoming and past events
    const now = new Date();
    const upcomingEvents = user.rsvpEvents.filter(event => event.date > now);
    const pastEvents = user.rsvpEvents.filter(event => event.date <= now);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        interests: user.interests
      },
      upcomingEvents,
      pastEvents,
      totalRSVPs: user.rsvpEvents.length
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error while fetching dashboard data' });
  }
});

// @route   GET /api/users/my-events
// @desc    Get events created by the user
// @access  Private
router.get('/my-events', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const events = await Event.find({ organizer: req.user._id })
      .populate('attendees', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments({ organizer: req.user._id });

    res.json({
      events,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalEvents: total,
        hasNext: skip + events.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('My events error:', error);
    res.status(500).json({ message: 'Server error while fetching user events' });
  }
});

// @route   GET /api/users/recommendations
// @desc    Get event recommendations based on user interests
// @access  Private
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { limit = 6 } = req.query;

    // Get events based on user interests
    let recommendedEvents = [];
    
    if (user.interests && user.interests.length > 0) {
      recommendedEvents = await Event.find({
        category: { $in: user.interests },
        isPublic: true,
        date: { $gte: new Date() },
        organizer: { $ne: user._id }, // Don't recommend own events
        _id: { $nin: user.rsvpEvents } // Don't recommend already RSVP'd events
      })
      .populate('organizer', 'name email avatar')
      .populate('attendees', 'name email avatar')
      .sort({ date: 1 })
      .limit(parseInt(limit));
    }

    // If not enough recommendations, fill with popular events
    if (recommendedEvents.length < parseInt(limit)) {
      const additionalEvents = await Event.find({
        isPublic: true,
        date: { $gte: new Date() },
        organizer: { $ne: user._id },
        _id: { 
          $nin: [
            ...user.rsvpEvents,
            ...recommendedEvents.map(e => e._id)
          ]
        }
      })
      .populate('organizer', 'name email avatar')
      .populate('attendees', 'name email avatar')
      .sort({ 'attendees.length': -1, date: 1 })
      .limit(parseInt(limit) - recommendedEvents.length);

      recommendedEvents = [...recommendedEvents, ...additionalEvents];
    }

    res.json({
      recommendations: recommendedEvents,
      basedOn: user.interests || []
    });

  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ message: 'Server error while fetching recommendations' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Get user's event statistics
    const totalEventsCreated = await Event.countDocuments({ organizer: user._id });
    const totalRSVPs = user.rsvpEvents.length;
    
    // Get upcoming RSVP'd events count
    const upcomingRSVPs = await Event.countDocuments({
      _id: { $in: user.rsvpEvents },
      date: { $gte: new Date() }
    });

    // Get past RSVP'd events count
    const pastRSVPs = totalRSVPs - upcomingRSVPs;

    res.json({
      stats: {
        totalEventsCreated,
        totalRSVPs,
        upcomingRSVPs,
        pastRSVPs,
        interests: user.interests?.length || 0
      }
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Server error while fetching user stats' });
  }
});

module.exports = router;
