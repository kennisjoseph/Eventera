const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticateToken, checkEventOrganizer } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/events
// @desc    Get all events with search and filters
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isIn(['Technology', 'Music', 'Sports', 'Art', 'Food', 'Business', 'Education', 'Health', 'Travel', 'Gaming']),
  query('search').optional().isString().trim(),
  query('location').optional().isString().trim(),
  query('dateFrom').optional().isISO8601().withMessage('Invalid date format'),
  query('dateTo').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      category,
      search,
      location,
      dateFrom,
      dateTo
    } = req.query;

    // Build filter object
    const filter = { isPublic: true };

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Date range filter
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    } else {
      // Default: only show future events
      filter.date = { $gte: new Date() };
    }

    // Search filter (text search)
    if (search) {
      filter.$text = { $search: search };
    }

    // Location filter
    if (location) {
      filter.$or = [
        { 'location.name': { $regex: location, $options: 'i' } },
        { 'location.address': { $regex: location, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query with pagination
    const events = await Event.find(filter)
      .populate('organizer', 'name email avatar')
      .populate('attendees', 'name email avatar')
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Filter out null attendees (users that no longer exist)
    events.forEach(event => {
      if (event.attendees) {
        event.attendees = event.attendees.filter(attendee => attendee && attendee.name);
      }
    });

    // Get total count for pagination
    const total = await Event.countDocuments(filter);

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
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error while fetching events' });
  }
});

// @route   GET /api/events/:id
// @desc    Get single event by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email avatar')
      .populate('attendees', 'name email avatar');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Filter out null attendees (users that no longer exist)
    if (event.attendees) {
      event.attendees = event.attendees.filter(attendee => attendee && attendee.name);
    }

    res.json({ event });

  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Server error while fetching event' });
  }
});

// @route   POST /api/events
// @desc    Create a new event
// @access  Private
router.post('/', authenticateToken, [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Event date must be in the future');
      }
      return true;
    }),
  body('location.name')
    .trim()
    .notEmpty()
    .withMessage('Location name is required'),
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Location address is required'),
  body('category')
    .isIn(['Technology', 'Music', 'Sports', 'Art', 'Food', 'Business', 'Education', 'Health', 'Travel', 'Gaming'])
    .withMessage('Invalid category'),
  body('maxAttendees')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max attendees must be a positive integer'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const eventData = {
      ...req.body,
      organizer: req.user._id,
      attendees: []
    };

    const event = new Event(eventData);
    await event.save();

    // Populate the event with organizer data
    await event.populate('organizer', 'name email avatar');

    res.status(201).json({
      message: 'Event created successfully',
      event
    });

  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error while creating event' });
  }
});

// @route   PUT /api/events/:id
// @desc    Update an event
// @access  Private (Event organizer only)
router.put('/:id', authenticateToken, checkEventOrganizer, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Event date must be in the future');
      }
      return true;
    }),
  body('category')
    .optional()
    .isIn(['Technology', 'Music', 'Sports', 'Art', 'Food', 'Business', 'Education', 'Health', 'Travel', 'Gaming'])
    .withMessage('Invalid category'),
  body('maxAttendees')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max attendees must be a positive integer'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('organizer', 'name email avatar')
     .populate('attendees', 'name email avatar');

    res.json({
      message: 'Event updated successfully',
      event
    });

  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error while updating event' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete an event
// @access  Private (Event organizer only)
router.delete('/:id', authenticateToken, checkEventOrganizer, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);

    // Remove event from all users' rsvpEvents
    await User.updateMany(
      { rsvpEvents: req.params.id },
      { $pull: { rsvpEvents: req.params.id } }
    );

    res.json({ message: 'Event deleted successfully' });

  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error while deleting event' });
  }
});

// @route   POST /api/events/:id/rsvp
// @desc    RSVP to an event
// @access  Private
router.post('/:id/rsvp', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is in the future
    if (event.date <= new Date()) {
      return res.status(400).json({ message: 'Cannot RSVP to past events' });
    }

    // Check if user is already RSVP'd
    if (event.attendees.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already RSVP\'d to this event' });
    }

    // Check if event is full
    if (event.maxAttendees && event.attendees.length >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Add user to attendees and rsvpEvents
    event.attendees.push(req.user._id);
    await event.save();

    req.user.rsvpEvents.push(event._id);
    await req.user.save();

    res.json({ message: 'Successfully RSVP\'d to event' });

  } catch (error) {
    console.error('RSVP error:', error);
    res.status(500).json({ message: 'Server error while RSVPing' });
  }
});

// @route   DELETE /api/events/:id/rsvp
// @desc    Cancel RSVP to an event
// @access  Private
router.delete('/:id/rsvp', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is RSVP'd
    if (!event.attendees.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are not RSVP\'d to this event' });
    }

    // Remove user from attendees and rsvpEvents
    event.attendees.pull(req.user._id);
    await event.save();

    req.user.rsvpEvents.pull(event._id);
    await req.user.save();

    res.json({ message: 'Successfully cancelled RSVP' });

  } catch (error) {
    console.error('Cancel RSVP error:', error);
    res.status(500).json({ message: 'Server error while cancelling RSVP' });
  }
});

// @route   GET /api/events/categories/list
// @desc    Get list of available categories
// @access  Public
router.get('/categories/list', (req, res) => {
  const categories = ['Technology', 'Music', 'Sports', 'Art', 'Food', 'Business', 'Education', 'Health', 'Travel', 'Gaming'];
  res.json({ categories });
});

module.exports = router;
